import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SidebarEnvironments } from "@/features/mapa/SidebarEnvironments";

const mockAulas = [
  {
    id: 100,
    codigo: "A101",
    nombre: "Aula 101",
    piso: 1,
    capacidad: { total: 40, examen: 30 },
    tipo_ambiente_nombre: "Aula",
    bloque_nombre: "BLOQUE A",
    clases: true,
  },
  {
    id: 101,
    codigo: "A102",
    nombre: "Aula 102",
    piso: 2,
    capacidad: { total: 35, examen: 25 },
    tipo_ambiente_nombre: "Aula",
    bloque_nombre: "BLOQUE A",
    clases: true,
  },
];

const mockOtros = [
  {
    id: 200,
    codigo: "LAB01",
    nombre: "Lab. Refrigeración",
    piso: 1,
    capacidad: { total: 20, examen: 15 },
    tipo_ambiente_nombre: "Laboratorio",
    bloque_nombre: "BLOQUE A",
    clases: false,
  },
];

describe("SidebarEnvironments", () => {
  it("shows bloque_nombre as header and renders sections", () => {
    render(
      <SidebarEnvironments
        aulas={mockAulas}
        otrosAmbientes={mockOtros}
        loading={false}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText("BLOQUE A")).toBeInTheDocument();
    expect(screen.getByText(/aulas.*clases/i)).toBeInTheDocument();
    expect(screen.getByText(/otros.*ambientes/i)).toBeInTheDocument();
  });

  it("shows nombre, codigo, tipo badge, and capacities for each environment", () => {
    render(
      <SidebarEnvironments
        aulas={mockAulas}
        otrosAmbientes={mockOtros}
        loading={false}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText("Aula 101")).toBeInTheDocument();
    expect(screen.getByText("A102")).toBeInTheDocument(); // codigo
    expect(screen.getByText("Aula 102")).toBeInTheDocument();
    expect(screen.getByText("Lab. Refrigeración")).toBeInTheDocument();
    expect(screen.getByText("LAB01")).toBeInTheDocument(); // codigo
  });

  it("shows tipo_ambiente_nombre badges", () => {
    render(
      <SidebarEnvironments
        aulas={mockAulas}
        otrosAmbientes={mockOtros}
        loading={false}
        onBack={vi.fn()}
      />
    );

    // "Aula" appears as badge AND in section title — use getAllByText
    const aulaElements = screen.getAllByText("Aula");
    expect(aulaElements.length).toBeGreaterThanOrEqual(1);
    // "Laboratorio" only appears as badge
    expect(screen.getByText("Laboratorio")).toBeInTheDocument();
  });

  it("shows capacities formatted as badges: '<number> total' and '<number> examen'", () => {
    render(
      <SidebarEnvironments
        aulas={mockAulas}
        otrosAmbientes={[]}
        loading={false}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText("40 total")).toBeInTheDocument();
    expect(screen.getByText("35 total")).toBeInTheDocument();
    expect(screen.getByText("30 examen")).toBeInTheDocument();
    expect(screen.getByText("25 examen")).toBeInTheDocument();
  });

  it("splits environments by clases boolean", () => {
    render(
      <SidebarEnvironments
        aulas={mockAulas}
        otrosAmbientes={mockOtros}
        loading={false}
        onBack={vi.fn()}
      />
    );

    const aulasSection = screen.getByText(/aulas.*clases/i).closest("div");
    const otrosSection = screen.getByText(/otros.*ambientes/i).closest("div");

    expect(aulasSection?.textContent).toContain("Aula 101");
    expect(aulasSection?.textContent).toContain("Aula 102");
    expect(otrosSection?.textContent).toContain("Laboratorio");
  });

  it("shows empty state when no environments", () => {
    render(
      <SidebarEnvironments
        aulas={[]}
        otrosAmbientes={[]}
        loading={false}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText(/no hay ambientes/i)).toBeInTheDocument();
  });

  it("renders a back button that calls onBack", () => {
    const onBack = vi.fn();
    render(
      <SidebarEnvironments
        aulas={mockAulas}
        otrosAmbientes={[]}
        loading={false}
        onBack={onBack}
      />
    );

    const backButton = screen.getByRole("button", { name: /volver|back|atrás/i });
    expect(backButton).toBeInTheDocument();

    fireEvent.click(backButton);
    expect(onBack).toHaveBeenCalled();
  });
});
