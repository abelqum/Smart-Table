"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Armchair,
  CalendarClock,
  CheckCircle2,
  Clock3,
  History,
  LayoutDashboard,
  ListOrdered,
  Sparkles,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { obtenerResumenDashboard } from "@/services/dashboardService";
import { obtenerTurnos } from "@/services/turnosService";
import { obtenerEventos } from "@/services/eventosService";

function horaLegible(fecha) {
  if (!fecha) return "—";
  const fechaConvertida = new Date(fecha);
  if (Number.isNaN(fechaConvertida.getTime())) return "—";
  return fechaConvertida.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TarjetaIndicador({ titulo, valor, descripcion, icono: Icono, tono }) {
  const estilos = {
    verde: {
      fondo: "bg-emerald-50",
      texto: "text-emerald-700",
      icono: "bg-emerald-100 text-emerald-700",
      barra: "bg-emerald-500",
    },
    rojo: {
      fondo: "bg-rose-50",
      texto: "text-rose-700",
      icono: "bg-rose-100 text-rose-700",
      barra: "bg-rose-500",
    },
    amarillo: {
      fondo: "bg-amber-50",
      texto: "text-amber-700",
      icono: "bg-amber-100 text-amber-700",
      barra: "bg-amber-500",
    },
    azul: {
      fondo: "bg-sky-50",
      texto: "text-sky-700",
      icono: "bg-sky-100 text-sky-700",
      barra: "bg-sky-500",
    },
  }[tono];

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
      <div className={`absolute inset-x-0 top-0 h-1 ${estilos.barra}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {titulo}
          </p>
          <p className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
            {valor}
          </p>
        </div>
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${estilos.icono}`}
        >
          <Icono size={23} strokeWidth={2} />
        </span>
      </div>
      <div
        className={`mt-4 rounded-xl px-3 py-2.5 text-xs font-medium ${estilos.fondo} ${estilos.texto}`}
      >
        {descripcion}
      </div>
    </article>
  );
}

