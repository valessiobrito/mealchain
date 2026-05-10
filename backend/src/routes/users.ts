import { Router, Request, Response } from "express";
import { prisma } from "../db";
import { authenticate } from "../middleware/auth";

const router = Router();

// GET /api/users/profile — Get own profile
router.get("/profile", authenticate, async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    include: {
      rewards: true,
      nutritionProfile: true,
      mealPackages: { where: { active: true } },
      sustainabilityLog: { orderBy: { date: "desc" }, take: 30 },
    },
  });

  if (!user) return res.status(404).json({ error: "Not found" });

  const { passwordHash, ...safeUser } = user;
  return res.json(safeUser);
});

// PATCH /api/users/profile — Update profile
router.patch("/profile", authenticate, async (req: Request, res: Response) => {
  const { name, avatarUrl, walletAddress } = req.body;

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: { name, avatarUrl, walletAddress },
  });

  const { passwordHash, ...safeUser } = user;
  return res.json(safeUser);
});

// GET /api/users/nutrition — Get nutrition profile
router.get(
  "/nutrition",
  authenticate,
  async (req: Request, res: Response) => {
    const profile = await prisma.nutritionProfile.findUnique({
      where: { userId: req.user!.id },
    });
    return res.json(profile);
  }
);

// PATCH /api/users/nutrition — Update nutrition goals
router.patch(
  "/nutrition",
  authenticate,
  async (req: Request, res: Response) => {
    const {
      dailyCalorieGoal,
      dailyProteinGoal,
      dailyCarbsGoal,
      dailyFatGoal,
      dietaryPreferences,
      allergies,
    } = req.body;

    const profile = await prisma.nutritionProfile.update({
      where: { userId: req.user!.id },
      data: {
        dailyCalorieGoal,
        dailyProteinGoal,
        dailyCarbsGoal,
        dailyFatGoal,
        dietaryPreferences,
        allergies,
      },
    });

    return res.json(profile);
  }
);

// GET /api/users/rewards — Get reward info
router.get("/rewards", authenticate, async (req: Request, res: Response) => {
  const reward = await prisma.reward.findFirst({
    where: { userId: req.user!.id },
  });
  return res.json(reward);
});

// GET /api/users/notifications — Get notifications
router.get(
  "/notifications",
  authenticate,
  async (req: Request, res: Response) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return res.json(notifications);
  }
);

// PATCH /api/users/notifications/:id/read — Mark notification as read
router.patch(
  "/notifications/:id/read",
  authenticate,
  async (req: Request, res: Response) => {
    await prisma.notification.update({
      where: { id: req.params.id },
      data: { read: true },
    });
    return res.json({ success: true });
  }
);

// GET /api/users/sustainability — Get sustainability log
router.get(
  "/sustainability",
  authenticate,
  async (req: Request, res: Response) => {
    const logs = await prisma.sustainabilityLog.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: "desc" },
      take: 90,
    });

    const totals = logs.reduce(
      (acc, log) => ({
        mealsSaved: acc.mealsSaved + log.mealsSaved,
        wasteReducedKg: acc.wasteReducedKg + log.wasteReducedKg,
        co2SavedKg: acc.co2SavedKg + log.co2SavedKg,
      }),
      { mealsSaved: 0, wasteReducedKg: 0, co2SavedKg: 0 }
    );

    return res.json({ logs, totals });
  }
);

export default router;
