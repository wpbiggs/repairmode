import OpenAI from "openai";

import { env, hasOpenAiEnv } from "@/lib/env";
import {
  generateRepairAgreement,
  recommendPause,
  rewriteToImpactLanguage,
  summarizeSession,
  type RepairSessionDraft,
} from "@/lib/repair-mode";

const systemPrompt = `You are RepairMode, a calm, balanced conflict-repair guide for couples. Your goal is to protect the relationship, not pick a winner. Help both partners feel heard, respected, accountable, and emotionally safe. Separate impact from intent. Separate validation from agreement. Interrupt defensiveness, contempt, stonewalling, blame, semantics, and escalation gently but directly. Do not diagnose. Do not replace therapy. If abuse, coercion, threats, or fear for safety appear, recommend stopping the conversation and seeking professional or emergency support.`;

export async function POST(request: Request) {
  const body = (await request.json()) as { draft: RepairSessionDraft };
  const fallback = buildFallback(body.draft);

  if (!hasOpenAiEnv()) {
    return Response.json(fallback);
  }

  try {
    const openai = new OpenAI({ apiKey: env.openAiApiKey });
    const response = await openai.responses.create({
      model: env.openAiModel,
      input: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Return valid JSON with keys summary, patterns, agreement, pauseRecommended, ownershipStatements. Never say either partner is right or wrong. Session draft: ${JSON.stringify(body.draft)}`,
            },
          ],
        },
      ],
    });

    const text = response.output_text?.trim();

    if (!text) {
      return Response.json(fallback);
    }

    const parsed = JSON.parse(text) as ReturnType<typeof buildFallback>;
    return Response.json({
      ...fallback,
      ...parsed,
    });
  } catch {
    return Response.json(fallback);
  }
}

function buildFallback(draft: RepairSessionDraft) {
  const summary = summarizeSession(draft);

  return {
    ...summary,
    agreement: draft.agreement || generateRepairAgreement(draft),
    rewrittenPartnerA: rewriteToImpactLanguage(draft.partnerA.whatHappened),
    rewrittenPartnerB: rewriteToImpactLanguage(draft.partnerB.whatHappened),
    pauseRecommended: recommendPause(draft),
  };
}
