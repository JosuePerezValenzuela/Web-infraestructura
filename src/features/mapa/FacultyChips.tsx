"use client";

import { Badge } from "@/components/ui/badge";

type FacultyInfo = {
  id: number;
  nombre: string;
};

type FacultyChipsProps = {
  faculties: FacultyInfo[];
  selectedIds: number[];
  onFilterChange: (ids: number[]) => void;
};

export function FacultyChips({ faculties, selectedIds, onFilterChange }: FacultyChipsProps) {
  const isAllSelected = selectedIds.length === 0;

  function handleToggle(id: number) {
    if (selectedIds.includes(id)) {
      const next = selectedIds.filter((fid) => fid !== id);
      onFilterChange(next);
    } else {
      onFilterChange([...selectedIds, id]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => onFilterChange([])}>
        <Badge variant={isAllSelected ? "default" : "outline"} className="cursor-pointer">
          Todas
        </Badge>
      </button>
      {faculties.map((fac) => (
        <button key={fac.id} type="button" onClick={() => handleToggle(fac.id)}>
          <Badge
            variant={selectedIds.includes(fac.id) ? "default" : "outline"}
            className="cursor-pointer transition-colors hover:opacity-80"
          >
            {fac.nombre}
          </Badge>
        </button>
      ))}
    </div>
  );
}
