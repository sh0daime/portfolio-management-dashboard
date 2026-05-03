"use client";

import { useMemo, useState } from "react";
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
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export type TransactionRow = {
  id: string;
  type: "BUY" | "SELL";
  quantity: number;
  price: number;
  /** ISO date string (RSC → client serialization). */
  transactionDate: string;
  notes: string | null;
  symbol: string;
  assetName: string;
  totalAmount: number;
};

function compareNum(a: number, b: number) {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (!sorted) return <ArrowUpDown className="ml-1 size-3.5 opacity-50" />;
  return sorted === "asc" ? (
    <ArrowUp className="ml-1 size-3.5" />
  ) : (
    <ArrowDown className="ml-1 size-3.5" />
  );
}

const RIGHT_ALIGN = new Set([
  "quantity",
  "price",
  "totalAmount",
]);

export function TransactionsTable({ rows }: { rows: TransactionRow[] }) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "transactionDate", desc: true },
  ]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (typeFilter !== "All" && r.type !== typeFilter) return false;
      if (!q) return true;
      const notes = (r.notes ?? "").toLowerCase();
      return (
        r.symbol.toLowerCase().includes(q) ||
        r.assetName.toLowerCase().includes(q) ||
        notes.includes(q)
      );
    });
  }, [rows, search, typeFilter]);

  const columns = useMemo<ColumnDef<TransactionRow>[]>(
    () => [
      {
        accessorKey: "transactionDate",
        id: "transactionDate",
        header: "Date",
        sortingFn: (a, b) => {
          const ta = new Date(a.original.transactionDate).getTime();
          const tb = new Date(b.original.transactionDate).getTime();
          return compareNum(ta, tb);
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(row.original.transactionDate)}
          </span>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
          <Badge
            variant={row.original.type === "BUY" ? "default" : "secondary"}
            className={
              row.original.type === "BUY"
                ? "bg-emerald-600 hover:bg-emerald-600/90"
                : "bg-amber-600 text-white hover:bg-amber-600/90"
            }
          >
            {row.original.type}
          </Badge>
        ),
        sortingFn: (a, b) => String(a.original.type).localeCompare(String(b.original.type)),
      },
      {
        accessorKey: "symbol",
        header: "Symbol",
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">{row.original.symbol}</span>
        ),
      },
      {
        accessorKey: "assetName",
        header: "Asset name",
        cell: ({ row }) => (
          <span className="max-w-[200px] truncate block">{row.original.assetName}</span>
        ),
      },
      {
        accessorKey: "quantity",
        header: "Quantity",
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.quantity}</span>
        ),
        sortingFn: (a, b, id) => compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => formatCurrency(row.original.price),
        sortingFn: (a, b, id) => compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "totalAmount",
        header: "Total",
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {formatCurrency(row.original.totalAmount)}
          </span>
        ),
        sortingFn: (a, b, id) => compareNum(a.getValue(id) as number, b.getValue(id) as number),
      },
      {
        accessorKey: "notes",
        header: "Notes",
        cell: ({ row }) => (
          <span className="max-w-[160px] truncate text-sm text-muted-foreground">
            {row.original.notes ?? "—"}
          </span>
        ),
        sortingFn: (a, b, id) =>
          String(a.getValue(id) ?? "").localeCompare(String(b.getValue(id) ?? "")),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: filteredRows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No transactions recorded yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-end">
        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-[220px] sm:max-w-md">
          <span className="text-xs font-medium text-muted-foreground">Search</span>
          <Input
            placeholder="Symbol, asset, or notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9"
            aria-label="Search transactions"
          />
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-[180px] sm:max-w-[220px]">
          <span className="text-xs font-medium text-muted-foreground">Side</span>
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v ?? "All")}>
            <SelectTrigger className="h-9 w-full" aria-label="Filter by BUY or SELL">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="BUY">Buy</SelectItem>
              <SelectItem value="SELL">Sell</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto rounded-md border transition-shadow duration-300 ease-out motion-reduce:transition-none hover:shadow-sm">
        <Table className="min-w-[900px]">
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
                      className={cn(RIGHT_ALIGN.has(cell.column.id) && "text-right")}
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
