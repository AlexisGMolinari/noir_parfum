/**
 * Normaliza un código hexadecimal a "#RRGGBB" en mayúsculas.
 * Acepta con o sin "#", y formato corto de 3 dígitos. Devuelve null si no es válido.
 */
export function normalizeHex(value?: string | null): string | null {
    if (!value) return null;
    let v = value.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(v)) {
        v = v
            .split("")
            .map((c) => c + c)
            .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(v)) return null;
    return `#${v.toUpperCase()}`;
}

/** "#1E3A8A" -> "rgb(30, 58, 138)" */
export function hexToRgb(value?: string | null): string | null {
    const hex = normalizeHex(value);
    if (!hex) return null;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${r}, ${g}, ${b})`;
}