"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const DURATION = 60;

export function BreathingTimer() {
  const [remaining, setRemaining] = useState(DURATION);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          setRunning(false);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <div className="rounded-3xl border border-border bg-background/80 p-5">
      <p className="text-sm font-medium text-muted-foreground">60-second breathing timer</p>
      <div className="mt-3 text-5xl font-semibold tabular-nums">{remaining}s</div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button size="sm" onClick={() => setRunning(true)} disabled={running || remaining === 0}>
          Start
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setRunning(false)}>
          Pause
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setRunning(false);
            setRemaining(DURATION);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
