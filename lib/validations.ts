import { z } from "zod";

const assetTypeSchema = z.enum(["STOCK", "BOND", "MUTUAL_FUND", "ETF", "CASH"]);
const transactionTypeSchema = z.enum(["BUY", "SELL"]);

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const investmentCommonSchema = z.object({
  symbol: z.string().min(1, "Symbol is required"),
  name: z.string().min(1, "Name is required"),
  assetType: assetTypeSchema,
  purchasePrice: z.coerce.number().nonnegative("Purchase price must be non-negative"),
  currentPrice: z.coerce.number().nonnegative("Current price must be non-negative"),
  purchaseDate: z.coerce.date(),
});

export const createInvestmentSchema = investmentCommonSchema.extend({
  quantity: z.coerce.number().positive("Quantity must be greater than 0"),
});

export const updateInvestmentSchema = investmentCommonSchema.extend({
  quantity: z.coerce.number().nonnegative("Quantity cannot be negative"),
});

/** @deprecated Use createInvestmentSchema; kept as alias for existing imports. */
export const investmentSchema = createInvestmentSchema;

export const transactionSchema = z.object({
  investmentId: z.string().min(1),
  type: transactionTypeSchema,
  quantity: z.coerce.number().positive("Quantity must be positive"),
  price: z.coerce.number().nonnegative("Price must be non-negative"),
  transactionDate: z.coerce.date(),
  notes: z.string().optional(),
  /** When true, set investment `currentPrice` to this transaction's `price` after the trade. */
  useTransactionPriceAsCurrentPrice: z.boolean().optional().default(false),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
});

export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type InvestmentInput = z.infer<typeof createInvestmentSchema>;
export type UpdateInvestmentInput = z.infer<typeof updateInvestmentSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type PasswordUpdateInput = z.infer<typeof passwordUpdateSchema>;
