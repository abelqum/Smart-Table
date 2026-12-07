"use client";

import { useMemo, useState } from "react";

import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  History,
  Monitor,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
  UtensilsCrossed,
  Users,
  X,
  Armchair,
  BellRing,
  Info,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { obtenerEventos } from "@/services/eventosService";

import { obtenerConfiguracionEvento } from "@/lib/eventos";

/**
 * Convierte una fecha a un formato legible.
 */
function formatearFecha(fecha) {
  if (!fecha) return "Sin fecha";

  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) {
    return "Fecha no disponible";
  }

  return valor.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Convierte la hora a formato local.
 */
function formatearHora(fecha) {
  if (!fecha) return "—";

  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) {
    return "—";
  }

  return valor.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Devuelve un icono según el tipo de evento.
 *
 * Esta función únicamente modifica la presentación.
 * No cambia la clasificación guardada en la API.
 */
function obtenerIconoEvento(tipo) {
  const nombre = String(tipo ?? "").toUpperCase();

  if (nombre.includes("CLEANING")) {
    return Sparkles;
  }

  if (nombre.includes("WAITLIST") || nombre.includes("TURN")) {
    return Users;
  }

  if (
    nombre.includes("ASSIGNED") ||
    nombre.includes("TABLE") ||
    nombre.includes("MESA")
  ) {
    return Armchair;
  }

  if (nombre.includes("CALLED")) {
    return BellRing;
  }

  return Activity;
}

/**
 * Texto legible para el origen del evento.
 */
function obtenerNombreOrigen(origen) {
  const nombres = {
    WEB: "Panel web",
    APP: "Aplicación móvil",
    ANDROID: "Aplicación Android",
    SYSTEM: "Sistema",
  };

  return nombres[origen] ?? origen ?? "No especificado";
}

/**
 * Icono para el origen del evento.
 */
function obtenerIconoOrigen(origen) {
  if (origen === "ANDROID" || origen === "APP") {
    return Smartphone;
  }

  if (origen === "WEB") {
    return Monitor;
  }

  return ShieldCheck;
}

