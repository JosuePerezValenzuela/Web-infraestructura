export type MapaCampus = {
  id: number;
  codigo: string;
  nombre: string;
  lat: number;
  lng: number;
};

export type MapaBlock = {
  id: number;
  nombre: string;
  pisos: number;
  lat: number | null;
  lng: number | null;
  facultad_nombre: string;
  tipo_bloque_nombre: string;
  facultad_id?: number;
};

export type BlockWithCoords = MapaBlock & { lat: number; lng: number };

export type MapaEnvironment = {
  id: number;
  codigo: string;
  nombre: string;
  piso: number;
  capacidad: { total: number; examen: number };
  tipo_ambiente_nombre: string;
  bloque_nombre: string;
  clases: boolean;
};

export type MapState = "IDLE" | "CAMPUS_LOADED" | "BLOCK_SELECTED";
