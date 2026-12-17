/**
 * Reactive app store + business actions. Components read state with
 * `usePivotState()` and mutate only through `actions`.
 */
import { useSyncExternalStore } from "react";
import { ROLES, getRole } from "@/lib/data/roles";
import { topRecommendations } from "@/lib/matching/engine";
import { buildRoadmap, computeProgress, newCustomTask } from "@/lib/roadmap/generator";
import { emptyQuest, levelIndex, levelPhase, questStats, quizScore } from "@/lib/quest/quest";
import type { AppState, Phase, PlanItem, ProfileData, QuestLevel, Recommendation, RoadmapTask, TaskStatus } from "@/lib/types";
import { uid } from "@/lib/utils";
import { EMPTY_STATE, LocalStorageRepository, STORAGE_KEY, isValidState, type PivotRepository } from "./repository";

const repo: PivotRepository = new LocalStorageRepository();
let state: AppState | null = null;
const listeners = new Set<() => void>();

function current(): AppState {
  if (state === null) state = typeof window === "undefined" ? EMPTY_STATE : repo.load();
  return state;
}

function commit(next: AppState) {
  state = next;
  repo.save(next);
  listeners.forEach((l) => l());
  schedulePush();
}

// ---------- Server sync (only while signed in) ----------

let syncing = false;
let pushTimer: ReturnType<typeof setTimeout> | null = null;

function schedulePush() {
  if (!syncing) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void pushNow(), 600);
}

async function pushNow(keepalive = false): Promise<void> {
  if (!syncing) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = null;
  try {
    await fetch("/api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: current() }),
      keepalive,
    });
  } catch {
    // Offline: local copy is intact; the next change retries.
  }
}

if (typeof window !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && pushTimer) void pushNow(true);
  });
}

export const sync = {
  /**
   * Starts syncing for a signed-in user. Saved account data wins; if the account
   * has none yet, the progress made as a guest on this device is uploaded.
   * Returns which side was used.
   */
  async enable(): Promise<"server" | "uploaded" | "error"> {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return "error";
      const data = (await res.json()) as { state: unknown };
      if (isValidState(data.state)) {
        state = { ...EMPTY_STATE, ...data.state };
        repo.save(state);
        syncing = true;
        listeners.forEach((l) => l());
        return "server";
      }
      syncing = true;
      await pushNow();
      return "uploaded";
    } catch {
      return "error";
    }
  },
  /** Flushes pending changes, stops syncing and removes this account's data from the device. */
  async disable(): Promise<void> {
    await pushNow();
    syncing = false;
    repo.clear();
    state = EMPTY_STATE;
    listeners.forEach((l) => l());
  },
  /** Stops syncing without touching local data (used after the account is deleted). */
  stop() {
    syncing = false;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = null;
  },
};



