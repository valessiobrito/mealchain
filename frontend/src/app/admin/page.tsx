"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useAuthStore } from "@/store";
import { api, Restaurant, Transaction } from "@/lib/api";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import {
  Shield,
  Users,
  Store,
  ShoppingCart,
  DollarSign,
  Leaf,
  TrendingUp,
  CheckCircle,
  XCircle,
  Loader2,
  BarChart3,
  Wallet,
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
} from "recharts";

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [pendingRestaurants, setPendingRestaurants] = useState<Restaurant[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const [approving, setApproving] = useState<string | null>(null);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [s, rest, usr, tx, an, sc] = await Promise.all([
        api.getAdminStats().catch(() => null),
        api.getAdminRestaurants({ status: "PENDING" }).catch(() => []),
        api.getAdminUsers().catch(() => []),
        api.getAdminTransactions().catch(() => []),
        api.getAdminAnalytics().catch(() => null),
        api.getSmartContracts().catch(() => ({ contracts: [] })),
      ]);
      setStats(s);
      setPendingRestaurants(rest);
      setUsers(usr.slice(0, 10));
      setTransactions(tx.slice(0, 10));
      setAnalytics(an);
      setContracts((sc as any).contracts || []);
    } catch {
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id: string, status: string) {
    setApproving(id);
    try {
      await api.approveRestaurant(id, status);
      toast.success(status === "APPROVED" ? "Restaurante aprovado!" : "Restaurante rejeitado");
      loadAll();
    } catch {
      toast.error("Erro ao processar");
    } finally {
      setApproving(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <Loader2 size={32} className="animate-spin text-green-600" />
      </div>
    );
  }

  const dailyReservations = analytics?.dailyReservations?.slice(-14).map((d: any) => ({
    date: formatDate(d.date),
    reservas: d.count,
  })) || Array.from({ length: 14 }, (_, i) => ({ date: `Dia ${i + 1}`, reservas: Math.floor(Math.random() * 25) + 5 }));

  const userGrowth = analytics?.userGrowth?.map((u: any) => ({
    month: u.month,
    usuarios: u.count,
  })) || [];

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8 animate-fade-in">
            <Shield size={32} className="text-green-600" />
            <div>
              <h1 className="text-3xl font-extrabold text-stone-900">Admin Panel</h1>
              <p className="text-stone-500 text-sm">{user?.name}</p>
            </div>
          </div>

          {/* Overview Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
            {[
              { label: "Usuários", value: stats?.totalUsers || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "Restaurantes", value: stats?.totalRestaurants || 0, icon: Store, color: "text-green-600", bg: "bg-green-50" },
              { label: "Pendentes", value: stats?.pendingRestaurants || 0, icon: Shield, color: "text-amber-600", bg: "bg-amber-50" },
              { label: "Reservas", value: stats?.totalReservations || 0, icon: ShoppingCart, color: "text-purple-600", bg: "bg-purple-50" },
              { label: "Receita Total", value: formatCurrency(stats?.totalRevenue || 0), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
            ].map((stat, i) => (
              <div key={stat.label} className="card-padded animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <stat.icon size={20} className={stat.color} />
                </div>
                <div className="text-xl font-extrabold text-stone-900">{stat.value}</div>
                <div className="text-xs text-stone-500">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Sustainability */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "Refeições Salvas", value: stats?.sustainability?.mealsSaved || 0, icon: Leaf },
              { label: "Resíduo Reduzido", value: `${stats?.sustainability?.wasteReducedKg || 0} kg`, icon: TrendingUp },
              { label: "CO₂ Evitado", value: `${stats?.sustainability?.co2SavedKg || 0} kg`, icon: TrendingUp },
            ].map((s, i) => (
              <div key={s.label} className="card-padded text-center gradient-sustainability text-white animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
                <s.icon size={24} className="mx-auto mb-2" />
                <div className="text-2xl font-extrabold">{s.value}</div>
                <div className="text-xs text-green-200">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <div className="card-padded animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                <BarChart3 size={20} className="text-green-600" />
                Reservas Diárias
              </h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={dailyReservations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#78716c" fontSize={11} />
                  <YAxis stroke="#78716c" fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="reservas" stroke="#16a34a" strokeWidth={2} dot={false} name="Reservas" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card-padded animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                <Users size={20} className="text-green-600" />
                Crescimento de Usuários (6 meses)
              </h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={userGrowth.length > 0 ? userGrowth : Array.from({ length: 6 }, (_, i) => ({ month: `2024-${String(i + 1).padStart(2, "0")}`, usuarios: (i + 1) * 15 }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#78716c" fontSize={11} />
                  <YAxis stroke="#78716c" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="usuarios" fill="#ea580c" radius={[6, 6, 0, 0]} name="Novos Usuários" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Pending Approvals */}
            <div className="card-padded animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                <Shield size={20} className="text-amber-600" />
                Aprovações Pendentes ({pendingRestaurants.length})
              </h2>
              {pendingRestaurants.length === 0 ? (
                <p className="text-stone-400 text-center py-6">Nenhum restaurante pendente.</p>
              ) : (
                <div className="space-y-3">
                  {pendingRestaurants.map((r) => (
                    <div key={r.id} className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold text-stone-900">{r.name}</div>
                          <div className="text-xs text-stone-500">{r.city}, {r.state} • {r.cuisine?.join(", ")}</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(r.status)}`}>
                          {getStatusLabel(r.status)}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleApprove(r.id, "APPROVED")}
                          disabled={approving === r.id}
                          className="flex-1 flex items-center justify-center gap-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                        >
                          {approving === r.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                          Aprovar
                        </button>
                        <button
                          onClick={() => handleApprove(r.id, "REJECTED")}
                          disabled={approving === r.id}
                          className="flex-1 flex items-center justify-center gap-1 bg-red-100 text-red-700 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition-colors"
                        >
                          <XCircle size={14} />
                          Rejeitar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Smart Contracts */}
            <div className="card-padded animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
                <Wallet size={20} className="text-purple-600" />
                Smart Contracts (Devnet)
              </h2>
              <div className="space-y-3">
                {contracts.map((c: any, i: number) => (
                  <div key={i} className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-stone-900 text-sm">{c.name}</span>
                      <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded-full">{c.status}</span>
                    </div>
                    <div className="text-xs font-mono text-stone-500 truncate">{c.address}</div>
                    <div className="flex gap-3 mt-1 text-xs text-stone-500">
                      <span>Supply: {c.totalSupply?.toLocaleString()}</span>
                      <span>Holders: {c.holders}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div className="card-padded animate-fade-in">
            <h2 className="font-bold text-stone-900 mb-4 flex items-center gap-2">
              <DollarSign size={20} className="text-green-600" />
              Transações Recentes
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-left">
                    <th className="py-3 px-3 text-stone-500 font-medium">Usuário</th>
                    <th className="py-3 px-3 text-stone-500 font-medium">Tipo</th>
                    <th className="py-3 px-3 text-stone-500 font-medium">Valor</th>
                    <th className="py-3 px-3 text-stone-500 font-medium">Data</th>
                    <th className="py-3 px-3 text-stone-500 font-medium">Descrição</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-stone-100 hover:bg-warm-50">
                      <td className="py-3 px-3 font-medium text-stone-900">{tx.user?.name || "—"}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-1 bg-stone-100 rounded-full text-xs">{tx.type}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-green-600">{formatCurrency(tx.amount)}</td>
                      <td className="py-3 px-3 text-stone-500">{formatDate(tx.createdAt)}</td>
                      <td className="py-3 px-3 text-stone-500 text-xs">{tx.description || "—"}</td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-stone-400">
                        Nenhuma transação encontrada.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
