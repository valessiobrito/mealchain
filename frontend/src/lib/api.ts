// API client for MealChain backend

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("mealchain_token", token);
      } else {
        localStorage.removeItem("mealchain_token");
      }
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== "undefined") {
      return localStorage.getItem("mealchain_token");
    }
    return null;
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", body, headers = {} } = options;

    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: "Request failed" }));
      throw new Error(error.error || `HTTP ${res.status}`);
    }

    return res.json();
  }

  // Auth
  async register(data: { email: string; password: string; name: string; role?: string }) {
    const res = await this.request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: data,
    });
    this.setToken(res.token);
    return res;
  }

  async login(data: { email: string; password: string }) {
    const res = await this.request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: data,
    });
    this.setToken(res.token);
    return res;
  }

  async walletLogin(walletAddress: string) {
    const res = await this.request<{ token: string; user: User }>("/auth/wallet", {
      method: "POST",
      body: { walletAddress },
    });
    this.setToken(res.token);
    return res;
  }

  async logout() {
    await this.request("/auth/logout", { method: "POST" });
    this.setToken(null);
  }

  async getMe() {
    return this.request<User>("/auth/me");
  }

  // Users
  async getProfile() {
    return this.request<UserProfile>("/users/profile");
  }

  async updateProfile(data: Partial<User>) {
    return this.request<User>("/users/profile", { method: "PATCH", body: data });
  }

  async getRewards() {
    return this.request<Reward>("/users/rewards");
  }

  async getNotifications() {
    return this.request<Notification[]>("/users/notifications");
  }

  async markNotificationRead(id: string) {
    return this.request(`/users/notifications/${id}/read`, { method: "PATCH" });
  }

  async getSustainability() {
    return this.request<{ logs: SustainabilityLog[]; totals: SustainabilityTotals }>(
      "/users/sustainability"
    );
  }

  // Restaurants
  async getRestaurants(params?: { cuisine?: string; city?: string; search?: string }) {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return this.request<Restaurant[]>(`/restaurants/marketplace?${query}`);
  }

  async getRestaurant(id: string) {
    return this.request<Restaurant>(`/restaurants/${id}`);
  }

  async getMyRestaurant() {
    return this.request<Restaurant & { meals: Meal[]; reservations: Reservation[] }>(
      "/restaurants/owner/me"
    );
  }

  async createRestaurant(data: Partial<Restaurant>) {
    return this.request<Restaurant>("/restaurants", { method: "POST", body: data });
  }

  // Meals
  async getMeals(params?: { restaurantId?: string; type?: string }) {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return this.request<Meal[]>(`/meals?${query}`);
  }

  async createMeal(data: Partial<Meal>) {
    return this.request<Meal>("/meals", { method: "POST", body: data });
  }

  async updateMeal(id: string, data: Partial<Meal>) {
    return this.request<Meal>(`/meals/${id}`, { method: "PATCH", body: data });
  }

  async deleteMeal(id: string) {
    return this.request(`/meals/${id}`, { method: "DELETE" });
  }

  // Reservations
  async getReservations(params?: { status?: string; upcoming?: string }) {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return this.request<Reservation[]>(`/reservations?${query}`);
  }

  async createReservation(data: {
    restaurantId: string;
    mealId: string;
    timeSlotId: string;
    mealPackageId?: string;
    date: string;
  }) {
    return this.request<Reservation>("/reservations", { method: "POST", body: data });
  }

  async cancelReservation(id: string) {
    return this.request(`/reservations/${id}/cancel`, { method: "PATCH" });
  }

  async redeemReservation(id: string) {
    return this.request(`/reservations/${id}/redeem`, { method: "POST" });
  }

  // Packages
  async getPackages() {
    return this.request<MealPackage[]>("/packages");
  }

  async getActivePackages() {
    return this.request<MealPackage[]>("/packages/active");
  }

  async getPlans() {
    return this.request<Plan[]>("/packages/plans");
  }

  async purchasePackage(data: { name: string; mealsIncluded: number; price: number }) {
    return this.request<MealPackage>("/packages/purchase", { method: "POST", body: data });
  }

  // Admin
  async getAdminStats() {
    return this.request<AdminStats>("/admin/stats");
  }

  async getAdminUsers(params?: { role?: string }) {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return this.request<User[]>(`/admin/users?${query}`);
  }

  async getAdminRestaurants(params?: { status?: string }) {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return this.request<Restaurant[]>(`/admin/restaurants?${query}`);
  }

  async approveRestaurant(id: string, status: string) {
    return this.request(`/admin/restaurants/${id}/approve`, {
      method: "PATCH",
      body: { status },
    });
  }

  async getAdminTransactions() {
    return this.request<Transaction[]>("/admin/transactions");
  }

  async getSmartContracts() {
    return this.request("/admin/smart-contracts");
  }

  // Analytics
  async getRestaurantAnalytics() {
    return this.request("/analytics/restaurant");
  }

  async getAdminAnalytics() {
    return this.request("/analytics/admin");
  }

  async getAiRecommendations() {
    return this.request("/analytics/ai/recommendations");
  }

  async getAiNutrition() {
    return this.request("/analytics/ai/nutrition");
  }
}

