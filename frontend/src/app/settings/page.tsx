"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useAuthStore } from "@/store";
import { api } from "@/lib/api";
import { getInitials } from "@/lib/utils";
import {
  User,
  Settings,
  Bell,
  Shield,
  Wallet,
  Leaf,
  Save,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [walletAddress, setWalletAddress] = useState(user?.walletAddress || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await api.updateProfile({ name, walletAddress });
      toast.success("Configurações salvas!");
    } catch {
      toast.error("Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8 animate-fade-in">
            <Settings size={28} className="text-green-600" />
            <h1 className="text-3xl font-extrabold text-stone-900">
              Configurações
            </h1>
          </div>

          {/* Profile */}
          <div className="card-padded mb-6 animate-fade-in">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-green-700 font-bold text-xl">
                {user ? getInitials(user.name) : "?"}
              </div>
              <div>
                <h2 className="font-bold text-stone-900">{user?.name}</h2>
                <p className="text-sm text-stone-500">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Nome
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Carteira Solana
                </label>
                <input
                  type="text"
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="input-field font-mono text-sm"
                  placeholder="Endereço da carteira Solana"
                />
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="card-padded mb-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <Bell size={20} className="text-green-600" />
              <h3 className="font-bold text-stone-900">Notificações</h3>
            </div>
            <div className="space-y-3">
              {[
                {
                  label: "Lembretes de reserva",
                  desc: "Notificar 1h antes da refeição",
                  enabled: true,
                },
                {
                  label: "Recompensas",
                  desc: "Notificar ao ganhar pontos",
                  enabled: true,
                },
                {
                  label: "Novos restaurantes",
                  desc: "Notificar sobre novos parceiros",
                  enabled: false,
                },
              ].map((notif) => (
                <div
                  key={notif.label}
                  className="flex items-center justify-between py-2"
                >
                  <div>
                    <div className="text-sm font-medium text-stone-900">
                      {notif.label}
                    </div>
                    <div className="text-xs text-stone-500">{notif.desc}</div>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      notif.enabled ? "bg-green-600" : "bg-stone-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform mt-0.5 ${
                        notif.enabled ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
            Salvar Configurações
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
