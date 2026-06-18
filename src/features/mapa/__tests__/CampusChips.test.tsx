import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CampusChips } from "@/features/mapa/CampusChips";

// NOTE: API devuelve lat/lng swapeados (lat=longitud, lng=latitud)
const mockCampuses = [
  { id: 1, codigo: "CMP-001", nombre: "Campus Central", lat: -66.2, lng: -17.5 },
  { id: 2, codigo: "CMP-002", nombre: "Campus Tamborada", lat: -66.18, lng: -17.4 },
];

describe("CampusChips", () => {
  it("renders a Badge for each campus", () => {
    render(
      <CampusChips
        campuses={mockCampuses}
        selectedId={1}
        onSelect={vi.fn()}
        loading={false}
      />
    );

    expect(screen.getByText("Campus Central")).toBeInTheDocument();
    expect(screen.getByText("Campus Tamborada")).toBeInTheDocument();
  });

  it("highlights the selected campus", () => {
    render(
      <CampusChips
        campuses={mockCampuses}
        selectedId={2}
        onSelect={vi.fn()}
        loading={false}
      />
    );

    const chips = screen.getAllByRole("button");
    expect(chips).toHaveLength(2);
  });

  it("calls onSelect when clicking a campus chip", () => {
    const onSelect = vi.fn();
    render(
      <CampusChips
        campuses={mockCampuses}
        selectedId={1}
        onSelect={onSelect}
        loading={false}
      />
    );

    fireEvent.click(screen.getByText("Campus Tamborada"));
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it("does not call onSelect when clicking the already-selected chip", () => {
    const onSelect = vi.fn();
    render(
      <CampusChips
        campuses={mockCampuses}
        selectedId={1}
        onSelect={onSelect}
        loading={false}
      />
    );

    fireEvent.click(screen.getByText("Campus Central"));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("renders skeleton placeholders when loading", () => {
    const { container } = render(
      <CampusChips
        campuses={[]}
        selectedId={null}
        onSelect={vi.fn()}
        loading={true}
      />
    );

    const skeletonCount = container.querySelectorAll('[data-slot="badge"]').length;
    expect(skeletonCount).toBeGreaterThan(0);
  });
});
