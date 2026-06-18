import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { FacultyChips } from "@/features/mapa/FacultyChips";

const mockFaculties = [
  { id: 1, nombre: "Facultad de Ingeniería" },
  { id: 2, nombre: "Facultad de Ciencias" },
];

describe("FacultyChips", () => {
  it("renders 'Todas' plus each unique faculty", () => {
    render(
      <FacultyChips
        faculties={mockFaculties}
        selectedIds={[]}
        onFilterChange={vi.fn()}
      />
    );

    expect(screen.getByText("Todas")).toBeInTheDocument();
    expect(screen.getByText("Facultad de Ingeniería")).toBeInTheDocument();
    expect(screen.getByText("Facultad de Ciencias")).toBeInTheDocument();
  });

  it("has 'Todas' selected by default (no faculties filtered)", () => {
    render(
      <FacultyChips
        faculties={mockFaculties}
        selectedIds={[]}
        onFilterChange={vi.fn()}
      />
    );

    expect(screen.getByText("Todas")).toBeInTheDocument();
  });

  it("calls onFilterChange with [] when 'Todas' is clicked and other filters active", () => {
    const onFilterChange = vi.fn();
    render(
      <FacultyChips
        faculties={mockFaculties}
        selectedIds={[1]}
        onFilterChange={onFilterChange}
      />
    );

    fireEvent.click(screen.getByText("Todas"));
    expect(onFilterChange).toHaveBeenCalledWith([]);
  });

  it("adds and removes faculty IDs on chip click", () => {
    const onFilterChange = vi.fn();
    render(
      <FacultyChips
        faculties={mockFaculties}
        selectedIds={[1]}
        onFilterChange={onFilterChange}
      />
    );

    fireEvent.click(screen.getByText("Facultad de Ciencias"));
    expect(onFilterChange).toHaveBeenCalledWith([1, 2]);
  });

  it("removes faculty when already selected chip is clicked", () => {
    const onFilterChange = vi.fn();
    render(
      <FacultyChips
        faculties={mockFaculties}
        selectedIds={[1, 2]}
        onFilterChange={onFilterChange}
      />
    );

    fireEvent.click(screen.getByText("Facultad de Ingeniería"));
    expect(onFilterChange).toHaveBeenCalledWith([2]);
  });
});
