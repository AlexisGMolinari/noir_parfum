/** Solo permitimos links http(s) para evitar esquemas peligrosos (ej. javascript:) */
export function isHttpUrl(value?: string | null): boolean {
    if (!value) return false;
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

/** "https://www.ejemplo.com/ruta" -> "www.ejemplo.com" */
export function displayHost(value: string): string {
    try {
        return new URL(value).host;
    } catch {
        return value;
    }
}