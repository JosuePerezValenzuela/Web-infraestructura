"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MapaBlock } from "@/features/mapa/types";

type SidebarBlocksProps = {
  blocks: MapaBlock[];
  loading: boolean;
  error: string | null;
  onBlockClick: (block: MapaBlock) => void;
  onRetry: () => void;
};

export function SidebarBlocks({
  blocks,
  loading,
  error,
  onBlockClick,
  onRetry,
}: SidebarBlocksProps) {
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-red-600">Error: {error}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-2 p-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    );
  }

  if (blocks.length === 0) {
    return (
      <div className="flex items-center justify-center p-6 text-sm text-muted-foreground">
        No hay bloques en este campus
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-1">
        {blocks.map((block) => (
          <button
            key={block.id}
            type="button"
            className="w-full rounded-md border p-2 text-left transition-colors hover:bg-accent"
            onClick={() => onBlockClick(block)}
          >
            <p className="font-medium">{block.nombre}</p>
            <div className="mt-0.5 flex flex-wrap gap-1 text-xs text-muted-foreground">
              <Badge variant="secondary" className="text-[10px]">
                {block.facultad_nombre}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {block.tipo_bloque_nombre}
              </Badge>
              <span>{block.pisos} piso{block.pisos !== 1 ? "s" : ""}</span>
            </div>
          </button>
        ))}
      </div>
    </ScrollArea>
  );
}
