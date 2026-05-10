import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authenticate, authorize } from "../middleware/auth";
import { mockBlockchainService } from "../services/blockchain";

const router = Router();

const purchaseSchema = z.object({
  name: z.string(),
  mealsIncluded: z.number().int().min(1).max(100),
  price: z.number().positive(),
});

// GET /api/packages — Get user's meal packages
router.get("/", authenticate, async (req: Request, res: Response) => {
  const packages = await prisma.mealPackage.findMany({
    where: { userId: req.user!.id },
    orderBy: { purchaseDate: "desc" },
  });
  return res.json(packages);
});

// GET /api/packages/active
router.get("/active", authenticate, async (req: Request, res: Response) => {
  const packages = await prisma.mealPackage.findMany({
    where: {
      userId: req.user!.id,
      active: true,
      mealsRemaining: { gt: 0 },
    },
  });
  return res.json(packages);
});

// POST /api/packages/purchase — Buy a meal package
router.post(
  "/purchase",
  authenticate,
  authorize("CUSTOMER"),
  async (req: Request, res: Response) => {
    try {
      const data = purchaseSchema.parse(req.body);

      // Mock payment processing — always succeeds
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 1); // 1 month validity

      // Mock tokenization on blockchain
      const txSignature = await mockBlockchainService.tokenizeMealPackage(
        req.user!.id,
        data.mealsIncluded,
        data.price
      );

      const mealPackage = await prisma.mealPackage.create({
        data: {
          userId: req.user!.id,
          name: data.name,
          mealsIncluded: data.mealsIncluded,
          mealsRemaining: data.mealsIncluded,
          price: data.price,
          expiryDate,
          tokenizedOnChain: true,
          tokenMintAddress: `MOCK_MINT_${Date.now().toString(36).toUpperCase()}`,
        },
      });

      // Create transaction record
      await prisma.transaction.create({
        data: {
          userId: req.user!.id,
          mealPackageId: mealPackage.id,
          type: "PACKAGE_PURCHASE",
          amount: data.price,
          tokenAmount: data.mealsIncluded,
          tokenType: "MEAL_TOKEN",
          txSignature,
          description: `Purchased ${data.name} (${data.mealsIncluded} meals)`,
        },
      });

      // Send notification
      await prisma.notification.create({
        data: {
          userId: req.user!.id,
          title: "Package Purchased! 🎉",
          message: `${data.mealsIncluded} meals added to your account. Start scheduling!`,
          type: "success",
        },
      });

      return res.status(201).json(mealPackage);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Purchase error:", error);
      return res.status(500).json({ error: "Purchase failed" });
    }
  }
);

// GET /api/packages/plans — Available plans for purchase
router.get("/plans", async (_req: Request, res: Response) => {
  const plans = [
    {
      id: "plan-starter",
      name: "Starter",
      mealsIncluded: 10,
      price: 79.9,
      description: "Perfect for trying out MealChain",
      popular: false,
      color: "green",
    },
    {
      id: "plan-pro",
      name: "Pro",
      mealsIncluded: 30,
      price: 199.9,
      description: "Best value for regular diners",
      popular: true,
      color: "orange",
    },
    {
      id: "plan-enterprise",
      name: "Enterprise",
      mealsIncluded: 60,
      price: 349.9,
      description: "For teams and heavy users",
      popular: false,
      color: "green",
    },
  ];

  return res.json(plans);
});

export default router;
