import "server-only";
/**
 * Modular AI provider layer (PRD §8, §10). Server-side only — API keys never
 * reach the browser. When no provider is configured the app falls back to the
 * rule-based engine and the UI says so; no AI call is ever simulated.
 */
import type { MilitaryRole } from "@/lib/types";

export interface ExplainInput {
  role: MilitaryRole;
  /** Minimal, non-identifying profile summary (no name). */
  profileSummary: string;
  ruleBasedFactors: string[];
}

export interface AskInput {
  role: MilitaryRole;
  question: string;
}

export interface LevelInput {
  role: MilitaryRole;
  level: number;
  levelTitle: string;
  levelTheme: string;
  profileSummary: string;
  /** Results of earlier missions, so difficulty and focus adapt. */
  performance: string;
  existingTitles: string[];
}

export interface ReviewInput {
  role: MilitaryRole;
  missionTitle: string;
  prompt: string;
  answer: string;
}

export interface AIProvider {
  readonly name: string;
  explainMatch(input: ExplainInput): Promise<string>;
  answerRoleQuestion(input: AskInput): Promise<string>;
  /** Returns raw JSON from the model; the caller must validate it (parseGeneratedLevel). */
  generateLevel(input: LevelInput): Promise<unknown>;
  reviewAnswer(input: ReviewInput): Promise<string>;
}

export class AIUnavailableError extends Error {
  constructor() {
    super("AI provider is not configured");
  }
}

let cached: AIProvider | null | undefined;

export async function getProvider(): Promise<AIProvider | null> {
  if (cached !== undefined) return cached;
  if (process.env.ANTHROPIC_API_KEY && process.env.PIVOT_AI_DISABLED !== "1") {
    const { AnthropicProvider } = await import("./anthropic");
    cached = new AnthropicProvider();
  } else {
    cached = null;
  }
  return cached;
}

/** Role facts the model may rely on, serialised with explicit verification flags. */
export function roleContext(role: MilitaryRole): string {
  return JSON.stringify(
    {
      title: role.title,
      category: role.category,
      summary: role.summary,
      description: role.description,
      responsibilities: role.responsibilities,
      relevant_skills: role.required_skills,
      general_prep_tips: role.prepTips,
      verification_status: role.verification_status,
      eligibility_information:
        role.eligibility_information.status === "verified" ? role.eligibility_information.items : "UNVERIFIED — no official data available",
      selection_process:
        role.selection_process.status === "verified" ? role.selection_process.items : "UNVERIFIED — no official data available",
      official_reference: role.sources.map((s) => s.url),
    },
    null,
    2,
  );
}

export const SYSTEM_PROMPT = `You are the guidance assistant inside PIVOT, an independent career-guidance web app for Israeli high-school students exploring possible IDF roles. PIVOT is NOT affiliated with or representing the IDF.

Always answer in natural, warm, concise Hebrew (gender-inclusive where natural). Use only the ROLE DATA provided. Rules:
- Never state or guess eligibility criteria, profile numbers, scores, sorting stages, course or service lengths, or unit names. If asked, say clearly that PIVOT has no verified information ("המידע טרם אומת") and point to the official reference URL and to an authorised official (e.g. a school counsellor or IDF recruitment staff).
- The role data is sample/illustrative content; when relevant, mention it is not verified.
- Clearly separate general preparation advice from official requirements.
- Never promise call-up, admission, or placement, and never imply a skill level guarantees eligibility.
- If the question is unrelated to the role, career preparation or service guidance, briefly decline and redirect.
- Do not ask for or use personal identifying details, medical details, or classified information.
- Plain text only, no markdown headings. Keep answers under 150 words.`;

export const QUEST_SYSTEM_PROMPT = `${SYSTEM_PROMPT.split("\n\nAlways answer")[0]}

You write preparation MISSIONS that a student completes inside PIVOT, organised in levels (like game levels). Write all user-facing text in natural Hebrew.
Hard rules:
- Missions are general preparation for the role's domain (logic, math, English reading, domain basics, planning, reflection). They must NOT claim to be, copy, or predict any official IDF test, sorting stage, interview or course content.
- Never state or guess official eligibility criteria, scores, profile numbers, unit names or service details. Do not invent facts about the role beyond the ROLE DATA.
- Quiz questions must have exactly one objectively correct answer that you are certain of. Prefer well-established knowledge and reasoning problems. Keep every question self-contained. Make wrong options plausible. Spread the correct option position across questions. Write a short explanation for each.
- Open missions are short written tasks (planning, analysis, reflection, explaining a concept in the student's own words) answerable in a text box in 2–8 sentences. They must not require external websites, files, other people, or physical activity.
- Difficulty must match the level: level 1 is an easy introduction, level 5 is the hardest. Use the student's earlier results to focus on weaker areas and avoid repeating earlier missions.
- Do not ask for or use personal identifying details, medical details, or classified information.
- Return only the JSON object requested.`;

export const LEVEL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["missions"],
  properties: {
    missions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "title", "goal", "intro", "skill", "minutes", "tips", "questions", "prompt"],
        properties: {
          kind: { type: "string", enum: ["quiz", "open"] },
          title: { type: "string" },
          goal: { type: "string" },
          intro: { type: "string" },
          skill: { type: "string", enum: ["logical", "analytical", "creativity", "problem_solving", "technical", "communication", "teamwork", "leadership", "self_learning", "none"] },
          minutes: { type: "integer" },
          tips: { type: "array", items: { type: "string" } },
          questions: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["text", "options", "correctIndex", "explanation"],
              properties: {
                text: { type: "string" },
                options: { type: "array", items: { type: "string" } },
                correctIndex: { type: "integer" },
                explanation: { type: "string" },
              },
            },
          },
          prompt: { type: "string" },
        },
      },
    },
  },
} as const;
