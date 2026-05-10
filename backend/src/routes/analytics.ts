import { Router, Request, Response } from "express";
import { prisma } from "../db";
import { authenticate, authorize } from "../middleware/auth";
import { mockAiService } from "../services/ai";

const router = Router();

// GET /api/analytics/restaurant — Restaurant dashboard analytics
router.get(
  "/restaurant",
  authenticate,
  authorize("RESTAURANT"),
  async (req: Request, res: Response) => {
    const restaurant = await prisma.restaurant.findUnique({
      where: { ownerId: req.user!.id },
    });
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    // Get last 30 days of reservations
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalReservations,
      completedReservations,
      cancelledReservations,
      revenue,
      analytics,
    ] = await Promise.all([
      prisma.reservation.count({
        where: {
          restaurantId: restaurant.id,
          createdAt: { gte: thirtyDaysAgo },
        },
      }),
      prisma.reservation.count({
        where: {
          restaurantId: restaurant.id,
          status: "COMPLETED",
          createdAt: { gte: thirtyDaysAgo },
        },
      }),
      prisma.reservation.count({
        where: {
          restaurantId: restaurant.id,
          status: "CANCELLED",
          createdAt: { gte: thirtyDaysAgo },
        },
      }),
      prisma.transaction.aggregate({
        where: {
          reservation: {
            restaurantId: restaurant.id,
            status: "COMPLETED",
          },
        },
        _sum: { amount: true },
      }),
      prisma.restaurantAnalytics.findMany({
        where: {
          restaurantId: restaurant.id,
          date: { gte: thirtyDaysAgo },
        },
        orderBy: { date: "asc" },
      }),
    ]);

    // Mock AI demand prediction
    const predictedDemand = await mockAiService.predictDemand(restaurant.id);

    return res.json({
      totalReservations,
      completedReservations,
      cancelledReservations,
      completionRate:
        totalReservations > 0
          ? (completedReservations / totalReservations) * 100
          : 0,
      totalRevenue: revenue._sum.amount || 0,
      predictedDemand,
      wasteSaved: restaurant.totalWasteReducedKg,
      mealsSaved: restaurant.totalMealsSaved,
      sustainabilityScore: restaurant.sustainabilityScore,
      dailyAnalytics: analytics.map((a) => ({
        date: a.date,
        reservations: a.totalReservations,
        completed: a.completedMeals,
        cancelled: a.cancelledMeals,
        wasteReducedKg: a.wasteReducedKg,
        revenue: a.revenue,
      })),
    });
  }
);

// GET /api/analytics/admin — Admin dashboard analytics
router.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  async (_req: Request, res: Response) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Daily reservation counts for chart
    const dailyReservations = await prisma.$queryRawUnsafe<
      { date: string; count: number }[]
    >(
      `SELECT DATE(created_at) as date, COUNT(*)::int as count
       FROM reservations
       WHERE created_at >= $1
       GROUP BY DATE(created_at)
       ORDER BY date`,
      thirtyDaysAgo
    );

    const [
      totalUsers,
      totalRestaurants,
      totalReservations,
      totalRevenue,
      sustainabilityTotals,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.restaurant.count(),
      prisma.reservation.count(),
      prisma.transaction.aggregate({
        where: { type: "PACKAGE_PURCHASE" },
        _sum: { amount: true },
      }),
      prisma.sustainabilityLog.aggregate({
        _sum: { mealsSaved: true, wasteReducedKg: true, co2SavedKg: true },
      }),
    ]);

    // User growth (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const userGrowth = await prisma.$queryRawUnsafe<
      { month: string; count: number }[]
    >(
      `SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COUNT(*)::int as count
       FROM users
       WHERE created_at >= $1
       GROUP BY month
       ORDER BY month`,
      sixMonthsAgo
    );

    return res.json({
      overview: {
        totalUsers,
        totalRestaurants,
        totalReservations,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      sustainability: {
        mealsSaved: sustainabilityTotals._sum.mealsSaved || 0,
        wasteReducedKg: sustainabilityTotals._sum.wasteReducedKg || 0,
        co2SavedKg: sustainabilityTotals._sum.co2SavedKg || 0,
      },
      dailyReservations,
      userGrowth,
    });
  }
);

// GET /api/analytics/ai/recommendations — AI meal recommendations
router.get(
  "/ai/recommendations",
  authenticate,
  async (req: Request, res: Response) => {
    const recommendations = await mockAiService.getMealRecommendations(
      req.user!.id
    );
    return res.json(recommendations);
  }
);

// GET /api/analytics/ai/nutrition — AI nutrition suggestions
router.get(
  "/ai/nutrition",
  authenticate,
  async (req: Request, res: Response) => {
    const suggestions = await mockAiService.getNutritionSuggestions(
      req.user!.id
    );
    return res.json(suggestions);
  }
);

export default router;
