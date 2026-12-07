"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronRight,
  History,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Map,
  Megaphone,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  UserCog,
  UserRound,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { combinarClases } from "@/lib/clases";
import { obtenerPerfil } from "@/services/authService";
import { obtenerRestaurante } from "@/services/restauranteService";
import { eliminarTokenSesion } from "@/lib/auth/sesion";
import ProveedorTiempoReal from "@/components/providers/ProveedorTiempoReal";

const opcionesNavegacion = [
  {
    nombre: "Dashboard",
    ruta: "/dashboard",
    icono: LayoutDashboard,
    roles: ["ADMIN", "HOSTESS"],
  },
  {
    nombre: "Operación",
    ruta: "/operacion",
    icono: Store,
    roles: ["ADMIN", "HOSTESS", "WAITER", "CLEANING"],
  },
  {
    nombre: "Turnos",
    ruta: "/turnos",
    icono: ListOrdered,
    roles: ["ADMIN", "HOSTESS"],
  },
  {
    nombre: "Turno actual",
    ruta: "/turno-actual",
    icono: Megaphone,
    roles: ["ADMIN", "HOSTESS"],
  },
  {
    nombre: "Historial",
    ruta: "/historial",
    icono: History,
    roles: ["ADMIN", "HOSTESS"],
  },
];

const opcionesAdministracion = [
  {
    nombre: "Distribución",
    ruta: "/distribucion",
    icono: Map,
    roles: ["ADMIN"],
  },
  { nombre: "Usuarios", ruta: "/usuarios", icono: UserCog, roles: ["ADMIN"] },
  {
    nombre: "Configuración",
    ruta: "/configuracion",
    icono: Settings,
    roles: ["ADMIN"],
  },
];

const rutasPermitidasPorRol = {
  ADMIN: [
    "/dashboard",
    "/operacion",
    "/turnos",
    "/turno-actual",
    "/historial",
    "/distribucion",
    "/usuarios",
    "/configuracion",
    "/mi-cuenta",
  ],
  HOSTESS: [
    "/dashboard",
    "/operacion",
    "/turnos",
    "/turno-actual",
    "/historial",
    "/mi-cuenta",
  ],
  WAITER: ["/operacion", "/mi-cuenta"],
  CLEANING: ["/operacion", "/mi-cuenta"],
};

function obtenerNombreRol(rol) {
  return (
    {
      ADMIN: "Administrador",
      HOSTESS: "Hostess",
      WAITER: "Mesero",
      CLEANING: "Limpieza",
    }[rol] ??
    rol ??
    "Usuario"
  );
}

function obtenerIniciales(nombre) {
  if (!nombre) return "US";
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase())
    .join("");
}

