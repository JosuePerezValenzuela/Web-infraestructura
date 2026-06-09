'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type VisibilityState,
  type SortingState,
  type Table as ReactTableInstance,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { DataTableViewOptions } from "./data-table-view-options";
import { cn } from "@/lib/utils";

type Props<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  page: number;
  pages: number;
  total?: number;
  take?: number;
  onPageChange: (nextPage: number) => void;
  onTakeChange?: (nextTake: number) => void;
  showViewOptions?: boolean;
  onTableReady?: (table: ReactTableInstance<TData>) => void;
  density?: "comfortable" | "compact";
  wrapCells?: boolean;
  initialSorting?: SortingState;
  emptyState?: {
    title: string;
    description?: string;
    action?: React.ReactNode;
  };
  loading?: boolean;
  customRowHeight?: number;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  page,
  pages,
  total,
  take = 8,
  onPageChange,
  onTakeChange,
  showViewOptions = true,
  onTableReady,
  density = "compact",
  wrapCells = true,
  initialSorting = [],
  emptyState,
  loading = false,
  customRowHeight,
}: Props<TData, TValue>) {
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = React.useState<string>("60vh");
  const windowSizeRef = React.useRef({ width: 0, height: 0 });
  const hasMeasuredLoadedRef = React.useRef(false);

  const table = useReactTable({
    data,
    columns,
    state: { columnVisibility, sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
  });

  React.useEffect(() => {
    onTableReady?.(table);
  }, [table, onTableReady]);

  React.useEffect(() => {
    if (typeof window === "undefined" || !onTakeChange) return;

    const calculateOptimalTake = (force = false) => {
      if (!containerRef.current) return;
      
      const currentWidth = window.innerWidth;
      const currentHeight = window.innerHeight;
      
      const sizeChanged =
        windowSizeRef.current.width !== currentWidth ||
        windowSizeRef.current.height !== currentHeight;
        
      const shouldMeasure = force || sizeChanged || (!loading && !hasMeasuredLoadedRef.current);
      
      if (!shouldMeasure) {
        return;
      }

      if (!loading) {
        hasMeasuredLoadedRef.current = true;
      }
      windowSizeRef.current = { width: currentWidth, height: currentHeight };

      const rect = containerRef.current.getBoundingClientRect();
      // Restamos 96px de margen de seguridad para la paginación y el padding inferior del layout,
      // maximizando el uso del espacio vertical sin activar el scroll del navegador.
      const espacioDisponible = window.innerHeight - rect.top - 96;
      
      // Establecemos la altura máxima para que la tabla use scroll interno si el contenido desborda
      setMaxHeight(`${Math.max(250, espacioDisponible)}px`);

      // Restamos el alto aproximado del header de la tabla y un buffer de 8px para bordes/paddings,
      // redondeando estrictamente hacia abajo para evitar que se genere scroll vertical en la tabla
      const headerHeight = density === "compact" ? 44 : 56;
      const defaultRowHeight = density === "compact" ? 53 : 68;
      const rowHeight = customRowHeight ?? defaultRowHeight;
      const espacioParaFilas = espacioDisponible - headerHeight - 8;
      const optimalTake = Math.max(5, Math.floor(espacioParaFilas / rowHeight));
      
      if (optimalTake !== take) {
        onTakeChange(optimalTake);
      }
    };

    // Esperamos un instante a que el layout se asiente antes de medir
    const timer = setTimeout(() => calculateOptimalTake(false), 200);

    const handleResize = () => {
      calculateOptimalTake(true);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, [take, onTakeChange, loading, data, density, customRowHeight]);

  const rowHeightClass =
    density === "compact" ? "h-11 sm:h-12" : "h-14 sm:h-16";

  return (
    <div ref={containerRef} className="space-y-2 min-w-0">
      {showViewOptions ? (
        <div className="flex justify-end">
          <DataTableViewOptions table={table} />
        </div>
      ) : null}

      {/* Loading skeleton */}
      {loading ? (
        <div style={{ maxHeight }} className="rounded-md border overflow-auto">
          <Table className="min-w-full">
            <TableHeader className="sticky top-0">
              <TableRow className="bg-primary/5 text-primary dark:text-white border-b border-border">
                {columns.map((col, i) => (
                  <TableHead
                    key={i}
                    className={cn(
                      "px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide",
                      i === 0 && "sticky left-0 bg-card z-10"
                    )}
                  >
                    {typeof col.header === "string" ? col.header : ""}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className={rowHeightClass}>
                  {columns.map((_, j) => (
                    <TableCell
                      key={j}
                      className={cn(
                        "px-3",
                        j === 0 && "sticky left-0 bg-card z-10"
                      )}
                    >
                      <div className="h-4 w-full animate-pulse rounded bg-muted" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div style={{ maxHeight }} className="rounded-md border overflow-auto">
          <Table className="min-w-full">
            {/* Encabezado sticky */}
            <TableHeader className="sticky top-0">
              {table.getHeaderGroups().map((hg) => (
                <TableRow
                  key={hg.id}
                  className="bg-primary/5 text-primary dark:text-white font-bold border-b border-border"
                >
                  {hg.headers.map((header, index) => (
                    <TableHead
                      key={header.id}
                      className={cn(
                        "px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide whitespace-nowrap",
                        index === 0 && "sticky left-0 bg-card z-10"
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            {/* Cuerpo de la tabla */}
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(
                      "border-b last:border-0 transition hover:bg-umss-side-hover/40",
                      rowHeightClass
                    )}
                  >
                    {row.getVisibleCells().map((cell, index) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "align-middle px-3 text-sm text-foreground text-center",
                          wrapCells ? "whitespace-normal break-words" : "whitespace-nowrap",
                          index === 0 && "sticky left-0 bg-card z-10"
                        )}
                      >
                        <div className="min-w-0 flex justify-center">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    {emptyState ? (
                      <div className="mx-auto flex max-w-md flex-col items-center gap-2">
                        <p className="text-base font-medium text-foreground">
                          {emptyState.title}
                        </p>
                        {emptyState.description ? (
                          <p className="text-sm text-muted-foreground">
                            {emptyState.description}
                          </p>
                        ) : null}
                        {emptyState.action}
                      </div>
                    ) : (
                      "No se encontraron datos."
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Paginacion mejorada */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {total ? `Mostrando ${(page - 1) * take + 1}-${Math.min(page * take, total)} de ${total}` : ""}
        </span>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                <PaginationPrevious />
              </Button>
            </PaginationItem>

            <span className="px-2 text-sm">
              Página {page} de {pages}
            </span>

            <PaginationItem>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pages}
                onClick={() => onPageChange(page + 1)}
              >
                <PaginationNext />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
