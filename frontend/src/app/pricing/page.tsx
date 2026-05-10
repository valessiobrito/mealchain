"use client";

import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Check, ArrowRight } from "lucide-react";

export default function PricingPage() {
  const plans = [
    {
      name: "Starter",
      meals: 10,
      price: "79,90",
      desc: "Perfeito para experimentar o MealChain",
      features: [
        "10 refeições por mês",
        "Acesso a todos os restaurantes",
        "QR code de validação",
        "Dashboard de impacto",
        "Suporte por email",
      ],
      popular: false,
    },
    {
      name: "Pro",
      meals: 30,
      price: "199,90",
      desc: "Melhor custo-benefício para uso regular",
      features: [
        "30 refeições por mês",
        "Recomendações IA personalizadas",
        "Relatórios nutricionais",
        "Tokenização blockchain",
        "Cashback em pontos",
        "Suporte prioritário",
        "Acesso antecipado a novos restaurantes",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      meals: 60,
      price: "349,90",
      desc: "Para times e uso corporativo",
      features: [
        "60 refeições por mês",
        "Tudo do plano Pro",
        "Painel administrativo",
        "Relatórios de equipe",
        "Faturamento consolidado",
        "Gerente de conta dedicado",
        "Integração API",
        "SLA garantido",
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-extrabold text-stone-900 mb-4">
              Planos Transparentes
            </h1>
            <p className="text-stone-500 text-lg max-w-2xl mx-auto">
              Escolha o plano ideal para você. Cancele a qualquer momento, sem
              multas.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <div
                key={plan.name}
                className={`card-padded animate-fade-in flex flex-col ${
                  plan.popular
                    ? "border-green-600 ring-2 ring-green-600 scale-[1.02]"
                    : ""
                }`}
                style={{ animationDelay: `${i * 120}ms` }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                    MAIS POPULAR
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-stone-900">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-stone-500 mt-1">{plan.desc}</p>
                  <div className="mt-4">
                    <span className="text-5xl font-extrabold text-green-600">
                      R$ {plan.price}
                    </span>
                    <span className="text-stone-500">/mês</span>
                  </div>
                  <p className="text-sm text-stone-500 mt-1">
                    {plan.meals} refeições
                  </p>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm">
                      <Check
                        size={16}
                        className="text-green-600 mt-0.5 flex-shrink-0"
                      />
                      <span className="text-stone-600">{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className={`block w-full text-center py-3 rounded-xl font-semibold transition-all ${
                    plan.popular
                      ? "btn-primary"
                      : "border-2 border-stone-300 text-stone-700 hover:border-green-600 hover:text-green-700"
                  }`}
                >
                  Começar Agora
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
