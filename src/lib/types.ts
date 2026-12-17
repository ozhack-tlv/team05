/**
 * PIVOT domain model.
 * Mirrors the minimal data model in PRD §10 (User, MilitaryRole, Recommendation,
 * Roadmap, RoadmapTask) with the extra fields the PRD lists in §5.
 */

// ---------- Taxonomy ids ----------

export type Grade = "9" | "10" | "11" | "12";

export type EnlistmentRange = "within_year" | "one_to_two" | "over_two" | "unspecified";

export type SubjectId =
  | "cs"
  | "physics"
  | "chemistry"
  | "biology"
  | "math"
  | "electronics"
  | "robotics"
  | "other";

export type ExtraAcademicId = "languages" | "social" | "humanities" | "arts" | "sports";

export type MathLevel = "3" | "4" | "5" | "unsure";
export type EnglishLevel = "3" | "4" | "5" | "unsure";

export type InterestId =
  | "programming"
  | "cyber"
  | "intelligence"
  | "tech_engineering"
  | "aviation"
  | "medicine"
  | "leadership"
  | "field"
  | "strategy"
  | "people"
  | "other";

export type SkillId =
  | "logical"
  | "analytical"
  | "creativity"
  | "problem_solving"
  | "technical"
  | "communication"
  | "teamwork"
  | "leadership"
  | "self_learning";

export type ServicePrefId = "tech_office" | "field" | "intel_research" | "command" | "people" | "open";

export type ExperienceId =
  | "coding_projects"
  | "competitions"
  | "youth_leadership"
  | "first_aid_volunteering"
  | "sports_team"
  | "robotics_team"
  | "tutoring"
  | "tech_hobby";

export type RoleCategoryId =
  | "tech"
  | "cyber"
  | "intelligence"
  | "engineering"
  | "airforce"
  | "combat"
  | "medical"
  | "training"
  | "command"
  | "logistics";

// ---------- Profile ----------

export interface ProfileData {
  displayName: string; // optional — may be ""
  grade: Grade | null;
  enlistment: EnlistmentRange;
  subjects: SubjectId[];
  otherSubject: string;
  mathLevel: MathLevel | null;
  englishLevel: EnglishLevel | null;
  extraAcademic: ExtraAcademicId[];
  interests: InterestId[];
  otherInterest: string;
  /** 1–5, absent = not rated (optional per PRD) */
  skills: Partial<Record<SkillId, number>>;
  /** Physical fitness self-assessment is opt-in only (PRD §5.1). */
  includeFitness: boolean;
  fitness: number | null;
  servicePrefs: ServicePrefId[];
  experience: ExperienceId[];
}

export interface User {
  id: string;
  display_name: string;
  grade: Grade | null;
  profile_data: ProfileData;
  created_at: string;
  updated_at: string;
}

// ---------- Roles ----------

/** `sample` = illustrative demo content written for PIVOT, not checked against an official source. */
export type VerificationStatus = "verified" | "partially_verified" | "sample";
export type Confidence = "high" | "medium" | "low";

export interface RoleSource {
  name: string;
  url: string;
  /**
   * `official_reference` — an official site where the user can check details.
   * It is NOT a claim that the information shown here was verified against it.
   */
  kind: "official_reference" | "verified_source";
}

export interface VerifiedInfo {
  /** Only filled when status is verified. Never filled with assumptions. */
  status: "verified" | "unverified";
  items: string[];
  checkedAt: string | null;
}

export interface MilitaryRole {
  id: string;
  title: string;
  category: RoleCategoryId;
  summary: string;
  description: string;
  responsibilities: string[];
  interests: InterestId[]; // first = most relevant
  relevant_subjects: SubjectId[];
  /** weight 1 (helpful) – 3 (central) */
  required_skills: Partial<Record<SkillId, 1 | 2 | 3>>;
  environments: ServicePrefId[];
  experience: ExperienceId[];
  /** Whether the role is generally physically demanding (general description, not an official requirement). */
  physicallyDemanding: boolean;
  /** Whether a strong math background is generally useful for this role. */
  mathHeavy: boolean;
  /** Whether English reading is generally useful for this role. */
  englishHeavy: boolean;
  prepTips: string[];
  eligibility_information: VerifiedInfo;
  selection_process: VerifiedInfo;
  sources: RoleSource[];
  verification_status: VerificationStatus;
  confidence: Confidence;
  last_verified_at: string | null;
}

