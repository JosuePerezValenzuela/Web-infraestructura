"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button"; // Botones reutilizables con los estilos del sistema.
import { Input } from "@/components/ui/input"; // Campo de texto accesible y consistente.
import { Label } from "@/components/ui/label"; // Etiquetas accesibles para todos los controles.
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table"; // Tabla reutilizable con ordenamiento y visibilidad de columnas.
import {
  blockColumns,
  type BlockRow,
} from "@/features/blocks/list/columns"; // Columnas específicas de la entidad Bloques.
import BlockEditForm from "@/features/blocks/edit/BlockEditForm";
import { BlockCreateForm } from "@/features/blocks/BlockCreateForm";
import { apiFetch } from "@/lib/api"; // Cliente centralizado para hablar con el backend.
import { notify } from "@/lib/notify"; // Notificaciones amigables para informar el estado de las operaciones.
import { Building2 } from "lucide-react";

// Describimos el shape de la respuesta paginada del backend para el listado de bloques.
type BlockListResponse = {
  items: BlockRow[]; // Tipamos cada elemento con la estructura BlockRow.
  meta: {
    total?: number; // Total de registros en la base de datos.
    page: number; // Página actual retornada.
    pages?: number; // Total de páginas disponibles.
    take?: number; // Cantidad de elementos por página.
    hasNextPage?: boolean; // Indicador de paginación hacia adelante.
    hasPreviousPage?: boolean; // Indicador de paginación hacia atrás.
  };
};

// Cada opción de catálogo (facultades y tipos de bloque) comparte la misma forma.
type CatalogOption = {
  id: number; // Identificador del elemento en el backend.
  nombre: string; // Etiqueta ya normalizada para el select.
  lat?: number;
  lng?: number;
};

type CatalogApiItem = {
  id: number;
  nombre?: string | null;
  nombre_corto?: string | null;
  nombreCorto?: string | null;
  descripcion?: string | null;
  codigo?: string | null;
  lat?: unknown;
  lng?: unknown;
  latitud?: unknown;
  longitud?: unknown;
  coordenadas?: unknown;
  coordinates?: unknown;
};

// Resultado estándar que entrega el backend cuando se consultan catálogos simples.
type CatalogResponse = {
  items: CatalogApiItem[]; // Lista de opciones disponibles.
};

// Estado local que guardará los filtros aplicados a la grilla.
type FilterState = {
  facultadId: string; // Identificador de la facultad seleccionada o cadena vacía.
  tipoBloqueId: string; // Identificador del tipo de bloque seleccionado o cadena vacía.
  activo: string; // "true", "false" o cadena vacía para todos.
  pisosMin: string; // Límite inferior para el rango de pisos.
  pisosMax: string; // Límite superior para el rango de pisos.
};

const TAKE = 6; // Cantidad de registros por página según la historia de usuario.
const INITIAL_FILTERS: FilterState = {
  facultadId: "",
  tipoBloqueId: "",
  activo: "",
  pisosMin: "",
  pisosMax: "",
}; // Estado base que nos permite restaurar los filtros rápidamente.
const ALL_VALUE = "all"; // Valor centinela requerido por Radix Select para representar la opcion de "todos".

function isBooleanFilter(value: string): value is "true" | "false" {
  return value === "true" || value === "false";
}

function toNumberOrUndefined(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim().length) {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }
  return undefined;
}

function parsePointString(value: string): { lat?: number; lng?: number } {
  const matches = value.match(/-?\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) {
    return {};
  }
  const numbers = matches
    .map((item) => Number(item))
    .filter((num) => Number.isFinite(num));
  if (numbers.length < 2) {
    return {};
  }
  if (value.trim().toUpperCase().startsWith("POINT")) {
    return { lng: numbers[0], lat: numbers[1] };
  }
  return { lat: numbers[0], lng: numbers[1] };
}

