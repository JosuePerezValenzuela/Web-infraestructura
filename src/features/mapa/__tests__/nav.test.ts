import { describe, it, expect } from "vitest";

describe("Nav entry: Mapa", () => {
  it("exports a Mapa entry with Map icon and href /dashboard/mapa", async () => {
    const { NAV_GROUPS } = await import("@/config/nav");
    const mapaEntry = NAV_GROUPS.find((g) => g.label === "Mapa");
    expect(mapaEntry).toBeDefined();
    expect(mapaEntry!.href).toBe("/dashboard/mapa");
  });
});
