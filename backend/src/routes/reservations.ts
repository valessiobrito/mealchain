import { Router, Request, Response } from "express";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "../db";
import { authenticate, authorize } from "../middleware/auth";
import { config } from "../config";

const router = Router();

const createReservationSchema = z.object({
  restaurantId: z.string().uuid(),
  mealId: z.string().uuid(),
  timeSlotId: z.string().uuid(),
  mealPackageId: z.string().uuid().optional(),
  date: z.string().datetime(),
});

// POST /api/reservations — Create a reservation
router.post(
  "/",
  authenticate,
  authorize("CUSTOMER"),
  async (req: Request, res: Response) => {
    try {
      const data = createReservationSchema.parse(req.body);

      // Validate meal package has remaining meals
      if (data.mealPackageId) {
        const pkg = await prisma.mealPackage.findUnique({
          where: { id: data.mealPackageId },
        });
        if (!pkg || pkg.userId !== req.user!.id || pkg.mealsRemaining < 1) {
          return res
            .status(400)
            .json({ error: "Invalid or exhausted meal package" });
        }
      }

      // Check time slot capacity
      const slot = await prisma.timeSlot.findUnique({
        where: { id: data.timeSlotId },
      });
      if (!slot || slot.reservedCount >= slot.maxCapacity) {
        return res.status(400).json({ error: "Time slot is full" });
      }

      const qrCode = `MEALCHAIN-${uuidv4().toUpperCase().slice(0, 12)}`;

      const reservation = await prisma.reservation.create({
        data: {
          userId: req.user!.id,
          restaurantId: data.restaurantId,
          mealId: data.mealId,
          timeSlotId: data.timeSlotId,
          mealPackageId: data.mealPackageId,
          date: new Date(data.date),
          qrCode,
        },
        include: {
          meal: true,
          restaurant: { select: { name: true, address: true } },
        },
      });

      // Update slot count
      await prisma.timeSlot.update({
        where: { id: data.timeSlotId },
        data: { reservedCount: { increment: 1 } },
      });

      // Deduct from meal package
      if (data.mealPackageId) {
        await prisma.mealPackage.update({
          where: { id: data.mealPackageId },
          data: { mealsRemaining: { decrement: 1 } },
        });
      }

      // Create notification
      await prisma.notification.create({
        data: {
          userId: req.user!.id,
          title: "Reservation Confirmed",
          message: `Your ${reservation.meal.name} at ${reservation.restaurant.name} is scheduled!`,
          type: "success",
        },
      });

      return res.status(201).json(reservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Create reservation error:", error);
      return res.status(500).json({ error: "Failed to create reservation" });
    }
  }
);

// GET /api/reservations — Get user's reservations
router.get(
  "/",
  authenticate,
  async (req: Request, res: Response) => {
    const { status, upcoming } = req.query;

    const where: any = { userId: req.user!.id };
    if (status) where.status = status as string;
    if (upcoming === "true") {
      where.date = { gte: new Date() };
      where.status = { in: ["SCHEDULED", "CONFIRMED"] };
    }

    const reservations = await prisma.reservation.findMany({
      where,
      include: {
        meal: true,
        restaurant: { select: { name: true, address: true, imageUrl: true } },
        timeSlot: true,
      },
      orderBy: { date: "asc" },
    });

    return res.json(reservations);
  }
);

// GET /api/reservations/:id
router.get("/:id", authenticate, async (req: Request, res: Response) => {
  const reservation = await prisma.reservation.findUnique({
    where: { id: req.params.id },
    include: {
      meal: true,
      restaurant: { select: { name: true, address: true } },
      timeSlot: true,
    },
  });

  if (!reservation || reservation.userId !== req.user!.id) {
    return res.status(404).json({ error: "Reservation not found" });
  }

  return res.json(reservation);
});

// POST /api/reservations/:id/redeem — Redeem via QR (restaurant or admin)
router.post(
  "/:id/redeem",
  authenticate,
  authorize("RESTAURANT", "ADMIN"),
  async (req: Request, res: Response) => {
    const reservation = await prisma.reservation.findUnique({
      where: { id: req.params.id },
      include: { meal: true },
    });

    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    if (reservation.status === "COMPLETED") {
      return res.status(400).json({ error: "Already redeemed" });
    }

    if (reservation.status === "CANCELLED") {
      return res.status(400).json({ error: "Reservation was cancelled" });
    }

    const updated = await prisma.reservation.update({
      where: { id: req.params.id },
      data: {
        status: "COMPLETED",
        redeemedAt: new Date(),
      },
    });

    // Award reward points
    await prisma.reward.updateMany({
      where: { userId: reservation.userId },
      data: {
        points: { increment: config.sustainability.rewardPointsPerMeal },
        totalEarned: { increment: config.sustainability.rewardPointsPerMeal },
      },
    });

    // Update reward tier
    const reward = await prisma.reward.findFirst({
      where: { userId: reservation.userId },
    });
    if (reward) {
      let tier = "bronze";
      if (reward.totalEarned >= 1000) tier = "platinum";
      else if (reward.totalEarned >= 500) tier = "gold";
      else if (reward.totalEarned >= 200) tier = "silver";

      await prisma.reward.update({
        where: { id: reward.id },
        data: { tier },
      });
    }

    // Create transaction record
    await prisma.transaction.create({
      data: {
        userId: reservation.userId,
        reservationId: reservation.id,
        type: "MEAL_REDEMPTION",
        amount: reservation.meal.price,
        tokenAmount: config.sustainability.rewardPointsPerMeal,
        tokenType: "REWARD_TOKEN",
        description: `Redeemed ${reservation.meal.name}`,
      },
    });

    // Log sustainability
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await prisma.sustainabilityLog.upsert({
      where: {
        id: `${reservation.userId}-${today.toISOString().split("T")[0]}`,
      },
      update: {
        mealsSaved: { increment: 1 },
        wasteReducedKg: { increment: config.sustainability.wastePerMealKg },
        co2SavedKg: { increment: config.sustainability.co2PerMealKg },
      },
      create: {
        id: `${reservation.userId}-${today.toISOString().split("T")[0]}`,
        userId: reservation.userId,
        mealsSaved: 1,
        wasteReducedKg: config.sustainability.wastePerMealKg,
        co2SavedKg: config.sustainability.co2PerMealKg,
        date: today,
      },
    });

    // Update restaurant stats
    await prisma.restaurant.update({
      where: { id: reservation.restaurantId },
      data: {
        totalMealsSaved: { increment: 1 },
        totalWasteReducedKg: { increment: config.sustainability.wastePerMealKg },
      },
    });

    // Send notification
    await prisma.notification.create({
      data: {
        userId: reservation.userId,
        title: "Meal Redeemed! 🌱",
        message: `You earned ${config.sustainability.rewardPointsPerMeal} points and saved ${config.sustainability.co2PerMealKg}kg CO₂!`,
        type: "reward",
      },
    });

    return res.json(updated);
  }
);

// PATCH /api/reservations/:id/cancel
router.patch(
  "/:id/cancel",
  authenticate,
  async (req: Request, res: Response) => {
    const reservation = await prisma.reservation.findUnique({
      where: { id: req.params.id },
    });

    if (!reservation || reservation.userId !== req.user!.id) {
      return res.status(404).json({ error: "Reservation not found" });
    }

    if (reservation.status !== "SCHEDULED") {
      return res.status(400).json({ error: "Can only cancel scheduled reservations" });
    }

    const updated = await prisma.reservation.update({
      where: { id: req.params.id },
      data: { status: "CANCELLED" },
    });

    // Restore slot count
    await prisma.timeSlot.update({
      where: { id: reservation.timeSlotId },
      data: { reservedCount: { decrement: 1 } },
    });

    // Restore package meal if applicable
    if (reservation.mealPackageId) {
      await prisma.mealPackage.update({
        where: { id: reservation.mealPackageId },
        data: { mealsRemaining: { increment: 1 } },
      });
    }

    return res.json(updated);
  }
);

// GET /api/reservations/restaurant/upcoming — Restaurant's upcoming
router.get(
  "/restaurant/upcoming",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    const restaurant = await prisma.restaurant.findUnique({
      where: { ownerId: req.user!.id },
    });
    if (!restaurant) {
      return res.status(404).json({ error: "No restaurant found" });
    }

    const reservations = await prisma.reservation.findMany({
      where: {
        restaurantId: restaurant.id,
        date: { gte: new Date() },
        status: { in: ["SCHEDULED", "CONFIRMED"] },
      },
      include: {
        meal: true,
        user: { select: { name: true, email: true } },
        timeSlot: true,
      },
      orderBy: { date: "asc" },
    });

    return res.json(reservations);
  }
);

export default router;
