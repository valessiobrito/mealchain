import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

const createMealSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  type: z.enum(["BREAKFAST", "LUNCH", "DINNER", "SNACK"]),
  price: z.number().positive(),
  calories: z.number().int().optional(),
  protein: z.number().optional(),
  carbs: z.number().optional(),
  fat: z.number().optional(),
  fiber: z.number().optional(),
  dietaryTags: z
    .array(
      z.enum([
        "OMNIVORE",
        "VEGETARIAN",
        "VEGAN",
        "PESCATARIAN",
        "KETO",
        "GLUTEN_FREE",
        "DAIRY_FREE",
      ])
    )
    .optional(),
  imageUrl: z.string().optional(),
});

// POST /api/meals — Create a meal (restaurant owner)
router.post(
  "/",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    try {
      const data = createMealSchema.parse(req.body);

      const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: req.user!.id },
      });
      if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
      }

      const meal = await prisma.meal.create({
        data: { ...data, restaurantId: restaurant.id },
      });

      return res.status(201).json(meal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Create meal error:", error);
      return res.status(500).json({ error: "Failed to create meal" });
    }
  }
);

// GET /api/meals — Get meals (filterable)
router.get("/", async (req: Request, res: Response) => {
  const { restaurantId, type, maxPrice, dietary } = req.query;

  const where: any = { available: true };
  if (restaurantId) where.restaurantId = restaurantId as string;
  if (type) where.type = type as string;
  if (maxPrice) where.price = { lte: parseFloat(maxPrice as string) };
  if (dietary) where.dietaryTags = { has: dietary as string };

  const meals = await prisma.meal.findMany({
    where,
    include: { restaurant: { select: { name: true, city: true } } },
    orderBy: { price: "asc" },
  });

  return res.json(meals);
});

// GET /api/meals/:id
router.get("/:id", async (req: Request, res: Response) => {
  const meal = await prisma.meal.findUnique({
    where: { id: req.params.id },
    include: {
      restaurant: { select: { name: true, city: true, address: true } },
    },
  });

  if (!meal) return res.status(404).json({ error: "Meal not found" });
  return res.json(meal);
});

// PATCH /api/meals/:id — Update meal
router.patch(
  "/:id",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    const meal = await prisma.meal.findUnique({ where: { id: req.params.id } });
    if (!meal) return res.status(404).json({ error: "Meal not found" });

    const restaurant = await prisma.restaurant.findUnique({
      where: { ownerId: req.user!.id },
    });
    if (!restaurant || meal.restaurantId !== restaurant.id) {
      return res.status(403).json({ error: "Not your meal" });
    }

    const updated = await prisma.meal.update({
      where: { id: req.params.id },
      data: req.body,
    });

    return res.json(updated);
  }
);

// DELETE /api/meals/:id — Delete (soft-delete: set unavailable)
router.delete(
  "/:id",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    const meal = await prisma.meal.findUnique({ where: { id: req.params.id } });
    if (!meal) return res.status(404).json({ error: "Meal not found" });

    const restaurant = await prisma.restaurant.findUnique({
      where: { ownerId: req.user!.id },
    });
    if (!restaurant || meal.restaurantId !== restaurant.id) {
      return res.status(403).json({ error: "Not your meal" });
    }

    await prisma.meal.update({
      where: { id: req.params.id },
      data: { available: false },
    });

    return res.json({ success: true });
  }
);

export default router;