function resolveCatalogCoordinates(item: CatalogApiItem): {
  lat?: number;
  lng?: number;
} {
  const record = item as Record<string, unknown>;

  const latDirect =
    toNumberOrUndefined(item.lat) ??
    toNumberOrUndefined(item.latitud) ??
    toNumberOrUndefined(record.y);
  const lngDirect =
    toNumberOrUndefined(item.lng) ??
    toNumberOrUndefined(item.longitud) ??
    toNumberOrUndefined(record.x);

  if (typeof latDirect === "number" && typeof lngDirect === "number") {
    return { lat: latDirect, lng: lngDirect };
  }

  const pointCandidate =
    (record.coordenadas as unknown) ??
    (record.coordinates as unknown) ??
    (record.coordenadas_text as unknown);
  if (typeof pointCandidate === "string") {
    const parsed = parsePointString(pointCandidate);
    return {
      lat: toNumberOrUndefined(parsed.lat),
      lng: toNumberOrUndefined(parsed.lng),
    };
  }
  if (Array.isArray(pointCandidate) && pointCandidate.length >= 2) {
    const [lng, lat] = pointCandidate;
    return {
      lat: toNumberOrUndefined(lat),
      lng: toNumberOrUndefined(lng),
    };
  }
  if (pointCandidate && typeof pointCandidate === "object") {
    const coords = pointCandidate as Record<string, unknown>;
    return {
      lat:
        toNumberOrUndefined(coords.lat) ??
        toNumberOrUndefined(coords.latitude) ??
        toNumberOrUndefined(coords.latitud) ??
        toNumberOrUndefined(coords.y),
      lng:
        toNumberOrUndefined(coords.lng) ??
        toNumberOrUndefined(coords.lon) ??
        toNumberOrUndefined(coords.longitude) ??
        toNumberOrUndefined(coords.longitud) ??
        toNumberOrUndefined(coords.x),
    };
  }

  return { lat: latDirect, lng: lngDirect };
}

function normalizeCatalogOptions(
  items: CatalogApiItem[],
  fallbackPrefix: string
): CatalogOption[] {
  return items
    .map((item) => {
      if (typeof item.id !== "number") {
        return null;
      }
      const label =
        item.nombre ??
        item.nombre_corto ??
        item.nombreCorto ??
        item.descripcion ??
        item.codigo;

      const finalLabel =
        typeof label === "string" && label.trim().length
          ? label.trim()
          : `${fallbackPrefix} ${item.id}`;

      const coordinates = resolveCatalogCoordinates(item);

      return {
        id: item.id,
        nombre: finalLabel,
        ...(typeof coordinates.lat === "number" &&
        typeof coordinates.lng === "number"
          ? { lat: coordinates.lat, lng: coordinates.lng }
          : {}),
      };
    })
    .filter((option): option is CatalogOption => Boolean(option));
}

function BlockListPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Flag to prevent state updates after unmount
  const mountedRef = useRef(true);

  function isAbortError(error: unknown): boolean {
    if (!error) return false;
    // Check for DOMException/AbortError
    if (error instanceof DOMException) {
      return error.name === "AbortError";
    }
    if (error instanceof Error) {
      return error.name === "AbortError";
    }
    // Check for our thrown error object (from api.ts: { status, message, details, raw })
    if (typeof error === 'object' && error !== null) {
      const err = error as { status?: number; name?: string; message?: string };
      if (err.name === "AbortError") return true;
      if (err.status === 0) return true;
      // Check message for "abort"
      if (err.message && typeof err.message === 'string' && err.message.toLowerCase().includes('abort')) {
        return true;
      }
    }
    // Check for plain string error with abort message
    if (typeof error === 'string') {
      return error.toLowerCase().includes('abort');
    }
    return false;
  }
  
  
  const [items, setItems] = useState<BlockRow[]>([]); // Contendrá las filas visibles en la tabla.
  const [page, setPage] = useState(1); // Página actual que estamos mostrando.
  const [pages, setPages] = useState(1); // Cantidad total de páginas disponibles.
  const [total, setTotal] = useState<number | null>(null);
  const [take, setTake] = useState(() => {
    const limitParam = searchParams.get("limit");
    return limitParam ? Number(limitParam) : TAKE;
  });
  const [search, setSearch] = useState(""); // Texto que la persona escribe en el campo de búsqueda.
  
  const [filters, setFilters] = useState<FilterState>(() => {
    const facultadId = searchParams.get("facultadId") || "";
    const tipoBloqueId = searchParams.get("tipoBloqueId") || "";
    const activo = searchParams.get("activo") || "";
    const pisosMin = searchParams.get("pisosMin") || "";
    const pisosMax = searchParams.get("pisosMax") || "";
    return { facultadId, tipoBloqueId, activo, pisosMin, pisosMax };
  });
  
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(filters);
  
  // Sync filters to URL and applied state
  const syncFiltersToUrl = useCallback((currentFilters: FilterState, currentSearch: string) => {
    setAppliedFilters(currentFilters);
    setPage(1);
    
    const params = new URLSearchParams();
    const normalizedSearch = currentSearch.trim();
    if (normalizedSearch) params.set("search", normalizedSearch);
    if (currentFilters.facultadId) params.set("facultadId", currentFilters.facultadId);
    if (currentFilters.tipoBloqueId) params.set("tipoBloqueId", currentFilters.tipoBloqueId);
    if (isBooleanFilter(currentFilters.activo)) {
      params.set("activo", currentFilters.activo);
    }
    if (currentFilters.pisosMin) params.set("pisosMin", currentFilters.pisosMin);
    if (currentFilters.pisosMax) params.set("pisosMax", currentFilters.pisosMax);
    if (take) params.set("limit", String(take));
    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : "/dashboard/bloques/list");
  }, [router, take]);

  // Callback para cuando la tabla calcula un nuevo take óptimo
  const handleTakeChange = useCallback((nextTake: number) => {
    setTake(nextTake);
    setPage(1);
    
    const params = new URLSearchParams(window.location.search);
    params.set("limit", String(nextTake));
    params.set("page", "1");
    router.push(`?${params.toString()}`);
  }, [router]);

  // Initialize appliedFilters from URL params
  useEffect(() => {
    setAppliedFilters(filters);
  }, [filters]);

  // Debounce for search
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      syncFiltersToUrl(filters, search);
    }, 500);
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [search, filters, syncFiltersToUrl]);

  const [facultiesFilter, setFacultiesFilter] = useState<CatalogOption[]>([]); // Opciones de facultad para filtros (todas).
  const [campusesActive, setCampusesActive] = useState<CatalogOption[]>([]); // Opciones activas de campus para formularios.
  const [blockTypesFilter, setBlockTypesFilter] = useState<CatalogOption[]>([]); // Opciones de tipo de bloque para filtros (todas).
  const [facultiesActive, setFacultiesActive] = useState<CatalogOption[]>([]); // Opciones activas para formularios.
  const [blockTypesActive, setBlockTypesActive] = useState<CatalogOption[]>([]); // Opciones activas para formularios.
  const [loadingCatalogs, setLoadingCatalogs] = useState(true); // Indicador para mostrar que aún cargamos los catálogos.
  const [isFetching, setIsFetching] = useState(false); // Indicador que muestra cuando se consulta el listado principal.
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false); // Controla la apertura del diálogo de eliminación.
  const [blockToDelete, setBlockToDelete] = useState<BlockRow | null>(null); // Guarda el registro seleccionado para eliminar.
  const [deleting, setDeleting] = useState(false); // Marca si la petición DELETE está en curso.

  // Estado para el diálogo de conflicto (409: bloque con ambientes dependientes)
  const [conflictAmbientes, setConflictAmbientes] = useState<BlockedAmbiente[]>([]);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [conflictTitle, setConflictTitle] = useState("");

  type BlockedAmbiente = {
    id: number;
    codigo: string;
    nombre: string;
    activo: boolean;
    tipo_ambiente_nombre?: string;
  };
  const [editOpen, setEditOpen] = useState(false); // Controla la apertura del diálogo de edición.
  const [blockToEdit, setBlockToEdit] = useState<BlockRow | null>(null); // Mantiene el bloque que se está editando.
  const [reloadKey, setReloadKey] = useState(0); // Permite forzar la recarga del listado tras eliminar.

  function resolveRowLabel(
    row: BlockRow,
    options: { directKeys: string[]; relationKeys?: string[] }
  ): string {
    const record = row as Record<string, unknown>;
    for (const key of options.directKeys) {
      const value = record[key];
      if (typeof value === "string" && value.trim().length) {
        return value.trim();
      }
    }
    for (const relationKey of options.relationKeys ?? []) {
      const relation = record[relationKey];
      if (
        relation &&
        typeof relation === "object" &&
        !Array.isArray(relation)
      ) {
        const relationRecord = relation as Record<string, unknown>;
        const candidate =
          relationRecord.nombre ??
          relationRecord.nombre_corto ??
          relationRecord.nombreCorto ??
          relationRecord.descripcion ??
          relationRecord.codigo;
        if (typeof candidate === "string" && candidate.trim().length) {
          return candidate.trim();
        }
      }
    }
    return "";
  }

  function findCatalogIdByLabel(
    options: CatalogOption[],
    label: string
  ): number | undefined {
    const normalized = label.trim().toLowerCase();
    if (!normalized.length) {
      return undefined;
    }
    const exact = options.find(
      (option) => option.nombre.trim().toLowerCase() === normalized
    );
    if (exact) {
      return exact.id;
    }
    const partial = options.find((option) =>
      option.nombre.trim().toLowerCase().includes(normalized)
    );
    return partial?.id;
  }

  function guessFacultyIdFromRow(row: BlockRow): number | undefined {
    const label = resolveRowLabel(row, {
      directKeys: [
        "facultad",
        "facultad_nombre",
        "facultadName",
        "facultad_label",
      ],
      relationKeys: [
        "facultad_detalle",
        "facultadInfo",
        "facultad_relacion",
        "facultadData",
      ],
    });
    if (!label) {
      return undefined;
    }
    return findCatalogIdByLabel(facultiesActive, label);
  }

  function guessBlockTypeIdFromRow(row: BlockRow): number | undefined {
    const label = resolveRowLabel(row, {
      directKeys: [
        "tipo_bloque",
        "tipoBloque",
        "tipo_bloque_nombre",
        "tipoBloqueNombre",
      ],
      relationKeys: [
        "tipo_bloque_detalle",
        "tipoBloqueInfo",
        "tipo_bloque_relacion",
        "tipoBloqueData",
      ],
    });
    if (!label) {
      return undefined;
    }
    return findCatalogIdByLabel(blockTypesActive, label);
  }

  function isValidId(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
  }

  // Esta función auxilia se encarga de consultar los catálogos necesarios apenas carga la pantalla.
  useEffect(() => {
    // Creamos un abort controller para cancelar la petición si la persona abandona la vista.
    const controller = new AbortController();

    async function loadCatalogs() {
      try {
        setLoadingCatalogs(true); // Marcamos que estamos cargando la data de los selects.
        // Consultamos catálogos completos para filtros y solo activos para formularios.
        const [
          facultiesAllData,
          facultiesActiveData,
          campusesActiveData,
          blockTypesAllData,
          blockTypesActiveData,
        ] = await Promise.all([
          apiFetch<CatalogResponse>("/facultades?page=1&limit=200", {
            signal: controller.signal,
          }),
          apiFetch<CatalogResponse>("/facultades?page=1&limit=200&activo=true", {
            signal: controller.signal,
          }),
          apiFetch<CatalogResponse>("/campus?page=1&limit=200&activo=true", {
            signal: controller.signal,
          }),
          apiFetch<CatalogResponse>("/tipo_bloques?page=1&limit=200", {
            signal: controller.signal,
          }),
          apiFetch<CatalogResponse>("/tipo_bloques?page=1&limit=200&activo=true", {
            signal: controller.signal,
          }),
        ]);
        setFacultiesFilter(
          normalizeCatalogOptions(facultiesAllData.items, "Facultad")
        ); // Guardamos las facultades para filtros (incluye inactivas).
        setFacultiesActive(
          normalizeCatalogOptions(facultiesActiveData.items, "Facultad")
        ); // Facultades activas para crear/editar.
        setCampusesActive(
          normalizeCatalogOptions(campusesActiveData.items, "Campus")
        ); // Campus activos para crear/editar.
        setBlockTypesFilter(
          normalizeCatalogOptions(blockTypesAllData.items, "Tipo de bloque")
        ); // Tipos de bloque para filtros (todos).
        setBlockTypesActive(
          normalizeCatalogOptions(blockTypesActiveData.items, "Tipo de bloque")
        ); // Tipos de bloque activos para formularios.
      } catch (error) {
        if (!mountedRef.current) return;
        if (isAbortError(error)) {
          return; // Si abortamos manualmente salimos silenciosamente.
        }
        notify.error({
          title: "No se pudieron cargar los catálogos",
          description: "Facultades y tipos de bloque no están disponibles. Intenta nuevamente.",
        }); // Mostramos un mensaje amable cuando falla la carga.
      } finally {
        if (mountedRef.current) {
          setLoadingCatalogs(false); // Restablecemos el indicador en cualquier caso.
        }
      }
    }

    void loadCatalogs(); // Disparamos la carga.
    return () => {
      if (!controller.signal.aborted) {
        controller.abort();
      }
    };
  }, []);

  // Construimos la query string cada vez que la página, los filtros o la búsqueda cambian.
  const queryString = useMemo(() => {
    const params = new URLSearchParams(); // Preparamos el objeto que traduciremos a ?clave=valor.
    params.set("page", String(page)); // Siempre enviamos la página actual.
    params.set("limit", String(take)); // El backend necesita saber cuántos registros devolver.
    if (search.trim()) {
      params.set("search", search.trim()); // Agregamos la búsqueda.
    }
    if (appliedFilters.facultadId) {
      params.set("facultadId", appliedFilters.facultadId); // Traduce el filtro de facultades.
    }
    if (appliedFilters.tipoBloqueId) {
      params.set("tipoBloqueId", appliedFilters.tipoBloqueId); // Traduce el filtro por tipo.
    }
    if (isBooleanFilter(appliedFilters.activo)) {
      params.set("activo", appliedFilters.activo); // true/false según la opción seleccionada.
    }
    if (appliedFilters.pisosMin.trim() !== "") {
      const parsedMin = Number(appliedFilters.pisosMin.trim()); // Intentamos convertir el mínimo a número.
      if (!Number.isNaN(parsedMin)) {
        params.set("pisosMin", String(parsedMin)); // Sólo enviamos el valor cuando es válido.
      }
    }
    if (appliedFilters.pisosMax.trim() !== "") {
      const parsedMax = Number(appliedFilters.pisosMax.trim()); // Repetimos el proceso para el máximo.
      if (!Number.isNaN(parsedMax)) {
        params.set("pisosMax", String(parsedMax));
      }
    }
    return params.toString(); // Finalmente devolvemos la cadena para ejecutar la solicitud.
  }, [page, take, search, appliedFilters]);


  // Cada vez que la query string cambia consultamos el backend para actualizar la tabla.
  useEffect(() => {
    const controller = new AbortController(); // Creamos un controlador para abortar la petición si es necesario.

async function loadBlocks() {
      try {
        if (!mountedRef.current) return;
        setIsFetching(true); // Indicamos que estamos sincronizando datos.
        const data = await apiFetch<BlockListResponse>(
          `/bloques?${queryString}`,
          {
            signal: controller.signal,
          }
        ); // Realizamos la consulta principal de bloques.
        if (!mountedRef.current) return;
        setItems(Array.isArray(data.items) ? data.items : []); // Guardamos las filas recibidas.
        const totalFromMeta =
          typeof data.meta?.total === "number" ? data.meta.total : null;
        setTotal(totalFromMeta);
        const takeFromMeta =
          typeof data.meta?.take === "number" && data.meta.take > 0
            ? data.meta.take
            : take;
        setTake(takeFromMeta);
        const pagesFromMeta =
          typeof data.meta?.pages === "number" && data.meta.pages > 0
            ? data.meta.pages
            : null;
        const pagesFromTotal =
          totalFromMeta !== null
            ? Math.max(1, Math.ceil(totalFromMeta / takeFromMeta))
            : null;
        const basePages = pagesFromMeta ?? pagesFromTotal ?? 1;
        const resolvedPages =
          data.meta?.hasNextPage && page >= basePages ? page + 1 : basePages;
        setPages(resolvedPages); // Ajustamos la paginación incluso si el backend omite pages.
      } catch (error) {
        if (!mountedRef.current) return;
        if (isAbortError(error)) {
          return; // Si abortamos manualmente no necesitamos hacer nada.
        }
        notify.error({
          title: "No pudimos cargar el listado de bloques",
          description: "Reintenta en unos segundos.",
        }); // Comunicamos el fallo a la persona usuaria de manera controlada.
      } finally {
        if (mountedRef.current) {
          setIsFetching(false); // Siempre restablecemos el indicador.
        }
      }
    }

    void loadBlocks(); // Ejecutamos la consulta.
    return () => {
      if (!controller.signal.aborted) {
        controller.abort();
      }
    };
  }, [queryString, reloadKey, page, take]);

  // Handlers auxiliares para mantener el componente ordenado.
  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    syncFiltersToUrl(filters, search);
  }

  function updateFilter<Key extends keyof FilterState>(
    key: Key,
    value: string
  ) {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    syncFiltersToUrl(newFilters, search);
  }

  function handleClearFilters() {
    setFilters(INITIAL_FILTERS);
    setSearch("");
    router.push("/dashboard/bloques/list");
  }

  function handleEdit(block: BlockRow) {
    const enriched = { ...block } as Record<string, unknown>;

    if (!isValidId(enriched.facultad_id)) {
      const guessedFaculty = guessFacultyIdFromRow(block);
      if (typeof guessedFaculty === "number") {
        enriched.facultad_id = guessedFaculty;
      }
    }

    if (!isValidId(enriched.tipo_bloque_id)) {
      const guessedBlockType = guessBlockTypeIdFromRow(block);
      if (typeof guessedBlockType === "number") {
        enriched.tipo_bloque_id = guessedBlockType;
      }
    }

    setBlockToEdit(enriched as BlockRow); // Guardamos la fila seleccionada para popular el formulario.
    setEditOpen(true); // Abrimos el dialogo de edicion.
  }


  /** Extrae ambientes bloqueantes del detalle de un error 409 */
  function extractBlockedAmbientes(raw: unknown): BlockedAmbiente[] {
    if (!raw || typeof raw !== "object") return [];
    const details = (raw as Record<string, unknown>).details;
    if (!Array.isArray(details)) return [];

    return details
      .map((d: unknown) => {
        if (typeof d !== "object" || d === null) return null;
        const obj = d as Record<string, unknown>;
        const entity = Object.values(obj).find(
          (v): v is Record<string, unknown> =>
            typeof v === "object" &&
            v !== null &&
            "id" in v &&
            "nombre" in v,
        );
        if (!entity) return null;
        return {
          id: Number(entity.id) || 0,
          codigo: String(entity.codigo ?? ""),
          nombre: String(entity.nombre ?? ""),
          activo: entity.activo === true,
          tipo_ambiente_nombre: String(entity.tipo_ambiente_nombre ?? ""),
        } as BlockedAmbiente;
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);
  }

  function handleDelete(block: BlockRow) {
    setBlockToDelete(block); // Guardamos el bloque que se desea eliminar.
    setDeleteOpen(true); // Mostramos el diálogo de confirmación.
  }

  async function confirmDelete() {
    if (!blockToDelete) return;

    try {
      setDeleting(true);
      await apiFetch(`/bloques/${blockToDelete.id}`, {
        method: "DELETE",
      });

      notify.success({
        title: "Bloque eliminado",
        description: "El bloque se eliminó correctamente.",
      });

      setDeleteOpen(false);
      setBlockToDelete(null);
      setReloadKey((previous) => previous + 1);
    } catch (err: unknown) {
      const error = err as { status?: number; message?: string; raw?: unknown };

      // Cerrar el diálogo de confirmación
      setDeleteOpen(false);

      if (error?.status === 409) {
        // Conflicto: el bloque tiene ambientes dependientes
        const ambientes = extractBlockedAmbientes(error.raw);

        if (ambientes.length > 0) {
          setConflictAmbientes(ambientes);
          setConflictTitle(error?.message ?? "El bloque tiene ambientes dependientes");
          setConflictOpen(true);
        } else {
          notify.error({
            title: "No se pudo eliminar el bloque",
            description: error?.message ?? "El bloque tiene ambientes dependientes.",
          });
        }
      } else if (error?.status === 404) {
        notify.error({
          title: "Bloque no encontrado",
          description: "El bloque no existe o ya fue eliminado.",
        });
      } else {
        notify.error({
          title: "No se pudo eliminar el bloque",
          description: error?.message ?? "Error desconocido al eliminar el bloque.",
        });
      }
    } finally {
      setDeleting(false);
      setBlockToDelete(null);
    }
  }

  return (
    <div className="umss-gap-layout">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-primary">Gestión de Bloques</h1>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="umss-gap-layout umss-border-subtle umss-container-padding bg-card rounded-xl shadow-sm"
        noValidate
      >
        {/* Fila 1: Buscador + Facultad + Tipo */}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            id="block-search"
            label="Buscar por"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Código, nombre o nombre corto..."
            aria-label="Buscar bloques"
          />

          <SearchableSelect
            id="facultad-filter"
            label="Facultad"
            value={filters.facultadId}
            onChange={(value) => updateFilter("facultadId", value)}
            options={facultiesFilter.map((f) => ({ value: String(f.id), label: f.nombre }))}
            loading={loadingCatalogs}
          />

          <SearchableSelect
            id="tipo-bloque-filter"
            label="Tipo de bloque"
            value={filters.tipoBloqueId}
            onChange={(value) => updateFilter("tipoBloqueId", value)}
            options={blockTypesFilter.map((t) => ({ value: String(t.id), label: t.nombre }))}
            loading={loadingCatalogs}
          />
        </div>

        {/* Fila 2: Pisos + Estado + Botones */}
        <div className="flex flex-wrap items-end gap-2">
          <Input
            id="pisos-min"
            label="Piso min"
            containerClassName="w-24"
            type="text"
            inputMode="numeric"
            placeholder="Min"
            aria-label="Pisos mínimos"
            value={filters.pisosMin}
            onChange={(event) => {
              const val = event.target.value.replace(/[^0-9-]/g, "");
              updateFilter("pisosMin", val);
            }}
          />

          <Input
            id="pisos-max"
            label="Piso max"
            containerClassName="w-24"
            type="text"
            inputMode="numeric"
            placeholder="Max"
            aria-label="Pisos máximos"
            value={filters.pisosMax}
            onChange={(event) => {
              const val = event.target.value.replace(/[^0-9-]/g, "");
              updateFilter("pisosMax", val);
            }}
          />

          <div className="w-[140px] flex flex-col gap-1.5">
            <Label htmlFor="estado-select">Estado</Label>
            <Select
              value={filters.activo || ALL_VALUE}
              onValueChange={(value) => updateFilter("activo", value === ALL_VALUE ? "" : value)}
            >
              <SelectTrigger id="estado-select" aria-label="Estado" className="w-full">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={4}>
                <SelectItem value={ALL_VALUE}>Todos</SelectItem>
                <SelectItem value="true">Activo</SelectItem>
                <SelectItem value="false">Inactivo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 ml-auto">
            <Button type="button" variant="outline" onClick={handleClearFilters} disabled={isFetching && !items.length}>
              Limpiar
            </Button>
            <Button type="button" onClick={() => setCreateOpen(true)}>
              Nuevo
            </Button>
          </div>
        </div>
      </form>

      <DataTable
        columns={blockColumns(handleEdit, handleDelete)}
        data={items}
        page={page}
        pages={pages}
        total={total ?? undefined}
        take={take}
        loading={isFetching}
        onPageChange={setPage}
        onTakeChange={handleTakeChange}
        showViewOptions={false}
        wrapCells={false}
        emptyState={{
          title: "No encontramos bloques con esos filtros",
          description: "Prueba con otros criterios o restablece la búsqueda.",
          action: (
            <Button type="button" variant="outline" onClick={handleClearFilters}>
              Quitar filtros
            </Button>
          ),
        }}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] max-w-full overflow-hidden p-0 sm:max-w-4xl" showCloseButton={false}>
          <div className="flex max-h-[90vh] flex-col">
            <div className="flex items-center justify-between border-b px-6 py-3">
              <DialogHeader className="space-y-1 text-left">
                <DialogTitle>Registrar bloque</DialogTitle>
              </DialogHeader>
              <DialogClose className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground">
                <span aria-hidden>&times;</span>
                <span className="sr-only">Cerrar</span>
              </DialogClose>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <BlockCreateForm
                faculties={facultiesActive}
                campuses={campusesActive}
                blockTypes={blockTypesActive}
                onSuccess={async () => {
                  setPage(1);
                  setReloadKey((value) => value + 1);
                  setCreateOpen(false);
                }}
                onCancel={() => setCreateOpen(false)}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editOpen}
        onOpenChange={(value) => {
          setEditOpen(value);
          if (!value) {
            setBlockToEdit(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-full overflow-hidden p-0 sm:max-w-4xl" showCloseButton={false}>
          <div className="flex max-h-[90vh] flex-col">
            <div className="flex items-center justify-between border-b px-6 py-3">
              <DialogHeader className="space-y-1 text-left">
                <DialogTitle>Editar bloque</DialogTitle>
              </DialogHeader>
              <DialogClose className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground">
                <span aria-hidden>&times;</span>
                <span className="sr-only">Cerrar</span>
              </DialogClose>
            </div>

            {blockToEdit ? (
              <BlockEditForm
                block={blockToEdit}
                faculties={facultiesActive}
                campuses={campusesActive}
                blockTypes={blockTypesActive}
                onCancel={() => {
                  setEditOpen(false);
                  setBlockToEdit(null);
                }}
                onSubmitSuccess={async () => {
                  setEditOpen(false);
                  setBlockToEdit(null);
                  setReloadKey((previous) => previous + 1);
                }}
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Diálogo de confirmación para eliminar (AlertDialog) */}
      <AlertDialog
        open={deleteOpen}
        onOpenChange={(value) => {
          setDeleteOpen(value);
          if (!value) setBlockToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar bloque</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente el bloque. Esta acción no se
              puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Confirma que deseas eliminar este registro.</p>
            {blockToDelete ? (
              <>
                <p>
                  Código:{" "}
                  <span className="font-semibold">{blockToDelete.codigo}</span>
                </p>
                <p>
                  Nombre:{" "}
                  <span className="font-semibold">{blockToDelete.nombre}</span>
                </p>
              </>
            ) : null}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo de conflicto: muestra los ambientes bloqueantes */}
      <AlertDialog open={conflictOpen} onOpenChange={setConflictOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-destructive" />
              No se puede eliminar
            </AlertDialogTitle>
            <AlertDialogDescription>
              {conflictTitle}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {conflictAmbientes.length > 0 && (
            <div className="max-h-[180px] overflow-y-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">Código</th>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">Nombre</th>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">Tipo</th>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {conflictAmbientes.map((amb) => (
                    <tr key={amb.id} className="hover:bg-muted/50">
                      <td className="px-3 py-2.5 font-mono text-xs">{amb.codigo}</td>
                      <td className="px-3 py-2.5 text-sm">{amb.nombre}</td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">{amb.tipo_ambiente_nombre}</td>
                      <td className="px-3 py-2.5">
                        <Badge variant={amb.activo ? "secondary" : "outline"} className="text-xs">
                          {amb.activo ? "Activo" : "Inactivo"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {conflictAmbientes.length > 2 && (
            <p className="text-xs text-muted-foreground text-center">
              Mostrando {conflictAmbientes.length} ambientes
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setConflictOpen(false)}>
              Entendido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function BlockListPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Cargando filtros...</div>}>
      <BlockListPageContent />
    </Suspense>
  );
}
