import { z } from "zod";

const assetTypeSchema = z.enum(["STOCK", "BOND", "MUTUAL_FUND", "ETF", "CASH"]);
const transactionTypeSchema = z.enum(["BUY", "SELL"]);

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const investmentSchema = z.object({
  symbol: z.string().min(1, "Symbol is required"),
  name: z.string().min(1, "Name is required"),
  assetType: assetTypeSchema,
  quantity: z.coerce.number().positive("Quantity must be positive"),
  purchasePrice: z.coerce.number().nonnegative("Purchase price must be non-negative"),
  currentPrice: z.coerce.number().nonnegative("Current price must be non-negative"),
  purchaseDate: z.coerce.date(),
});

export const transactionSchema = z.object({
  investmentId: z.string().min(1),
  type: transactionTypeSchema,
  quantity: z.coerce.number().positive("Quantity must be positive"),
  price: z.coerce.number().nonnegative("Price must be non-negative"),
  transactionDate: z.coerce.date(),
  notes: z.string().optional(),
});

export type InvestmentInput = z.infer<typeof investmentSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
