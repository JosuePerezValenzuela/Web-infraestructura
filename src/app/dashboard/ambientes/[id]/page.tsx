"use client";

import { Suspense, use, useEffect, useMemo, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Ruler,
  Users,
  Clock,
  GraduationCap,
  Home,
  School,
  CheckCircle2,
  XCircle,
  Hash,
  Maximize2,
  Layers,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportHeader, ReportFooter } from "@/components/ui/report-layout";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";
import { useAuth } from "@/hooks/use-auth";
import { EnvironmentReportAction } from "@/features/reports/environment/EnvironmentReportAction";

type Props = {
  params: Promise<{ id: string }>;
};

type Ambiente = {
  id: number;
  codigo: string;
  nombre: string;
  nombre_corto: string | null;
  piso: number;
  capacidad: { total: number; examen: number };
  dimension: { largo: number; ancho: number; alto: number; unid_med: string };
  clases: boolean;
  activo: boolean;
  creado_en: string;
  tipo_ambiente_id: number;
  tipo_ambiente_nombre: string;
  bloque_id: number;
  bloque_nombre: string;
  tipo_bloque_id: number;
  tipo_bloque_nombre: string;
  facultad_id: number;
  facultad_nombre: string;
  campus_id: number;
  campus_nombre: string;
};

type Horario = {
  dia: number;
  nombre_dia: string;
  apertura: string;
  cierre: string;
  periodo: number;
};

type ActivoItem = {
  id: number;
  nia: number;
  nombre: string;
  descripcion: string;
  creado_en: string;
  ambiente_id: number;
  ambiente_nombre: string;
  ambiente_codigo: string;
};

