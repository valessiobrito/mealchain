"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store";
import { getInitials } from "@/lib/utils";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  ChefHat,
  Shield,
  Bell,
  Leaf,
} from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    switch (user.role) {
      case "CUSTOMER":
        return "/dashboard";
      case "RESTAURANT":
        return "/restaurant";
      case "ADMIN":
        return "/admin";
      default:
        return "/";
    }
  };

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-stone-200"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-2xl group-hover:scale-110 transition-transform">
              🥗
            </span>
            <span className="text-xl font-bold text-stone-900">
              Meal<span className="text-green-600">Chain</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/marketplace"
              className="text-stone-600 hover:text-green-700 font-medium transition-colors"
            >
              Restaurantes
            </Link>
            <Link
              href="/pricing"
              className="text-stone-600 hover:text-green-700 font-medium transition-colors"
            >
              Planos
            </Link>
            <Link
              href="/about"
              className="text-stone-600 hover:text-green-700 font-medium transition-colors"
            >
              Sobre
            </Link>

            {isAuthenticated && user ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="text-stone-600 hover:text-green-700 font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <div className="flex items-center gap-3 ml-4">
                  <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-semibold text-sm">
                    {getInitials(user.name)}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-stone-400 hover:text-red-500 transition-colors"
                    title="Sair"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3 ml-4">
                <Link href="/login" className="btn-outline text-sm py-2 px-4">
                  Entrar
                </Link>
                <Link href="/register" className="btn-primary text-sm py-2 px-4">
                  Começar Grátis
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-stone-600"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-stone-200 animate-fade-in">
          <div className="px-4 py-4 space-y-3">
            <Link
              href="/marketplace"
              className="block py-2 text-stone-700 font-medium"
              onClick={() => setMobileOpen(false)}
            >
              Restaurantes
            </Link>
            <Link
              href="/pricing"
              className="block py-2 text-stone-700 font-medium"
              onClick={() => setMobileOpen(false)}
            >
              Planos
            </Link>
            <Link
              href="/about"
              className="block py-2 text-stone-700 font-medium"
              onClick={() => setMobileOpen(false)}
            >
              Sobre
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="block py-2 text-stone-700 font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileOpen(false);
                  }}
                  className="block py-2 text-red-600 font-medium"
                >
                  Sair
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link
                  href="/login"
                  className="btn-outline flex-1 text-center text-sm py-2"
                  onClick={() => setMobileOpen(false)}
                >
                  Entrar
                </Link>
                <Link
                  href="/register"
                  className="btn-primary flex-1 text-center text-sm py-2"
                  onClick={() => setMobileOpen(false)}
                >
                  Começar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