export default function PaginaDashboard() {
  const {
    data: resumen,
    isLoading: cargandoResumen,
    isError: errorResumen,
    error: detalleErrorResumen,
  } = useQuery({ queryKey: ["dashboard"], queryFn: obtenerResumenDashboard });

  const {
    data: turnos = [],
    isLoading: cargandoTurnos,
    isError: errorTurnos,
  } = useQuery({ queryKey: ["turnos"], queryFn: obtenerTurnos });

  const {
    data: eventos = [],
    isLoading: cargandoEventos,
    isError: errorEventos,
  } = useQuery({ queryKey: ["eventos"], queryFn: obtenerEventos });

  if (cargandoResumen || cargandoTurnos || cargandoEventos) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-slate-200 bg-white">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <LayoutDashboard size={26} />
          </div>
          <div className="mx-auto mt-5 h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Cargando dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (errorResumen || errorTurnos || errorEventos || !resumen) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-7">
        <p className="text-base font-bold text-rose-800">
          No se pudo cargar el dashboard.
        </p>
        <p className="mt-2 text-sm text-rose-700">
          {detalleErrorResumen?.message ??
            "Ocurrió un problema al obtener la información del sistema."}
        </p>
      </div>
    );
  }

  const actividadReciente = eventos.slice(0, 5);
  const porcentajeOcupacion = Math.max(
    0,
    Math.min(100, Number(resumen.porcentajeOcupacion) || 0),
  );

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6">
      {/* Presentación */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-60 w-60 rounded-full border-[45px] border-white/5" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              <Activity size={14} /> Centro de control
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Tu restaurante,{" "}
              <span className="text-emerald-400">de un vistazo.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
              Supervisa las mesas, consulta los grupos en espera y mantente al
              día con la actividad del restaurante.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            <Link
              href="/operacion"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <UtensilsCrossed size={17} /> Ver operación{" "}
              <ArrowUpRight size={16} />
            </Link>
            <Link
              href="/turnos"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              <ListOrdered size={17} /> Ver turnos
            </Link>
          </div>
        </div>
      </section>

      {/* Indicadores */}
      <section
        aria-label="Indicadores principales"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <TarjetaIndicador
          titulo="Mesas disponibles"
          valor={resumen.disponibles}
          descripcion={`De ${resumen.totalMesas} mesas registradas`}
          icono={Armchair}
          tono="verde"
        />
        <TarjetaIndicador
          titulo="Mesas ocupadas"
          valor={resumen.ocupadas}
          descripcion="Actualmente atendiendo clientes"
          icono={Users}
          tono="rojo"
        />
        <TarjetaIndicador
          titulo="Por limpiar"
          valor={resumen.pendientesLimpieza}
          descripcion={`${resumen.enLimpieza} mesa(s) en limpieza`}
          icono={Sparkles}
          tono="amarillo"
        />
        <TarjetaIndicador
          titulo="Grupos en espera"
          valor={resumen.turnosEsperando}
          descripcion="Pendientes de asignación"
          icono={Clock3}
          tono="azul"
        />
      </section>

      {/* Actividad de los módulos */}
      <section className="grid min-w-0 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                <CalendarClock size={21} />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Lista de espera
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Próximos grupos pendientes
                </p>
              </div>
            </div>
            <span className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">
              {turnos.length} {turnos.length === 1 ? "grupo" : "grupos"}
            </span>
          </div>
          {turnos.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {turnos.slice(0, 5).map((turno, indice) => (
                <div
                  key={turno.id}
                  className="flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50/80 sm:gap-4 sm:px-6"
                >
                  <div className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-slate-900 text-white">
                    <span className="text-[9px] font-semibold uppercase text-slate-400">
                      Turno
                    </span>
                    <span className="text-sm font-extrabold">
                      #{turno.numero ?? turno.turno}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {turno.nombre}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Users size={13} /> {turno.personas}{" "}
                      {turno.personas === 1 ? "persona" : "personas"}
                    </p>
                  </div>
                  <div className="hidden text-center sm:block">
                    <p className="text-xs font-bold text-slate-700">
                      #{indice + 1}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      posición
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-700">
                      {horaLegible(turno.fechaHoraLlegada)}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">llegada</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <CheckCircle2 size={34} className="mx-auto text-emerald-500" />
              <p className="mt-3 text-sm font-bold text-slate-800">
                Sin grupos esperando
              </p>
              <p className="mt-1 text-xs text-slate-500">
                La lista de espera se encuentra vacía.
              </p>
            </div>
          )}
          <Link
            href="/turnos"
            className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
          >
            Administrar lista de espera <ArrowRight size={15} />
          </Link>
        </article>

        <article className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <History size={21} />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Actividad reciente
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Últimos eventos registrados
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
              <Activity size={13} /> Historial
            </span>
          </div>
          {actividadReciente.length > 0 ? (
            <div className="space-y-0 px-5 sm:px-6">
              {actividadReciente.map((evento, indice) => (
                <div
                  key={evento.id}
                  className="relative flex gap-3 border-b border-slate-100 py-4 last:border-b-0"
                >
                  <div className="relative flex shrink-0 flex-col items-center">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Activity size={17} />
                    </span>
                    {indice < actividadReciente.length - 1 && (
                      <span className="mt-2 h-full w-px bg-slate-100" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800">
                        {evento.mesaNumero
                          ? `Mesa ${evento.mesaNumero}`
                          : "Sistema"}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                        <Clock3 size={12} /> {horaLegible(evento.fechaHora)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {evento.descripcion}
                    </p>
                    {evento.usuario && (
                      <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                        {evento.usuario}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <History size={34} className="mx-auto text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-600">
                Sin actividad registrada
              </p>
            </div>
          )}
          <Link
            href="/historial"
            className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
          >
            Consultar historial <ArrowRight size={15} />
          </Link>
        </article>
      </section>

      {/* Ocupación */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <TrendingUp size={22} />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Ocupación actual
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Proporción de mesas ocupadas
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
            {resumen.ocupadas} de {resumen.totalMesas} mesas
          </span>
        </div>
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <div
            className="mx-auto flex h-48 w-48 items-center justify-center rounded-full p-4"
            style={{
              background: `conic-gradient(#10b981 ${porcentajeOcupacion}%, #e2e8f0 0)`,
            }}
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white shadow-inner">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                {resumen.porcentajeOcupacion}%
              </span>
              <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Ocupación
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Mesas en uso</span>
              <span>{porcentajeOcupacion}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${porcentajeOcupacion}%` }}
              />
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  titulo: "Disponibles",
                  valor: resumen.disponibles,
                  icono: CheckCircle2,
                  fondo: "bg-emerald-50",
                  texto: "text-emerald-700",
                },
                {
                  titulo: "Ocupadas",
                  valor: resumen.ocupadas,
                  icono: Users,
                  fondo: "bg-rose-50",
                  texto: "text-rose-700",
                },
                {
                  titulo: "Sucias",
                  valor: resumen.pendientesLimpieza,
                  icono: Sparkles,
                  fondo: "bg-amber-50",
                  texto: "text-amber-700",
                },
                {
                  titulo: "En limpieza",
                  valor: resumen.enLimpieza,
                  icono: Activity,
                  fondo: "bg-sky-50",
                  texto: "text-sky-700",
                },
              ].map((item) => {
                const Icono = item.icono;
                return (
                  <div
                    key={item.titulo}
                    className={`rounded-2xl p-4 ${item.fondo}`}
                  >
                    <Icono size={19} className={item.texto} />
                    <p className={`mt-3 text-2xl font-extrabold ${item.texto}`}>
                      {item.valor}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-600">
                      {item.titulo}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
