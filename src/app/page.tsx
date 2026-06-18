"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Suspense } from "react";
import {
  Building2,
  Layers3,
  Layers2,
  House,
  Map,
  Briefcase,
  Shapes,
  LayoutDashboard,
  LogIn,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

const CARD_SECTIONS = [
  {
    label: "Dashboard",
    description: "Estadísticas, KPI y gráficos de uso de infraestructura por campus.",
    icon: LayoutDashboard,
    href: "/dashboard/campus",
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    label: "Mapa",
    description: "Exploración geográfica interactiva de campus, bloques y ambientes.",
    icon: Map,
    href: "/dashboard/mapa",
    color: "text-teal-500 bg-teal-500/10",
  },
  {
    label: "Campus",
    description: "Gestión de campus universitarios, direcciones y geolocalización.",
    icon: Layers3,
    href: "/dashboard/campus/list",
    color: "text-indigo-500 bg-indigo-500/10",
  },
  {
    label: "Facultades",
    description: "Administración de facultades, códigos internos y campus asignados.",
    icon: Layers2,
    href: "/dashboard/facultades/list",
    color: "text-purple-500 bg-purple-500/10",
  },
  {
    label: "Bloques",
    description: "Registro de bloques, edificios y pabellones universitarios.",
    icon: Building2,
    href: "/dashboard/bloques/list",
    color: "text-rose-500 bg-rose-500/10",
  },
  {
    label: "Ambientes",
    description: "Detalle de aulas, laboratorios, auditorios y oficinas.",
    icon: House,
    href: "/dashboard/ambientes/list",
    color: "text-emerald-500 bg-emerald-500/10",
  },
  /*
  {
    label: "Activos",
    description: "Inventariado de bienes, equipos y mobiliarios del campus.",
    icon: Briefcase,
    href: "/dashboard/activos/list",
    color: "text-amber-500 bg-amber-500/10",
  },
  */
  {
    label: "Clasificadores",
    description: "Configuración de tipos de ambientes, bloques e indicadores.",
    icon: Shapes,
    href: "/dashboard/clasificadores",
    color: "text-slate-500 bg-slate-500/10",
  },
];

function HomeContent() {
  const { user, authenticated, login } = useAuth();
  const searchParams = useSearchParams();
  const hasError = searchParams.get("error") !== null;

  return (
    <div className="flex min-h-[85vh] flex-col items-center justify-center py-6 px-4 md:px-8">
      {/* Banner de error de SSO */}
      {hasError && (
        <div className="mb-8 flex max-w-2xl items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive animate-in fade-in slide-in-from-top-4 duration-300">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold">Error de Autenticación</h4>
            <p className="mt-1 opacity-90 leading-relaxed">
              No se pudo iniciar sesión con el SSO Institucional. Esto puede deberse a credenciales incorrectas, un error temporal en Keycloak o una respuesta inválida del servidor. Por favor, intente de nuevo.
            </p>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="text-center max-w-3xl mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-primary dark:text-white bg-clip-text">
          Sistema de Información Académica
        </h1>
        <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
          Plataforma centralizada para la administración, inventariado de la Universidad Mayor de San Simón.
        </p>
      </div>

      {/* Contenido según autenticación */}
      {authenticated && user ? (
        <div className="w-full max-w-5xl">
          {/* Tarjeta Dashboard Principal (Destacada y de ancho completo) */}
          {(() => {
            const dashboardCard = CARD_SECTIONS.find((c) => c.label === "Dashboard");
            if (!dashboardCard) return null;
            const Icon = dashboardCard.icon;
            return (
              <div className="mb-6">
                <Link
                  href={dashboardCard.href}
                  className="group relative flex flex-col justify-between rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5"
                >
                  <div>
                    <div className={`inline-flex rounded-lg p-2.5 ${dashboardCard.color} mb-4`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-extrabold text-lg md:text-xl text-foreground group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                      {dashboardCard.label}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-3xl">
                      {dashboardCard.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-bold text-primary dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Ver Dashboard Principal <ArrowRight className="h-3 w-3" />
                  </div>
                </Link>
              </div>
            );
          })()}

          {/* Tarjetas Secundarias en Grilla */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CARD_SECTIONS.filter((c) => c.label !== "Dashboard").map((section, idx) => {
              const Icon = section.icon;
              return (
                <Link
                  key={idx}
                  href={section.href}
                  className="group relative flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5"
                >
                  <div>
                    <div className={`inline-flex rounded-lg p-2.5 ${section.color} mb-4`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-base text-foreground group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                      {section.label}
                    </h3>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      {section.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-[11px] font-bold text-primary dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Acceder <ArrowRight className="h-3 w-3" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center max-w-md w-full rounded-2xl border bg-card p-8 text-center shadow-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
            <LogIn className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Acceso Restringido</h3>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Inicie sesión con sus credenciales institucionales para acceder a los módulos de gestión, reportes e inventariados del sistema de información académica.
          </p>

          <button onClick={login} className="umss-btn-primary w-full mt-6 py-5 text-sm">
            <LogIn className="h-4 w-4 mr-1.5" />
            Ingresar con SSO Institucional
          </button>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[80vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
