import { AssetType, PrismaClient, TransactionType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  await prisma.transaction.deleteMany();
  await prisma.investment.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@example.com",
      passwordHash,
    },
  });

  const aapl = await prisma.investment.create({
    data: {
      userId: user.id,
      symbol: "AAPL",
      name: "Apple Inc.",
      assetType: AssetType.STOCK,
      quantity: 20,
      purchasePrice: 150,
      currentPrice: 185,
      purchaseDate: new Date("2024-06-01"),
    },
  });

  const tsla = await prisma.investment.create({
    data: {
      userId: user.id,
      symbol: "TSLA",
      name: "Tesla Inc.",
      assetType: AssetType.STOCK,
      quantity: 8,
      purchasePrice: 210,
      currentPrice: 175,
      purchaseDate: new Date("2024-07-15"),
    },
  });

  const bond = await prisma.investment.create({
    data: {
      userId: user.id,
      symbol: "HKGB10Y",
      name: "Hong Kong Government Bond 10Y",
      assetType: AssetType.BOND,
      quantity: 30,
      purchasePrice: 100,
      currentPrice: 102,
      purchaseDate: new Date("2024-08-01"),
    },
  });

  const vgf = await prisma.investment.create({
    data: {
      userId: user.id,
      symbol: "VGF",
      name: "Vanguard Growth Fund",
      assetType: AssetType.MUTUAL_FUND,
      quantity: 40,
      purchasePrice: 50,
      currentPrice: 57,
      purchaseDate: new Date("2024-09-10"),
    },
  });

  const cash = await prisma.investment.create({
    data: {
      userId: user.id,
      symbol: "CASH",
      name: "Cash Reserve",
      assetType: AssetType.CASH,
      quantity: 1,
      purchasePrice: 2000,
      currentPrice: 2000,
      purchaseDate: new Date("2024-10-01"),
    },
  });

  await prisma.transaction.createMany({
    data: [
      {
        userId: user.id,
        investmentId: aapl.id,
        type: TransactionType.BUY,
        quantity: 20,
        price: 150,
        transactionDate: new Date("2024-06-01"),
        notes: "Open position",
      },
      {
        userId: user.id,
        investmentId: tsla.id,
        type: TransactionType.BUY,
        quantity: 10,
        price: 210,
        transactionDate: new Date("2024-07-10"),
        notes: null,
      },
      {
        userId: user.id,
        investmentId: tsla.id,
        type: TransactionType.SELL,
        quantity: 2,
        price: 175,
        transactionDate: new Date("2024-07-12"),
        notes: "Trim position",
      },
      {
        userId: user.id,
        investmentId: bond.id,
        type: TransactionType.BUY,
        quantity: 30,
        price: 100,
        transactionDate: new Date("2024-08-01"),
        notes: null,
      },
      {
        userId: user.id,
        investmentId: vgf.id,
        type: TransactionType.BUY,
        quantity: 40,
        price: 50,
        transactionDate: new Date("2024-09-10"),
        notes: null,
      },
      {
        userId: user.id,
        investmentId: cash.id,
        type: TransactionType.BUY,
        quantity: 1,
        price: 2000,
        transactionDate: new Date("2024-10-01"),
        notes: "Cash reserve",
      },
    ],
  });

  console.log("Seeded demo user demo@example.com / password123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
