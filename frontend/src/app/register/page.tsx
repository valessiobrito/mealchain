"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Leaf, Wallet, Loader2, Eye, EyeOff, User, Mail, Lock } from "lucide-react";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const { register, walletLogin } = useAuthStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CUSTOMER");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(email, password, name, role);
      toast.success("Conta criada com sucesso!");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnect = async () => {
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1500));
      const mockAddress =
        "SoLaNa" + Math.random().toString(36).slice(2, 38);
      await walletLogin(mockAddress);
      toast.success("Carteira conectada!");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Falha na conexão da carteira");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md animate-fade-in">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="text-3xl">🥗</span>
              <span className="text-2xl font-bold text-stone-900">
                Meal<span className="text-green-600">Chain</span>
              </span>
            </Link>
            <h2 className="text-2xl font-bold text-stone-900 mt-6">
              Crie sua conta
            </h2>
            <p className="text-stone-500 mt-2">
              Comece a salvar refeições em 2 minutos
            </p>
          </div>

          {/* Card */}
          <div className="card-padded">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Role selector */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Tipo de Conta
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "CUSTOMER", label: "Cliente", icon: "🍽️" },
                  { value: "RESTAURANT", label: "Restaurante", icon: "👨‍🍳" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      role === opt.value
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-stone-200 text-stone-600 hover:border-green-300"
                    }`}
                  >
                    <span className="text-xl">{opt.icon}</span>
                    <span className="font-medium text-sm">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Nome
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-10"
                    placeholder="Seu nome completo"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10"
                    placeholder="seu@email.com"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Senha
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pl-10 pr-12"
                    placeholder="Mínimo 6 caracteres"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : null}
                Criar Conta
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-stone-500">ou</span>
              </div>
            </div>

            <button
              onClick={handleWalletConnect}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl border-2 border-stone-300 font-semibold text-stone-700 hover:border-green-600 hover:text-green-700 transition-all"
            >
              <Wallet size={20} />
              Conectar Carteira Solana
            </button>
          </div>

          <p className="text-center mt-6 text-stone-500">
            Já tem conta?{" "}
            <Link
              href="/login"
              className="text-green-600 font-semibold hover:text-green-700"
            >
              Entrar
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
