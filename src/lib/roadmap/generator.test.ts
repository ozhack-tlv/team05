import { describe, expect, it } from "vitest";
import { getRole } from "@/lib/data/roles";
import { emptyProfile } from "@/lib/storage/store";
import { analyzeGaps, buildRoadmap, computeProgress } from "./generator";
import type { RoadmapTask } from "@/lib/types";

const task = (status: RoadmapTask["status"]): RoadmapTask => ({
  id: status, roadmap_id: "r", title: "t", description: "", category: "personal",
  priority: "low", status, estimated_duration: "", due_date: null, custom: false, created_at: "",
});

describe("roadmap generator", () => {
  const role = getRole("software-developer")!;

  it("builds a roadmap with 1-14 tasks, none done, sorted by priority", () => {
    const rm = buildRoadmap({ ...emptyProfile(), skills: { logical: 2 } }, role, "u1");
    expect(rm.tasks.length).toBeGreaterThan(0);
    expect(rm.tasks.length).toBeLessThanOrEqual(14);
    expect(rm.tasks.every((t) => t.status === "todo")).toBe(true);
    const rank = { high: 0, medium: 1, low: 2 };
    for (let i = 1; i < rm.tasks.length; i++) {
      expect(rank[rm.tasks[i].priority]).toBeGreaterThanOrEqual(rank[rm.tasks[i - 1].priority]);
    }
  });

  it("always includes a task to check the role in an official source", () => {
    const rm = buildRoadmap(emptyProfile(), role, "u1");
    expect(rm.tasks.some((t) => t.category === "role_research")).toBe(true);
  });

  it("has no duplicate task titles", () => {
    const rm = buildRoadmap(emptyProfile(), role, "u1");
    expect(new Set(rm.tasks.map((t) => t.title)).size).toBe(rm.tasks.length);
  });

  it("computes larger gaps for weaker self-ratings", () => {
    const weak = analyzeGaps({ ...emptyProfile(), skills: { logical: 1 } }, role).find((g) => g.skill === "logical")!;
    const strong = analyzeGaps({ ...emptyProfile(), skills: { logical: 5 } }, role).find((g) => g.skill === "logical")!;
    expect(weak.gap).toBeGreaterThan(strong.gap);
    expect(strong.gap).toBe(0);
  });

  it("computes progress: done=1, in progress=0.4, empty=0", () => {
    expect(computeProgress([])).toBe(0);
    expect(computeProgress([task("done"), task("todo")])).toBe(50);
    expect(computeProgress([task("in_progress"), task("todo")])).toBe(20);
  });
});
