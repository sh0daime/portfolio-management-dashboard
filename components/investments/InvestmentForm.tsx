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
import { createInvestmentSchema, updateInvestmentSchema } from "@/lib/validations";
import type { z } from "zod";

const ASSET_TYPES = ["STOCK", "BOND", "MUTUAL_FUND", "ETF", "CASH"] as const;

function toDateInputLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export type InvestmentFormValues = z.infer<typeof createInvestmentSchema>;

type Props = {
  defaultValues?: Partial<InvestmentFormValues>;
  submitLabel: string;
  method: "POST" | "PUT";
  actionUrl: string;
};

export function InvestmentForm({ defaultValues, submitLabel, method, actionUrl }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const schema = method === "POST" ? createInvestmentSchema : updateInvestmentSchema;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<InvestmentFormValues>({
    resolver: zodResolver(schema) as Resolver<InvestmentFormValues>,
    defaultValues: {
      symbol: "",
      name: "",
      assetType: "STOCK",
      quantity: 1,
      purchasePrice: 0,
      currentPrice: 0,
      purchaseDate: defaultValues?.purchaseDate ?? new Date(),
      ...defaultValues,
    },
  });

  async function onSubmit(data: InvestmentFormValues) {
    setError(null);
    const res = await fetch(actionUrl, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { message?: string };
      setError(j.message ?? "Something went wrong");
      return;
    }
    router.push("/investments");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-3xl space-y-5 md:space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <div className="space-y-2 sm:col-span-1">
          <Label htmlFor="symbol" className="text-sm font-medium md:text-base">
            Symbol
          </Label>
          <Input id="symbol" className="h-10 md:h-11 md:text-base" {...register("symbol")} />
          {errors.symbol && <p className="text-sm text-destructive">{errors.symbol.message}</p>}
        </div>
        <div className="space-y-2 sm:col-span-1">
          <Label htmlFor="name" className="text-sm font-medium md:text-base">
            Name
          </Label>
          <Input id="name" className="h-10 md:h-11 md:text-base" {...register("name")} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-sm font-medium md:text-base">Asset type</Label>
        <Controller
          name="assetType"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="h-10 w-full md:h-11">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                {ASSET_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.assetType && <p className="text-sm text-destructive">{errors.assetType.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
        <div className="space-y-2">
          <Label htmlFor="quantity" className="text-sm font-medium md:text-base">
            Quantity
          </Label>
          <Input
            id="quantity"
            type="number"
            step="any"
            className="h-10 md:h-11 md:text-base"
            {...register("quantity")}
          />
          {errors.quantity && (
            <p className="text-sm text-destructive">{errors.quantity.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="purchasePrice" className="text-sm font-medium md:text-base">
            Purchase price
          </Label>
          <Input
            id="purchasePrice"
            type="number"
            step="any"
            className="h-10 md:h-11 md:text-base"
            {...register("purchasePrice")}
          />
          {errors.purchasePrice && (
            <p className="text-sm text-destructive">{errors.purchasePrice.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="currentPrice" className="text-sm font-medium md:text-base">
            Current price
          </Label>
          <Input
            id="currentPrice"
            type="number"
            step="any"
            className="h-10 md:h-11 md:text-base"
            {...register("currentPrice")}
          />
          {errors.currentPrice && (
            <p className="text-sm text-destructive">{errors.currentPrice.message}</p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="purchaseDate" className="text-sm font-medium md:text-base">
          Purchase date
        </Label>
        <Controller
          name="purchaseDate"
          control={control}
          render={({ field }) => (
            <Input
              id="purchaseDate"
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
        {errors.purchaseDate && (
          <p className="text-sm text-destructive">{errors.purchaseDate.message}</p>
        )}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3 pt-2 md:pt-4">
        <Button type="submit" size="lg" disabled={isSubmitting} className="min-w-[140px]">
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
