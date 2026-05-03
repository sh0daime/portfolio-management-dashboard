"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InvestmentsActions({ investmentId }: { investmentId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error"; message: string } | null>(null);

  async function remove() {
    setFeedback(null);
    setPending(true);
    try {
      const res = await fetch(`/api/investments/${investmentId}`, { method: "DELETE" });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { message?: string };
        setFeedback({ type: "error", message: j.message ?? "Could not delete investment" });
        return;
      }
      setConfirmOpen(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-w-0 w-full max-w-xs flex-col items-end gap-2">
      {feedback && (
        <p
          role="alert"
          className="w-full text-right text-xs font-medium break-words text-destructive"
        >
          {feedback.message}
        </p>
      )}
      {confirmOpen ? (
        <div className="flex min-w-0 w-full max-w-xs flex-col items-end gap-2 rounded-md border border-border bg-muted/40 p-2">
          <p className="w-full text-right text-xs break-words text-muted-foreground">
            Delete this investment and its transactions?
          </p>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setConfirmOpen(false);
                setFeedback(null);
              }}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => void remove()}
              disabled={pending}
            >
              {pending ? "…" : "Delete"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end gap-1">
          <Link
            href={`/investments/${investmentId}/edit`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Edit
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => {
              setFeedback(null);
              setConfirmOpen(true);
            }}
            disabled={pending}
          >
            Delete
          </Button>
        </div>
      )}
    </div>
  );
}
