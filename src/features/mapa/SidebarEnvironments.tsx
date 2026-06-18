"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import type { MapaEnvironment } from "@/features/mapa/types";

type SidebarEnvironmentsProps = {
  aulas: MapaEnvironment[];
  otrosAmbientes: MapaEnvironment[];
  loading: boolean;
  onBack: () => void;
};

const firstBlockName = (aulas: MapaEnvironment[], otros: MapaEnvironment[]): string | null => {
  if (aulas.length > 0) return aulas[0].bloque_nombre;
  if (otros.length > 0) return otros[0].bloque_nombre;
  return null;
};

function EnvironmentCard({ env }: { env: MapaEnvironment }) {
  return (
    <div className="rounded-md border p-2 transition-colors hover:bg-accent">
      <p className="font-medium">{env.nombre}</p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{env.codigo} - Piso {env.piso}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="text-[10px]">
          {env.tipo_ambiente_nombre}
        </Badge>
        <Badge variant="outline" className="text-[10px]">
          {env.capacidad.total} total
        </Badge>
        <Badge variant="outline" className="text-[10px]">
          {env.capacidad.examen} examen
        </Badge>
      </div>
    </div>
  );
}

export function SidebarEnvironments({
  aulas,
  otrosAmbientes,
  loading,
  onBack,
}: SidebarEnvironmentsProps) {
  if (loading) {
    return (
      <div className="space-y-2 p-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    );
  }

  const hasEnvironments = aulas.length > 0 || otrosAmbientes.length > 0;
  const bloqueNombre = firstBlockName(aulas, otrosAmbientes);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center gap-2 border-b p-2">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Volver">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="truncate">
          {bloqueNombre && (
            <p className="truncate text-sm font-medium leading-tight">{bloqueNombre}</p>
          )}
          <p className="text-[11px] text-muted-foreground">Ambientes</p>
        </div>
      </div>
      <ScrollArea className="h-full">
        <div className="space-y-3 p-3">
          {!hasEnvironments && (
            <div className="flex items-center justify-center p-6 text-sm text-muted-foreground">
              No hay ambientes en este bloque
            </div>
          )}

          {aulas.length > 0 && (
            <section>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Aulas (clases)
              </h3>
              <div className="space-y-1.5">
                {aulas.map((env) => (
                  <EnvironmentCard key={env.id} env={env} />
                ))}
              </div>
            </section>
          )}

          {otrosAmbientes.length > 0 && (
            <section>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Otros ambientes
              </h3>
              <div className="space-y-1.5">
                {otrosAmbientes.map((env) => (
                  <EnvironmentCard key={env.id} env={env} />
                ))}
              </div>
            </section>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
