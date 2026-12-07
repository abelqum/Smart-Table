"use client";

import { useState } from "react";
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Clock3,
  ListOrdered,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import Modal from "@/components/ui/Modal";
import FormularioTurno from "@/components/turnos/FormularioTurno";
import {
  actualizarTurno,
  cancelarTurno,
  crearTurno,
  llamarTurno,
  obtenerTurnos,
} from "@/services/turnosService";
import { obtenerPisos } from "@/services/pisosService";

function horaLegible(fecha) {
  if (!fecha) return "—";
  const fechaConvertida = new Date(fecha);
  if (Number.isNaN(fechaConvertida.getTime())) return "—";
  return fechaConvertida.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PaginaTurnos() {
  const clienteConsultas = useQueryClient();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [turnoEditando, setTurnoEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  const {
    data: turnos = [],
    isLoading: cargandoTurnos,
    isError: errorTurnos,
  } = useQuery({
    queryKey: ["turnos"],
    queryFn: obtenerTurnos,
  });
  const {
    data: pisos = [],
    isLoading: cargandoPisos,
    isError: errorPisos,
  } = useQuery({
    queryKey: ["pisos"],
    queryFn: obtenerPisos,
  });

  function refrescarDatos() {
    clienteConsultas.invalidateQueries({ queryKey: ["turnos"] });
    clienteConsultas.invalidateQueries({ queryKey: ["turno-actual"] });
    clienteConsultas.invalidateQueries({ queryKey: ["dashboard"] });
    clienteConsultas.invalidateQueries({ queryKey: ["eventos"] });
  }

  const mutacionCrear = useMutation({
    mutationFn: crearTurno,
    onSuccess: refrescarDatos,
  });
  const mutacionActualizar = useMutation({
    mutationFn: ({ idTurno, datos }) => actualizarTurno(idTurno, datos),
    onSuccess: refrescarDatos,
  });
  const mutacionCancelar = useMutation({
    mutationFn: cancelarTurno,
    onSuccess: refrescarDatos,
  });
  const mutacionLlamar = useMutation({
    mutationFn: llamarTurno,
    onSuccess: refrescarDatos,
  });

  function abrirNuevoTurno() {
    setTurnoEditando(null);
    setModalAbierto(true);
  }
  function abrirEdicion(turno) {
    setTurnoEditando(turno);
    setModalAbierto(true);
  }
  function cerrarModal() {
    setModalAbierto(false);
    setTurnoEditando(null);
  }

  async function manejarGuardar(datos) {
    try {
      if (turnoEditando) {
        const turno = await mutacionActualizar.mutateAsync({
          idTurno: turnoEditando.id,
          datos,
        });
        cerrarModal();
        await Swal.fire({
          icon: "success",
          title: "Turno actualizado",
          text: `Turno #${turno.numero} fue actualizado correctamente.`,
          timer: 1500,
          showConfirmButton: false,
        });
        return true;
      }
      const turno = await mutacionCrear.mutateAsync(datos);
      cerrarModal();
      await Swal.fire({
        icon: "success",
        title: "Turno registrado",
        text: `Turno #${turno.numero} fue agregado a la lista de espera.`,
      });
      return true;
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: turnoEditando ? "No se pudo actualizar" : "No se pudo registrar",
        text: error.message,
      });
      return false;
    }
  }

  async function manejarLlamar(turno) {
    const confirmacion = await Swal.fire({
      icon: "question",
      title: `Llamar Turno #${turno.numero}`,
      text: `${turno.nombre} · ${turno.personas} ${turno.personas === 1 ? "persona" : "personas"}`,
      showCancelButton: true,
      confirmButtonText: turno.llamadoEn ? "Volver a llamar" : "Llamar turno",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#059669",
    });
    if (!confirmacion.isConfirmed) return;
    try {
      await mutacionLlamar.mutateAsync(turno.id);
      await Swal.fire({
        icon: "success",
        title: `Turno #${turno.numero} llamado`,
        timer: 1300,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "No se pudo llamar el turno",
        text: error.message,
      });
    }
  }

  async function manejarCancelacion(turno) {
    const confirmacion = await Swal.fire({
      icon: "warning",
      title: `Cancelar Turno #${turno.numero}`,
      text: `${turno.nombre} · ${turno.personas} ${turno.personas === 1 ? "persona" : "personas"}. El turno saldrá de la lista de espera, pero permanecerá en el historial.`,
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar turno",
      cancelButtonText: "No cancelar",
      confirmButtonColor: "#e11d48",
    });
    if (!confirmacion.isConfirmed) return;
    try {
      await mutacionCancelar.mutateAsync(turno.id);
      await Swal.fire({
        icon: "success",
        title: "Turno cancelado",
        text: `Turno #${turno.numero} fue retirado de la lista de espera.`,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "No se pudo cancelar",
        text: error.message,
      });
    }
  }

  if (cargandoTurnos || cargandoPisos) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-slate-200 bg-white">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Cargando turnos...
          </p>
        </div>
      </div>
    );
  }

  if (errorTurnos || errorPisos) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-7">
        <p className="font-bold text-rose-800">
          No se pudo cargar la lista de espera.
        </p>
        <p className="mt-2 text-sm text-rose-700">
          Verifica la conexión con la API.
        </p>
      </div>
    );
  }

  const termino = busqueda.trim().toLocaleLowerCase("es-MX");
  const turnosVisibles = turnos.filter(
    (turno) =>
      String(turno.nombre ?? "")
        .toLocaleLowerCase("es-MX")
        .includes(termino) || String(turno.numero ?? "").includes(termino),
  );
  const totalPersonas = turnos.reduce(
    (acumulado, turno) => acumulado + (Number(turno.personas) || 0),
    0,
  );
  const turnosLlamados = turnos.filter((turno) =>
    Boolean(turno.llamadoEn),
  ).length;

  return (
    <>
      <div className="mx-auto w-full max-w-[1500px] min-w-0 space-y-6">
        {/* Encabezado */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border-[40px] border-white/5" />
          <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <ListOrdered size={15} /> Atención al cliente
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Lista de <span className="text-emerald-400">espera</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                Registra, edita y llama a los clientes de forma organizada. La
                asignación de mesas se confirma desde Operación.
              </p>
            </div>
            <button
              type="button"
              onClick={abrirNuevoTurno}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-400"
            >
              <Plus size={19} /> Nuevo turno
            </button>
          </div>
        </section>

        {/* Resumen */}
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            {
              titulo: "Grupos en espera",
              valor: turnos.length,
              icono: ListOrdered,
              estilo: "bg-sky-50 text-sky-700",
              barra: "bg-sky-500",
            },
            {
              titulo: "Personas esperando",
              valor: totalPersonas,
              icono: Users,
              estilo: "bg-emerald-50 text-emerald-700",
              barra: "bg-emerald-500",
            },
            {
              titulo: "Turnos llamados",
              valor: turnosLlamados,
              icono: BellRing,
              estilo: "bg-amber-50 text-amber-700",
              barra: "bg-amber-500",
            },
          ].map((indicador) => {
            const Icono = indicador.icono;
            return (
              <article
                key={indicador.titulo}
                className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 ${indicador.barra}`}
                />
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {indicador.titulo}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900">
                      {indicador.valor}
                    </p>
                  </div>
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${indicador.estilo}`}
                  >
                    <Icono size={22} />
                  </span>
                </div>
              </article>
            );
          })}
        </section>

        {/* Contenido */}
        <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CalendarClock size={20} />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Turnos registrados
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Consulta y administra los grupos pendientes
                </p>
              </div>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <span className="sr-only">Buscar por cliente o turno</span>
              <input
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                type="search"
                placeholder="Buscar cliente o número..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </label>
          </div>

          {turnosVisibles.length > 0 ? (
            <div className="grid gap-3 p-4 sm:p-5 lg:grid-cols-2 2xl:grid-cols-3">
              {turnosVisibles.map((turno) => (
                <article
                  key={turno.id}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-200/50 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-extrabold text-white">
                      <ListOrdered size={15} /> Turno #{turno.numero}
                    </span>
                    <span
                      className={
                        turno.llamadoEn
                          ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700"
                          : "inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-700"
                      }
                    >
                      {turno.llamadoEn ? (
                        <BellRing size={13} />
                      ) : (
                        <Clock3 size={13} />
                      )}
                      {turno.llamadoEn ? "Llamado" : "En espera"}
                    </span>
                  </div>
                  <div className="mt-5 flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <UserRound size={23} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Cliente
                      </p>
                      <h3
                        className="truncate text-base font-extrabold text-slate-900"
                        title={turno.nombre}
                      >
                        {turno.nombre}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <Users size={13} /> Personas
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-slate-800">
                        {turno.personas}
                      </p>
                    </div>
                    <div className="min-w-0 rounded-xl bg-slate-50 p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <MapPin size={13} /> Preferencia
                      </p>
                      <p
                        className="mt-1 truncate text-sm font-extrabold text-slate-800"
                        title={turno.pisoPreferido?.nombre ?? "Sin preferencia"}
                      >
                        {turno.pisoPreferido?.nombre ?? "Sin preferencia"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <Clock3 size={13} /> Llegada
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-slate-800">
                        {horaLegible(turno.fechaHoraLlegada)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <BellRing size={13} /> Último llamado
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-slate-800">
                        {horaLegible(turno.llamadoEn)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      disabled={mutacionLlamar.isPending}
                      onClick={() => manejarLlamar(turno)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      aria-label={`Llamar Turno #${turno.numero}`}
                    >
                      <BellRing size={15} />{" "}
                      {turno.llamadoEn ? "Volver a llamar" : "Llamar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirEdicion(turno)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-100 bg-sky-50 text-sky-700 transition hover:bg-sky-100"
                      aria-label={`Editar Turno #${turno.numero}`}
                      title="Editar turno"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      disabled={mutacionCancelar.isPending}
                      onClick={() => manejarCancelacion(turno)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      aria-label={`Cancelar Turno #${turno.numero}`}
                      title="Cancelar turno"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                {busqueda ? <Search size={28} /> : <CheckCircle2 size={28} />}
              </span>
              <p className="mt-4 text-base font-extrabold text-slate-800">
                {busqueda
                  ? "No hay coincidencias"
                  : "No hay clientes esperando"}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {busqueda
                  ? "Prueba con otro nombre o número de turno."
                  : "La lista de espera se encuentra vacía."}
              </p>
              {busqueda ? (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"
                >
                  <X size={16} /> Limpiar búsqueda
                </button>
              ) : (
                <button
                  type="button"
                  onClick={abrirNuevoTurno}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Plus size={17} /> Registrar turno
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      <Modal
        abierto={modalAbierto}
        titulo={
          turnoEditando
            ? `Editar Turno #${turnoEditando.numero}`
            : "Registrar nuevo turno"
        }
        descripcion={
          turnoEditando
            ? "Actualiza los datos mientras el turno continúe en espera."
            : "Agrega un cliente a la lista de espera."
        }
        onCerrar={cerrarModal}
      >
        <FormularioTurno
          key={turnoEditando?.id ?? "nuevo-turno"}
          pisos={pisos}
          turnoInicial={turnoEditando}
          onGuardar={manejarGuardar}
          onCancelar={cerrarModal}
        />
      </Modal>
    </>
  );
}
