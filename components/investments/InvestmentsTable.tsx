"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type ColumnDef,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatPercent } from "@/lib/format";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { InvestmentsActions } from "@/components/investments/InvestmentsActions";

export const ASSET_TYPE_VALUES = [
  "STOCK",
  "BOND",
  "MUTUAL_FUND",
  "ETF",
  "CASH",
] as const;

export type ClientAssetType = (typeof ASSET_TYPE_VALUES)[number];

export type InvestmentsTableInvestment = {
  id: string;
  userId: string;
  symbol: string;
  name: string;
  assetType: ClientAssetType;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  /** ISO strings — serialized on the server before passing into this client component */
  purchaseDate: string;
  createdAt: string;
  updatedAt: string;
};

export type InvestmentTableRow = InvestmentsTableInvestment & {
  currentValue: number;
  gainLoss: number;
  returnPercent: number;
};

function compareNum(a: number, b: number) {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

function typeBadgeVariant(t: ClientAssetType) {
  switch (t) {
    case "STOCK":
      return "default";
    case "BOND":
      return "secondary";
    case "MUTUAL_FUND":
      return "outline";
    default:
      return "outline";
  }
}

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (!sorted) return <ArrowUpDown className="ml-1 size-3.5 opacity-50" />;
  return sorted === "asc" ? (
    <ArrowUp className="ml-1 size-3.5" />
  ) : (
    <ArrowDown className="ml-1 size-3.5" />
  );
}

const ASSET_TYPES = [...ASSET_TYPE_VALUES];

const INVESTMENT_RIGHT_ALIGN_COLS = new Set([
  "quantity",
  "purchasePrice",
  "currentPrice",
  "currentValue",
  "gainLoss",
  "returnPercent",
  "actions",
]);

export function InvestmentsTable({ investments }: { investments: InvestmentsTableInvestment[] }) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "currentValue", desc: true }]);
  const [search, setSearch] = useState("");
  const [assetFilter, setAssetFilter] = useState<string>("All");

  const rows = useMemo<InvestmentTableRow[]>(() => {
    return investments.map((inv) => {
      const m = calculateInvestmentMetrics(inv);
      return { ...inv, currentValue: m.currentValue, gainLoss: m.gainLoss, returnPercent: m.returnPercent };
    });
  }, [investments]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (assetFilter !== "All" && r.assetType !== assetFilter) return false;
      if (!q) return true;
      return r.symbol.toLowerCase().includes(q) || r.name.toLowerCase().includes(q);
    });
  }, [rows, search, assetFilter]);

  const columns = useMemo<ColumnDef<InvestmentTableRow>[]>(() => {
    return [
      {
        accessorKey: "symbol",
        header: "Symbol",
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">{row.original.symbol}</span>
        ),
      },
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="max-w-[180px] truncate block">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "assetType",
        header: "Asset type",
        cell: ({ row }) => (
          <Badge variant={typeBadgeVariant(row.original.assetType)} className="text-[10px] uppercase">
            {row.original.assetType.replace(/_/g, " ")}
          </Badge>
        ),
        sortingFn: (a, b, id) =>
          String(a.getValue(id)).localeCompare(String(b.getValue(id))),
      },
      {
        accessorKey: "quantity",
        header: "Qty",
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.quantity}</span>
        ),
        sortingFn: (a, b, id) =>
          compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "purchasePrice",
        header: "Purchase",
        cell: ({ row }) => formatCurrency(row.original.purchasePrice),
        sortingFn: (a, b, id) =>
          compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "currentPrice",
        header: "Current",
        cell: ({ row }) => formatCurrency(row.original.currentPrice),
        sortingFn: (a, b, id) =>
          compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "currentValue",
        header: "Value",
        cell: ({ row }) => formatCurrency(row.original.currentValue),
        sortingFn: (a, b, id) =>
          compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "gainLoss",
        header: "Gain / loss",
        cell: ({ row }) => {
          const pos = row.original.gainLoss >= 0;
          return (
            <span
              className={cn(
                "tabular-nums font-medium",
                pos ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
              )}
            >
              {pos ? "+" : ""}
              {formatCurrency(row.original.gainLoss)}
            </span>
          );
        },
        sortingFn: (a, b, id) =>
          compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "returnPercent",
        header: "Return",
        cell: ({ row }) => {
          const pos = row.original.returnPercent >= 0;
          return (
            <span
              className={cn(
                "tabular-nums",
                pos ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
              )}
            >
              {pos ? "+" : ""}
              {formatPercent(row.original.returnPercent)}
            </span>
          );
        },
        sortingFn: (a, b, id) =>
          compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <InvestmentsActions investmentId={row.original.id} />
          </div>
        ),
      },
    ];
  }, []);

  const table = useReactTable({
    data: filteredRows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (investments.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No investments yet.{" "}
        <Link href="/investments/new" className="font-medium text-primary underline-offset-4 hover:underline">
          Add your first holding
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end">
        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-[220px] sm:max-w-md">
          <span className="text-xs font-medium text-muted-foreground">Search</span>
          <Input
            placeholder="Symbol or name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9"
            aria-label="Search investments by symbol or name"
          />
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-[200px] sm:max-w-[240px]">
          <span className="text-xs font-medium text-muted-foreground">Asset type</span>
          <Select value={assetFilter} onValueChange={(v) => setAssetFilter(v ?? "All")}>
            <SelectTrigger className="h-9 w-full" aria-label="Filter by asset type">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All types</SelectItem>
              {ASSET_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto rounded-md border transition-shadow duration-300 ease-out motion-reduce:transition-none hover:shadow-sm">
        <Table className="min-w-[960px]">
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <TableHead key={header.id} className="whitespace-nowrap">
                      {header.isPlaceholder ? null : canSort ? (
                        <Button
                          variant="ghost"
                          className="-ml-3 h-8 px-3 font-medium"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <SortIcon sorted={sorted} />
                        </Button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No rows match your filters.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        INVESTMENT_RIGHT_ALIGN_COLS.has(cell.column.id) && "text-right",
                        cell.column.id === "actions" && "whitespace-normal min-w-0",
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
