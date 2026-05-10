"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { api, Restaurant, Meal, TimeSlot, MealPackage } from "@/lib/api";
import { formatCurrency, formatDate, getMealTypeLabel, getMealTypeColor } from "@/lib/utils";
import {
  Calendar,
  Clock,
  MapPin,
  ChefHat,
  Leaf,
  CreditCard,
  Loader2,
  CheckCircle,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";

export default function SchedulingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const restaurantId = searchParams.get("restaurant");

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [packages, setPackages] = useState<MealPackage[]>([]);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<MealPackage | null>(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (restaurantId && restaurants.length > 0) {
      const found = restaurants.find((r) => r.id === restaurantId);
      if (found) {
        setSelectedRestaurant(found);
        loadMeals(found.id);
        setStep(2);
      }
    }
  }, [restaurantId, restaurants]);

  async function loadData() {
    try {
      const [restaurantsData, packagesData] = await Promise.all([
        api.getRestaurants(),
        api.getActivePackages().catch(() => []),
      ]);
      setRestaurants(restaurantsData);
      setPackages(packagesData);
    } catch {
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  }

  async function loadMeals(rid: string) {
    try {
      const data = await api.getMeals({ restaurantId: rid });
      setMeals(data);
    } catch {
      toast.error("Erro ao carregar cardápio");
    }
  }

  function getDayName(dateStr: string) {
    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    return days[new Date(dateStr + "T12:00:00").getDay()];
  }

  // Generate next 7 days
  const nextDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0];
  });

  async function handleSubmit() {
    if (!selectedRestaurant || !selectedMeal || !selectedDate || !selectedTimeSlot) {
      toast.error("Preencha todos os campos");
      return;
    }

    setSubmitting(true);
    try {
      const dateISO = new Date(selectedDate + "T12:00:00-03:00").toISOString();
      const reservation = await api.createReservation({
        restaurantId: selectedRestaurant.id,
        mealId: selectedMeal.id,
        timeSlotId: selectedTimeSlot.id,
        mealPackageId: selectedPackage?.id,
        date: dateISO,
      });
      setQrCode(reservation.qrCode);
      setSuccess(true);
      toast.success("Reserva confirmada!");
    } catch (err: any) {
      toast.error(err.message || "Erro ao criar reserva");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <Loader2 size={32} className="animate-spin text-green-600" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-warm-50 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center pt-16 pb-16">
          <div className="card-padded max-w-md w-full text-center animate-fade-in">
            <CheckCircle size={64} className="text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-stone-900 mb-2">
              Reserva Confirmada!
            </h2>
            <p className="text-stone-500 mb-6">
              {selectedMeal?.name} no {selectedRestaurant?.name}
            </p>

            {/* QR Code */}
            <div className="bg-white border-2 border-dashed border-green-300 rounded-2xl p-6 mb-6">
              <QrCode size={24} className="text-green-600 mx-auto mb-3" />
              <div className="text-2xl font-mono font-bold text-green-600 break-all">
                {qrCode}
              </div>
              <p className="text-xs text-stone-400 mt-2">
                Apresente este código no restaurante
              </p>
            </div>

            <div className="space-y-2 text-sm text-stone-500 mb-6">
              <p>📅 {formatDate(selectedDate)}</p>
              <p>🕐 {selectedTimeSlot?.startTime} — {selectedTimeSlot?.endTime}</p>
              <p>📍 {selectedRestaurant?.address}</p>
            </div>

            <button
              onClick={() => router.push("/dashboard")}
              className="btn-primary w-full"
            >
              Ir para Dashboard
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-stone-900 mb-8 animate-fade-in">
            Agendar Refeição
          </h1>

          {/* Steps indicator */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    step >= s
                      ? "bg-green-600 text-white"
                      : "bg-stone-200 text-stone-500"
                  }`}
                >
                  {s}
                </div>
                {s < 4 && (
                  <div
                    className={`w-8 h-0.5 ${
                      step > s ? "bg-green-600" : "bg-stone-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Choose Restaurant */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-stone-900 mb-4">
                Escolha o Restaurante
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {restaurants.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setSelectedRestaurant(r);
                      loadMeals(r.id);
                      setStep(2);
                    }}
                    className="card-padded text-left hover:border-green-500 transition-all group"
                  >
                    <div className="text-3xl mb-2">🍽️</div>
                    <h3 className="font-bold text-stone-900 group-hover:text-green-700">
                      {r.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-stone-500 mt-1">
                      <MapPin size={12} />
                      {r.city}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                      <Leaf size={12} />
                      Score {r.sustainabilityScore}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Choose Meal */}
          {step === 2 && selectedRestaurant && (
            <div className="animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={() => setStep(1)}
                  className="text-stone-500 hover:text-stone-700"
                >
                  ← Voltar
                </button>
                <h2 className="text-xl font-bold text-stone-900">
                  Cardápio — {selectedRestaurant.name}
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {meals.map((meal) => (
                  <button
                    key={meal.id}
                    onClick={() => {
                      setSelectedMeal(meal);
                      setStep(3);
                    }}
                    className={`card-padded text-left hover:border-green-500 transition-all ${
                      selectedMeal?.id === meal.id ? "border-green-600 ring-2 ring-green-600" : ""
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-stone-900">{meal.name}</h3>
                      <span className="font-bold text-green-600">
                        {formatCurrency(meal.price)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mb-2 line-clamp-2">
                      {meal.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${getMealTypeColor(
                          meal.type
                        )}`}
                      >
                        {getMealTypeLabel(meal.type)}
                      </span>
                      {meal.calories && (
                        <span className="text-xs bg-stone-100 text-stone-600 px-2 py-1 rounded-full">
                          {meal.calories} kcal
                        </span>
                      )}
                      {meal.dietaryTags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Choose Date & Time */}
          {step === 3 && selectedMeal && selectedRestaurant && (
            <div className="animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={() => setStep(2)}
                  className="text-stone-500 hover:text-stone-700"
                >
                  ← Voltar
                </button>
                <h2 className="text-xl font-bold text-stone-900">
                  Data e Horário
                </h2>
              </div>

              {/* Selected meal preview */}
              <div className="card-padded mb-6 flex items-center gap-4">
                <span className="text-3xl">🍽️</span>
                <div>
                  <div className="font-bold text-stone-900">{selectedMeal.name}</div>
                  <div className="text-sm text-stone-500">
                    {selectedRestaurant.name} • {formatCurrency(selectedMeal.price)}
                  </div>
                </div>
              </div>

              {/* Date picker */}
              <h3 className="font-semibold text-stone-700 mb-3">Selecione a Data</h3>
              <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
                {nextDays.map((day) => (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(day)}
                    className={`flex-shrink-0 w-20 py-3 rounded-xl border-2 transition-all text-center ${
                      selectedDate === day
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-stone-200 text-stone-600 hover:border-green-300"
                    }`}
                  >
                    <div className="text-xs font-medium">{getDayName(day)}</div>
                    <div className="text-lg font-bold">
                      {new Date(day + "T12:00:00").getDate()}
                    </div>
                  </button>
                ))}
              </div>

              {/* Time slots */}
              {selectedDate && (
                <>
                  <h3 className="font-semibold text-stone-700 mb-3">Selecione o Horário</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {selectedRestaurant.timeSlots
                      ?.filter((s) => s.dayOfWeek === new Date(selectedDate + "T12:00:00").getDay())
                      .map((slot) => (
                        <button
                          key={slot.id}
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`py-3 rounded-xl border-2 text-center transition-all ${
                            selectedTimeSlot?.id === slot.id
                              ? "border-green-600 bg-green-50 text-green-700"
                              : "border-stone-200 text-stone-600 hover:border-green-300"
                          }`}
                        >
                          <div className="text-sm font-bold">
                            {slot.startTime}
                          </div>
                          <div className="text-xs text-stone-400">
                            {slot.maxCapacity - slot.reservedCount} vagas
                          </div>
                        </button>
                      ))}
                  </div>
                </>
              )}

              {selectedDate && selectedTimeSlot && (
                <div className="mt-6">
                  <button onClick={() => setStep(4)} className="btn-primary">
                    Continuar
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Review & Confirm */}
          {step === 4 && selectedMeal && selectedRestaurant && selectedDate && selectedTimeSlot && (
            <div className="animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={() => setStep(3)}
                  className="text-stone-500 hover:text-stone-700"
                >
                  ← Voltar
                </button>
                <h2 className="text-xl font-bold text-stone-900">
                  Confirmar Reserva
                </h2>
              </div>

              <div className="card-padded mb-6">
                <h3 className="font-bold text-stone-900 mb-4">Resumo</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Restaurante</span>
                    <span className="font-medium">{selectedRestaurant.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Refeição</span>
                    <span className="font-medium">{selectedMeal.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Data</span>
                    <span className="font-medium">
                      {formatDate(selectedDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Horário</span>
                    <span className="font-medium">
                      {selectedTimeSlot.startTime} — {selectedTimeSlot.endTime}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-stone-200 pt-3">
                    <span className="font-semibold text-stone-900">Total</span>
                    <span className="font-bold text-green-600">
                      {formatCurrency(selectedMeal.price)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Package selector */}
              {packages.length > 0 && (
                <div className="card-padded mb-6">
                  <h3 className="font-bold text-stone-900 mb-3">
                    Usar Plano
                  </h3>
                  <div className="space-y-2">
                    {packages.map((pkg) => (
                      <button
                        key={pkg.id}
                        onClick={() =>
                          setSelectedPackage(
                            selectedPackage?.id === pkg.id ? null : pkg
                          )
                        }
                        className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                          selectedPackage?.id === pkg.id
                            ? "border-green-600 bg-green-50"
                            : "border-stone-200 hover:border-green-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <CreditCard size={18} className="text-green-600" />
                          <div className="text-left">
                            <div className="font-medium text-stone-900">
                              {pkg.name}
                            </div>
                            <div className="text-xs text-stone-500">
                              {pkg.mealsRemaining} refeições restantes
                            </div>
                          </div>
                        </div>
                        <CheckCircle
                          size={20}
                          className={
                            selectedPackage?.id === pkg.id
                              ? "text-green-600"
                              : "text-stone-300"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : null}
                Confirmar Reserva
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
