import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

const createRestaurantSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  address: z.string().min(5),
  city: z.string(),
  state: z.string().length(2),
  zipCode: z.string(),
  phone: z.string().optional(),
  cuisine: z.array(z.string()).optional(),
  imageUrl: z.string().optional(),
  capacity: z.number().int().optional(),
});

// POST /api/restaurants — Register a restaurant (RESTAURANT role)
router.post(
  "/",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    try {
      const data = createRestaurantSchema.parse(req.body);

      const existing = await prisma.restaurant.findUnique({
        where: { ownerId: req.user!.id },
      });
      if (existing) {
        return res
          .status(409)
          .json({ error: "You already own a restaurant" });
      }

      const restaurant = await prisma.restaurant.create({
        data: {
          ...data,
          ownerId: req.user!.id,
        },
      });

      // Create default time slots for the restaurant
      const defaultSlots = [];
      for (let day = 0; day < 7; day++) {
        defaultSlots.push(
          { dayOfWeek: day, startTime: "07:00", endTime: "10:00", maxCapacity: 20 },
          { dayOfWeek: day, startTime: "11:30", endTime: "14:00", maxCapacity: 30 },
          { dayOfWeek: day, startTime: "17:30", endTime: "21:00", maxCapacity: 25 }
        );
      }

      await prisma.timeSlot.createMany({
        data: defaultSlots.map((slot) => ({
          ...slot,
          restaurantId: restaurant.id,
        })),
      });

      return res.status(201).json(restaurant);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Create restaurant error:", error);
      return res.status(500).json({ error: "Failed to create restaurant" });
    }
  }
);

// GET /api/restaurants — List all approved restaurants
router.get("/", async (_req: Request, res: Response) => {
  const restaurants = await prisma.restaurant.findMany({
    where: { status: "APPROVED" },
    include: {
      meals: { where: { available: true }, take: 5 },
      _count: { select: { reservations: true } },
    },
  });
  return res.json(restaurants);
});

// GET /api/restaurants/marketplace — For customer browsing
router.get("/marketplace", async (req: Request, res: Response) => {
  const { cuisine, city, search } = req.query;

  const where: any = { status: "APPROVED" };
  if (cuisine) where.cuisine = { has: cuisine as string };
  if (city) where.city = { contains: city as string, mode: "insensitive" };
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: "insensitive" } },
      { description: { contains: search as string, mode: "insensitive" } },
    ];
  }

  const restaurants = await prisma.restaurant.findMany({
    where,
    include: {
      meals: { where: { available: true } },
      timeSlots: { where: { available: true } },
      _count: { select: { reservations: true } },
    },
    orderBy: { sustainabilityScore: "desc" },
  });

  return res.json(restaurants);
});

// GET /api/restaurants/:id — Get single restaurant with full details
router.get("/:id", async (req: Request, res: Response) => {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: req.params.id },
    include: {
      meals: { where: { available: true } },
      timeSlots: { where: { available: true } },
      _count: { select: { reservations: true } },
    },
  });

  if (!restaurant) {
    return res.status(404).json({ error: "Restaurant not found" });
  }

  return res.json(restaurant);
});

// GET /api/restaurants/owner/me — Get own restaurant
router.get(
  "/owner/me",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    const restaurant = await prisma.restaurant.findUnique({
      where: { ownerId: req.user!.id },
      include: {
        meals: true,
        timeSlots: true,
        reservations: {
          include: { meal: true, user: { select: { name: true } } },
          orderBy: { date: "desc" },
          take: 50,
        },
        analytics: { orderBy: { date: "desc" }, take: 30 },
      },
    });

    if (!restaurant) {
      return res.status(404).json({ error: "No restaurant found" });
    }

    return res.json(restaurant);
  }
);

// PATCH /api/restaurants/:id — Update restaurant
router.patch(
  "/:id",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: req.params.id },
    });

    if (!restaurant || restaurant.ownerId !== req.user!.id) {
      return res.status(403).json({ error: "Not your restaurant" });
    }

    const updated = await prisma.restaurant.update({
      where: { id: req.params.id },
      data: req.body,
    });

    return res.json(updated);
  }
);

export default router;
