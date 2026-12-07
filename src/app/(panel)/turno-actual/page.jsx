"use client";

import {
  BellRing,
  Users,
  Megaphone,
  Sparkles,
  Clock3,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Ticket,
  UtensilsCrossed,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { obtenerTurnoActual } from "@/services/turnosService";

export default function PaginaTurnoActual() {
  const {
    data: turno,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["turno-actual"],
    queryFn: obtenerTurnoActual,
  });

  // Estado de carga
  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-[520px] w-full max-w-6xl items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
            <BellRing size={36} />
          </div>

          <div className="mx-auto mt-6 h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            Preparando pantalla de turnos
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Consultando el último turno llamado...
          </p>
        </div>
      </div>
    );
  }

  // Estado de error
  if (isError) {
    return (
      <div className="mx-auto max-w-5xl rounded-3xl border border-rose-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle size={30} />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-slate-900">
          No se pudo consultar el turno actual
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Ocurrió un problema al obtener la información del sistema. Verifica la
          conexión e inténtalo nuevamente.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          <RefreshCw size={17} />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-6">
      {/* ENCABEZADO PRINCIPAL */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
        {/* Decoración */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[45px] border-white/5" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Megaphone size={15} />
              Atención al cliente
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Turno <span className="text-emerald-400">actual</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Visualiza el último turno anunciado para facilitar la atención de
              los clientes.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-emerald-300 shadow-lg">
            <BellRing size={30} />
          </div>
        </div>
      </section>

      {/* PANTALLA PRINCIPAL */}
      <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
        {/* Barra superior */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Ticket size={24} />
            </div>

            <div>
              <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                Panel de atención
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Información del turno anunciado
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {turno ? "Turno registrado" : "Sin turno anunciado"}
          </div>
        </div>

        {turno ? (
          /* CUANDO EXISTE UN TURNO */
          <div className="relative overflow-hidden px-5 py-12 text-center sm:px-10 sm:py-16 lg:py-20">
            <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-100/40 blur-3xl" />

            <div className="relative">
              {/* Icono de anuncio */}
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-200">
                <BellRing size={38} strokeWidth={2.1} />
              </div>

              {/* Etiqueta */}
              <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.15em] text-emerald-700">
                <Megaphone size={17} />
                Favor de pasar
              </div>

              {/* Número de turno */}
              <div className="mt-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400 sm:text-sm">
                  Número de turno
                </p>

                <p className="mt-3 break-words bg-gradient-to-br from-slate-950 via-slate-800 to-emerald-700 bg-clip-text text-7xl font-black leading-none tracking-tight text-transparent sm:text-8xl lg:text-[10rem]">
                  #{turno.numero}
                </p>
              </div>

              {/* Separador decorativo */}
              <div className="mx-auto mt-9 flex max-w-lg items-center gap-4">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-200" />

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Sparkles size={18} />
                </div>

                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-200" />
              </div>

              {/* Nombre */}
              <div className="mx-auto mt-9 max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                  Cliente
                </p>

                <h2 className="mt-3 break-words text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  {turno.nombre}
                </h2>
              </div>

              {/* Personas */}
              <div className="mt-8 flex justify-center">
                <div className="inline-flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-6 py-4 text-emerald-800">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-600">
                    <Users size={21} />
                  </div>

                  <div className="text-left">
                    <p className="text-xs font-medium text-emerald-600">
                      Tamaño del grupo
                    </p>

                    <p className="mt-0.5 text-lg font-extrabold">
                      {turno.personas}{" "}
                      {turno.personas === 1 ? "persona" : "personas"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Mensaje final */}
              <div className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-5 py-4 text-left">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                  <ArrowRight size={21} />
                </div>

                <p className="text-sm font-medium leading-6 text-slate-600">
                  Por favor, acércate con el personal del restaurante para
                  continuar con tu atención.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* CUANDO NO EXISTE TURNO */
          <div className="relative px-6 py-16 text-center sm:py-24">
            <div className="pointer-events-none absolute left-1/2 top-8 h-52 w-52 -translate-x-1/2 rounded-full bg-slate-100/70 blur-3xl" />

            <div className="relative">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-slate-100 text-slate-400">
                <Clock3 size={43} strokeWidth={1.8} />
              </div>

              <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-500">
                <CheckCircle2 size={16} />
                Sin llamados registrados
              </div>

              <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">
                Ningún turno llamado
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-500">
                Cuando la hostess llame un turno desde la lista de espera, aquí
                aparecerán el número, el nombre del cliente y la cantidad de
                personas.
              </p>

              <div className="mx-auto mt-8 flex max-w-sm items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
                <BellRing size={19} className="text-emerald-600" />

                <span className="text-sm font-semibold text-slate-600">
                  Esperando el próximo turno
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Pie del panel */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <UtensilsCrossed size={16} className="text-emerald-600" />
            SmartTable · Gestión de atención
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2 size={15} className="text-emerald-600" />
            Información del restaurante
          </div>
        </div>
      </section>
    </div>
  );
}
