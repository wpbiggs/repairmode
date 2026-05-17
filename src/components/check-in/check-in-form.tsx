"use client";

import { useActionState } from "react";

import { saveDailyCheckInAction, type CheckInState } from "@/app/check-in/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const initialState: CheckInState = { success: false, message: "" };

const prompts = [
  { label: "One thing I appreciated about you yesterday was...", name: "appreciated" },
  { label: "One thing I need today is...", name: "needToday" },
  { label: "One way I can love you well today is...", name: "loveWellToday" },
  { label: "One thing I want us to protect today is...", name: "protectToday" },
];

export function CheckInForm({ canSave }: { canSave: boolean }) {
  const [state, formAction, pending] = useActionState(saveDailyCheckInAction, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today&apos;s check-in</CardTitle>
        <CardDescription>Use this before stress has a chance to harden into a pattern.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form action={formAction} className="space-y-5">
          {prompts.map((prompt) => (
            <label key={prompt.name} className="block space-y-3">
              <span className="block text-sm font-medium leading-6">{prompt.label}</span>
              <Textarea name={prompt.name} placeholder="Write a short, grounded answer..." />
            </label>
          ))}
          <Button size="lg" className="w-full sm:w-auto" disabled={!canSave || pending}>
            {pending ? "Saving..." : "Save check-in"}
          </Button>
          {!canSave ? (
            <p className="text-sm leading-6 text-muted-foreground">
              Log in and create your couple profile before saving check-ins.
            </p>
          ) : null}
          {state.message ? <p className="text-sm leading-6 text-muted-foreground">{state.message}</p> : null}
        </form>
      </CardContent>
    </Card>
  );
}