function subscribe(l: () => void) {
  listeners.add(l);
  // Keep tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = repo.load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns null during SSR / before hydration so pages can render a skeleton. */
export function usePivotState(): AppState | null {
  return useSyncExternalStore(subscribe, current, () => null);
}

export function emptyProfile(): ProfileData {
  return {
    displayName: "",
    grade: null,
    enlistment: "unspecified",
    subjects: [],
    otherSubject: "",
    mathLevel: null,
    englishLevel: null,
    extraAcademic: [],
    interests: [],
    otherInterest: "",
    skills: {},
    includeFitness: false,
    fitness: null,
    servicePrefs: [],
    experience: [],
  };
}

function sanitize(p: ProfileData): ProfileData {
  return {
    ...p,
    displayName: p.displayName.trim().slice(0, 40),
    otherSubject: p.otherSubject.trim().slice(0, 80),
    otherInterest: p.otherInterest.trim().slice(0, 80),
    fitness: p.includeFitness ? p.fitness : null,
  };
}

function computeRecommendations(userId: string, p: ProfileData): Recommendation[] {
  const now = new Date().toISOString();
  return topRecommendations(p, ROLES).map((m) => { const { rawScore, ...rest } = m; void rawScore; return { ...rest, id: uid(), user_id: userId, created_at: now }; });
}

function updateRoadmapTasks(s: AppState, roleId: string, fn: (tasks: RoadmapTask[]) => RoadmapTask[]): AppState {
  const rm = s.roadmaps[roleId];
  if (!rm) return s;
  const tasks = fn(rm.tasks);
  return {
    ...s,
    roadmaps: { ...s.roadmaps, [roleId]: { ...rm, tasks, progress: computeProgress(tasks), updated_at: new Date().toISOString() } },
  };
}

export const actions = {
  saveDraft(step: number, data: ProfileData) {
    commit({ ...current(), draft: { step, data } });
  },

  /** Starts a draft prefilled with the existing profile (edit) or empty (new user). */
  startDraft() {
    const s = current();
    if (s.draft) return;
    commit({ ...s, draft: { step: 0, data: s.user ? { ...emptyProfile(), ...s.user.profile_data } : emptyProfile() } });
  },

  /** Applies a patch against the latest stored draft (never a stale copy). */
  patchDraft(patch: Partial<ProfileData> | ((d: ProfileData) => Partial<ProfileData>)): ProfileData | null {
    const s = current();
    if (!s.draft) return null;
    const prev = s.draft.data;
    const data = { ...prev, ...(typeof patch === "function" ? patch(prev) : patch) };
    commit({ ...s, draft: { step: s.draft.step, data } });
    return data;
  },

  setDraftStep(step: number) {
    const s = current();
    if (s.draft) commit({ ...s, draft: { ...s.draft, step } });
  },

  /** Completes the questionnaire: creates/updates the user and runs the matcher. */
  completeProfile(data: ProfileData) {
    const s = current();
    const p = sanitize(data);
    const now = new Date().toISOString();
    const user = s.user
      ? { ...s.user, display_name: p.displayName, grade: p.grade, profile_data: p, updated_at: now }
      : { id: uid(), display_name: p.displayName, grade: p.grade, profile_data: p, created_at: now, updated_at: now };
    commit({ ...s, user, draft: null, recommendations: computeRecommendations(user.id, p) });
  },

  setTargetRole(roleId: string) {
    const s = current();
    const role = getRole(roleId);
    if (!s.user || !role) return;
    const roadmaps = s.roadmaps[roleId] ? s.roadmaps : { ...s.roadmaps, [roleId]: buildRoadmap(s.user.profile_data, role, s.user.id) };
    commit({ ...s, targetRoleId: roleId, roadmaps });
  },

  /** Regenerates suggested tasks for the target role, keeping custom tasks. */
  regenerateRoadmap(roleId: string) {
    const s = current();
    const role = getRole(roleId);
    const old = s.roadmaps[roleId];
    if (!s.user || !role) return;
    const fresh = buildRoadmap(s.user.profile_data, role, s.user.id);
    const custom = (old?.tasks ?? []).filter((t) => t.custom).map((t) => ({ ...t, roadmap_id: fresh.id }));
    const tasks = [...fresh.tasks, ...custom];
    commit({ ...s, roadmaps: { ...s.roadmaps, [roleId]: { ...fresh, tasks, progress: computeProgress(tasks) } } });
  },

  setTaskStatus(roleId: string, taskId: string, status: TaskStatus) {
    commit(updateRoadmapTasks(current(), roleId, (ts) => ts.map((t) => (t.id === taskId ? { ...t, status } : t))));
  },

  updateTask(roleId: string, taskId: string, patch: Partial<Pick<RoadmapTask, "title" | "description" | "category" | "priority" | "estimated_duration" | "due_date">>) {
    commit(updateRoadmapTasks(current(), roleId, (ts) => ts.map((t) => (t.id === taskId ? { ...t, ...patch } : t))));
  },

  addTask(roleId: string, data: Parameters<typeof newCustomTask>[1]) {
    const s = current();
    const rm = s.roadmaps[roleId];
    if (!rm) return;
    commit(updateRoadmapTasks(s, roleId, (ts) => [...ts, newCustomTask(rm.id, data)]));
  },

  deleteTask(roleId: string, taskId: string) {
    commit(updateRoadmapTasks(current(), roleId, (ts) => ts.filter((t) => t.id !== taskId)));
  },

  /** Appends an AI-generated, already validated level to the quest of `roleId`. */
  addQuestLevel(roleId: string, level: QuestLevel) {
    const s = current();
    const quest = s.quests?.[roleId] ?? emptyQuest(roleId);
    // never overwrite finished work: a level number or a phase slot that exists is kept
    if (quest.levels.some((l) => l.level === level.level || (levelPhase(l) === levelPhase(level) && levelIndex(l) === levelIndex(level)))) return;
    const next = { ...quest, levels: [...quest.levels, level], updated_at: new Date().toISOString() };
    commit({ ...s, quests: { ...s.quests, [roleId]: next } });
  },

  /** Stores the level outline of one phase (AI-planned). Ignored once that phase has levels. */
  setQuestPlan(roleId: string, phase: Phase, plan: PlanItem[]) {
    const s = current();
    const quest = s.quests?.[roleId] ?? emptyQuest(roleId);
    if (quest.levels.some((l) => levelPhase(l) === phase)) return;
    commit({ ...s, quests: { ...s.quests, [roleId]: { ...quest, plans: { ...quest.plans, [phase]: plan }, updated_at: new Date().toISOString() } } });
  },

  /** Sets (or clears, with null) the date of an event. Dates are optional and only drive the countdown and gap. */
  setEventDate(phase: Phase, iso: string | null) {
    const s = current();
    const dates = { ...s.journey?.dates };
    if (iso) dates[phase] = iso;
    else delete dates[phase];
    commit({ ...s, journey: { ...s.journey, dates } });
  },

  /**
   * The student was placed in a different role than the one they prepared for. A new journey is
   * started for the new role that keeps the points earned so far; the old journey stays saved.
   */
  switchActualRole(newRoleId: string) {
    const s = current();
    const role = getRole(newRoleId);
    const oldId = s.targetRoleId;
    if (!s.user || !role || !oldId || oldId === newRoleId) return;
    const old = s.quests?.[oldId];
    const prior = s.quests?.[newRoleId];
    const carried = questStats(old).xp;
    const quest = prior ?? emptyQuest(newRoleId, { from_role_id: oldId, carriedXp: carried });
    const roadmaps = s.roadmaps[newRoleId] ? s.roadmaps : { ...s.roadmaps, [newRoleId]: buildRoadmap(s.user.profile_data, role, s.user.id) };
    commit({ ...s, targetRoleId: newRoleId, roadmaps, quests: { ...s.quests, [newRoleId]: quest } });
  },

  /** Records a finished mission. Quiz score is computed here from the stored answer key. */
  completeMission(roleId: string, levelNo: number, missionId: string, input: { answers?: number[]; text?: string; feedback?: string }) {
    const s = current();
    const quest = s.quests?.[roleId];
    if (!quest) return;
    const levels = quest.levels.map((l) =>
      l.level !== levelNo
        ? l
        : {
            ...l,
            missions: l.missions.map((m) => {
              if (m.id !== missionId || m.status === "done") return m;
              const completed_at = new Date().toISOString();
              if (m.kind === "quiz" && m.questions && input.answers) {
                return { ...m, status: "done" as const, result: { answers: input.answers, score: quizScore(m.questions, input.answers), completed_at } };
              }
              if (m.kind === "open" && input.text) {
                return { ...m, status: "done" as const, result: { text: input.text, feedback: input.feedback, completed_at } };
              }
              return m;
            }),
          },
    );
    commit({ ...s, quests: { ...s.quests, [roleId]: { ...quest, levels, updated_at: new Date().toISOString() } } });
  },

  /**
   * Restart the questionnaire. `fresh` clears all answers; otherwise it is
   * prefilled with the current profile. The existing profile and roadmaps stay
   * until the new questionnaire is submitted.
   */
  resetQuestionnaire(fresh = false) {
    const s = current();
    commit({ ...s, draft: { step: 0, data: fresh ? emptyProfile() : (s.user?.profile_data ?? emptyProfile()) } });
  },

  /** Removes every piece of personal data stored by PIVOT on this device. */
  deleteAll() {
    repo.clear();
    state = EMPTY_STATE;
    listeners.forEach((l) => l());
  },
};
