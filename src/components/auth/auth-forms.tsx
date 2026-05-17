"use client";

import { useActionState, useMemo, useState } from "react";

import {
  createCoupleAction,
  joinCoupleAction,
  signInDemoAction,
  signInAction,
  signUpAction,
  type AuthFormState,
} from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const initialState: AuthFormState = { success: false, message: "" };

type AuthFormsProps = {
  inviteCode?: string;
  existingInviteCode?: string | null;
  currentUserEmail?: string | null;
  coupleName?: string | null;
  demoEmail?: string | null;
};

export function AuthForms({
  inviteCode,
  existingInviteCode,
  currentUserEmail,
  coupleName,
  demoEmail,
}: AuthFormsProps) {
  const [signInState, signInFormAction, signInPending] = useActionState(signInAction, initialState);
  const [demoState, demoFormAction, demoPending] = useActionState(signInDemoAction, initialState);
  const [signUpState, signUpFormAction, signUpPending] = useActionState(signUpAction, initialState);
  const [coupleState, coupleFormAction, couplePending] = useActionState(createCoupleAction, initialState);
  const [joinState, joinFormAction, joinPending] = useActionState(joinCoupleAction, initialState);
  const [partnerEmail, setPartnerEmail] = useState("");

  const inviteLink = useMemo(() => {
    const baseUrl = typeof window === "undefined" ? "https://repairmode.ai" : window.location.origin;
    const code = coupleState.inviteLink?.split("invite=")[1] ?? existingInviteCode ?? inviteCode ?? "repair-partner-demo";
    return `${baseUrl}/auth?invite=${code}`;
  }, [coupleState.inviteLink, existingInviteCode, inviteCode]);

  return (
    <div className="space-y-5">
      {inviteCode ? (
        <Card className="border-primary/25 bg-primary/5">
          <CardHeader>
            <CardTitle>Partner invite detected</CardTitle>
            <CardDescription>
              Log in or sign up, then join the shared couple space with this invite link.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={joinFormAction} className="space-y-4">
              <input type="hidden" name="inviteCode" value={inviteCode} />
              <p className="text-sm leading-6 text-muted-foreground">
                Invite code: <span className="font-medium text-foreground">{inviteCode}</span>
              </p>
              <Button size="lg" disabled={joinPending}>
                {joinPending ? "Joining..." : "Join couple after login"}
              </Button>
              {joinState.message ? <p className="text-sm leading-6 text-muted-foreground">{joinState.message}</p> : null}
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>Use Supabase email/password auth for the simplest MVP path.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signInFormAction} className="space-y-4">
            <Input name="email" type="email" placeholder="you@example.com" required />
            <Input name="password" type="password" placeholder="Password" required />
            <Button className="w-full" size="lg" disabled={signInPending}>
              {signInPending ? "Signing in..." : "Log in"}
            </Button>
            {signInState.message ? (
              <p className="text-sm leading-6 text-muted-foreground">{signInState.message}</p>
            ) : null}
            <div className="rounded-2xl border border-border bg-background p-4 text-sm leading-6 text-muted-foreground">
              <p className="font-medium text-foreground">Demo login</p>
              <p className="mt-1">
                {demoEmail
                  ? `Configured for ${demoEmail}.`
                  : "Set DEMO_USER_EMAIL and DEMO_USER_PASSWORD in .env.local to enable one-click demo access."}
              </p>
              <Button formAction={demoFormAction} variant="outline" className="mt-3 w-full" disabled={demoPending}>
                {demoPending ? "Signing into demo..." : "Use demo login"}
              </Button>
              {demoState.message ? <p className="mt-2">{demoState.message}</p> : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sign up</CardTitle>
          <CardDescription>Create an account before building your couple profile.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signUpFormAction} className="space-y-4">
            <Input name="email" type="email" placeholder="you@example.com" required />
            <Input name="password" type="password" placeholder="Create a password" required />
            <Button className="w-full" size="lg" disabled={signUpPending}>
              {signUpPending ? "Creating account..." : "Sign up"}
            </Button>
            {signUpState.message ? (
              <p className="text-sm leading-6 text-muted-foreground">{signUpState.message}</p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Couple profile and invite</CardTitle>
          <CardDescription>Create a shared space and invite your partner by email or link.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={coupleFormAction} className="space-y-4">
            <Input name="coupleName" defaultValue={coupleName ?? ""} placeholder="Couple name, e.g. Jordan and Sam" />
            <Input placeholder="Shared intention, e.g. Repair before escalation" />
            <Input
              value={partnerEmail}
              onChange={(event) => setPartnerEmail(event.target.value)}
              type="email"
              placeholder="partner@example.com"
            />
            <div className="rounded-2xl border border-border bg-background p-4 text-sm leading-6 text-muted-foreground">
              <p>
                Signed in as: <span className="font-medium text-foreground">{currentUserEmail || "Log in to continue"}</span>
              </p>
              <p className="mt-2">
                Invite by email: <span className="font-medium text-foreground">{partnerEmail || "partner@example.com"}</span>
              </p>
              <p className="mt-2 break-all">Invite link: {inviteLink}</p>
            </div>
            <Button size="lg" className="w-full" disabled={couplePending}>
              {couplePending ? "Saving..." : "Save couple profile"}
            </Button>
            {coupleState.message ? (
              <p className="text-sm leading-6 text-muted-foreground">{coupleState.message}</p>
            ) : null}
          </form>
        </CardContent>
      </Card>
    </div>
    </div>
  );
}
