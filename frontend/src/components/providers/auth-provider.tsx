"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store";
import { api } from "@/lib/api";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { fetchUser, isLoading } = useAuthStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetchUser().finally(() => setReady(true));
  }, [fetchUser]);

  if (!ready || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <div className="text-center">
          <div className="mb-4 text-5xl">🥗</div>
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-stone-500 font-medium">Carregando MealChain...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
