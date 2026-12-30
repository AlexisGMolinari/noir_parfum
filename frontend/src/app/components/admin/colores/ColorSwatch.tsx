import { normalizeHex } from "./colorUtils";

type Props = {
    hex?: string | null;
    className?: string;
};

/** Muestra el color. También soporta el valor especial MULTICOLOR. */
export default function ColorSwatch({ hex, className = "size-8" }: Props) {
    const isMulticolor = hex?.toUpperCase() === "MULTICOLOR";

    if (isMulticolor) {
        return (
            <span
                className={`inline-block rounded-md border shadow-sm ${className}`}
                style={{
                    background:
                        "conic-gradient(#ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)",
                }}
                role="img"
                aria-label="Color multicolor"
                title="Multicolor"
            />
        );
    }

    const safe = normalizeHex(hex);

    if (!safe) {
        return (
            <span
                className={`inline-flex items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground ${className}`}
                title="Código de color inválido"
            >
                ?
            </span>
        );
    }

    return (
        <span
            className={`inline-block rounded-md border shadow-sm ${className}`}
            style={{ backgroundColor: safe }}
            role="img"
            aria-label={`Color ${safe}`}
        />
    );
}