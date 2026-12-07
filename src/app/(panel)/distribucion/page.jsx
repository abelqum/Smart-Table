"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CircleDot,
  Compass,
  Grid3X3,
  Info,
  Layers3,
  Map,
  MapPin,
  Move,
  RotateCcw,
  Save,
  Users,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { obtenerMesas, actualizarMesa } from "@/services/mesasService";
import { obtenerPisos } from "@/services/pisosService";

const PlanoMesasKonva = dynamic(
  () => import("@/components/mesas/PlanoMesasKonva"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[500px] items-center justify-center rounded-3xl border border-slate-200 bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
          <p className="mt-3 text-sm font-semibold text-slate-500">
            Cargando editor...
          </p>
        </div>
      </div>
    ),
  },
);

const nombresEstado = {
  AVAILABLE: "Disponible",
  OCCUPIED: "Ocupada",
  DIRTY: "Sucia",
  CLEANING: "En limpieza",
  BLOCKED: "Bloqueada",
};

const coloresEstado = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OCCUPIED: "bg-rose-50 text-rose-700 border-rose-200",
  DIRTY: "bg-amber-50 text-amber-700 border-amber-200",
  CLEANING: "bg-sky-50 text-sky-700 border-sky-200",
  BLOCKED: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function PaginaDistribucion() {
  const clienteConsultas = useQueryClient();
  const [pisoSeleccionadoId, setPisoSeleccionadoId] = useState(null);
  const [mesaSeleccionadaId, setMesaSeleccionadaId] = useState(null);
  const [cambiosPosicion, setCambiosPosicion] = useState({});

  const {
    data: pisos = [],
    isLoading: cargandoPisos,
    isError: errorPisos,
  } = useQuery({
    queryKey: ["pisos"],
    queryFn: obtenerPisos,
  });
  const {
    data: mesas = [],
    isLoading: cargandoMesas,
    isError: errorMesas,
  } = useQuery({
    queryKey: ["mesas"],
    queryFn: () => obtenerMesas(),
  });

  const pisoActualId = pisoSeleccionadoId ?? pisos[0]?.id ?? null;
  const pisoActual = pisos.find((piso) => piso.id === pisoActualId) ?? null;

  const mesasDelPiso = useMemo(() => {
    return mesas
      .filter((mesa) => mesa.pisoId === pisoActualId)
      .map((mesa) => ({ ...mesa, ...(cambiosPosicion[mesa.id] ?? {}) }));
  }, [mesas, pisoActualId, cambiosPosicion]);

  const mesaSeleccionada = useMemo(
    () => mesasDelPiso.find((mesa) => mesa.id === mesaSeleccionadaId) ?? null,
    [mesasDelPiso, mesaSeleccionadaId],
  );

  const cantidadCambios = Object.keys(cambiosPosicion).length;
  const hayCambios = cantidadCambios > 0;

  const mutacionGuardar = useMutation({
    mutationFn: async (posiciones) => {
      const operaciones = Object.entries(posiciones).map(([idMesa, posicion]) =>
        actualizarMesa(Number(idMesa), {
          posicionX: posicion.posicionX,
          posicionY: posicion.posicionY,
        }),
      );
      return Promise.all(operaciones);
    },
    async onSuccess() {
      await clienteConsultas.invalidateQueries({ queryKey: ["mesas"] });
      setCambiosPosicion({});
      await Swal.fire({
        icon: "success",
        title: "Distribución guardada",
        text: "Las posiciones de las mesas fueron actualizadas.",
        timer: 1500,
        showConfirmButton: false,
      });
    },
    async onError(error) {
      await Swal.fire({
        icon: "error",
        title: "No se pudo guardar",
        text: error.message,
      });
    },
  });

  function manejarMovimientoMesa(idMesa, nuevaPosicion) {
    setCambiosPosicion((actuales) => ({
      ...actuales,
      [idMesa]: nuevaPosicion,
    }));
  }

  function acomodarAutomaticamente() {
    const nuevasPosiciones = {};
    mesasDelPiso.forEach((mesa, indice) => {
      const columna = indice % 4;
      const fila = Math.floor(indice / 4);
      nuevasPosiciones[mesa.id] = {
        posicionX: 140 + columna * 260,
        posicionY: 120 + fila * 180,
      };
    });
    setCambiosPosicion(nuevasPosiciones);
  }

  async function descartarCambios() {
    if (!hayCambios) return;
    const confirmacion = await Swal.fire({
      icon: "warning",
      title: "Descartar cambios",
      text: "Las mesas volverán a sus últimas posiciones guardadas.",
      showCancelButton: true,
      confirmButtonText: "Descartar",
      cancelButtonText: "Cancelar",
    });
    if (confirmacion.isConfirmed) setCambiosPosicion({});
  }

  async function cambiarPiso(nuevoPisoId) {
    if (nuevoPisoId === pisoActualId) return;
    if (hayCambios) {
      const confirmacion = await Swal.fire({
        icon: "warning",
        title: "Cambios sin guardar",
        text: "Si cambias de piso se descartarán los movimientos actuales.",
        showCancelButton: true,
        confirmButtonText: "Cambiar de piso",
        cancelButtonText: "Cancelar",
      });
      if (!confirmacion.isConfirmed) return;
    }
    setCambiosPosicion({});
    setMesaSeleccionadaId(null);
    setPisoSeleccionadoId(nuevoPisoId);
  }

  if (cargandoPisos || cargandoMesas) {
    return (
      <div className="flex min-h-[450px] items-center justify-center rounded-3xl border border-slate-200 bg-white">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Cargando distribución...
          </p>
        </div>
      </div>
    );
  }

  if (errorPisos || errorMesas) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-7">
        <p className="font-bold text-rose-800">
          No se pudo cargar la distribución.
        </p>
        <p className="mt-2 text-sm text-rose-700">
          Verifica la conexión con la API.
        </p>
      </div>
    );
  }

  if (pisos.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <Layers3 size={32} />
        </div>
        <h1 className="mt-5 text-xl font-extrabold text-slate-900">
          Primero necesitas un piso
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Crea un piso desde Configuración antes de diseñar la distribución.
        </p>
        <Link
          href="/configuracion"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <ArrowLeft size={17} /> Ir a configuración
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] min-w-0 space-y-5 overflow-x-hidden">
      {/* Encabezado principal */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[45px] border-white/5" />
        <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Map size={15} /> Editor de espacios
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Distribución del restaurante
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Organiza las mesas sobre el plano de cada piso. Arrástralas para
              reflejar su ubicación física.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={acomodarAutomaticamente}
              disabled={mesasDelPiso.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Grid3X3 size={17} /> Acomodar
            </button>
            <button
              type="button"
              onClick={descartarCambios}
              disabled={!hayCambios}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={17} /> Descartar
            </button>
            <button
              type="button"
              disabled={!hayCambios || mutacionGuardar.isPending}
              onClick={() => mutacionGuardar.mutate(cambiosPosicion)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />{" "}
              {mutacionGuardar.isPending
                ? "Guardando..."
                : "Guardar distribución"}
            </button>
          </div>
        </div>
      </section>

      {/* Piso y estadísticas */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Layers3 size={20} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Seleccionar piso
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Elige el espacio que deseas editar.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {pisos.map((piso) => (
              <button
                key={piso.id}
                type="button"
                onClick={() => cambiarPiso(piso.id)}
                aria-pressed={piso.id === pisoActualId}
                className={
                  piso.id === pisoActualId
                    ? "inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-100"
                    : "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50"
                }
              >
                <MapPin size={15} /> {piso.nombre}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:min-w-[300px]">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Grid3X3 size={19} />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {mesasDelPiso.length}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Mesas del piso
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Move size={19} />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {cantidadCambios}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Cambios pendientes
            </p>
          </div>
        </div>
      </section>

      {/* Plano y detalles */}
      <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                <Compass size={21} />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Plano: {pisoActual?.nombre}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Arrastra una mesa para cambiar su posición.
                </p>
              </div>
            </div>
            <span
              className={
                hayCambios
                  ? "inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700"
                  : "inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700"
              }
            >
              <span
                className={
                  hayCambios
                    ? "h-2 w-2 rounded-full bg-amber-500"
                    : "h-2 w-2 rounded-full bg-emerald-500"
                }
              />{" "}
              {hayCambios
                ? `${cantidadCambios} sin guardar`
                : "Sin cambios pendientes"}
            </span>
          </div>
          {mesasDelPiso.length > 0 ? (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-1 sm:p-2">
              <PlanoMesasKonva
                mesas={mesasDelPiso}
                editable
                mesaSeleccionadaId={mesaSeleccionadaId}
                onSeleccionarMesa={setMesaSeleccionadaId}
                onMoverMesa={manejarMovimientoMesa}
              />
            </div>
          ) : (
            <div className="flex min-h-[450px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <div>
                <Grid3X3 size={38} className="mx-auto text-slate-300" />
                <p className="mt-4 font-bold text-slate-800">
                  Este piso no tiene mesas
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Agrega mesas desde Configuración.
                </p>
                <Link
                  href="/configuracion"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white"
                >
                  Configurar mesas <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}
        </div>

        <aside className="h-fit min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-300">
                <Move size={21} />
              </span>
              <div>
                <h2 className="font-extrabold">Propiedades de mesa</h2>
                <p className="mt-1 text-xs text-slate-300">
                  Información del elemento seleccionado
                </p>
              </div>
            </div>
          </div>
          {mesaSeleccionada ? (
            <div className="space-y-5 p-5">
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Mesa seleccionada
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900">
                    #{mesaSeleccionada.numero}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
                  <CircleDot size={24} />
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-100 bg-white p-3">
                  <p className="text-[11px] text-slate-500">Capacidad</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
                    <Users size={16} className="text-emerald-600" />{" "}
                    {mesaSeleccionada.capacidad} personas
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-3">
                  <p className="text-[11px] text-slate-500">Forma</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-800">
                    {mesaSeleccionada.forma === "ROUND"
                      ? "Redonda"
                      : "Rectangular"}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-3">
                  <p className="text-[11px] text-slate-500">Posición X</p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-800">
                    {Math.round(mesaSeleccionada.posicionX ?? 0)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-3">
                  <p className="text-[11px] text-slate-500">Posición Y</p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-800">
                    {Math.round(mesaSeleccionada.posicionY ?? 0)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Estado operativo
                </p>
                <span
                  className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${coloresEstado[mesaSeleccionada.estado] ?? "border-slate-200 bg-slate-50 text-slate-600"}`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />{" "}
                  {nombresEstado[mesaSeleccionada.estado] ??
                    mesaSeleccionada.estado}
                </span>
              </div>
              <Link
                href="/configuracion"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                <Info size={16} /> Editar datos de mesa
              </Link>
            </div>
          ) : (
            <div className="p-8 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Move size={29} />
              </span>
              <p className="mt-4 text-sm font-extrabold text-slate-800">
                Selecciona una mesa
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Pulsa o arrastra una mesa para consultar sus propiedades.
              </p>
            </div>
          )}
        </aside>
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50 p-4 sm:p-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
          <Info size={18} />
        </span>
        <div>
          <p className="text-sm font-extrabold text-sky-900">
            ¿Cómo funciona el editor?
          </p>
          <p className="mt-1 text-xs leading-6 text-sky-700">
            Selecciona un piso, arrastra las mesas a su posición y pulsa{" "}
            <strong>Guardar distribución</strong>. Los movimientos no se envían
            al servidor hasta que los guardas.
          </p>
        </div>
      </div>
    </div>
  );
}
