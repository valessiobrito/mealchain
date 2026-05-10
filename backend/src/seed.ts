// Seed data for MealChain MVP
// Creates realistic demo users, restaurants, meals, and reservations

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding MealChain database...");

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.sustainabilityLog.deleteMany();
  await prisma.restaurantAnalytics.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.nutritionProfile.deleteMany();
  await prisma.session.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.meal.deleteMany();
  await prisma.mealPackage.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 12);

  // ─── USERS ─────────────────────────────────────────────────────────────────

  const admin = await prisma.user.create({
    data: {
      email: "admin@mealchain.io",
      passwordHash,
      name: "Admin User",
      role: "ADMIN",
      walletAddress: "AdMiNWaLLetAddRess1234567890abcdefghij",
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      email: "maria@example.com",
      passwordHash,
      name: "Maria Silva",
      role: "CUSTOMER",
      walletAddress: "MaRiASoLanaWaLletAddRess1234567890ab",
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: "joao@example.com",
      passwordHash,
      name: "João Santos",
      role: "CUSTOMER",
      walletAddress: "JoAoSoLanaWaLletAddRess9876543210zy",
    },
  });

  const customer3 = await prisma.user.create({
    data: {
      email: "ana@example.com",
      passwordHash,
      name: "Ana Costa",
      role: "CUSTOMER",
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      email: "chef@greengarden.com",
      passwordHash,
      name: "Chef Ricardo",
      role: "RESTAURANT",
      walletAddress: "ChEfRiCaRdOWaLletAddRess1122334455aa",
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      email: "owner@saborbrasil.com",
      passwordHash,
      name: "Dona Rosa",
      role: "RESTAURANT",
      walletAddress: "DoNaRoSaWaLletAddRess6677889900bb",
    },
  });

  const owner3 = await prisma.user.create({
    data: {
      email: "chef@fitlife.com",
      passwordHash,
      name: "Chef Marina",
      role: "RESTAURANT",
      walletAddress: "ChEfMaRiNaWaLletAddRess3344556677cc",
    },
  });

  // Create reward & nutrition profiles for all users
  for (const user of [admin, customer1, customer2, customer3, owner1, owner2, owner3]) {
    await prisma.reward.create({
      data: {
        userId: user.id,
        points: Math.floor(Math.random() * 500),
        tier: Math.random() > 0.5 ? "silver" : "bronze",
        totalEarned: Math.floor(Math.random() * 600),
      },
    });
    await prisma.nutritionProfile.create({
      data: { userId: user.id },
    });
  }

  // ─── RESTAURANTS ───────────────────────────────────────────────────────────

  const restaurant1 = await prisma.restaurant.create({
    data: {
      ownerId: owner1.id,
      name: "Green Garden Bistro",
      description:
        "Farm-to-table dining with organic, locally sourced ingredients. Our chefs create seasonal menus that celebrate fresh produce while minimizing waste.",
      address: "Rua das Flores, 123",
      city: "São Paulo",
      state: "SP",
      zipCode: "01451-000",
      latitude: -23.5617,
      longitude: -46.6561,
      phone: "(11) 3456-7890",
      cuisine: ["Brasileira", "Vegetariana", "Orgânica"],
      capacity: 80,
      status: "APPROVED",
      sustainabilityScore: 92,
      totalMealsSaved: 450,
      totalWasteReducedKg: 157.5,
    },
  });

  const restaurant2 = await prisma.restaurant.create({
    data: {
      ownerId: owner2.id,
      name: "Sabor Brasil",
      description:
        "Traditional Brazilian cuisine with a modern twist. We're committed to zero waste in our kitchen through smart portioning and ingredient optimization.",
      address: "Avenida Paulista, 2000",
      city: "São Paulo",
      state: "SP",
      zipCode: "01310-200",
      latitude: -23.5632,
      longitude: -46.6543,
      phone: "(11) 2345-6789",
      cuisine: ["Brasileira", "Contemporânea", "Churrascaria"],
      capacity: 120,
      status: "APPROVED",
      sustainabilityScore: 85,
      totalMealsSaved: 320,
      totalWasteReducedKg: 112.0,
    },
  });

  const restaurant3 = await prisma.restaurant.create({
    data: {
      ownerId: owner3.id,
      name: "FitLife Kitchen",
      description:
        "Healthy meals designed by nutritionists. We combine great taste with balanced macros to fuel your lifestyle.",
      address: "Rua Oscar Freire, 500",
      city: "São Paulo",
      state: "SP",
      zipCode: "01426-001",
      latitude: -23.5598,
      longitude: -46.6695,
      phone: "(11) 4567-8901",
      cuisine: ["Saudável", "Vegana", "Fitness"],
      capacity: 60,
      status: "APPROVED",
      sustainabilityScore: 88,
      totalMealsSaved: 280,
      totalWasteReducedKg: 98.0,
    },
  });

  // ─── MEALS ─────────────────────────────────────────────────────────────────

  const meals = [
    // Green Garden Bistro
    {
      restaurantId: restaurant1.id,
      name: "Bowl Tropical de Quinoa",
      description: "Quinoa orgânica com legumes grelhados, abacate, manga e molho de maracujá",
      type: "LUNCH" as const,
      price: 34.9,
      calories: 420,
      protein: 14,
      carbs: 52,
      fat: 18,
      fiber: 8,
      dietaryTags: ["VEGAN", "GLUTEN_FREE"] as const as any,
    },
    {
      restaurantId: restaurant1.id,
      name: "Salmão Grelhado com Purê de Mandioquinha",
      description: "Filé de salmão fresco grelhado com purê cremoso e legumes orgânicos",
      type: "DINNER" as const,
      price: 59.9,
      calories: 550,
      protein: 38,
      carbs: 35,
      fat: 22,
      dietaryTags: ["PESCATARIAN", "GLUTEN_FREE"] as const as any,
    },
    {
      restaurantId: restaurant1.id,
      name: "Panqueca Verde de Espinafre",
      description: "Panqueca de espinafre com ricota e tomate cereja, acompanha salada verde",
      type: "BREAKFAST" as const,
      price: 24.9,
      calories: 320,
      protein: 18,
      carbs: 28,
      fat: 14,
      dietaryTags: ["VEGETARIAN"] as const as any,
    },

    // Sabor Brasil
    {
      restaurantId: restaurant2.id,
      name: "Feijoada Completa Light",
      description: "Feijoada tradicional com cortes magros, acompanha arroz, couve e farofa",
      type: "LUNCH" as const,
      price: 44.9,
      calories: 680,
      protein: 35,
      carbs: 48,
      fat: 28,
      dietaryTags: ["OMNIVORE", "GLUTEN_FREE"] as const as any,
    },
    {
      restaurantId: restaurant2.id,
      name: "Picanha na Brasa com Legumes",
      description: "Picanha argentina grelhada na brasa com legumes da estação e farofa de banana",
      type: "DINNER" as const,
      price: 69.9,
      calories: 720,
      protein: 45,
      carbs: 30,
      fat: 38,
      dietaryTags: ["OMNIVORE", "GLUTEN_FREE"] as const as any,
    },
    {
      restaurantId: restaurant2.id,
      name: "Açaí na Tigela Tradicional",
      description: "Açaí puro com granola, banana, morango e mel de abelha nativa",
      type: "SNACK" as const,
      price: 22.9,
      calories: 380,
      protein: 6,
      carbs: 58,
      fat: 12,
      dietaryTags: ["VEGAN", "GLUTEN_FREE", "DAIRY_FREE"] as const as any,
    },

    // FitLife Kitchen
    {
      restaurantId: restaurant3.id,
      name: "Bowl Proteico Fit",
      description: "Frango grelhado, batata doce, brócolis, quinoa e molho de iogurte",
      type: "LUNCH" as const,
      price: 38.9,
      calories: 480,
      protein: 40,
      carbs: 38,
      fat: 14,
      dietaryTags: ["OMNIVORE", "GLUTEN_FREE"] as const as any,
    },
    {
      restaurantId: restaurant3.id,
      name: "Wrap Integral de Falafel",
      description: "Falafel assado, homus, vegetais frescos e molho tahine no wrap integral",
      type: "LUNCH" as const,
      price: 32.9,
      calories: 410,
      protein: 16,
      carbs: 45,
      fat: 16,
      dietaryTags: ["VEGAN"] as const as any,
    },
    {
      restaurantId: restaurant3.id,
      name: "Smoothie Bowl Energético",
      description: "Banana, morango, proteína vegetal, granola sem glúten e sementes",
      type: "BREAKFAST" as const,
      price: 26.9,
      calories: 350,
      protein: 20,
      carbs: 42,
      fat: 8,
      dietaryTags: ["VEGAN", "GLUTEN_FREE"] as const as any,
    },
    {
      restaurantId: restaurant3.id,
      name: "Omelete Proteico com Clara",
      description: "Omelete de claras com espinafre, cogumelos e queijo cottage",
      type: "BREAKFAST" as const,
      price: 28.9,
      calories: 280,
      protein: 32,
      carbs: 8,
      fat: 12,
      dietaryTags: ["VEGETARIAN", "GLUTEN_FREE"] as const as any,
    },
  ];

  for (const meal of meals) {
    await prisma.meal.create({ data: meal as any });
  }

  // ─── TIME SLOTS ────────────────────────────────────────────────────────────

  const allRestaurants = [restaurant1, restaurant2, restaurant3];
  for (const restaurant of allRestaurants) {
    const slots = [];
    for (let day = 0; day < 7; day++) {
      slots.push(
        {
          restaurantId: restaurant.id,
          dayOfWeek: day,
          startTime: "07:00",
          endTime: "10:00",
          maxCapacity: 15 + Math.floor(Math.random() * 10),
        },
        {
          restaurantId: restaurant.id,
          dayOfWeek: day,
          startTime: "11:30",
          endTime: "14:30",
          maxCapacity: 25 + Math.floor(Math.random() * 15),
        },
        {
          restaurantId: restaurant.id,
          dayOfWeek: day,
          startTime: "18:00",
          endTime: "21:30",
          maxCapacity: 20 + Math.floor(Math.random() * 15),
        }
      );
    }
    await prisma.timeSlot.createMany({ data: slots });
  }

  // ─── MEAL PACKAGES ─────────────────────────────────────────────────────────

  const pkg1 = await prisma.mealPackage.create({
    data: {
      userId: customer1.id,
      name: "Pro Plan",
      mealsIncluded: 30,
      mealsRemaining: 18,
      price: 199.9,
      expiryDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      tokenizedOnChain: true,
      tokenMintAddress: "MOCK_MINT_1A2B3C4D5E",
    },
  });

  const pkg2 = await prisma.mealPackage.create({
    data: {
      userId: customer2.id,
      name: "Starter Plan",
      mealsIncluded: 10,
      mealsRemaining: 5,
      price: 79.9,
      expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      tokenizedOnChain: true,
      tokenMintAddress: "MOCK_MINT_6F7G8H9I0J",
    },
  });

  const pkg3 = await prisma.mealPackage.create({
    data: {
      userId: customer3.id,
      name: "Enterprise Plan",
      mealsIncluded: 60,
      mealsRemaining: 42,
      price: 349.9,
      expiryDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      tokenizedOnChain: true,
      tokenMintAddress: "MOCK_MINT_1K2L3M4N5O",
    },
  });

  // ─── RESERVATIONS — some completed, some upcoming ──────────────────────────

  const mealRecords = await prisma.meal.findMany();
  const slotRecords = await prisma.timeSlot.findMany();

  // Helper: get a slot for a specific day offset
  function getSlotForDay(restaurantId: string, dayOffset: number) {
    const date = new Date();
    date.setDate(date.getDate() + dayOffset);
    const dayOfWeek = date.getDay();
    return (
      slotRecords.find(
        (s) =>
          s.restaurantId === restaurantId &&
          s.dayOfWeek === dayOfWeek &&
          s.startTime === "11:30"
      ) || slotRecords[0]
    );
  }

  // Create mock reservations
  const reservationData = [
    // Upcoming reservations for customer1
    {
      userId: customer1.id,
      restaurantId: restaurant1.id,
      mealId: mealRecords[0].id,
      timeSlotId: getSlotForDay(restaurant1.id, 1).id,
      date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      status: "SCHEDULED" as const,
      mealPackageId: pkg1.id,
    },
    {
      userId: customer1.id,
      restaurantId: restaurant2.id,
      mealId: mealRecords[3].id,
      timeSlotId: getSlotForDay(restaurant2.id, 3).id,
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: "SCHEDULED" as const,
      mealPackageId: pkg1.id,
    },
    {
      userId: customer1.id,
      restaurantId: restaurant3.id,
      mealId: mealRecords[7].id,
      timeSlotId: getSlotForDay(restaurant3.id, 5).id,
      date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: "SCHEDULED" as const,
      mealPackageId: pkg1.id,
    },

    // Upcoming for customer2
    {
      userId: customer2.id,
      restaurantId: restaurant2.id,
      mealId: mealRecords[4].id,
      timeSlotId: getSlotForDay(restaurant2.id, 2).id,
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: "SCHEDULED" as const,
      mealPackageId: pkg2.id,
    },

    // Completed reservations (past days)
    {
      userId: customer1.id,
      restaurantId: restaurant1.id,
      mealId: mealRecords[1].id,
      timeSlotId: getSlotForDay(restaurant1.id, -5).id,
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      status: "COMPLETED" as const,
      redeemedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      mealPackageId: pkg1.id,
    },
    {
      userId: customer1.id,
      restaurantId: restaurant3.id,
      mealId: mealRecords[6].id,
      timeSlotId: getSlotForDay(restaurant3.id, -3).id,
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      status: "COMPLETED" as const,
      redeemedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      mealPackageId: pkg1.id,
    },
    {
      userId: customer2.id,
      restaurantId: restaurant1.id,
      mealId: mealRecords[2].id,
      timeSlotId: getSlotForDay(restaurant1.id, -4).id,
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      status: "COMPLETED" as const,
      redeemedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      mealPackageId: pkg2.id,
    },
    {
      userId: customer3.id,
      restaurantId: restaurant2.id,
      mealId: mealRecords[3].id,
      timeSlotId: getSlotForDay(restaurant2.id, -2).id,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: "COMPLETED" as const,
      redeemedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      mealPackageId: pkg3.id,
    },
    // Cancelled
    {
      userId: customer2.id,
      restaurantId: restaurant3.id,
      mealId: mealRecords[8].id,
      timeSlotId: getSlotForDay(restaurant3.id, -1).id,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      status: "CANCELLED" as const,
      mealPackageId: pkg2.id,
    },
  ];

  for (const data of reservationData) {
    await prisma.reservation.create({
      data: {
        ...data,
        qrCode: `MEALCHAIN-${Math.random().toString(36).slice(2, 14).toUpperCase()}`,
      },
    });
  }

  // ─── TRANSACTIONS ──────────────────────────────────────────────────────────

  await prisma.transaction.createMany({
    data: [
      {
        userId: customer1.id,
        mealPackageId: pkg1.id,
        type: "PACKAGE_PURCHASE",
        amount: 199.9,
        tokenAmount: 30,
        tokenType: "MEAL_TOKEN",
        txSignature: "5Kzq3L...mock_sig_1",
        description: "Purchased Pro Plan (30 meals)",
      },
      {
        userId: customer2.id,
        mealPackageId: pkg2.id,
        type: "PACKAGE_PURCHASE",
        amount: 79.9,
        tokenAmount: 10,
        tokenType: "MEAL_TOKEN",
        txSignature: "3Jw8mN...mock_sig_2",
        description: "Purchased Starter Plan (10 meals)",
      },
      {
        userId: customer3.id,
        mealPackageId: pkg3.id,
        type: "PACKAGE_PURCHASE",
        amount: 349.9,
        tokenAmount: 60,
        tokenType: "MEAL_TOKEN",
        txSignature: "7Rp2vK...mock_sig_3",
        description: "Purchased Enterprise Plan (60 meals)",
      },
    ],
  });

  // ─── SUSTAINABILITY LOGS ──────────────────────────────────────────────────

  for (let i = 0; i < 20; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    for (const user of [customer1, customer2, customer3]) {
      if (Math.random() > 0.4) {
        await prisma.sustainabilityLog.create({
          data: {
            id: `${user.id}-${date.toISOString().split("T")[0]}-${i}`,
            userId: user.id,
            mealsSaved: Math.floor(Math.random() * 3) + 1,
            wasteReducedKg: parseFloat((Math.random() * 0.7).toFixed(2)),
            co2SavedKg: parseFloat((Math.random() * 5).toFixed(1)),
            date,
          },
        });
      }
    }
  }

  // ─── RESTAURANT ANALYTICS ─────────────────────────────────────────────────

  for (const restaurant of allRestaurants) {
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const total = Math.floor(Math.random() * 15) + 5;
      const completed = Math.floor(total * (0.7 + Math.random() * 0.25));
      const cancelled = Math.floor(total * (0.05 + Math.random() * 0.1));
      const predicted = total + Math.floor(Math.random() * 5 - 2);

      await prisma.restaurantAnalytics.create({
        data: {
          restaurantId: restaurant.id,
          date,
          totalReservations: total,
          completedMeals: completed,
          cancelledMeals: cancelled,
          wasteReducedKg: parseFloat((completed * 0.35).toFixed(2)),
          revenue: parseFloat((completed * 35).toFixed(2)),
          predictedDemand: predicted,
          actualDemand: total,
          forecastAccuracy: parseFloat((0.85 + Math.random() * 0.1).toFixed(2)),
        },
      });
    }
  }

  // ─── NOTIFICATIONS ─────────────────────────────────────────────────────────

  const notificationData = [
    {
      userId: customer1.id,
      title: "Welcome to MealChain! 🎉",
      message: "Start exploring restaurants and schedule your first meal.",
      type: "info",
    },
    {
      userId: customer1.id,
      title: "Package Purchased!",
      message: "30 meals added to your Pro Plan. Start scheduling now!",
      type: "success",
    },
    {
      userId: customer1.id,
      title: "Meal Redeemed! 🌱",
      message: "You earned 10 points and saved 2.5kg CO₂!",
      type: "reward",
    },
    {
      userId: customer1.id,
      title: "Upcoming Reservation",
      message: "Reminder: Bowl Tropical de Quinoa at Green Garden Bistro tomorrow at 11:30.",
      type: "info",
    },
    {
      userId: customer2.id,
      title: "Welcome to MealChain! 🎉",
      message: "Start exploring restaurants and schedule your first meal.",
      type: "info",
    },
    {
      userId: customer2.id,
      title: "Silver Tier Reached! 🥈",
      message: "Congratulations! You've earned 200 points and reached Silver tier.",
      type: "reward",
    },
    {
      userId: owner1.id,
      title: "Restaurant Approved ✅",
      message: "Green Garden Bistro is now live on MealChain!",
      type: "success",
    },
    {
      userId: owner1.id,
      title: "New Reservation",
      message: "Maria Silva reserved Bowl Tropical de Quinoa for tomorrow.",
      type: "info",
    },
  ];

  await prisma.notification.createMany({ data: notificationData });

  console.log("✅ Seed complete! Demo accounts:");
  console.log("   Admin:     admin@mealchain.io / password123");
  console.log("   Customer:  maria@example.com  / password123");
  console.log("   Customer:  joao@example.com   / password123");
  console.log("   Customer:  ana@example.com    / password123");
  console.log("   Restaurant: chef@greengarden.com / password123");
  console.log("   Restaurant: owner@saborbrasil.com / password123");
  console.log("   Restaurant: chef@fitlife.com / password123");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