// ---------- Matching ----------

export type FactorKey = "interests" | "subjects" | "skills" | "preferences" | "experience";

export interface MatchFactor {
  key: FactorKey;
  label: string;
  /** 0..1, null when the user gave no data for this factor */
  score: number | null;
  weight: number;
  detail: string;
}

export interface Recommendation {
  id: string;
  user_id: string;
  role_id: string;
  /** 0–100, rounded to 5 to avoid false precision */
  match_score: number;
  band: "high" | "medium" | "partial";
  explanation: string;
  factors: MatchFactor[];
  strengths: string[];
  toDevelop: string[];
  /** share of factor weight that had user data, 0..1 */
  dataCompleteness: number;
  created_at: string;
}

// ---------- Roadmap ----------

export type TaskStatus = "todo" | "in_progress" | "done";
export type Priority = "high" | "medium" | "low";
export type TaskCategory = SkillId | "role_research" | "academics" | "fitness" | "personal";

export interface RoadmapTask {
  id: string;
  roadmap_id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: Priority;
  status: TaskStatus;
  estimated_duration: string;
  due_date: string | null;
  custom: boolean;
  created_at: string;
}

export interface SkillGap {
  skill: SkillId;
  /** role relevance 1–3 */
  relevance: 1 | 2 | 3;
  current: number | null;
  /** suggested focus level 1–5 (a preparation suggestion, not a requirement) */
  suggested: number;
  gap: number;
}

export interface Roadmap {
  id: string;
  user_id: string;
  role_id: string;
  tasks: RoadmapTask[];
  progress: number; // 0–100
  gaps: SkillGap[];
  created_at: string;
  updated_at: string;
}

// ---------- Persisted app state ----------

export interface AppState {
  version: 1;
  user: User | null;
  /** In-progress questionnaire (saved on every change) */
  draft: { step: number; data: ProfileData } | null;
  recommendations: Recommendation[];
  targetRoleId: string | null;
  /** keyed by role id, so switching target keeps earlier progress */
  roadmaps: Record<string, Roadmap>;
  /** AI-generated level missions, keyed by role id (absent in older saved states) */
  quests?: Record<string, Quest>;
  /** the user's real-life dates for each event (ISO yyyy-mm-dd), all optional */
  journey?: { dates: Partial<Record<Phase, string>> };
}

// ---------- Quest (AI-generated, level-based preparation missions) ----------

export type MissionKind = "quiz" | "open";

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MissionResult {
  /** quiz: chosen option per question */
  answers?: number[];
  /** quiz: 0–100 */
  score?: number;
  /** open: the user's written answer */
  text?: string;
  /** open: AI feedback, absent when the AI was unavailable at submission time */
  feedback?: string;
  completed_at: string;
}

export interface Mission {
  id: string;
  title: string;
  goal: string;
  kind: MissionKind;
  skill: SkillId | null;
  minutes: number;
  intro: string;
  questions?: QuizQuestion[];
  prompt?: string;
  tips?: string[];
  /** open missions: questions for the learner to check their own answer (always shown after completion) */
  selfCheck?: string[];
  status: "todo" | "done";
  result?: MissionResult;
}

/** The three stages of the journey, each leading up to a real event. */
export type Phase = "tzav" | "meah" | "enlist";

export interface PlanItem {
  title: string;
  theme: string;
}

export interface QuestLevel {
  /** unique running number across all phases of this quest */
  level: number;
  /** which stage this level belongs to (absent in older saved quests = "tzav") */
  phase?: Phase;
  /** 1-based position inside the phase (absent in older saved quests = level) */
  index?: number;
  title: string;
  /** one-sentence description of what this level is about */
  theme: string;
  generated_at: string;
  /** who wrote the missions: the AI, or the built-in curated bank (older saved levels have no value = AI) */
  source?: "ai" | "curated";
  missions: Mission[];
}

export interface Quest {
  id: string;
  role_id: string;
  levels: QuestLevel[];
  /** the level outline of each phase (AI-planned or the default); absent = default plan */
  plans?: Partial<Record<Phase, PlanItem[]>>;
  /** points carried over from an earlier role's journey */
  carriedXp?: number;
  /** set when this journey continues one built for another role */
  from_role_id?: string;
  created_at: string;
  updated_at: string;
}