export default function EstructuraPanel({ children }) {
  const rutaActual = usePathname();
  const router = useRouter();
  const clienteConsultas = useQueryClient();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false);

  const {
    data: usuario,
    isLoading: validandoSesion,
    isError: errorSesion,
    error: detalleErrorSesion,
    refetch: reintentarSesion,
  } = useQuery({
    queryKey: ["sesion"],
    queryFn: obtenerPerfil,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const { data: restaurante } = useQuery({
    queryKey: ["restaurante"],
    queryFn: obtenerRestaurante,
    enabled: Boolean(usuario),
  });

  useEffect(() => {
    if (errorSesion && detalleErrorSesion?.status === 401) {
      eliminarTokenSesion();
      router.replace("/login");
    }
  }, [errorSesion, detalleErrorSesion, router]);

  useEffect(() => {
    if (!usuario?.rol) return;
    const rutasPermitidas = rutasPermitidasPorRol[usuario.rol] ?? [
      "/operacion",
    ];
    const permitida = rutasPermitidas.some(
      (ruta) => rutaActual === ruta || rutaActual.startsWith(`${ruta}/`),
    );
    if (!permitida) router.replace(rutasPermitidas[0] ?? "/operacion");
  }, [usuario, rutaActual, router]);

  function esRutaActiva(ruta) {
    return rutaActual === ruta || rutaActual.startsWith(`${ruta}/`);
  }

  function cerrarSesion() {
    eliminarTokenSesion();
    clienteConsultas.clear();
    router.replace("/login");
  }

  const menuCompleto = [...opcionesNavegacion, ...opcionesAdministracion];
  const opcionActual = menuCompleto.find((opcion) => esRutaActiva(opcion.ruta));
  const tituloActual =
    rutaActual === "/mi-cuenta"
      ? "Mi cuenta"
      : (opcionActual?.nombre ?? "Panel de operación");

  function renderizarOpcion(opcion) {
    const Icono = opcion.icono;
    const activa = esRutaActiva(opcion.ruta);
    return (
      <Link
        key={opcion.ruta}
        href={opcion.ruta}
        onClick={() => {
          setMenuMovilAbierto(false);
          setMenuUsuarioAbierto(false);
        }}
        aria-current={activa ? "page" : undefined}
        className={combinarClases(
          "group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all duration-200",
          activa
            ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-950/20"
            : "text-slate-300 hover:bg-white/10 hover:text-white",
        )}
      >
        <span
          className={combinarClases(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
            activa
              ? "bg-white/20 text-white"
              : "bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-white",
          )}
        >
          <Icono size={19} strokeWidth={activa ? 2.3 : 1.9} />
        </span>
        <span className="min-w-0 flex-1 truncate">{opcion.nombre}</span>
        {activa && <ChevronRight size={16} className="text-white/80" />}
      </Link>
    );
  }

  function contenidoBarraLateral() {
    const navegacionPermitida = opcionesNavegacion.filter((opcion) =>
      opcion.roles.includes(usuario?.rol),
    );
    const administracionPermitida = opcionesAdministracion.filter((opcion) =>
      opcion.roles.includes(usuario?.rol),
    );

    return (
      <>
        <div className="border-b border-white/10 px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-white p-1 shadow-lg shadow-emerald-950/30 ring-1 ring-white/20">
              <Image
                src="/logo.jpeg"
                alt="Logo de SmartTable"
                fill
                sizes="48px"
                className="object-contain p-1"
                priority
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xl font-extrabold tracking-tight text-white">
                Smart<span className="text-emerald-400">Table</span>
              </p>
              <p className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-400">
                CONTROL RESTAURANTERO
              </p>
            </div>
          </div>
        </div>

        <nav
          aria-label="Navegación principal"
          className="flex-1 space-y-7 overflow-y-auto px-3 py-6"
        >
          <div>
            <p className="mb-3 flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
              <Activity size={13} /> Operación
            </p>
            <div className="space-y-1.5">
              {navegacionPermitida.map(renderizarOpcion)}
            </div>
          </div>
          {administracionPermitida.length > 0 && (
            <div>
              <p className="mb-3 flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
                <Settings size={13} /> Administración
              </p>
              <div className="space-y-1.5">
                {administracionPermitida.map(renderizarOpcion)}
              </div>
            </div>
          )}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                <UtensilsCrossed size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400">
                  Restaurante
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-white">
                  {restaurante?.nombre ?? "SmartTable"}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-[11px] font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Sesión
              autenticada
            </div>
          </div>
          <p className="text-center text-[10px] font-medium text-slate-500">
            SmartTable · Panel administrativo
          </p>
        </div>
      </>
    );
  }

  if (validandoSesion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <UtensilsCrossed size={30} />
          </div>
          <div className="mx-auto mt-6 h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm font-semibold text-slate-600">
            Validando sesión...
          </p>
        </div>
      </div>
    );
  }

  if (errorSesion && detalleErrorSesion?.status === 401) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Redirigiendo al inicio de sesión...
      </div>
    );
  }

  if (errorSesion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-xl shadow-slate-200/50">
          <ShieldCheck size={34} className="mx-auto text-rose-500" />
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            No se pudo validar la sesión
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {detalleErrorSesion?.message ??
              "No fue posible comunicarse con el servidor."}
          </p>
          <button
            type="button"
            onClick={() => reintentarSesion()}
            className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!usuario) return null;

  const iniciales = obtenerIniciales(usuario.nombre);
  const nombreRol = obtenerNombreRol(usuario.rol);

  return (
    <ProveedorTiempoReal>
      <div className="min-h-screen bg-[#f5f7fb]">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-slate-950 lg:flex">
          {contenidoBarraLateral()}
        </aside>

        {menuMovilAbierto && (
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMenuMovilAbierto(false)}
            className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-[2px] lg:hidden"
          />
        )}
        <aside
          className={combinarClases(
            "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 shadow-2xl transition-transform duration-300 lg:hidden",
            menuMovilAbierto ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMenuMovilAbierto(false)}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-slate-100 hover:bg-white/20"
          >
            <X size={19} />
          </button>
          {contenidoBarraLateral()}
        </aside>

        <div className="min-w-0 lg:pl-72">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Abrir menú"
                onClick={() => setMenuMovilAbierto(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
              >
                <Menu size={20} />
              </button>
              <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:flex">
                <Sparkles size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600">
                  SmartTable / Panel
                </p>
                <p className="truncate text-base font-extrabold tracking-tight text-slate-900">
                  {tituloActual}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Panel
                activo
              </span>
              <span
                title="Las actualizaciones del sistema se reciben en el panel cuando la conexión está disponible"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500"
              >
                <Bell size={19} />
              </span>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Abrir menú del usuario"
                  aria-expanded={menuUsuarioAbierto}
                  onClick={() => setMenuUsuarioAbierto((valor) => !valor)}
                  className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 pr-2.5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-extrabold text-white">
                    {iniciales}
                  </span>
                  <span className="hidden max-w-40 text-left sm:block">
                    <span className="block truncate text-xs font-bold text-slate-800">
                      {usuario.nombre}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500">
                      {nombreRol}
                    </span>
                  </span>
                  <ChevronDown size={15} className="text-slate-400" />
                </button>
                {menuUsuarioAbierto && (
                  <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/80">
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white">
                      <p className="truncate text-sm font-bold">
                        {usuario.nombre}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-300">
                        {usuario.correo}
                      </p>
                      <span className="mt-3 inline-flex rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                        {nombreRol}
                      </span>
                    </div>
                    <div className="space-y-1 p-2">
                      <Link
                        href="/mi-cuenta"
                        onClick={() => setMenuUsuarioAbierto(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <UserRound size={17} /> Mi cuenta
                      </Link>
                      <button
                        type="button"
                        onClick={cerrarSesion}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut size={17} /> Cerrar sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ProveedorTiempoReal>
  );
}
