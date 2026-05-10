import express from "express";
import cors from "cors";
import { config } from "./config";
import { prisma } from "./db";

// Route imports
import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import restaurantRoutes from "./routes/restaurants";
import mealRoutes from "./routes/meals";
import reservationRoutes from "./routes/reservations";
import packageRoutes from "./routes/packages";
import adminRoutes from "./routes/admin";
import analyticsRoutes from "./routes/analytics";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/analytics", analyticsRoutes);

// Error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
);

// Start server
app.listen(config.port, () => {
  console.log(`🍽️  MealChain API running on http://localhost:${config.port}`);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default app;
