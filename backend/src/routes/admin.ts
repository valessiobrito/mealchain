import { Router, Request, Response } from "express";
import { prisma } from "../db";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// All admin routes require ADMIN role
router.use(authenticate, authorize("ADMIN"));

// GET /api/admin/stats — Platform-wide stats
router.get("/stats", async (_req: Request, res: Response) => {
  const [
    totalUsers,
    totalRestaurants,
    totalReservations,
    totalTransactions,
    pendingRestaurants,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.restaurant.count(),
    prisma.reservation.count(),
    prisma.transaction.count(),
    prisma.restaurant.count({ where: { status: "PENDING" } }),
  ]);

  const revenueData = await prisma.transaction.aggregate({
    where: { type: "PACKAGE_PURCHASE" },
    _sum: { amount: true },
  });

  const sustainability = await prisma.sustainabilityLog.aggregate({
    _sum: {
      mealsSaved: true,
      wasteReducedKg: true,
      co2SavedKg: true,
    },
  });

  return res.json({
    totalUsers,
    totalRestaurants,
    totalReservations,
    totalTransactions,
    pendingRestaurants,
    totalRevenue: revenueData._sum.amount || 0,
    sustainability: {
      mealsSaved: sustainability._sum.mealsSaved || 0,
      wasteReducedKg: sustainability._sum.wasteReducedKg || 0,
      co2SavedKg: sustainability._sum.co2SavedKg || 0,
    },
  });
});

// GET /api/admin/users — List all users
router.get("/users", async (req: Request, res: Response) => {
  const { role, search } = req.query;
  const where: any = {};
  if (role) where.role = role as string;
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: "insensitive" } },
      { email: { contains: search as string, mode: "insensitive" } },
    ];
  }

  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      walletAddress: true,
      createdAt: true,
      _count: { select: { reservations: true, transactions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return res.json(users);
});

// GET /api/admin/restaurants — List restaurants (with status filter)
router.get("/restaurants", async (req: Request, res: Response) => {
  const { status } = req.query;
  const where: any = {};
  if (status) where.status = status as string;

  const restaurants = await prisma.restaurant.findMany({
    where,
    include: {
      owner: { select: { name: true, email: true } },
      _count: { select: { meals: true, reservations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return res.json(restaurants);
});

// PATCH /api/admin/restaurants/:id/approve — Approve/reject restaurant
router.patch(
  "/restaurants/:id/approve",
  async (req: Request, res: Response) => {
    const { status } = req.body; // "APPROVED" | "REJECTED"
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const restaurant = await prisma.restaurant.update({
      where: { id: req.params.id },
      data: { status },
    });

    await prisma.notification.create({
      data: {
        userId: restaurant.ownerId,
        title:
          status === "APPROVED"
            ? "Restaurant Approved ✅"
            : "Restaurant Rejected ❌",
        message:
          status === "APPROVED"
            ? "Your restaurant is now live on MealChain!"
            : "Your restaurant application was rejected. Contact support for details.",
        type: status === "APPROVED" ? "success" : "warning",
      },
    });

    return res.json(restaurant);
  }
);

// GET /api/admin/transactions — Recent transactions
router.get("/transactions", async (req: Request, res: Response) => {
  const transactions = await prisma.transaction.findMany({
    include: {
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return res.json(transactions);
});

// GET /api/admin/smart-contracts — Mock smart contract status
router.get("/smart-contracts", async (_req: Request, res: Response) => {
  // Mock contract status
  return res.json({
    contracts: [
      {
        name: "MealToken",
        address: "MeaLToKenMoCkMintAddRess1234567890ab",
        network: "devnet",
        status: "active",
        totalSupply: 1000000,
        holders: 150,
        lastDeployed: new Date().toISOString(),
      },
      {
        name: "RewardToken",
        address: "ReWaRdMoCkMintAddRess9876543210zyxwvu",
        network: "devnet",
        status: "active",
        totalSupply: 5000000,
        holders: 280,
        lastDeployed: new Date().toISOString(),
      },
      {
        name: "MealSubscription",
        address: "MeAlChAinMocKProGramID1234567890abcdef",
        network: "devnet",
        status: "active",
        totalSubscriptions: 340,
        activeSubscriptions: 210,
        lastDeployed: new Date().toISOString(),
      },
    ],
  });
});

export default router;
