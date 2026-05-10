"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart3,
  TrendingUp,
  Leaf,
  DollarSign,
  Users,
  ShoppingCart,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      const [restaurantAnalytics, sustainability] = await Promise.all([
        api.getRestaurantAnalytics().catch(() => null),
        api.getSustainability().catch(() => null),
      ]);
      setData({ restaurantAnalytics, sustainability });
    } catch {
      toast.error("Erro ao carregar analytics");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <Loader2 size={32} className="animate-spin text-green-600" />
      </div>
    );
  }

  // Mock chart data for demo
  const weeklyData = [
    { day: "Seg", refeições: 12, desperdício: 2.1 },
    { day: "Ter", refeições: 18, desperdício: 3.5 },
    { day: "Qua", refeições: 15, desperdício: 2.8 },
    { day: "Qui", refeições: 22, desperdício: 4.2 },
    { day: "Sex", refeições: 20, desperdício: 3.9 },
    { day: "Sáb", refeições: 8, desperdício: 1.5 },
    { day: "Dom", refeições: 5, desperdício: 0.9 },
  ];

  const co2Data = [
    { name: "CO₂ Salvo", value: 45 },
    { name: "Restante", value: 55 },
  ];

  const CO2_COLORS = ["#16a34a", "#e5e7eb"];

  const nutritionData = [
    { name: "Proteína", value: 28, color: "#16a34a" },
    { name: "Carboidratos", value: 45, color: "#ea580c" },
    { name: "Gorduras", value: 27, color: "#f59e0b" },
  ];

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8 animate-fade-in">
            <BarChart3 size={32} className="text-green-600" />
            <h1 className="text-3xl font-extrabold text-stone-900">
              Analytics
            </h1>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                label: "Refeições Salvas",
                value: data?.sustainability?.totals?.mealsSaved || 28,
                icon: Leaf,
                color: "text-green-600",
                bg: "bg-green-50",
              },
              {
                label: "CO₂ Evitado",
                value: `${data?.sustainability?.totals?.co2SavedKg || 45} kg`,
                icon: TrendingUp,
                color: "text-emerald-600",
                bg: "bg-emerald-50",
              },
              {
                label: "Resíduo Reduzido",
                value: `${data?.sustainability?.totals?.wasteReducedKg || 9.8} kg`,
                icon: ShoppingCart,
                color: "text-orange-600",
                bg: "bg-orange-50",
              },
              {
                label: "Economia Estimada",
                value: formatCurrency(420),
                icon: DollarSign,
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="card-padded animate-fade-in"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div
                  className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}
                >
                  <stat.icon size={20} className={stat.color} />
                </div>
                <div className="text-2xl font-extrabold text-stone-900">
                  {stat.value}
                </div>
                <div className="text-sm text-stone-500">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Charts grid */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Weekly chart */}
            <div className="card-padded animate-fade-in">
              <h3 className="font-bold text-stone-900 mb-4">
                Refeições vs Desperdício (kg)
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" stroke="#78716c" fontSize={12} />
                  <YAxis stroke="#78716c" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="refeições"
                    fill="#16a34a"
                    radius={[6, 6, 0, 0]}
                    name="Refeições"
                  />
                  <Bar
                    dataKey="desperdício"
                    fill="#ea580c"
                    radius={[6, 6, 0, 0]}
                    name="Desperdício (kg)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* CO2 Pie */}
            <div className="card-padded animate-fade-in">
              <h3 className="font-bold text-stone-900 mb-4">
                Meta de CO₂ do Mês
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={co2Data}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {co2Data.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CO2_COLORS[index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center mt-2">
                <span className="text-3xl font-extrabold text-green-600">
                  45%
                </span>
                <span className="text-sm text-stone-500 ml-2">
                  da meta mensal
                </span>
              </div>
            </div>
          </div>

          {/* Nutrition breakdown */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-padded animate-fade-in">
              <h3 className="font-bold text-stone-900 mb-4">
                Distribuição Nutricional
              </h3>
              <div className="space-y-4">
                {nutritionData.map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-stone-600">{item.name}</span>
                      <span className="font-semibold text-stone-900">
                        {item.value}%
                      </span>
                    </div>
                    <div className="w-full bg-stone-200 rounded-full h-3">
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${item.value}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sustainability tips */}
            <div className="card-padded animate-fade-in">
              <h3 className="font-bold text-stone-900 mb-4">
                🌱 Dicas de Sustentabilidade
              </h3>
              <div className="space-y-4">
                {[
                  {
                    title: "Agende com antecedência",
                    desc: "Restaurantes que recebem pedidos com 24h de antecedência reduzem o desperdício em 35%.",
                  },
                  {
                    title: "Varie os restaurantes",
                    desc: "Diversificar seus pedidos ajuda mais restaurantes a adotarem práticas sustentáveis.",
                  },
                  {
                    title: "Compartilhe seu impacto",
                    desc: "Cada refeição salva evita 2.5kg de CO₂. Compartilhe nas redes!",
                  },
                ].map((tip, i) => (
                  <div
                    key={i}
                    className="p-4 bg-green-50 rounded-xl border border-green-200"
                  >
                    <div className="font-semibold text-green-800 mb-1">
                      {tip.title}
                    </div>
                    <p className="text-sm text-green-700">{tip.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
