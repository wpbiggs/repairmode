import { describe, expect, it } from "vitest";

import {
  detectPatterns,
  generateRepairAgreement,
  rewriteToImpactLanguage,
  summarizeSession,
  type RepairSessionDraft,
} from "@/lib/repair-mode";

const draft: RepairSessionDraft = {
  calmEnoughA: true,
  calmEnoughB: true,
  pauseReturnTime: "",
  jointRepair: "pause for ten minutes and come back with one clear need each",
  agreement: "",
  partnerA: {
    whatHappened: "You always dismiss me when we argue about schedules.",
    felt: "Anxious and small.",
    needed: "reassurance",
    repairAsk: "slow down and make eye contact",
  },
  partnerB: {
    whatHappened: "I felt flooded and pulled away.",
    felt: "Overwhelmed",
    needed: "space before solving",
    repairAsk: "a short reset before talking",
  },
  reflectionByA: {
    heard: "You felt pressured and overwhelmed.",
    understand: "I can understand why that felt intense.",
    own: "I can own that I escalated when I got scared.",
  },
  reflectionByB: {
    heard: "You felt alone and dismissed.",
    understand: "I can understand why that felt painful.",
    own: "One thing I can own is getting defensive.",
  },
};

describe("repair mode helpers", () => {
  it("detects unhealthy patterns gently", () => {
    expect(detectPatterns(draft)).toEqual(
      expect.arrayContaining(["criticism", "defensiveness", "emotional flooding"]),
    );
  });

  it("rewrites accusatory language into impact language", () => {
    expect(rewriteToImpactLanguage("You always dismiss me.")).toContain("I often experience");
  });

  it("generates the final agreement with the required prefix", () => {
    expect(generateRepairAgreement(draft).startsWith("Next time this pattern starts, we will")).toBe(true);
  });

  it("summarizes the session without naming a winner", () => {
    const summary = summarizeSession(draft);
    expect(summary.summary).toContain("not deciding who is right");
    expect(summary.ownershipStatements).toHaveLength(2);
  });
});
