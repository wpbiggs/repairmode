export type PartnerRole = "partnerA" | "partnerB";

export type PartnerShare = {
  whatHappened: string;
  felt: string;
  needed: string;
  repairAsk: string;
};

export type PartnerReflection = {
  heard: string;
  understand: string;
  own: string;
};

export type RepairSessionDraft = {
  calmEnoughA: boolean | null;
  calmEnoughB: boolean | null;
  pauseReturnTime: string;
  jointRepair: string;
  agreement: string;
  partnerA: PartnerShare;
  partnerB: PartnerShare;
  reflectionByA: PartnerReflection;
  reflectionByB: PartnerReflection;
};

export const emptyShare: PartnerShare = {
  whatHappened: "",
  felt: "",
  needed: "",
  repairAsk: "",
};

export const emptyReflection: PartnerReflection = {
  heard: "",
  understand: "",
  own: "",
};

export const emptyDraft: RepairSessionDraft = {
  calmEnoughA: null,
  calmEnoughB: null,
  pauseReturnTime: "",
  jointRepair: "",
  agreement: "",
  partnerA: emptyShare,
  partnerB: emptyShare,
  reflectionByA: emptyReflection,
  reflectionByB: emptyReflection,
};

const patternMatchers = [
  { name: "defensiveness", keywords: ["but", "actually", "not fair", "didn't mean", "defensive"] },
  { name: "criticism", keywords: ["always", "never", "what is wrong with you"] },
  { name: "contempt", keywords: ["ridiculous", "pathetic", "stupid", "whatever"] },
  { name: "stonewalling", keywords: ["done talking", "leave me alone", "shut down"] },
  { name: "emotional flooding", keywords: ["overwhelmed", "flooded", "panic", "spiraling"] },
  { name: "invalidation", keywords: ["too sensitive", "overreacting", "shouldn't feel"] },
  { name: "pursuit/withdraw cycle", keywords: ["chasing", "pulling away", "ignored", "silent"] },
];

export function collectSessionText(draft: RepairSessionDraft) {
  return [
    draft.partnerA.whatHappened,
    draft.partnerA.felt,
    draft.partnerA.needed,
    draft.partnerA.repairAsk,
    draft.partnerB.whatHappened,
    draft.partnerB.felt,
    draft.partnerB.needed,
    draft.partnerB.repairAsk,
    draft.reflectionByA.heard,
    draft.reflectionByA.understand,
    draft.reflectionByA.own,
    draft.reflectionByB.heard,
    draft.reflectionByB.understand,
    draft.reflectionByB.own,
    draft.jointRepair,
  ]
    .join(" ")
    .toLowerCase();
}

export function detectPatterns(draft: RepairSessionDraft) {
  const text = collectSessionText(draft);

  return patternMatchers
    .filter((pattern) => pattern.keywords.some((keyword) => text.includes(keyword)))
    .map((pattern) => pattern.name);
}

export function recommendPause(draft: RepairSessionDraft) {
  const patterns = detectPatterns(draft);
  return patterns.some((pattern) =>
    ["contempt", "stonewalling", "emotional flooding"].includes(pattern),
  );
}

export function rewriteToImpactLanguage(input: string) {
  return input
    .replaceAll(/you always/gi, "I often experience")
    .replaceAll(/you never/gi, "I often feel")
    .replaceAll(/you made me/gi, "The impact on me was")
    .replaceAll(/what is wrong with you/gi, "I am struggling with the impact of this")
    .trim();
}

export function extractConflictTheme(draft: RepairSessionDraft) {
  const seed = draft.partnerA.whatHappened || draft.partnerB.whatHappened || "a hard moment";
  const cleaned = rewriteToImpactLanguage(seed).replace(/[.!?]+$/g, "");
  return cleaned.length > 72 ? `${cleaned.slice(0, 69).trim()}...` : cleaned;
}

export function generateRepairAgreement(draft: RepairSessionDraft) {
  const needA = draft.partnerA.needed || "name what we each need";
  const needB = draft.partnerB.needed || "slow the conversation down";
  const action = draft.jointRepair || "pause, reflect, and respond with care";

  return `Next time this pattern starts, we will ${action.replace(/^[Tt]o\s+/, "")}, while protecting ${needA.toLowerCase()} and ${needB.toLowerCase()}.`;
}

export function summarizeSession(draft: RepairSessionDraft) {
  const theme = extractConflictTheme(draft);
  const patterns = detectPatterns(draft);

  return {
    theme,
    patterns,
    agreement: draft.agreement || generateRepairAgreement(draft),
    ownershipStatements: [draft.reflectionByA.own, draft.reflectionByB.own].filter(Boolean),
    pauseRecommended: recommendPause(draft),
    summary: `This session focused on ${theme}. The aim is not deciding who is right, but separating impact from intent and helping both partners leave with a workable repair plan.`,
  };
}
