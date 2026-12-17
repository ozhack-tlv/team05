import { describe, expect, it } from "vitest";
import { EMPTY_STATE, isValidState } from "./repository";

describe("isValidState (guards what the server accepts and stores)", () => {
  it("accepts the empty state and a state with a user", () => {
    expect(isValidState(EMPTY_STATE)).toBe(true);
    expect(isValidState({ ...EMPTY_STATE, user: { id: "u1" } })).toBe(true);
  });
  it("rejects junk", () => {
    for (const bad of [null, 5, "x", [], {}, { version: 2 }, { ...EMPTY_STATE, recommendations: "no" }, { ...EMPTY_STATE, roadmaps: null }, { ...EMPTY_STATE, user: {} }]) {
      expect(isValidState(bad)).toBe(false);
    }
  });
});
