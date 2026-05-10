import Link from "next/link";
import { Leaf, Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🥗</span>
              <span className="text-xl font-bold text-white">
                Meal<span className="text-green-400">Chain</span>
              </span>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              Reduzindo o desperdício de alimentos através de tecnologia blockchain
              e inteligência artificial.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="text-stone-500 hover:text-green-400 transition-colors">
                <Twitter size={18} />
              </a>
              <a href="#" className="text-stone-500 hover:text-green-400 transition-colors">
                <Github size={18} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Produto</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/marketplace" className="hover:text-green-400 transition-colors">Restaurantes</Link></li>
              <li><Link href="/pricing" className="hover:text-green-400 transition-colors">Planos</Link></li>
              <li><Link href="/about" className="hover:text-green-400 transition-colors">Sobre</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Plataforma</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/register" className="hover:text-green-400 transition-colors">Criar Conta</Link></li>
              <li><Link href="/login" className="hover:text-green-400 transition-colors">Entrar</Link></li>
              <li><span className="cursor-default">API (em breve)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Impacto</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Leaf size={14} className="text-green-400" />
                <span>10,000+ refeições salvas</span>
              </li>
              <li className="flex items-center gap-2">
                <Leaf size={14} className="text-green-400" />
                <span>3.5 ton CO₂ evitadas</span>
              </li>
              <li className="flex items-center gap-2">
                <Leaf size={14} className="text-green-400" />
                <span>50+ restaurantes parceiros</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-12 pt-8 text-center text-sm text-stone-500">
          <p>© {new Date().getFullYear()} MealChain. Todos os direitos reservados.</p>
          <p className="mt-1">Construído com ❤️ para um futuro mais sustentável.</p>
        </div>
      </div>
    </footer>
  );
}