export const api = new ApiClient();

// ─── Types ───────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "RESTAURANT" | "ADMIN";
  avatarUrl?: string;
  walletAddress?: string;
  createdAt: string;
  updatedAt: string;
  rewards?: Reward;
  nutritionProfile?: NutritionProfile;
}

export interface UserProfile extends User {
  mealPackages: MealPackage[];
  sustainabilityLog: SustainabilityLog[];
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  cuisine: string[];
  imageUrl?: string;
  capacity: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  sustainabilityScore: number;
  totalMealsSaved: number;
  totalWasteReducedKg: number;
  createdAt: string;
  meals?: Meal[];
  timeSlots?: TimeSlot[];
  reservations?: Reservation[];
  _count?: { reservations: number };
}

export interface Meal {
  id: string;
  restaurantId: string;
  name: string;
  description?: string;
  type: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
  price: number;
  imageUrl?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  dietaryTags: string[];
  available: boolean;
  restaurant?: { name: string; city: string };
}

export interface TimeSlot {
  id: string;
  restaurantId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  reservedCount: number;
  available: boolean;
}

export interface Reservation {
  id: string;
  userId: string;
  restaurantId: string;
  mealId: string;
  timeSlotId: string;
  mealPackageId?: string;
  date: string;
  status: "SCHEDULED" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  qrCode: string;
  redeemedAt?: string;
  rating?: number;
  review?: string;
  meal?: Meal;
  restaurant?: { name: string; address: string; imageUrl?: string };
  timeSlot?: TimeSlot;
}

export interface MealPackage {
  id: string;
  userId: string;
  name: string;
  mealsIncluded: number;
  mealsRemaining: number;
  price: number;
  purchaseDate: string;
  expiryDate: string;
  active: boolean;
  tokenizedOnChain: boolean;
  tokenMintAddress?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  mealPackageId?: string;
  reservationId?: string;
  type: string;
  amount: number;
  tokenAmount: number;
  tokenType?: string;
  txSignature?: string;
  description?: string;
  createdAt: string;
  user?: { name: string; email: string };
}

export interface Reward {
  id: string;
  userId: string;
  points: number;
  tier: string;
  totalEarned: number;
  totalSpent: number;
}

export interface NutritionProfile {
  id: string;
  userId: string;
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  dailyCarbsGoal: number;
  dailyFatGoal: number;
  dietaryPreferences: string[];
  allergies: string[];
}

export interface SustainabilityLog {
  id: string;
  userId: string;
  mealsSaved: number;
  wasteReducedKg: number;
  co2SavedKg: number;
  date: string;
}

export interface SustainabilityTotals {
  mealsSaved: number;
  wasteReducedKg: number;
  co2SavedKg: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error" | "reward";
  read: boolean;
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  mealsIncluded: number;
  price: number;
  description: string;
  popular: boolean;
  color: string;
}

export interface AdminStats {
  totalUsers: number;
  totalRestaurants: number;
  totalReservations: number;
  totalTransactions: number;
  pendingRestaurants: number;
  totalRevenue: number;
  sustainability: SustainabilityTotals;
}
