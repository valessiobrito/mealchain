import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../db";
import { config } from "../config";
import { authenticate } from "../middleware/auth";

const router = Router();

// ─── Validation Schemas ──────────────────────────────────────────────────────

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  role: z.enum(["CUSTOMER", "RESTAURANT", "ADMIN"]).optional(),
  walletAddress: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const walletLoginSchema = z.object({
  walletAddress: z.string().min(32),
  signature: z.string().optional(), // mock — not verified in MVP
});

// ─── Helper ──────────────────────────────────────────────────────────────────

function generateToken(userId: string, email: string, role: string) {
  return jwt.sign({ userId, email, role }, config.jwtSecret, {
    expiresIn: 604800, // 7 days in seconds
  });
}

// ─── REGISTER ────────────────────────────────────────────────────────────────

router.post("/register", async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        role: data.role || "CUSTOMER",
        walletAddress: data.walletAddress,
      },
    });

    // Auto-create reward account & nutrition profile
    await prisma.reward.create({
      data: { userId: user.id, points: 0, tier: "bronze" },
    });
    await prisma.nutritionProfile.create({
      data: { userId: user.id },
    });

    const token = generateToken(user.id, user.email, user.role);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: { userId: user.id, token, expiresAt },
    });

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        walletAddress: user.walletAddress,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error("Register error:", error);
    return res.status(500).json({ error: "Registration failed" });
  }
});

// ─── LOGIN ───────────────────────────────────────────────────────────────────

router.post("/login", async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = generateToken(user.id, user.email, user.role);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: { userId: user.id, token, expiresAt },
    });

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        walletAddress: user.walletAddress,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error("Login error:", error);
    return res.status(500).json({ error: "Login failed" });
  }
});

// ─── WALLET LOGIN ────────────────────────────────────────────────────────────

router.post("/wallet", async (req: Request, res: Response) => {
  try {
    const data = walletLoginSchema.parse(req.body);

    // Mock wallet authentication — in production, verify signature
    let user = await prisma.user.findFirst({
      where: { walletAddress: data.walletAddress },
    });

    if (!user) {
      // Auto-register via wallet
      user = await prisma.user.create({
        data: {
          email: `wallet_${data.walletAddress.slice(0, 8)}@mealchain.io`,
          passwordHash: await bcrypt.hash(data.walletAddress, 12),
          name: `Wallet User ${data.walletAddress.slice(0, 6)}`,
          role: "CUSTOMER",
          walletAddress: data.walletAddress,
        },
      });
      await prisma.reward.create({
        data: { userId: user.id, points: 0, tier: "bronze" },
      });
      await prisma.nutritionProfile.create({
        data: { userId: user.id },
      });
    }

    const token = generateToken(user.id, user.email, user.role);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: { userId: user.id, token, expiresAt },
    });

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        walletAddress: user.walletAddress,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error("Wallet login error:", error);
    return res.status(500).json({ error: "Wallet login failed" });
  }
});

// ─── LOGOUT ──────────────────────────────────────────────────────────────────

router.post("/logout", authenticate, async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  return res.json({ success: true });
});

// ─── ME (current user) ───────────────────────────────────────────────────────

router.get("/me", authenticate, async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    include: {
      rewards: true,
      nutritionProfile: true,
    },
  });

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const { passwordHash, ...safeUser } = user;
  return res.json(safeUser);
});

export default router;
