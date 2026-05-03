"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { transactionSchema, type TransactionInput } from "@/lib/validations";

export type TransactionFormInvestmentOption = {
  id: string;
  symbol: string;
  name: string;
};

function toDateInputLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

type Props = {
  investments: TransactionFormInvestmentOption[];
};

export function TransactionForm({ investments }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema) as Resolver<TransactionInput>,
    defaultValues: {
      investmentId: investments[0]?.id ?? "",
      type: "BUY",
      quantity: 1,
      price: 0,
      transactionDate: new Date(),
      notes: "",
      useTransactionPriceAsCurrentPrice: false,
    },
  });

  async function onSubmit(data: TransactionInput) {
    setError(null);
    setFieldErrors({});
    const payload = {
      ...data,
      notes: data.notes?.trim() ? data.notes : undefined,
    };
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as {
      message?: string;
      error?: string;
      issues?: { fieldErrors?: Record<string, string[]> };
    };
    if (!res.ok) {
      if (json.issues?.fieldErrors) {
        setFieldErrors(json.issues.fieldErrors);
      }
      setError(json.message ?? json.error ?? "Could not save transaction");
      return;
    }
    router.push("/transactions");
    router.refresh();
  }

  if (investments.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
        Add an investment first, then you can record trades against it.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-3xl space-y-5 md:space-y-6"
    >
      <div className="space-y-2">
        <Label className="text-sm font-medium md:text-base">Investment</Label>
        <Controller
          name="investmentId"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={(v) => field.onChange(v ?? "")}>
              <SelectTrigger className="h-10 w-full md:h-11" aria-label="Investment">
                <SelectValue placeholder="Select holding">
                  {(value: string | null) => {
                    if (value == null || value === "") return null;
                    const inv = investments.find((i) => i.id === value);
                    return inv ? `${inv.symbol} — ${inv.name}` : value;
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {investments.map((inv) => (
                  <SelectItem key={inv.id} value={inv.id}>
                    {inv.symbol} — {inv.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {(errors.investmentId || fieldErrors.investmentId) && (
          <p className="text-sm text-destructive">
            {errors.investmentId?.message ??
              fieldErrors.investmentId?.[0] ??
              "Invalid investment"}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium md:text-base">Type</Label>
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(v) => field.onChange((v ?? "BUY") as "BUY" | "SELL")}
            >
              <SelectTrigger className="h-10 w-full md:h-11" aria-label="Buy or sell">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BUY">Buy</SelectItem>
                <SelectItem value="SELL">Sell</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {(errors.type || fieldErrors.type) && (
          <p className="text-sm text-destructive">
            {errors.type?.message ?? fieldErrors.type?.[0]}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <div className="space-y-2">
          <Label htmlFor="tx-qty" className="text-sm font-medium md:text-base">
            Quantity
          </Label>
          <Input
            id="tx-qty"
            type="number"
            step="any"
            className="h-10 md:h-11 md:text-base"
            {...register("quantity")}
          />
          {(errors.quantity || fieldErrors.quantity) && (
            <p className="text-sm text-destructive">
              {errors.quantity?.message ?? fieldErrors.quantity?.[0]}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="tx-price" className="text-sm font-medium md:text-base">
            Price
          </Label>
          <Input
            id="tx-price"
            type="number"
            step="any"
            className="h-10 md:h-11 md:text-base"
            {...register("price")}
          />
          {(errors.price || fieldErrors.price) && (
            <p className="text-sm text-destructive">
              {errors.price?.message ?? fieldErrors.price?.[0]}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-border/80 bg-muted/30 px-3 py-3">
        <input
          id="tx-use-price-as-current"
          type="checkbox"
          className="mt-1 size-4 shrink-0 rounded border-input accent-primary"
          {...register("useTransactionPriceAsCurrentPrice")}
        />
        <div className="min-w-0 space-y-0.5">
          <Label htmlFor="tx-use-price-as-current" className="cursor-pointer text-sm font-medium leading-snug">
            Use this transaction price as the latest current price
          </Label>
          <p className="text-xs text-muted-foreground leading-relaxed">
            When checked, updates valuation (<span className="font-medium text-foreground/90">current price</span> only).
            Cost basis still follows buys as before. Unchecked leaves current price unchanged.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tx-date" className="text-sm font-medium md:text-base">
          Transaction date
        </Label>
        <Controller
          name="transactionDate"
          control={control}
          render={({ field }) => (
            <Input
              id="tx-date"
              type="date"
              className="h-10 md:h-11 md:text-base"
              value={field.value instanceof Date ? toDateInputLocal(field.value) : ""}
              onChange={(e) => {
                const v = e.target.value;
                field.onChange(v ? new Date(`${v}T12:00:00`) : new Date());
              }}
            />
          )}
        />
        {(errors.transactionDate || fieldErrors.transactionDate) && (
          <p className="text-sm text-destructive">
            {errors.transactionDate?.message ?? fieldErrors.transactionDate?.[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tx-notes" className="text-sm font-medium md:text-base">
          Notes (optional)
        </Label>
        <Input
          id="tx-notes"
          className="h-10 md:h-11 md:text-base"
          {...register("notes")}
          placeholder="e.g. Dividend reinvestment"
        />
        {(errors.notes || fieldErrors.notes) && (
          <p className="text-sm text-destructive">
            {errors.notes?.message ?? fieldErrors.notes?.[0]}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2 md:pt-4">
        <Button type="submit" size="lg" disabled={isSubmitting} className="min-w-[140px]">
          {isSubmitting ? "Saving…" : "Save transaction"}
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
