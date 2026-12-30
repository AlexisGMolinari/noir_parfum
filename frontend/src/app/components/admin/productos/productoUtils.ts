export const MAX_IMAGE_MB = 5;
export const PRODUCTOS_LIST_ROUTE = "/admin/productos/productos";

export type ProductColorRel = {
    colorId: number;
    /** id de la fila en producto_relacion_colores (necesario para quitar el color) */
    relationId: number | null;
};

export function validateImageFile(file: File): string | null {
    if (!file.type.startsWith("image/")) return "El archivo tiene que ser una imagen.";
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        return `La imagen no puede pesar más de ${MAX_IMAGE_MB} MB.`;
    }
    return null;
}

/** Convierte cualquiera de las formas habituales de respuesta en un array */
export function asArray(res: any): any[] {
    if (Array.isArray(res)) return res;
    const list = res?.registros ?? res?.data ?? res?.items ?? res?.rows ?? [];
    return Array.isArray(list) ? list : [];
}

/** Para getById: devuelve el objeto aunque venga envuelto */
export function unwrapOne(res: any): any {
    if (res && typeof res === "object" && "id" in res) return res;
    return res?.registro ?? res?.data ?? res;
}

/** Intenta obtener el id del registro recién creado */
export function extractId(res: any): number | null {
    const id =
        res?.id ?? res?.insertId ?? res?.data?.id ?? res?.registro?.id ?? res?.producto?.id ?? null;
    return id !== null && !Number.isNaN(Number(id)) ? Number(id) : null;
}

/**
 * Interpreta los colores de un producto.
 * - Si cada fila trae `color_id`, es la tabla de relación (id = id de la relación).
 * - Si no, se asume que la fila es el color en sí (id = id del color) y no tenemos el id de la relación.
 */
export function parseProductColors(res: any): ProductColorRel[] {
    return asArray(res).map((row) =>
        row?.color_id != null
            ? { colorId: Number(row.color_id), relationId: Number(row.id) }
            : { colorId: Number(row.id), relationId: null }
    );
}

export function formatPrice(value?: number | null): string {
    if (value === null || value === undefined) return "—";
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
    }).format(value);
}

export function formatDate(value?: string | null): string {
    if (!value) return "—";
    const d = new Date(value.replace(" ", "T"));
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("es-AR");
}

export function getErrorMessage(err: any, fallback: string) {
    return err?.response?.data?.message ?? err?.response?.data?.error ?? fallback;
}