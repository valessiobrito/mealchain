"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { api, Restaurant } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import {
  Search,
  MapPin,
  Star,
  Leaf,
  ChefHat,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function MarketplacePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("");

  useEffect(() => {
    loadRestaurants();
  }, []);

  async function loadRestaurants() {
    try {
      const data = await api.getRestaurants();
      setRestaurants(data);
    } catch (err) {
      toast.error("Erro ao carregar restaurantes");
    } finally {
      setLoading(false);
    }
  }

  const filtered = restaurants.filter((r) => {
    const matchSearch =
      !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.cuisine.some((c) => c.toLowerCase().includes(search.toLowerCase()));
    const matchCuisine = !cuisineFilter || r.cuisine.includes(cuisineFilter);
    return matchSearch && matchCuisine;
  });

  const allCuisines = [...new Set(restaurants.flatMap((r) => r.cuisine))];

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-10 animate-fade-in">
            <h1 className="text-4xl font-extrabold text-stone-900 mb-3">
              Restaurantes Parceiros
            </h1>
            <p className="text-stone-500 text-lg">
              Descubra onde comer bem e salvar o planeta
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-in">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar restaurante ou tipo de cozinha..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={cuisineFilter}
              onChange={(e) => setCuisineFilter(e.target.value)}
              className="input-field sm:w-48"
            >
              <option value="">Todas as cozinhas</option>
              {allCuisines.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Results */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 size={32} className="animate-spin text-green-600" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((restaurant, i) => (
                <Link
                  key={restaurant.id}
                  href={`/scheduling?restaurant=${restaurant.id}`}
                  className="card overflow-hidden group animate-fade-in"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {/* Image placeholder */}
                  <div className="h-40 bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-5xl">
                    🍽️
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-stone-900 group-hover:text-green-700 transition-colors">
                          {restaurant.name}
                        </h3>
                        <div className="flex items-center gap-1 text-sm text-stone-500 mt-1">
                          <MapPin size={14} />
                          {restaurant.city}, {restaurant.state}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg text-sm font-semibold">
                        <Leaf size={14} />
                        {restaurant.sustainabilityScore}
                      </div>
                    </div>

                    <p className="text-sm text-stone-500 mb-3 line-clamp-2">
                      {restaurant.description}
                    </p>

                    <div className="flex flex-wrap gap-1 mb-3">
                      {restaurant.cuisine.slice(0, 3).map((c) => (
                        <span
                          key={c}
                          className="text-xs bg-stone-100 text-stone-600 px-2 py-1 rounded-full"
                        >
                          {c}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                      <div className="text-sm text-stone-500">
                        {restaurant._count?.reservations || 0} reservas
                      </div>
                      <div className="flex items-center gap-1 text-sm text-green-600 font-semibold">
                        <ChefHat size={14} />
                        Ver cardápio
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-20 text-stone-500">
              Nenhum restaurante encontrado.
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