type ActivosResponse = {
  items: ActivoItem[];
  meta: {
    total: number;
    page: number;
    take: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

type DetailResponse = {
  ambiente: Ambiente;
  horarios: Horario[];
  activos: ActivosResponse;
};

const DAY_NAMES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}



/**
 * Componente: InfoRow
 * Fila de información clave-valor con borde inferior
 * Siempre tiene el mismo alineado independientemente de si tiene icono o no
 */
function InfoRow({ label, value, icon: Icon, colspan = 1 }: { label: string; value: React.ReactNode; icon?: React.ComponentType<{ className?: string }>; colspan?: number }) {
  return (
    <div className={`py-3 border-b border-slate-200 dark:border-slate-800 ${colspan > 1 ? `col-span-${colspan}` : ""}`}>
      <div className="flex items-start gap-2 min-w-0">
        {/* Espacio reservado para icono para mantener alineación consistente */}
        <div className="w-4 shrink-0">
          {Icon && <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400 mt-0.5" />}
        </div>
        <div className="flex-1 min-w-0">
          <Label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide break-words">{label}</Label>
          <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5 break-words">{value}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Componente: InfoCard
 * Tarjeta de información con título y contenido
 */
function InfoCard({ title, children, className = "", ...props }: { title: string; children: React.ReactNode; className?: string; [key: string]: unknown }) {
  return (
    <div className={`border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden bg-card text-card-foreground ${className}`} {...props}>
      <div className="bg-slate-100 dark:bg-slate-800/60 px-4 py-2 border-b border-slate-300 dark:border-slate-700">
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{title}</h3>
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}

/**
 * Componente: ScheduleTable
 * Tabla de horarios formateada para informe
 */
function ScheduleTable({ horarios }: { horarios: Horario[] }) {
  // Agrupar horarios por día de la semana (0: Lunes, ..., 6: Domingo)
  const groupedByDay = useMemo(() => {
    const groups: { [key: number]: Horario[] } = {};
    for (let i = 0; i < 7; i++) {
      groups[i] = [];
    }

    horarios.forEach((h) => {
      const dIndex = h.dia;
      if (groups[dIndex]) {
        groups[dIndex].push(h);
      }
    });

    // Ordenar los intervalos de cada día por hora de apertura
    for (let i = 0; i < 7; i++) {
      groups[i].sort((a, b) => toMinutes(a.apertura) - toMinutes(b.apertura));
    }

    return groups;
  }, [horarios]);

  if (horarios.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-slate-500">
        <Clock className="w-5 h-5" />
        <span>No hay horarios asignados</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {DAY_NAMES.slice(0, 6).map((dayName, index) => {
        const dayHorarios = groupedByDay[index] || [];
        const isOpen = dayHorarios.length > 0;

        return (
          <div
            key={dayName}
            className="flex items-center justify-between py-2.5 px-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/40"
            data-pdf-row="schedule-summary"
          >
            <span className="font-semibold text-sm text-slate-700 dark:text-slate-300">{dayName}</span>
            <div className="flex flex-wrap gap-1.5 justify-end max-w-[70%]">
              {isOpen ? (
                dayHorarios.map((h, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30"
                  >
                    {h.apertura} - {h.cierre}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 dark:text-slate-500 italic">Cerrado</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}



/**
 * Componente: EnvironmentReport
 * Vista completa del informe del ambiente
 */
function EnvironmentReport({ detail }: { detail: DetailResponse }) {
  const router = useRouter();
  const { user } = useAuth();
  const reportRef = useRef<HTMLDivElement>(null);
  const { ambiente, horarios } = detail;
  const superficie = ambiente.dimension.largo * ambiente.dimension.ancho;

  return (
    <div className="space-y-8">
      {/* Botón de acción - solo visible en pantalla */}
      <div className="flex items-center justify-between print:hidden">
        <Button
          type="button"
          onClick={() => router.push("/dashboard/ambientes/list")}
          className="umss-btn-outline"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al listado
        </Button>
        <EnvironmentReportAction
          code={ambiente.codigo}
          name={ambiente.nombre}
          contentRef={reportRef}
        />
      </div>

      {/* Contenido del informe - se imprime */}
      <div 
        ref={reportRef}
        className="bg-card text-card-foreground p-8 rounded-lg border border-slate-200 dark:border-slate-800 print:bg-white print:text-black print:border-0 print:p-0 print:rounded-none"
      >
        {/* Encabezado del informe - solo visible en PDF */}
        <div className="hidden report-header">
          <ReportHeader
            logoSrc="/logo_UMSS.png"
            institutionName="Universidad Mayor de San Simón"
            systemName="Sistema de Información Académica"
            generatedAt={new Date()}
            userName={user?.name || undefined}
          />
        </div>

          {/* Información Principal - Página 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8" data-pdf-section="card">
          {/* Datos de Identificación */}
          <InfoCard title="1. DATOS DE IDENTIFICACIÓN">
            <div className="grid grid-cols-2 gap-x-4">
              <InfoRow label="Código" value={ambiente.codigo} icon={Hash} />
              <InfoRow label="Nombre" value={ambiente.nombre} />
              {ambiente.nombre_corto && (
                <InfoRow label="Nombre corto" value={ambiente.nombre_corto} />
              )}
              <InfoRow label="Tipo de ambiente" value={ambiente.tipo_ambiente_nombre} icon={Building2} />
              <InfoRow label="Admite clases" value={
                ambiente.clases ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">Sí</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-500">No</span>
                  </div>
                )
              } icon={GraduationCap} />
              <InfoRow label="Estado" value={
                <div className="flex items-center gap-2">
                  {ambiente.activo ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Activo</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-red-700 font-semibold">Inactivo</span>
                    </>
                  )}
                </div>
              } />
            </div>
          </InfoCard>

          {/* Ubicación Física */}
          <InfoCard title="2. UBICACIÓN FÍSICA">
            <div className="grid grid-cols-2 gap-x-4">
              <InfoRow label="Campus" value={ambiente.campus_nombre} icon={School} />
              <InfoRow label="Facultad" value={ambiente.facultad_nombre} icon={Building2} />
              <InfoRow label="Bloque" value={ambiente.bloque_nombre} icon={Home} />
              <InfoRow label="Tipo de bloque" value={ambiente.tipo_bloque_nombre} />
              <InfoRow label="Piso" value={ambiente.piso} icon={Layers} />
            </div>
          </InfoCard>
        </div>

        {/* Propiedades Físicas - ocupa todo el ancho */}
        <InfoCard title="3. PROPIEDADES FÍSICAS" className="mb-8" data-pdf-section="card">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <Label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Capacidad total</Label>
              </div>
              <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{ambiente.capacidad.total}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">personas</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-2">
                <GraduationCap className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <Label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Para examen</Label>
              </div>
              <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{ambiente.capacidad.examen}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">personas</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-2">
                <Maximize2 className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <Label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Superficie</Label>
              </div>
              <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{superficie}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">m²</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-2">
                <Ruler className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <Label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Dimensiones</Label>
              </div>
              <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {ambiente.dimension.largo} × {ambiente.dimension.ancho} × {ambiente.dimension.alto}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {ambiente.dimension.unid_med}
              </p>
            </div>
          </div>
        </InfoCard>

        {/* Horario de Atención */}
        <InfoCard title="4. HORARIO DE ATENCIÓN" className="mb-8" data-pdf-section="card">
          <ScheduleTable horarios={horarios} />
        </InfoCard>



        {/* Pie de página del informe - solo visible en PDF */}
        <div className="hidden report-footer">
          <ReportFooter
            systemName="Sistema de Información Académica"
            currentPage={1}
            totalPages={1}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Componente: LoadingState
 * Estado de carga con esqueletos
 */
function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10 rounded-md" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

/**
 * Componente: NotFoundState
 * Estado cuando no se encuentra el ambiente
 */
function NotFoundState() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="rounded-full bg-slate-100 p-4">
          <Building2 className="h-8 w-8 text-slate-400" />
        </div>
        <div>
          <p className="text-lg font-medium text-slate-700">Ambiente no encontrado</p>
          <p className="text-sm text-slate-500">El ambiente que buscas no existe o fue eliminado</p>
        </div>
        <Button variant="outline" onClick={() => router.push("/dashboard/ambientes/list")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver al listado
        </Button>
      </div>
    </div>
  );
}

/**
 * Componente: EnvironmentDetailContent
 * Componente principal que carga los datos
 */
function EnvironmentDetailContent({ id }: { id: string }) {
  const [detail, setDetail] = useState<DetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    async function loadDetail() {
      try {
        setLoading(true);
        const data = await apiFetch<DetailResponse>(`/ambientes/${id}/detalle`, {
          signal: controller.signal,
        });
        if (!mounted) return;
        setDetail(data);
      } catch (error) {
        if (!mounted) return;
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        notify.error({
          title: "Error al cargar",
          description: "No se pudo cargar la información del ambiente.",
        });
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadDetail();
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [id]);

  if (loading) {
    return <LoadingState />;
  }

  if (!detail) {
    return <NotFoundState />;
  }

  return <EnvironmentReport detail={detail} />;
}

/**
 * Componente: EnvironmentDetailPage
 * Página exportable por defecto
 */
export default function EnvironmentDetailPage({ params }: Props) {
  const resolvedParams = use(params);

  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <EnvironmentDetailContent id={resolvedParams.id} />
    </Suspense>
  );
}