export default function PaginaHistorial() {
  const [busqueda, setBusqueda] = useState("");

  const {
    data: eventos = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["eventos"],
    queryFn: obtenerEventos,
  });

  /**
   * Filtro local.
   * Conserva el comportamiento de la versión original.
   */
  const eventosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) {
      return eventos;
    }

    return eventos.filter((evento) => {
      const configuracion = obtenerConfiguracionEvento(evento.tipo);

      const contenido = [
        evento.mesaNumero,
        evento.descripcion,
        evento.usuario,
        evento.origen,
        configuracion.nombre,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return contenido.includes(texto);
    });
  }, [eventos, busqueda]);

  /**
   * Indicadores visuales calculados a partir
   * de los eventos existentes.
   */
  const totalEventos = eventos.length;

  const eventosWeb = eventos.filter((evento) => evento.origen === "WEB").length;

  const eventosMoviles = eventos.filter(
    (evento) => evento.origen === "APP" || evento.origen === "ANDROID",
  ).length;

  // Estado de carga
  if (isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-slate-200 bg-white">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <History size={29} />
          </div>

          <div className="mx-auto mt-5 h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />

          <p className="mt-4 text-sm font-semibold text-slate-500">
            Cargando historial...
          </p>
        </div>
      </div>
    );
  }

  // Estado de error
  if (isError) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <History size={30} />
        </div>

        <h2 className="mt-5 text-lg font-extrabold text-slate-900">
          No se pudo cargar el historial
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Verifica la conexión con el servidor.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] min-w-0 space-y-6">
      {/* ENCABEZADO PRINCIPAL */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
        {/* Decoración */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[45px] border-white/5" />

        <div className="pointer-events-none absolute bottom-0 right-1/4 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Activity size={15} />
              Registro de actividad
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Historial de <span className="text-emerald-400">operaciones</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
              Consulta los eventos registrados durante la operación del
              restaurante, identifica las acciones realizadas y revisa su fecha,
              origen y responsable.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-emerald-300 shadow-lg">
            <History size={31} />
          </div>
        </div>
      </section>

      {/* INDICADORES */}
      <section className="grid gap-4 sm:grid-cols-3">
        {/* Total */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total de eventos
              </p>

              <p className="mt-3 text-4xl font-extrabold text-slate-900">
                {totalEventos}
              </p>
            </div>

            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 p-3 text-emerald-700">
              <Activity size={25} />
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700">
            Actividad registrada
          </div>
        </article>

        {/* Web */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute inset-x-0 top-0 h-1 bg-sky-500" />

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Eventos del panel web
              </p>

              <p className="mt-3 text-4xl font-extrabold text-slate-900">
                {eventosWeb}
              </p>
            </div>

            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-sky-50 p-3 text-sky-700">
              <Monitor size={25} />
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-sky-50 px-3 py-2.5 text-xs font-semibold text-sky-700">
            Acciones con origen WEB
          </div>
        </article>

        {/* Móvil */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute inset-x-0 top-0 h-1 bg-violet-500" />

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Eventos móviles
              </p>

              <p className="mt-3 text-4xl font-extrabold text-slate-900">
                {eventosMoviles}
              </p>
            </div>

            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-violet-50 p-3 text-violet-700">
              <Smartphone size={25} />
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-violet-50 px-3 py-2.5 text-xs font-semibold text-violet-700">
            Acciones con origen APP o ANDROID
          </div>
        </article>
      </section>

      {/* CONTENEDOR DEL HISTORIAL */}
      <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Barra de herramientas */}
        <div className="flex flex-col justify-between gap-5 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <History size={23} />
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Registro de eventos
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {eventosFiltrados.length} de {eventos.length}{" "}
                {eventos.length === 1 ? "evento" : "eventos"}
              </p>
            </div>
          </div>

          {/* Buscador */}
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar mesa, usuario, evento..."
              aria-label="Buscar eventos del historial"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />

            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Información de resultados */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Filter size={15} className="text-emerald-600" />
            {busqueda
              ? "Resultados de la búsqueda"
              : "Todos los eventos registrados"}
          </div>

          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-600">
            {eventosFiltrados.length} resultados
          </span>
        </div>

        {/* ENCABEZADOS EN ESCRITORIO */}
        {eventosFiltrados.length > 0 && (
          <div className="hidden grid-cols-[120px_160px_minmax(0,1fr)_150px_160px] gap-4 border-b border-slate-200 bg-white px-6 py-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 lg:grid">
            <span>Mesa / origen</span>
            <span>Tipo de evento</span>
            <span>Descripción</span>
            <span>Responsable</span>
            <span>Fecha y hora</span>
          </div>
        )}

        {/* LISTA DE EVENTOS */}
        {eventosFiltrados.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {eventosFiltrados.map((evento) => {
              const configuracion = obtenerConfiguracionEvento(evento.tipo);

              const IconoEvento = obtenerIconoEvento(evento.tipo);

              const IconoOrigen = obtenerIconoOrigen(evento.origen);

              const existeMesa =
                evento.mesaNumero !== null &&
                evento.mesaNumero !== undefined &&
                evento.mesaNumero !== "";

              return (
                <article
                  key={evento.id}
                  className="grid min-w-0 gap-4 px-5 py-5 transition-colors hover:bg-slate-50/80 sm:px-6 lg:grid-cols-[120px_160px_minmax(0,1fr)_150px_160px] lg:items-center"
                >
                  {/* MESA Y ORIGEN */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 lg:h-9 lg:w-9">
                        {existeMesa ? (
                          <UtensilsCrossed size={18} />
                        ) : (
                          <ShieldCheck size={18} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {existeMesa ? `Mesa ${evento.mesaNumero}` : "Sistema"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <IconoOrigen
                        size={13}
                        className="shrink-0 text-emerald-600"
                      />

                      <span className="truncate">
                        {obtenerNombreOrigen(evento.origen)}
                      </span>
                    </div>
                  </div>

                  {/* TIPO DE EVENTO */}
                  <div className="min-w-0">
                    <p className="mb-1.5 text-[10px] font-bold uppercase text-slate-400 lg:hidden">
                      Evento
                    </p>

                    <span
                      className={`inline-flex max-w-full items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${configuracion.clases}`}
                    >
                      <IconoEvento size={15} className="shrink-0" />

                      <span className="break-words">
                        {configuracion.nombre}
                      </span>
                    </span>
                  </div>

                  {/* DESCRIPCIÓN */}
                  <div className="min-w-0">
                    <p className="mb-1.5 text-[10px] font-bold uppercase text-slate-400 lg:hidden">
                      Descripción
                    </p>

                    <p className="break-words text-sm font-medium leading-6 text-slate-700">
                      {evento.descripcion || "Sin descripción adicional."}
                    </p>
                  </div>

                  {/* RESPONSABLE */}
                  <div className="min-w-0">
                    <p className="mb-1.5 text-[10px] font-bold uppercase text-slate-400 lg:hidden">
                      Responsable
                    </p>

                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                        <UserRound size={16} />
                      </span>

                      <p
                        className="truncate text-sm font-semibold text-slate-700"
                        title={evento.usuario || "Sistema"}
                      >
                        {evento.usuario || "Sistema"}
                      </p>
                    </div>
                  </div>

                  {/* FECHA Y HORA */}
                  <div className="min-w-0">
                    <p className="mb-1.5 text-[10px] font-bold uppercase text-slate-400 lg:hidden">
                      Fecha
                    </p>

                    <div className="space-y-1.5">
                      <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <CalendarDays
                          size={15}
                          className="shrink-0 text-emerald-600"
                        />

                        {formatearFecha(evento.fechaHora)}
                      </p>

                      <p className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock3 size={14} className="shrink-0 text-slate-400" />

                        {formatearHora(evento.fechaHora)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* ESTADO VACÍO */
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100 text-slate-400">
              {eventos.length === 0 ? (
                <History size={36} />
              ) : (
                <Search size={36} />
              )}
            </div>

            <h3 className="mt-6 text-xl font-extrabold text-slate-900">
              {eventos.length === 0
                ? "Todavía no existe actividad"
                : "No se encontraron resultados"}
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              {eventos.length === 0
                ? "Cuando se realicen operaciones en el restaurante, sus eventos aparecerán registrados en este historial."
                : "No encontramos eventos que coincidan con los términos de búsqueda."}
            </p>

            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <X size={17} />
                Limpiar búsqueda
              </button>
            )}

            {!busqueda && eventos.length === 0 && (
              <div className="mx-auto mt-6 flex max-w-sm items-center justify-center gap-2 rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-700">
                <CheckCircle2 size={17} />
                El historial está listo para registrar actividad.
              </div>
            )}
          </div>
        )}

        {/* PIE DE HISTORIAL */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-2 text-xs leading-5 text-slate-500">
            <Info size={16} className="mt-0.5 shrink-0 text-emerald-600" />

            <span>
              Los eventos permiten consultar las operaciones registradas en
              SmartTable.
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-500">
            <ShieldCheck size={14} />
            Registro de consulta
          </span>
        </div>
      </section>
    </div>
  );
}
