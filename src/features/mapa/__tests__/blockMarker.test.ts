import { describe, it, expect } from "vitest";

describe("blockMarker", () => {
  it("creates an L.divIcon with UMSS blue (#003770) and block name", async () => {
    const { createBlockIcon } = await import("@/features/mapa/blockMarker");

    const icon = createBlockIcon("Bloque A");

    expect(icon).toBeDefined();
    expect(icon.options.html).toContain("#003770");
    expect(icon.options.html).toContain("Bloque A");
  });

  it("returns a DivIcon instance", async () => {
    const L = await import("leaflet");
    const { createBlockIcon } = await import("@/features/mapa/blockMarker");

    const icon = createBlockIcon("Test Block");
    expect(icon instanceof L.DivIcon).toBe(true);
  });
});
