"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/**
 * Dashboard Color Palette
 * 
 * Colores centralizados para usar en ECharts (canvas/SVG).
 * Soporta de forma dinámica el modo claro y oscuro del sistema.
 */

// --- PALETA MODO CLARO (Azul Institucional UMSS de base) ---
export const CHART_COLORS_LIGHT = {
  primary: "#003770",        // Azul institucional UMSS
  chart1: "#003770",         // Azul UMSS
  chart2: "#0284c7",         // Azul cielo
  chart3: "#0ea5e9",         // Azul medio
  chart4: "#38bdf8",         // Celeste
  
  chart5: "#0f766e",         // Teal oscuro
  chart6: "#0d9488",         // Teal medio
  chart7: "#14b8a6",         // Menta
  chart8: "#2dd4bf",         // Menta claro
  
  chart9: "#b45309",         // Ámbar/Ocre oscuro
  chart10: "#d97706",        // Ámbar medio
  chart11: "#f59e0b",        // Dorado
  chart12: "#fbbf24",        // Amarillo suave
  
  chart13: "#475569",        // Slate oscuro
  chart14: "#64748b",        // Slate medio
  chart15: "#94a3b8",        // Slate claro
  chart16: "#cbd5e1",        // Slate muy claro
  chart17: "#7c3aed",        // Violeta
  chart18: "#8b5cf6",        // Púrpura
  chart19: "#a78bfa",        // Púrpura suave
  chart20: "#c084fc",        // Púrpura pastel
} as const;

// --- PALETA MODO OSCURO (Tonos suaves y luminosos con alto contraste) ---
export const CHART_COLORS_DARK = {
  primary: "#60a5fa",        // Azul suave (más amigable con fondo oscuro)
  chart1: "#3b82f6",         // Azul brillante accesible
  chart2: "#60a5fa",         // Azul cielo suave
  chart3: "#93c5fd",         // Azul pastel
  chart4: "#bfdbfe",         // Celeste muy claro
  
  chart5: "#14b8a6",         // Teal brillante
  chart6: "#2dd4bf",         // Menta brillante
  chart7: "#5eead4",         // Menta claro
  chart8: "#99f6e4",         // Menta pastel
  
  chart9: "#f59e0b",         // Ámbar brillante
  chart10: "#fbbf24",        // Dorado
  chart11: "#fde047",        // Amarillo suave
  chart12: "#fef08a",        // Amarillo pastel
  
  chart13: "#94a3b8",        // Slate claro
  chart14: "#cbd5e1",        // Slate muy claro
  chart15: "#e2e8f0",        // Slate pastel
  chart16: "#f1f5f9",        // Gris casi blanco
  chart17: "#a78bfa",        // Púrpura suave
  chart18: "#c084fc",        // Violeta pastel
  chart19: "#d8b4fe",        // Lavanda
  chart20: "#e9d5ff",        // Lavanda claro
} as const;

// Arrays de colores para iterar en gráficos de distribución
export const CHART_COLOR_ARRAY_LIGHT: readonly string[] = [
  CHART_COLORS_LIGHT.chart1,
  CHART_COLORS_LIGHT.chart2,
  CHART_COLORS_LIGHT.chart5,
  CHART_COLORS_LIGHT.chart6,
  CHART_COLORS_LIGHT.chart9,
  CHART_COLORS_LIGHT.chart10,
  CHART_COLORS_LIGHT.chart3,
  CHART_COLORS_LIGHT.chart7,
  CHART_COLORS_LIGHT.chart14,
  CHART_COLORS_LIGHT.chart18,
  CHART_COLORS_LIGHT.chart4,
  CHART_COLORS_LIGHT.chart8,
  CHART_COLORS_LIGHT.chart11,
];

