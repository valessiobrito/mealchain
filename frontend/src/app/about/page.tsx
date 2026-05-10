"use client";

import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import {
  Leaf,
  Target,
  Eye,
  Heart,
  Zap,
  Shield,
  ArrowRight,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-24 pb-16 gradient-hero text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6">
              Nossa Missão
            </h1>
            <p className="text-xl text-green-100 max-w-2xl mx-auto leading-relaxed">
              Reduzir o desperdício global de alimentos em 40% até 2030,
              conectando pessoas, restaurantes e tecnologia blockchain.
            </p>
          </div>
        </section>

        {/* Story */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-in">
                <h2 className="text-3xl font-extrabold text-stone-900 mb-6">
                  O Problema
                </h2>
                <p className="text-stone-600 leading-relaxed mb-4">
                  1/3 de todos os alimentos produzidos no mundo é desperdiçado.
                  Isso equivale a 1.3 bilhão de toneladas por ano. Enquanto
                  isso, milhões de pessoas passam fome.
                </p>
                <p className="text-stone-600 leading-relaxed">
                  Restaurantes jogam fora toneladas de comida diariamente porque
                  não conseguem prever exatamente quantos clientes virão e o que
                  vão pedir.
                </p>
              </div>
              <div className="bg-white rounded-3xl p-8 shadow-lg border border-stone-200 animate-fade-in text-center">
                <div className="text-7xl mb-4">🌍</div>
                <div className="text-3xl font-extrabold text-red-500">1/3</div>
                <p className="text-stone-500 mt-2">
                  dos alimentos são desperdiçados
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Solution */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="order-2 md:order-1 bg-green-50 rounded-3xl p-8 border border-green-200 animate-fade-in text-center">
                <div className="text-7xl mb-4">🥗</div>
                <div className="text-3xl font-extrabold text-green-600">
                  MealChain
                </div>
                <p className="text-stone-500 mt-2">A Solução</p>
              </div>
              <div className="order-1 md:order-2 animate-fade-in">
                <h2 className="text-3xl font-extrabold text-stone-900 mb-6">
                  Nossa Solução
                </h2>
                <p className="text-stone-600 leading-relaxed mb-4">
                  Se as pessoas comprarem refeições antecipadamente e agendarem
                  quando vão comer, os restaurantes saberão exatamente o que
                  preparar.
                </p>
                <p className="text-stone-600 leading-relaxed">
                  Combinamos assinatura de refeições, agendamento inteligente e
                  IA preditiva para eliminar o desperdício na fonte — antes
                  mesmo da comida ser preparada.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-extrabold text-stone-900 text-center mb-12">
              Nossos Valores
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Leaf,
                  title: "Sustentabilidade",
                  desc: "Cada refeição agendada reduz emissões de CO₂ e evita que alimentos acabem no lixo.",
                },
                {
                  icon: Shield,
                  title: "Transparência",
                  desc: "Todas as transações são registradas em blockchain — imutáveis e auditáveis por qualquer pessoa.",
                },
                {
                  icon: Heart,
                  title: "Comunidade",
                  desc: "Conectamos restaurantes locais a consumidores conscientes, fortalecendo a economia local.",
                },
              ].map((val, i) => (
                <div
                  key={val.title}
                  className="card-padded text-center animate-fade-in"
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <val.icon className="text-green-600" size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900 mb-3">
                    {val.title}
                  </h3>
                  <p className="text-stone-500 leading-relaxed">{val.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 gradient-hero text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-extrabold mb-6">
              Faça parte da mudança
            </h2>
            <p className="text-lg text-green-100 mb-8">
              Junte-se a milhares de pessoas que já estão transformando a
              indústria alimentícia.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-white text-green-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-50 transition-all shadow-lg"
            >
              Começar Agora <ArrowRight size={20} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
