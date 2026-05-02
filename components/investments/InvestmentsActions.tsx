"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InvestmentsActions({ investmentId }: { investmentId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!confirm("Delete this investment and its transaction history?")) return;
    setPending(true);
    try {
      const res = await fetch(`/api/investments/${investmentId}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Could not delete");
        return;
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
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
        className="text-destructive"
        onClick={remove}
        disabled={pending}
      >
        Delete
      </Button>
    </div>
  );
}