export const CHART_COLOR_ARRAY_DARK: readonly string[] = [
  CHART_COLORS_DARK.chart1,
  CHART_COLORS_DARK.chart2,
  CHART_COLORS_DARK.chart5,
  CHART_COLORS_DARK.chart6,
  CHART_COLORS_DARK.chart9,
  CHART_COLORS_DARK.chart10,
  CHART_COLORS_DARK.chart3,
  CHART_COLORS_DARK.chart7,
  CHART_COLORS_DARK.chart13,
  CHART_COLORS_DARK.chart18,
  CHART_COLORS_DARK.chart4,
  CHART_COLORS_DARK.chart8,
  CHART_COLORS_DARK.chart11,
];

// Paletas semánticas
export const CHART_PALETTES_LIGHT = {
  donut: [CHART_COLORS_LIGHT.chart1, CHART_COLORS_LIGHT.chart3] as const,
  capacity: [CHART_COLORS_LIGHT.chart3, CHART_COLORS_LIGHT.chart9] as const,
  ranking: {
    cantidad: CHART_COLORS_LIGHT.chart5,
    capacidad: CHART_COLORS_LIGHT.chart9,
    default: CHART_COLORS_LIGHT.chart1,
  } as const,
  distribution: CHART_COLOR_ARRAY_LIGHT.slice(0, 10),
} as const;

export const CHART_PALETTES_DARK = {
  donut: [CHART_COLORS_DARK.chart1, CHART_COLORS_DARK.chart3] as const,
  capacity: [CHART_COLORS_DARK.chart3, CHART_COLORS_DARK.chart9] as const,
  ranking: {
    cantidad: CHART_COLORS_DARK.chart5,
    capacidad: CHART_COLORS_DARK.chart9,
    default: CHART_COLORS_DARK.chart1,
  } as const,
  distribution: CHART_COLOR_ARRAY_DARK.slice(0, 10),
} as const;

/**
 * Hook de React para consumir dinámicamente los colores según el tema claro/oscuro.
 * Maneja la hidratación para evitar discrepancias servidor-cliente.
 */
export function useDashboardColors() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const colors = isDark ? CHART_COLORS_DARK : CHART_COLORS_LIGHT;
  const colorArray = isDark ? CHART_COLOR_ARRAY_DARK : CHART_COLOR_ARRAY_LIGHT;
  const palettes = isDark ? CHART_PALETTES_DARK : CHART_PALETTES_LIGHT;

  return {
    colors,
    colorArray,
    palettes,
    isDark,
    textColor: isDark ? "#ffffff" : "#1e293b",       // Blanco absoluto en modo oscuro, gris pizarra en claro
    mutedTextColor: isDark ? "#94a3b8" : "#64748b",  // Gris claro en oscuro, gris medio en claro
    borderColor: isDark ? "#334155" : "#e2e8f0",     // Borde adaptable para rejillas
    getChartColor: (index: number) => colorArray[index % colorArray.length],
    getRankingColor: (valueKey: string) => {
      const key = valueKey.toLowerCase();
      if (key.includes("cantidad") || key.includes("ambiente")) {
        return palettes.ranking.cantidad;
      }
      if (key.includes("capacidad")) {
        return palettes.ranking.capacidad;
      }
      return palettes.ranking.default;
    },
  };
}

// --- EXPORTS COMPATIBLES (Fallbacks estáticos modo claro) ---
export const CHART_COLORS = CHART_COLORS_LIGHT;
export const CHART_COLOR_ARRAY = CHART_COLOR_ARRAY_LIGHT;
export const CHART_PALETTES = CHART_PALETTES_LIGHT;

export function getChartColor(index: number): string {
  return CHART_COLOR_ARRAY_LIGHT[index % CHART_COLOR_ARRAY_LIGHT.length];
}

export function getRankingColor(valueKey: string): string {
  const key = valueKey.toLowerCase();
  if (key.includes("cantidad") || key.includes("ambiente")) {
    return CHART_PALETTES_LIGHT.ranking.cantidad;
  }
  if (key.includes("capacidad")) {
    return CHART_PALETTES_LIGHT.ranking.capacidad;
  }
  return CHART_PALETTES_LIGHT.ranking.default;
}