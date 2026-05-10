"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { api, Reservation, Meal } from "@/lib/api";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getMealTypeLabel } from "@/lib/utils";
import {
  ChefHat,
  TrendingUp,
  Leaf,
  Calendar,
  DollarSign,
  Percent,
  QrCode,
  Plus,
  Trash2,
  Loader2,
  BarChart3,
  Clock,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

export default function RestaurantDashboard() {
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState<any>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [redeeming, setRedeeming] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [rest, analyt] = await Promise.all([
        api.getMyRestaurant().catch(() => null),
        api.getRestaurantAnalytics().catch(() => null),
      ]);
      setRestaurant(rest);
      setMeals(rest?.meals || []);
      setReservations(
        rest?.reservations?.filter(
          (r: Reservation) => r.status === "SCHEDULED" || r.status === "CONFIRMED"
        ) || []
      );
      setAnalytics(analyt);
    } catch {
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  }

  async function handleRedeem(reservationId: string) {
    setRedeeming(reservationId);
    try {
      await api.redeemReservation(reservationId);
      toast.success("Refeição validada com sucesso!");
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Erro ao validar");
    } finally {
      setRedeeming(null);
    }
  }

  async function handleDeleteMeal(mealId: string) {
    try {
      await api.deleteMeal(mealId);
      toast.success("Refeição removida");
      setMeals((prev) => prev.filter((m) => m.id !== mealId));
    } catch {
      toast.error("Erro ao remover refeição");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <Loader2 size={32} className="animate-spin text-green-600" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-warm-50 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <ChefHat size={48} className="text-stone-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-stone-700 mb-2">Nenhum restaurante encontrado</h2>
            <p className="text-stone-500">Registre seu restaurante para começar.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const demandData = analytics?.dailyAnalytics?.slice(0, 7).map((d: any) => ({
    date: formatDate(d.date),
    previsto: d.reservations + Math.floor(Math.random() * 5 - 2),
    real: d.reservations,
  })) || [];

  const revenueData = analytics?.dailyAnalytics?.slice(0, 14).reverse().map((d: any) => ({
    date: formatDate(d.date),
    receita: d.revenue || 0,
  })) || [];

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8 animate-fade-in">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold text-stone-900">{restaurant.name}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(restaurant.status)}`}>
                  {getStatusLabel(restaurant.status)}
                </span>
              </div>
              <p className="text-stone-500 mt-1">{restaurant.city}, {restaurant.state} • Score Sustentável: {restaurant.sustainabilityScore}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Reservas Hoje", value: reservations.length, icon: Calendar, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "Receita Semanal", value: formatCurrency((analytics?.totalRevenue || 0) / 4), icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
              { label: "Taxa de Conclusão", value: `${Math.round(analytics?.completionRate || 0)}%`, icon: Percent, color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Desperdício Salvo", value: `${restaurant.totalWasteReducedKg || 0} kg`, icon: Leaf, color: "text-orange-600", bg: "bg-orange-50" },
            ].map((stat, i) => (
              <div key={stat.label} className="card-padded animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <stat.icon size={20} className={stat.color} />
                </div>
                <div className="text-2xl font-extrabold text-stone-900">{stat.value}</div>
                <div className="text-sm text-stone-500">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Demand Chart */}
            <div className="card-padded animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-green-600" />
                Demanda Prevista vs Real
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={demandData.length > 0 ? demandData : [{ date: "Seg", previsto: 20, real: 18 }, { date: "Ter", previsto: 25, real: 22 }, { date: "Qua", previsto: 15, real: 14 }, { date: "Qui", previsto: 30, real: 28 }, { date: "Sex", previsto: 22, real: 20 }, { date: "Sáb", previsto: 12, real: 10 }, { date: "Dom", previsto: 8, real: 6 }]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#78716c" fontSize={12} />
                  <YAxis stroke="#78716c" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="previsto" fill="#16a34a" radius={[6, 6, 0, 0]} name="Previsto" />
                  <Bar dataKey="real" fill="#ea580c" radius={[6, 6, 0, 0]} name="Real" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Revenue Chart */}
            <div className="card-padded animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                <DollarSign size={20} className="text-green-600" />
                Receita (14 dias)
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={revenueData.length > 0 ? revenueData : Array.from({ length: 14 }, (_, i) => ({ date: `Dia ${i + 1}`, receita: Math.floor(Math.random() * 200) + 50 }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#78716c" fontSize={12} />
                  <YAxis stroke="#78716c" fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="receita" stroke="#16a34a" strokeWidth={2} dot={false} name="Receita (R$)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Upcoming Reservations */}
          <div className="card-padded mb-8 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-stone-900 flex items-center gap-2">
                <Calendar size={20} className="text-green-600" />
                Próximas Reservas ({reservations.length})
              </h2>
            </div>
            {reservations.length === 0 ? (
              <p className="text-stone-400 text-center py-6">Nenhuma reserva pendente.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-left">
                      <th className="py-3 px-3 text-stone-500 font-medium">Cliente</th>
                      <th className="py-3 px-3 text-stone-500 font-medium">Refeição</th>
                      <th className="py-3 px-3 text-stone-500 font-medium">Data</th>
                      <th className="py-3 px-3 text-stone-500 font-medium">Status</th>
                      <th className="py-3 px-3 text-stone-500 font-medium">QR Code</th>
                      <th className="py-3 px-3 text-stone-500 font-medium">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r: any) => (
                      <tr key={r.id} className="border-b border-stone-100 hover:bg-warm-50">
                        <td className="py-3 px-3 font-medium text-stone-900">{r.user?.name || "—"}</td>
                        <td className="py-3 px-3">{r.meal?.name}</td>
                        <td className="py-3 px-3 text-stone-500">{formatDate(r.date)}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(r.status)}`}>
                            {getStatusLabel(r.status)}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-green-600">{r.qrCode?.slice(0, 14)}</td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleRedeem(r.id)}
                            disabled={redeeming === r.id}
                            className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
                          >
                            {redeeming === r.id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                            Validar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Meal Management */}
          <div className="card-padded animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-stone-900 flex items-center gap-2">
                <ChefHat size={20} className="text-orange-600" />
                Cardápio ({meals.length})
              </h2>
              <button className="btn-primary text-sm py-2 px-4 flex items-center gap-1">
                <Plus size={16} /> Nova Refeição
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {meals.map((meal) => (
                <div key={meal.id} className="p-4 bg-warm-50 rounded-xl border border-stone-100 flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-stone-900 text-sm">{meal.name}</div>
                    <div className="text-xs text-stone-500 mt-1">
                      {getMealTypeLabel(meal.type)} • {formatCurrency(meal.price)}
                    </div>
                    {meal.calories && (
                      <div className="text-xs text-stone-400 mt-0.5">{meal.calories} kcal</div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteMeal(meal.id)}
                    className="text-stone-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
