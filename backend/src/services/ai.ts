// Mock AI Service
// Simulates AI-powered meal recommendations, demand forecasting, and nutrition suggestions

class MockAiService {
  // Mock meal recommendations based on user preferences and history
  async getMealRecommendations(userId: string): Promise<{
    recommendations: {
      id: string;
      name: string;
      type: string;
      reason: string;
      confidence: number;
      dietaryTags: string[];
    }[];
  }> {
    await this.delay(1000);

    const recommendations = [
      {
        id: "rec-1",
        name: "Grilled Salmon Bowl",
        type: "LUNCH",
        reason: "Based on your high-protein preference and recent orders",
        confidence: 0.92,
        dietaryTags: ["PESCATARIAN", "GLUTEN_FREE"],
      },
      {
        id: "rec-2",
        name: "Quinoa Power Salad",
        type: "LUNCH",
        reason: "Matches your nutrition goals for balanced macros",
        confidence: 0.87,
        dietaryTags: ["VEGAN", "GLUTEN_FREE"],
      },
      {
        id: "rec-3",
        name: "Protein Pancake Stack",
        type: "BREAKFAST",
        reason: "Great pre-workout option based on your morning routine",
        confidence: 0.85,
        dietaryTags: ["VEGETARIAN"],
      },
      {
        id: "rec-4",
        name: "Mediterranean Wrap",
        type: "DINNER",
        reason: "Popular choice among users with similar taste profile",
        confidence: 0.81,
        dietaryTags: ["OMNIVORE"],
      },
      {
        id: "rec-5",
        name: "Açai Energy Bowl",
        type: "SNACK",
        reason: "Trending in your area this week",
        confidence: 0.78,
        dietaryTags: ["VEGAN", "GLUTEN_FREE", "DAIRY_FREE"],
      },
    ];

    return { recommendations };
  }

  // Mock demand forecasting for a restaurant
  async predictDemand(restaurantId: string): Promise<{
    dailyPredictions: {
      date: string;
      predictedMeals: number;
      confidence: number;
      mealTypeBreakdown: { type: string; count: number }[];
    }[];
    weeklyTotal: number;
    trend: "increasing" | "stable" | "decreasing";
    trendPercentage: number;
  }> {
    await this.delay(1200);

    const today = new Date();
    const dailyPredictions = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const predicted = Math.floor(Math.random() * 30) + 15;

      return {
        date: date.toISOString().split("T")[0],
        predictedMeals: predicted,
        confidence: 0.85 + Math.random() * 0.1,
        mealTypeBreakdown: [
          { type: "BREAKFAST", count: Math.floor(predicted * 0.2) },
          { type: "LUNCH", count: Math.floor(predicted * 0.45) },
          { type: "DINNER", count: Math.floor(predicted * 0.35) },
        ],
      };
    });

    return {
      dailyPredictions,
      weeklyTotal: dailyPredictions.reduce(
        (sum, d) => sum + d.predictedMeals,
        0
      ),
      trend: "increasing",
      trendPercentage: 12.5,
    };
  }

  // Mock nutrition suggestions based on user profile
  async getNutritionSuggestions(userId: string): Promise<{
    suggestions: {
      category: string;
      title: string;
      description: string;
      priority: "high" | "medium" | "low";
    }[];
    weeklySummary: {
      avgCalories: number;
      avgProtein: number;
      avgCarbs: number;
      avgFat: number;
      goalAdherence: number;
    };
  }> {
    await this.delay(800);

    return {
      suggestions: [
        {
          category: "Protein",
          title: "Increase protein intake",
          description:
            "You're averaging 45g/day. Try adding lean protein to reach your 50g goal.",
          priority: "high",
        },
        {
          category: "Variety",
          title: "Add more greens",
          description:
            "Your vegetable intake is below recommended levels. Try adding a salad to lunch.",
          priority: "medium",
        },
        {
          category: "Timing",
          title: "Better meal spacing",
          description:
            "Your meals are clustered. Spacing them evenly improves metabolism.",
          priority: "low",
        },
      ],
      weeklySummary: {
        avgCalories: 1850,
        avgProtein: 45,
        avgCarbs: 230,
        avgFat: 58,
        goalAdherence: 0.78,
      },
    };
  }

  // Mock sustainability prediction
  async predictSustainabilityImpact(userId: string): Promise<{
    projectedMonthlySavings: {
      mealsSaved: number;
      wasteReducedKg: number;
      co2SavedKg: number;
      treesEquivalent: number;
    };
    comparisonToAverage: string;
  }> {
    await this.delay(600);

    return {
      projectedMonthlySavings: {
        mealsSaved: 12,
        wasteReducedKg: 4.2,
        co2SavedKg: 30,
        treesEquivalent: 1.2,
      },
      comparisonToAverage:
        "You're saving 40% more CO₂ than the average MealChain user! 🌟",
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const mockAiService = new MockAiService();
