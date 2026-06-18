"use client";

import type { MapaCampus } from "@/features/mapa/types";
import { Badge } from "@/components/ui/badge";

type CampusChipsProps = {
  campuses: MapaCampus[];
  selectedId: number | null;
  onSelect: (campusId: number) => void;
  loading: boolean;
};

export function CampusChips({ campuses, selectedId, onSelect, loading }: CampusChipsProps) {
  if (loading) {
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Badge key={i} variant="outline" className="animate-pulse opacity-50">
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          </Badge>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {campuses.map((campus) => (
        <button
          key={campus.id}
          type="button"
          onClick={() => {
            if (campus.id !== selectedId) {
              onSelect(campus.id);
            }
          }}
        >
          <Badge
            variant={campus.id === selectedId ? "default" : "outline"}
            className="cursor-pointer transition-colors hover:opacity-80"
          >
            {campus.nombre}
          </Badge>
        </button>
      ))}
    </div>
  );
}
