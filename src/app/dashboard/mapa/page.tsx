import { Suspense } from "react";
import { MapView } from "@/features/mapa/MapView";

export default function MapaPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Mapa Interactivo</h1>
      <Suspense fallback={<div className="flex items-center justify-center p-12 text-muted-foreground">Cargando mapa...</div>}>
        <MapView />
      </Suspense>
    </div>
  );
}
