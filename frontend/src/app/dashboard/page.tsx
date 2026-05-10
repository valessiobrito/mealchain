"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useAuthStore } from "@/store";
import { api, Reservation, MealPackage } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getTimeOfDay,
  getMealTypeLabel,
  getMealTypeColor,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import {
  Leaf,
  Calendar,
  Star,
  TrendingUp,
  ShoppingCart,
  QrCode,
  Sparkles,
  Loader2,
  ArrowRight,
  Clock,
  MapPin,
  Award,
  BarChart3,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

export default function CustomerDashboard() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState<MealPackage[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [sustainability, setSustainability] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [reward, setReward] = useState<any>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const [pkgs, resvs, sust, recs, rew] = await Promise.all([
        api.getActivePackages().catch(() => []),
        api.getReservations({ upcoming: "true" }).catch(() => []),
        api.getSustainability().catch(() => ({ totals: { mealsSaved: 0, wasteReducedKg: 0, co2SavedKg: 0 } })),
        api.getAiRecommendations().catch(() => ({ recommendations: [] })),
        api.getRewards().catch(() => ({ points: 0, tier: "bronze" })),
      ]);
      setPackages(pkgs);
      setReservations(resvs.slice(0, 5));
      setSustainability(sust);
      setRecommendations((recs as any).recommendations || []);
      setReward(rew);
    } catch {
      toast.error("Erro ao carregar dashboard");
    } finally {
      setLoading(false);
    }
  }

  const totalMeals = packages.reduce((s, p) => s + p.mealsRemaining, 0);
  const gretting = getTimeOfDay();

  const nutritionData = [
    { name: "Proteína", value: 35 },
    { name: "Carbs", value: 45 },
    { name: "Gorduras", value: 20 },
  ];
  const NUTRITION_COLORS = ["#16a34a", "#ea580c", "#f59e0b"];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <Loader2 size={32} className="animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome */}
          <div className="mb-8 animate-fade-in">
            <h1 className="text-3xl font-extrabold text-stone-900">
              {gretting}, {user?.name?.split(" ")[0]}!
            </h1>
            <p className="text-stone-500 mt-1">
              Aqui está o resumo da sua jornada sustentável.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                label: "Refeições Restantes",
                value: totalMeals,
                icon: Utensils,
                color: "text-green-600",
                bg: "bg-green-50",
              },
              {
                label: "Próximas Reservas",
                value: reservations.length,
                icon: Calendar,
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                label: "Pontos de Recompensa",
                value: reward?.points || 0,
                icon: Award,
                color: "text-amber-600",
                bg: "bg-amber-50",
              },
              {
                label: "CO₂ Salvo (kg)",
                value: sustainability?.totals?.co2SavedKg || 0,
                icon: Leaf,
                color: "text-emerald-600",
                bg: "bg-emerald-50",
              },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="card-padded animate-fade-in"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <stat.icon size={20} className={stat.color} />
                </div>
                <div className="text-2xl font-extrabold text-stone-900">{stat.value}</div>
                <div className="text-sm text-stone-500">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8 animate-fade-in">
            <Link
              href="/scheduling"
              className="card-padded flex items-center gap-3 hover:border-green-500 transition-all group"
            >
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Calendar size={20} className="text-green-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-stone-900 group-hover:text-green-700">Agendar</div>
                <div className="text-xs text-stone-500">Nova refeição</div>
              </div>
            </Link>
            <Link
              href="/checkout"
              className="card-padded flex items-center gap-3 hover:border-orange-500 transition-all group"
            >
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <ShoppingCart size={20} className="text-orange-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-stone-900 group-hover:text-orange-700">Comprar</div>
                <div className="text-xs text-stone-500">Plano mensal</div>
              </div>
            </Link>
            <Link
              href="/analytics"
              className="card-padded flex items-center gap-3 hover:border-blue-500 transition-all group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <BarChart3 size={20} className="text-blue-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-stone-900 group-hover:text-blue-700">Impacto</div>
                <div className="text-xs text-stone-500">Sustentabilidade</div>
              </div>
            </Link>
            <Link
              href="/marketplace"
              className="card-padded flex items-center gap-3 hover:border-emerald-500 transition-all group"
            >
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                <MapPin size={20} className="text-emerald-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-stone-900 group-hover:text-emerald-700">Explorar</div>
                <div className="text-xs text-stone-500">Restaurantes</div>
              </div>
            </Link>
          </div>

          {/* Main content */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left: Reservations + Packages */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upcoming reservations */}
              <div className="card-padded animate-fade-in">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-stone-900 flex items-center gap-2">
                    <Calendar size={20} className="text-green-600" />
                    Próximas Reservas
                  </h2>
                  <Link href="/scheduling" className="text-sm text-green-600 font-semibold hover:text-green-700">
                    Agendar +
                  </Link>
                </div>
                {reservations.length === 0 ? (
                  <div className="text-center py-8 text-stone-400">
                    <Calendar size={40} className="mx-auto mb-3 opacity-50" />
                    <p>Nenhuma reserva futura</p>
                    <Link href="/scheduling" className="text-green-600 text-sm font-medium mt-1 inline-block">
                      Agende sua primeira refeição
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reservations.map((r) => (
                      <div key={r.id} className="flex items-center gap-3 p-3 bg-warm-50 rounded-xl">
                        <div className="text-2xl flex-shrink-0">
                          {r.meal?.type === "BREAKFAST" ? "🥐" : r.meal?.type === "LUNCH" ? "🍽️" : r.meal?.type === "DINNER" ? "🍷" : "🥗"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-stone-900 text-sm truncate">{r.meal?.name}</div>
                          <div className="text-xs text-stone-500">{r.restaurant?.name}</div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-stone-400">
                            <span className="flex items-center gap-1"><Clock size={12} />{formatDate(r.date)}</span>
                            <span className={`px-2 py-0.5 rounded-full ${getStatusColor(r.status)}`}>
                              {getStatusLabel(r.status)}
                            </span>
                          </div>
                        </div>
                        <div className="text-xs font-mono text-green-600 truncate max-w-[80px]">{r.qrCode.slice(0, 12)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Active packages */}
              <div className="card-padded animate-fade-in">
                <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                  <ShoppingCart size={20} className="text-orange-600" />
                  Pacotes Ativos
                </h2>
                {packages.length === 0 ? (
                  <div className="text-center py-6 text-stone-400">
                    <ShoppingCart size={32} className="mx-auto mb-2 opacity-50" />
                    <p>Nenhum pacote ativo</p>
                    <Link href="/checkout" className="btn-primary inline-block mt-3 text-sm py-2 px-4">
                      Comprar Plano
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {packages.map((pkg) => (
                      <div key={pkg.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                        <div>
                          <div className="font-semibold text-stone-900">{pkg.name}</div>
                          <div className="text-xs text-stone-500">
                            Expira em {formatDate(pkg.expiryDate)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-extrabold text-orange-600">{pkg.mealsRemaining}</div>
                          <div className="text-xs text-orange-500">de {pkg.mealsIncluded}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sustainability Impact */}
              <div className="card-padded animate-fade-in gradient-sustainability text-white">
                <h2 className="font-bold mb-4 flex items-center gap-2">
                  <Leaf size={20} />
                  Seu Impacto Sustentável
                </h2>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-extrabold">{sustainability?.totals?.mealsSaved || 0}</div>
                    <div className="text-xs text-green-200">Refeições Salvas</div>
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold">{sustainability?.totals?.wasteReducedKg || 0} kg</div>
                    <div className="text-xs text-green-200">Resíduo Reduzido</div>
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold">{sustainability?.totals?.co2SavedKg || 0} kg</div>
                    <div className="text-xs text-green-200">CO₂ Evitado</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: AI + Nutrition */}
            <div className="space-y-6">
              {/* AI Recommendations */}
              <div className="card-padded animate-fade-in">
                <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                  <Sparkles size={20} className="text-purple-600" />
                  Recomendações IA
                </h2>
                <div className="space-y-3">
                  {recommendations.slice(0, 4).map((rec: any, i: number) => (
                    <div key={i} className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                      <div className="font-semibold text-stone-900 text-sm">{rec.name}</div>
                      <div className="text-xs text-stone-500 mt-1">{rec.reason}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded-full">
                          {getMealTypeLabel(rec.type)}
                        </span>
                        <span className="text-xs text-purple-600">{Math.round(rec.confidence * 100)}% match</span>
                      </div>
                    </div>
                  ))}
                  {recommendations.length === 0 && (
                    <p className="text-sm text-stone-400 text-center py-4">
                      IA analisando suas preferências...
                    </p>
                  )}
                </div>
              </div>

              {/* Nutrition ring */}
              <div className="card-padded animate-fade-in text-center">
                <h2 className="font-bold text-stone-900 mb-4">Nutrição Hoje</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={nutritionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {nutritionData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={NUTRITION_COLORS[index]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2 text-xs">
                  {nutritionData.map((item) => (
                    <div key={item.name} className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: NUTRITION_COLORS[nutritionData.indexOf(item)] }} />
                      <span className="text-stone-600">{item.name}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-sm text-stone-500">
                  <span className="font-bold text-green-600">1,850</span> / 2,000 kcal
                </div>
              </div>

              {/* Reward tier */}
              <div className="card-padded animate-fade-in text-center">
                <Award size={32} className="text-amber-500 mx-auto mb-2" />
                <div className="text-lg font-bold text-stone-900 capitalize">
                  Tier {reward?.tier || "Bronze"}
                </div>
                <div className="text-sm text-stone-500 mt-1">
                  {reward?.points || 0} pontos acumulados
                </div>
                <div className="w-full bg-stone-200 rounded-full h-2 mt-3">
                  <div
                    className="h-2 rounded-full bg-amber-500 transition-all"
                    style={{ width: `${Math.min(((reward?.points || 0) / 500) * 100, 100)}%` }}
                  />
                </div>
                <div className="text-xs text-stone-400 mt-1">
                  {500 - (reward?.points || 0)} pts para o próximo tier
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
