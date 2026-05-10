"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Leaf, Wallet, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { login, walletLogin } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      toast.success("Login realizado com sucesso!");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Credenciais inválidas");
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnect = async () => {
    setWalletLoading(true);
    try {
      // Mock wallet connection — in production, use @solana/wallet-adapter
      await new Promise((r) => setTimeout(r, 1500));
      const mockAddress =
        "SoLaNa" + Math.random().toString(36).slice(2, 38);
      await walletLogin(mockAddress);
      toast.success("Carteira conectada!");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Falha na conexão da carteira");
    } finally {
      setWalletLoading(false);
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
              Bem-vindo de volta
            </h2>
            <p className="text-stone-500 mt-2">
              Entre na sua conta para continuar
            </p>
          </div>

          {/* Card */}
          <div className="card-padded">
            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Email form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="seu@email.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Senha
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pr-12"
                    placeholder="••••••••"
                    required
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
                Entrar
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-4 text-stone-500">ou</span>
              </div>
            </div>

            {/* Wallet login */}
            <button
              onClick={handleWalletConnect}
              disabled={walletLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl border-2 border-stone-300 font-semibold text-stone-700 hover:border-green-600 hover:text-green-700 transition-all"
            >
              {walletLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Wallet size={20} />
              )}
              Conectar Carteira Solana
            </button>
          </div>

          {/* Register link */}
          <p className="text-center mt-6 text-stone-500">
            Não tem conta?{" "}
            <Link
              href="/register"
              className="text-green-600 font-semibold hover:text-green-700"
            >
              Criar conta
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
