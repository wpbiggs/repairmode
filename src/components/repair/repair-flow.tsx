"use client";

import { useMemo, useState } from "react";

import { BreathingTimer } from "@/components/repair/breathing-timer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  emptyDraft,
  generateRepairAgreement,
  summarizeSession,
  type PartnerReflection,
  type PartnerShare,
  type RepairSessionDraft,
} from "@/lib/repair-mode";

type CoachResponse = {
  summary: string;
  patterns: string[];
  agreement: string;
  pauseRecommended: boolean;
  ownershipStatements: string[];
};

type ScreenConfig = {
  title: string;
  description: string;
  render: (args: {
    draft: RepairSessionDraft;
    updateShare: (key: "partnerA" | "partnerB", field: keyof PartnerShare, value: string) => void;
    updateReflection: (
      key: "reflectionByA" | "reflectionByB",
      field: keyof PartnerReflection,
      value: string,
    ) => void;
    updateDraft: <K extends keyof RepairSessionDraft>(field: K, value: RepairSessionDraft[K]) => void;
  }) => React.ReactNode;
};

export function RepairFlow() {
  const [draft, setDraft] = useState<RepairSessionDraft>(emptyDraft);
  const [screenIndex, setScreenIndex] = useState(0);
  const [result, setResult] = useState<CoachResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string>("");

  const updateDraft = <K extends keyof RepairSessionDraft>(field: K, value: RepairSessionDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const updateShare = (key: "partnerA" | "partnerB", field: keyof PartnerShare, value: string) => {
    setDraft((current) => ({
      ...current,
      [key]: {
        ...current[key],
        [field]: value,
      },
    }));
  };

  const updateReflection = (
    key: "reflectionByA" | "reflectionByB",
    field: keyof PartnerReflection,
    value: string,
  ) => {
    setDraft((current) => ({
      ...current,
      [key]: {
        ...current[key],
        [field]: value,
      },
    }));
  };

  const screens = useMemo<ScreenConfig[]>(() => {
    const textarea = (label: string, value: string, onChange: (value: string) => void, placeholder: string) => (
      <label className="block space-y-3">
        <span className="block text-lg font-medium leading-7">{label}</span>
        <Textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      </label>
    );

    return [
      {
        title: "Step 1: Pause and regulate",
        description: "Ask whether both partners are calm enough to continue. If not, make a pause agreement with a return time.",
        render: ({ draft, updateDraft }) => (
          <div className="space-y-6">
            <BreathingTimer />
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Partner A", field: "calmEnoughA" as const },
                { label: "Partner B", field: "calmEnoughB" as const },
              ].map((item) => (
                <div key={item.field} className="rounded-3xl border border-border bg-background/80 p-5">
                  <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                  <p className="mt-2 text-lg font-semibold">Are you calm enough to continue?</p>
                  <div className="mt-4 flex gap-3">
                    <Button
                      type="button"
                      variant={draft[item.field] === true ? "default" : "secondary"}
                      onClick={() => updateDraft(item.field, true)}
                    >
                      Yes
                    </Button>
                    <Button
                      type="button"
                      variant={draft[item.field] === false ? "default" : "secondary"}
                      onClick={() => updateDraft(item.field, false)}
                    >
                      No
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            {(draft.calmEnoughA === false || draft.calmEnoughB === false) ? (
              <label className="block space-y-3">
                <span className="block text-lg font-medium leading-7">Pause agreement return time</span>
                <Input
                  value={draft.pauseReturnTime}
                  onChange={(event) => updateDraft("pauseReturnTime", event.target.value)}
                  placeholder="We will come back at 7:30 PM after a walk and water."
                />
              </label>
            ) : null}
          </div>
        ),
      },
      {
        title: "Step 2: Partner A shares",
        description: "What happened?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What happened?",
            draft.partnerA.whatHappened,
            (value) => updateShare("partnerA", "whatHappened", value),
            "Describe the moment without deciding who is right.",
          ),
      },
      {
        title: "Step 2: Partner A shares",
        description: "What did I feel?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What did I feel?",
            draft.partnerA.felt,
            (value) => updateShare("partnerA", "felt", value),
            "Name the feelings underneath the reaction.",
          ),
      },
      {
        title: "Step 2: Partner A shares",
        description: "What did I need?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What did I need?",
            draft.partnerA.needed,
            (value) => updateShare("partnerA", "needed", value),
            "Clarity, reassurance, responsiveness, gentleness...",
          ),
      },
      {
        title: "Step 2: Partner A shares",
        description: "What repair am I asking for?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What repair am I asking for?",
            draft.partnerA.repairAsk,
            (value) => updateShare("partnerA", "repairAsk", value),
            "Ask for one specific repair.",
          ),
      },
      {
        title: "Step 3: Partner B reflects",
        description: "What I hear you saying is...",
        render: ({ draft, updateReflection }) =>
          textarea(
            "What I hear you saying is...",
            draft.reflectionByB.heard,
            (value) => updateReflection("reflectionByB", "heard", value),
            "Reflect back the meaning, not just the facts.",
          ),
      },
      {
        title: "Step 3: Partner B reflects",
        description: "I can understand why that felt...",
        render: ({ draft, updateReflection }) =>
          textarea(
            "I can understand why that felt...",
            draft.reflectionByB.understand,
            (value) => updateReflection("reflectionByB", "understand", value),
            "Validate impact without forcing agreement.",
          ),
      },
      {
        title: "Step 3: Partner B reflects",
        description: "One thing I can own is...",
        render: ({ draft, updateReflection }) =>
          textarea(
            "One thing I can own is...",
            draft.reflectionByB.own,
            (value) => updateReflection("reflectionByB", "own", value),
            "Name one accountable step without self-attack.",
          ),
      },
      {
        title: "Step 4: Partner B shares",
        description: "What happened?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What happened?",
            draft.partnerB.whatHappened,
            (value) => updateShare("partnerB", "whatHappened", value),
            "Describe your experience of the same moment.",
          ),
      },
      {
        title: "Step 4: Partner B shares",
        description: "What did I feel?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What did I feel?",
            draft.partnerB.felt,
            (value) => updateShare("partnerB", "felt", value),
            "Name the feelings underneath the reaction.",
          ),
      },
      {
        title: "Step 4: Partner B shares",
        description: "What did I need?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What did I need?",
            draft.partnerB.needed,
            (value) => updateShare("partnerB", "needed", value),
            "Clarity, reassurance, responsiveness, gentleness...",
          ),
      },
      {
        title: "Step 4: Partner B shares",
        description: "What repair am I asking for?",
        render: ({ draft, updateShare }) =>
          textarea(
            "What repair am I asking for?",
            draft.partnerB.repairAsk,
            (value) => updateShare("partnerB", "repairAsk", value),
            "Ask for one specific repair.",
          ),
      },
      {
        title: "Step 5: Partner A reflects",
        description: "What I hear you saying is...",
        render: ({ draft, updateReflection }) =>
          textarea(
            "What I hear you saying is...",
            draft.reflectionByA.heard,
            (value) => updateReflection("reflectionByA", "heard", value),
            "Reflect back the meaning, not just the facts.",
          ),
      },
      {
        title: "Step 5: Partner A reflects",
        description: "I can understand why that felt...",
        render: ({ draft, updateReflection }) =>
          textarea(
            "I can understand why that felt...",
            draft.reflectionByA.understand,
            (value) => updateReflection("reflectionByA", "understand", value),
            "Validate impact without forcing agreement.",
          ),
      },
      {
        title: "Step 5: Partner A reflects",
        description: "One thing I can own is...",
        render: ({ draft, updateReflection }) =>
          textarea(
            "One thing I can own is...",
            draft.reflectionByA.own,
            (value) => updateReflection("reflectionByA", "own", value),
            "Name one accountable step without self-attack.",
          ),
      },
      {
        title: "Step 6: Joint repair",
        description: "What do we each need to do differently next time?",
        render: ({ draft, updateDraft }) =>
          textarea(
            "What do we each need to do differently next time?",
            draft.jointRepair,
            (value) => updateDraft("jointRepair", value),
            "Keep it concrete and mutual.",
          ),
      },
      {
        title: "Step 7: Agreement",
        description: "Generate a concise agreement beginning with the RepairMode phrase.",
        render: ({ draft, updateDraft }) => (
          <div className="space-y-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => updateDraft("agreement", generateRepairAgreement(draft))}
            >
              Draft agreement
            </Button>
            <Textarea
              value={draft.agreement}
              onChange={(event) => updateDraft("agreement", event.target.value)}
              placeholder="Next time this pattern starts, we will..."
            />
          </div>
        ),
      },
    ];
  }, []);

  const current = screens[screenIndex];
  const progress = ((screenIndex + 1) / screens.length) * 100;
  const localSummary = summarizeSession(draft);

  async function handleFinish() {
    setIsSubmitting(true);
    setResult(null);
    setSaveMessage("");

    let coachResult: CoachResponse = localSummary;

    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ draft }),
      });

      if (!response.ok) {
        throw new Error("Unable to generate AI guidance.");
      }

      const data = (await response.json()) as CoachResponse;
      coachResult = data;
      setResult(data);

      if (!draft.agreement && data.agreement) {
        updateDraft("agreement", data.agreement);
      }
    } catch {
      setResult(localSummary);
    }

    try {
      const saveResponse = await fetch("/api/repair-sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ draft, coach: coachResult }),
      });

      if (saveResponse.ok) {
        setSaveMessage("Repair session saved to Supabase.");
      } else if (saveResponse.status === 401) {
        setSaveMessage("Log in and create a couple profile to save this session.");
      } else {
        setSaveMessage("The summary was generated, but the session could not be saved.");
      }
    } catch {
      setSaveMessage("The summary was generated, but the session could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3">
        <Badge>Repair Mode</Badge>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">A guided repair conversation, one prompt per screen.</h1>
        <p className="text-lg leading-8 text-muted-foreground">
          RepairMode does not decide who is right or wrong. It slows things down enough for reflection, validation, ownership, and a workable agreement.
        </p>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>{current.title}</CardTitle>
              <CardDescription>{current.description}</CardDescription>
            </div>
            <span className="text-sm text-muted-foreground">
              {screenIndex + 1} / {screens.length}
            </span>
          </div>
          <Progress value={progress} />
        </CardHeader>
        <CardContent className="space-y-6">
          {current.render({ draft, updateShare, updateReflection, updateDraft })}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setScreenIndex((value) => Math.max(0, value - 1))}
              disabled={screenIndex === 0}
            >
              Back
            </Button>

            {screenIndex < screens.length - 1 ? (
              <Button type="button" size="lg" onClick={() => setScreenIndex((value) => value + 1)}>
                Continue
              </Button>
            ) : (
              <Button type="button" size="lg" onClick={handleFinish} disabled={isSubmitting}>
                {isSubmitting ? "Generating guidance..." : "Complete Repair Mode"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live session summary</CardTitle>
          <CardDescription>Server-side AI will refine this when available. Until then, the MVP uses a balanced local fallback.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>{(result ?? localSummary).summary}</p>
          <p>
            <span className="font-semibold text-foreground">Patterns:</span>{" "}
            {(result ?? localSummary).patterns.length
              ? (result ?? localSummary).patterns.join(", ")
              : "No clear recurring pattern detected yet."}
          </p>
          <p>
            <span className="font-semibold text-foreground">Agreement:</span> {(result ?? localSummary).agreement}
          </p>
          <p>
            <span className="font-semibold text-foreground">Pause recommendation:</span>{" "}
            {(result ?? localSummary).pauseRecommended
              ? "Pause and regulate before continuing."
              : "Conversation appears calm enough to continue."}
          </p>
          {saveMessage ? <p>{saveMessage}</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
