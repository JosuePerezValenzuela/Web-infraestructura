import { describe, it, expect } from "vitest";
import type { MapaCampus, MapaBlock, MapaEnvironment, MapState } from "../types";

describe("MapaCampus shape", () => {
  it("accepts a valid campus object", () => {
    const campus: MapaCampus = {
      id: 1,
      codigo: "CMP-001",
      nombre: "Campus Central",
      lat: -17.5,
      lng: -66.2,
    };
    expect(campus.id).toBe(1);
    expect(campus.codigo).toBe("CMP-001");
    expect(campus.nombre).toBe("Campus Central");
    expect(campus.lat).toBe(-17.5);
    expect(campus.lng).toBe(-66.2);
  });
});

describe("MapaBlock shape", () => {
  it("accepts a block with coordinates", () => {
    const block: MapaBlock = {
      id: 10,
      nombre: "Bloque A",
      pisos: 3,
      lat: -17.48,
      lng: -66.15,
      facultad_nombre: "Facultad de Ingeniería",
      tipo_bloque_nombre: "Académico",
    };
    expect(block.id).toBe(10);
    expect(block.nombre).toBe("Bloque A");
    expect(block.lat).toBe(-17.48);
    expect(block.lng).toBe(-66.15);
  });

  it("accepts a block with null coordinates", () => {
    const block: MapaBlock = {
      id: 11,
      nombre: "Bloque B",
      pisos: 2,
      lat: null,
      lng: null,
      facultad_nombre: "Facultad de Ciencias",
      tipo_bloque_nombre: "Administrativo",
    };
    expect(block.lat).toBeNull();
    expect(block.lng).toBeNull();
  });
});

describe("MapaEnvironment shape", () => {
  it("accepts an environment with all fields", () => {
    const env: MapaEnvironment = {
      id: 100,
      nombre: "Aula 101",
      piso: 1,
      capacidad_total: 40,
      capacidad_examen: 30,
      clases: true,
    };
    expect(env.id).toBe(100);
    expect(env.nombre).toBe("Aula 101");
    expect(env.piso).toBe(1);
    expect(env.capacidad_total).toBe(40);
    expect(env.capacidad_examen).toBe(30);
    expect(env.clases).toBe(true);
  });
});

describe("MapState values", () => {
  it("has correct state strings", () => {
    const states: MapState[] = ["IDLE", "CAMPUS_LOADED", "BLOCK_SELECTED"];
    expect(states).toContain("IDLE");
    expect(states).toContain("CAMPUS_LOADED");
    expect(states).toContain("BLOCK_SELECTED");
  });
});
