"use client";

import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  ArrowRight,
  Leaf,
  ShoppingCart,
  BarChart3,
  QrCode,
  Wallet,
  Shield,
  TrendingUp,
  Star,
  Clock,
  Users,
  ChevronRight,
  CheckCircle,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-warm-50">
      <Navbar />

      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-24 pb-20 md:pt-32 md:pb-28">
        {/* Background gradient */}
        <div className="absolute inset-0 gradient-hero opacity-[0.03]" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-green-400 rounded-full blur-3xl opacity-10" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-orange-400 rounded-full blur-3xl opacity-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Leaf size={16} />
                Sustentabilidade com Blockchain
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-stone-900 leading-tight mb-6">
                Coma bem.
                <br />
                <span className="text-green-600">Salve o planeta.</span>
              </h1>
              <p className="text-lg text-stone-600 leading-relaxed mb-8 max-w-lg">
                Assine pacotes de refeições mensais, agende onde e quando comer,
                e ajude restaurantes a reduzir o desperdício de alimentos com
                inteligência preditiva.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/register" className="btn-primary flex items-center gap-2 text-lg px-8 py-4">
                  Começar Grátis <ArrowRight size={20} />
                </Link>
                <Link href="/marketplace" className="btn-outline flex items-center gap-2 text-lg px-8 py-4">
                  Explorar Restaurantes
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-stone-500">
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-600" />
                  Sem complicação
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-600" />
                  Cancele quando quiser
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-600" />
                  Blockchain seguro
                </div>
              </div>
            </div>

            {/* Hero illustration */}
            <div className="hidden md:flex justify-center animate-fade-in">
              <div className="relative">
                <div className="w-80 h-80 bg-white rounded-3xl shadow-2xl p-8 border border-stone-200 rotate-3">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🥗</div>
                    <div className="text-sm text-stone-500 font-medium">Seu Plano</div>
                    <div className="text-3xl font-extrabold text-green-600 mt-1">Pro</div>
                    <div className="text-stone-600 mt-2">18 refeições restantes</div>
                    <div className="mt-4 bg-green-50 rounded-xl p-3">
                      <div className="text-xs text-green-700">Próxima refeição</div>
                      <div className="text-sm font-semibold text-stone-800">
                        Bowl Tropical de Quinoa
                      </div>
                      <div className="text-xs text-stone-500">Amanhã • 11:30</div>
                    </div>
                    <div className="mt-4 flex justify-center gap-2">
                      <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center text-2xl">
                        🌱
                      </div>
                      <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                        💚
                      </div>
                      <div className="w-16 h-16 bg-emerald-100 rounded-xl flex items-center justify-center text-2xl">
                        🏆
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 w-40 h-40 bg-orange-100 rounded-2xl p-4 border border-orange-200 -rotate-6 shadow-lg">
                  <div className="text-sm font-medium text-orange-700">Impacto</div>
                  <div className="text-2xl font-extrabold text-orange-600 mt-1">450</div>
                  <div className="text-xs text-orange-500">refeições salvas</div>
                  <div className="mt-2 text-xs text-orange-600">🌍 157kg CO₂ evitado</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────────────────────── */}
      <section className="py-16 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "10,000+", label: "Refeições Salvas", icon: Leaf },
              { value: "3,500 kg", label: "CO₂ Evitado", icon: TrendingUp },
              { value: "50+", label: "Restaurantes", icon: Users },
              { value: "98%", label: "Satisfação", icon: Star },
            ].map((stat, i) => (
              <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <stat.icon className="mx-auto text-green-600 mb-2" size={28} />
                <div className="text-3xl font-extrabold text-stone-900">{stat.value}</div>
                <div className="text-sm text-stone-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-stone-900 mb-4">
              Como Funciona
            </h2>
            <p className="text-stone-600 text-lg max-w-2xl mx-auto">
              Três passos simples para transformar sua alimentação e ajudar o planeta.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ShoppingCart,
                title: "Assine um Plano",
                desc: "Escolha entre planos de 10, 30 ou 60 refeições mensais. Pague uma vez e use durante todo o mês.",
                color: "bg-green-100 text-green-700",
              },
              {
                icon: QrCode,
                title: "Agende suas Refeições",
                desc: "Escolha o restaurante, a refeição, o dia e horário. Seu QR code fica pronto na hora.",
                color: "bg-orange-100 text-orange-700",
              },
              {
                icon: BarChart3,
                title: "Acompanhe seu Impacto",
                desc: "Veja quantas refeições salvou, CO₂ evitado e pontos de recompensa acumulados.",
                color: "bg-emerald-100 text-emerald-700",
              },
            ].map((step, i) => (
              <div key={i} className="card-padded text-center animate-fade-in" style={{ animationDelay: `${i * 150}ms` }}>
                <div className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center mx-auto mb-5`}>
                  <step.icon size={30} />
                </div>
                <h3 className="text-xl font-bold text-stone-900 mb-3">{step.title}</h3>
                <p className="text-stone-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-stone-900 mb-4">
              Por que MealChain?
            </h2>
            <p className="text-stone-600 text-lg max-w-2xl mx-auto">
              Combinamos blockchain, IA e sustentabilidade em uma plataforma completa.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Wallet, title: "Wallet Blockchain", desc: "Conecte sua carteira Solana e tokenize seus pacotes de refeições na blockchain." },
              { icon: BarChart3, title: "Demanda Preditiva", desc: "Restaurantes recebem previsões de demanda com IA para preparar a quantidade exata." },
              { icon: Leaf, title: "Sustentabilidade Real", desc: "Cada refeição agendada evita desperdício. Acompanhe seu impacto em tempo real." },
              { icon: Shield, title: "Transparência Total", desc: "Todas as transações são registradas na blockchain — auditável e imutável." },
              { icon: Clock, title: "Agendamento Flexível", desc: "Escolha dia, horário e restaurante. Cancele ou remarque quando precisar." },
              { icon: TrendingUp, title: "Recompensas", desc: "Ganhe pontos a cada refeição. Troque por descontos e benefícios exclusivos." },
            ].map((feat, i) => (
              <div key={i} className="card-padded flex gap-4 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <feat.icon className="text-green-600" size={22} />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900 mb-1">{feat.title}</h3>
                  <p className="text-sm text-stone-500 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PLANS PREVIEW ────────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-stone-900 mb-4">
              Planos para Todos
            </h2>
            <p className="text-stone-600 text-lg max-w-2xl mx-auto">
              Do iniciante ao time corporativo — escolha o plano ideal.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { name: "Starter", meals: 10, price: "79,90", desc: "Perfeito para experimentar", popular: false },
              { name: "Pro", meals: 30, price: "199,90", desc: "Melhor custo-benefício", popular: true },
              { name: "Enterprise", meals: 60, price: "349,90", desc: "Para times e uso intenso", popular: false },
            ].map((plan, i) => (
              <div
                key={i}
                className={`card-padded text-center relative animate-fade-in ${
                  plan.popular ? "border-green-600 ring-2 ring-green-600" : ""
                }`}
                style={{ animationDelay: `${i * 120}ms` }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                    MAIS POPULAR
                  </div>
                )}
                <h3 className="text-xl font-bold text-stone-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-stone-500 mb-4">{plan.desc}</p>
                <div className="text-4xl font-extrabold text-green-600 mb-1">
                  R$ {plan.price}
                </div>
                <p className="text-sm text-stone-500 mb-6">/mês • {plan.meals} refeições</p>
                <Link
                  href="/register"
                  className={`block w-full py-3 rounded-xl font-semibold transition-all ${
                    plan.popular
                      ? "btn-primary"
                      : "border-2 border-stone-300 text-stone-700 hover:border-green-600 hover:text-green-700"
                  }`}
                >
                  Começar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-20 gradient-hero text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6">
            Pronto para fazer a diferença?
          </h2>
          <p className="text-lg text-green-100 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de pessoas que já estão combatendo o desperdício
            de alimentos com MealChain. Comece em menos de 2 minutos.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="bg-white text-green-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-50 transition-all shadow-lg"
            >
              Criar Conta Grátis
            </Link>
            <Link
              href="/marketplace"
              className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition-all"
            >
              Ver Restaurantes
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
