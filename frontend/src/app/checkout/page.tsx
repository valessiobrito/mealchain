"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { api, Plan } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  Check,
  Loader2,
  Wallet,
  Shield,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

export default function CheckoutPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    try {
      const data = await api.getPlans();
      setPlans(data);
      // Default select Pro
      const pro = data.find((p) => p.name === "Pro");
      if (pro) setSelectedPlan(pro);
    } catch {
      toast.error("Erro ao carregar planos");
    } finally {
      setLoading(false);
    }
  }

  async function handlePurchase() {
    if (!selectedPlan) return;
    setPurchasing(true);

    try {
      await api.purchasePackage({
        name: `${selectedPlan.name} Plan`,
        mealsIncluded: selectedPlan.mealsIncluded,
        price: selectedPlan.price,
      });
      toast.success("Plano adquirido com sucesso!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Erro na compra");
    } finally {
      setPurchasing(false);
    }
  }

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
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-stone-900 mb-8 animate-fade-in">
            Finalizar Compra
          </h1>

          {/* Plan Selection */}
          <div className="card-padded mb-6 animate-fade-in">
            <h2 className="font-bold text-stone-900 mb-4">Escolha seu Plano</h2>
            <div className="grid gap-3">
              {plans.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                    selectedPlan?.id === plan.id
                      ? "border-green-600 bg-green-50"
                      : "border-stone-200 hover:border-green-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedPlan?.id === plan.id
                          ? "border-green-600 bg-green-600"
                          : "border-stone-300"
                      }`}
                    >
                      {selectedPlan?.id === plan.id && (
                        <Check size={12} className="text-white" />
                      )}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-stone-900">
                        {plan.name}
                      </div>
                      <div className="text-sm text-stone-500">
                        {plan.mealsIncluded} refeições • {plan.description}
                      </div>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {formatCurrency(plan.price)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-padded mb-6 animate-fade-in">
            <h2 className="font-bold text-stone-900 mb-4">
              Método de Pagamento
            </h2>
            <div className="p-4 rounded-xl border-2 border-green-600 bg-green-50">
              <div className="flex items-center gap-3">
                <Wallet size={24} className="text-green-600" />
                <div>
                  <div className="font-semibold text-green-700">
                    Pagamento Blockchain (Simulado)
                  </div>
                  <div className="text-sm text-green-600">
                    Sua carteira Solana conectada • Devnet
                  </div>
                </div>
                <div className="ml-auto text-xs bg-green-200 text-green-700 px-2 py-1 rounded-full">
                  SIMULADO
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          {selectedPlan && (
            <div className="card-padded mb-6 animate-fade-in">
              <h2 className="font-bold text-stone-900 mb-4">
                Resumo do Pedido
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Plano {selectedPlan.name}</span>
                  <span className="font-medium">{selectedPlan.mealsIncluded} refeições</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Validade</span>
                  <span className="font-medium">30 dias</span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-3 mt-3">
                  <span className="font-bold text-stone-900">Total</span>
                  <span className="text-xl font-extrabold text-green-600">
                    {formatCurrency(selectedPlan.price)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-4 mb-6 text-xs text-stone-400 animate-fade-in">
            <div className="flex items-center gap-1">
              <Shield size={14} />
              Transação Blockchain
            </div>
            <div className="flex items-center gap-1">
              <Shield size={14} />
              Cancelamento Fácil
            </div>
          </div>

          {/* Purchase button */}
          <button
            onClick={handlePurchase}
            disabled={!selectedPlan || purchasing}
            className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
          >
            {purchasing ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              <ArrowRight size={24} />
            )}
            {purchasing ? "Processando..." : "Comprar Agora"}
          </button>

          <p className="text-center text-xs text-stone-400 mt-4">
            Este é um ambiente de demonstração. Nenhum valor real será cobrado.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
