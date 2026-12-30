import { useEffect, useState } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";
import {
    Check,
    LoaderCircle,
    Palette,
    Pipette,
    Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { colores_products } from "../../../../services/api";
import type { Color } from "../../../../data";

import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Switch } from "../../ui/switch";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../../ui/dialog";
import ColorSwatch from "./ColorSwatch";
import { normalizeHex } from "./colorUtils";

const DEFAULT_COLOR = "#2563EB";
const MULTICOLOR = "MULTICOLOR";

const PRESETS = [
    "#000000",
    "#FFFFFF",
    "#6B7280",
    "#6B4423",
    "#B91C1C",
    "#F59E0B",
    "#15803D",
    "#1E3A8A",
    "#7C3AED",
    "#EC4899",
    "#D4AF37",
    "#C0C0C0",
    MULTICOLOR,
];

const MULTICOLOR_GRADIENT =
    "conic-gradient(#ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)";

type Props = {
    open: boolean;
    /** null = crear nuevo color */
    color: Color | null;
    onClose: () => void;
    onSaved: () => void;
};

export default function ColorFormModal({
                                           open,
                                           color,
                                           onClose,
                                           onSaved,
                                       }: Props) {
    const isEdit = !!color;

    const [id, setId] = useState<number | undefined>(undefined);
    const [nombre, setNombre] = useState("");
    const [hex, setHex] = useState(DEFAULT_COLOR);
    const [activo, setActivo] = useState(true);
    const [errors, setErrors] = useState<{ nombre?: string; hex?: string }>({});
    const [saving, setSaving] = useState(false);

    // El selector de gotero solo existe en algunos navegadores (Chrome/Edge).
    const supportsEyeDropper =
        typeof window !== "undefined" && "EyeDropper" in window;

    // Cargar datos cada vez que se abre el modal.
    useEffect(() => {
        if (!open) return;

        setId(color?.id ?? 0);
        setNombre(color?.nombre ?? "");
        setHex(
            color?.codigo_hax?.toUpperCase() === MULTICOLOR
                ? MULTICOLOR
                : normalizeHex(color?.codigo_hax) ?? DEFAULT_COLOR
        );
        setActivo(color ? !!color.activo : true);
        setErrors({});
    }, [open, color]);

    const pickFromScreen = async () => {
        try {
            const result = await new (window as any).EyeDropper().open();
            const picked = normalizeHex(result?.sRGBHex);

            if (picked) {
                setHex(picked);
                setErrors((prev) => ({ ...prev, hex: undefined }));
            }
        } catch {
            // El usuario canceló el gotero: no hacemos nada.
        }
    };

    const validate = () => {
        const next: typeof errors = {};

        if (!nombre.trim()) {
            next.nombre = "Ingresá el nombre del color.";
        } else if (nombre.trim().length > 255) {
            next.nombre = "El nombre no puede superar los 255 caracteres.";
        }

        const esMulticolor = hex.toUpperCase() === MULTICOLOR;

        if (!esMulticolor && !normalizeHex(hex)) {
            next.hex = "Ingresá un código HEX válido, ej. #1E3A8A.";
        }

        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        // Acá van datos JSON (sin archivos).
        const payload = {
            id,
            nombre: nombre.trim(),
            codigo_hax:
                hex.toUpperCase() === MULTICOLOR
                    ? MULTICOLOR
                    : normalizeHex(hex)!,
            activo: activo ? 1 : 0,
        };

        setSaving(true);

        try {
            if (color) {
                await colores_products.update(String(color.id), payload);
                toast.success("Color actualizado");
            } else {
                await colores_products.create(payload);
                toast.success("Color creado");
            }

            onSaved();
            onClose();
        } catch (err: any) {
            toast.error(
                err?.response?.data?.message ??
                `No pudimos ${
                    isEdit ? "guardar los cambios" : "crear el color"
                }.`
            );
        } finally {
            setSaving(false);
        }
    };

    const current =
        hex.toUpperCase() === MULTICOLOR ? MULTICOLOR : normalizeHex(hex);

    const handleHexChange = (value: string) => {
        setHex(value);
        setErrors((prev) => ({ ...prev, hex: undefined }));
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => !o && !saving && onClose()}
        >
            <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:w-full">
                {/* Encabezado */}
                <DialogHeader className="shrink-0 border-b border-slate-100 bg-gradient-to-br from-violet-50 via-white to-white px-5 py-5 text-left sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            <Palette className="size-5" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                {isEdit ? "Editar color" : "Nuevo color"}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-sm leading-5 text-slate-500">
                                {isEdit
                                    ? "Modificá los datos y guardá los cambios."
                                    : "Elegí un color y asignale un nombre para tus productos."}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col overflow-hidden"
                    noValidate
                >
                    {/* Contenido desplazable */}
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
                        {/* Nombre */}
                        <div className="grid gap-2">
                            <Label
                                htmlFor="color-nombre"
                                className="text-sm font-semibold text-slate-700"
                            >
                                Nombre del color
                                <span className="ml-1 text-red-500">*</span>
                            </Label>

                            <Input
                                id="color-nombre"
                                value={nombre}
                                onChange={(e) => {
                                    setNombre(e.target.value);
                                    setErrors((prev) => ({
                                        ...prev,
                                        nombre: undefined,
                                    }));
                                }}
                                maxLength={255}
                                placeholder="Ej. Azul marino"
                                aria-invalid={!!errors.nombre}
                                autoFocus
                                className={`h-11 rounded-xl border-slate-200 bg-white focus-visible:ring-violet-500 ${
                                    errors.nombre
                                        ? "border-red-400 focus-visible:ring-red-400"
                                        : ""
                                }`}
                            />

                            <div className="flex items-center justify-between gap-2">
                                {errors.nombre ? (
                                    <p className="text-sm text-red-600">
                                        {errors.nombre}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-400">
                                        Nombre que identificarán los usuarios.
                                    </p>
                                )}

                                <span className="shrink-0 text-xs tabular-nums text-slate-400">
                                    {nombre.length}/255
                                </span>
                            </div>
                        </div>

                        {/* Selector de color */}
                        <div className="grid gap-3">
                            <div>
                                <Label
                                    htmlFor="color-hex"
                                    className="text-sm font-semibold text-slate-700"
                                >
                                    Color
                                </Label>
                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    Seleccioná un tono o ingresá su código hexadecimal.
                                </p>
                            </div>

                            {hex.toUpperCase() === MULTICOLOR ? (
                                <div
                                    className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 shadow-inner sm:h-44"
                                    style={{ background: MULTICOLOR_GRADIENT }}
                                    aria-label="Vista previa del color multicolor"
                                >
                                    <div className="flex items-center gap-2 rounded-xl border border-white/70 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-lg backdrop-blur-sm">
                                        <Sparkles className="size-4 text-violet-600" />
                                        Multicolor
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                                        <HexColorPicker
                                            color={normalizeHex(hex) ?? DEFAULT_COLOR}
                                            onChange={handleHexChange}
                                            style={{
                                                width: "100%",
                                                height: 170,
                                            }}
                                        />
                                    </div>

                                    <div className="flex min-w-0 items-center gap-2">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                                            <ColorSwatch
                                                hex={current}
                                                className="size-full rounded-lg"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <Label
                                                htmlFor="color-hex"
                                                className="mb-1 block text-xs font-medium text-slate-500"
                                            >
                                                Código HEX
                                            </Label>

                                            <HexColorInput
                                                id="color-hex"
                                                color={hex}
                                                onChange={handleHexChange}
                                                prefixed
                                                aria-label="Código HEX"
                                                aria-invalid={!!errors.hex}
                                                className={`h-10 w-full min-w-0 rounded-xl border bg-white px-3 font-mono text-sm uppercase text-slate-800 outline-none transition focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    errors.hex
                                                        ? "border-red-400 focus-visible:ring-red-400"
                                                        : "border-slate-200"
                                                }`}
                                            />
                                        </div>

                                        {supportsEyeDropper && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                onClick={pickFromScreen}
                                                aria-label="Tomar color de la pantalla"
                                                title="Tomar color de la pantalla"
                                                className="mt-5 size-10 shrink-0 rounded-xl border-slate-200 text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                                            >
                                                <Pipette className="size-4" />
                                            </Button>
                                        )}
                                    </div>
                                </>
                            )}

                            {errors.hex && (
                                <p className="text-sm text-red-600">
                                    {errors.hex}
                                </p>
                            )}

                            {/* Colores sugeridos */}
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
                                <div className="mb-3 flex items-center gap-2">
                                    <Sparkles
                                        className="size-4 text-violet-600"
                                        aria-hidden="true"
                                    />
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                                        Colores sugeridos
                                    </p>
                                </div>

                                <div
                                    className="flex flex-wrap gap-3"
                                    role="group"
                                    aria-label="Colores sugeridos"
                                >
                                    {PRESETS.map((preset) => {
                                        const selected = current === preset;
                                        const isMulticolor = preset === MULTICOLOR;
                                        const isWhite = preset === "#FFFFFF";

                                        return (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => {
                                                    setHex(preset);
                                                    setErrors((prev) => ({
                                                        ...prev,
                                                        hex: undefined,
                                                    }));
                                                }}
                                                aria-label={
                                                    isMulticolor
                                                        ? "Usar multicolor"
                                                        : `Usar ${preset}`
                                                }
                                                aria-pressed={selected}
                                                title={
                                                    isMulticolor
                                                        ? "Multicolor"
                                                        : preset
                                                }
                                                className={`relative flex size-9 shrink-0 items-center justify-center rounded-full border transition-all hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
                                                    isWhite
                                                        ? "border-slate-300"
                                                        : "border-black/10"
                                                } ${
                                                    selected
                                                        ? "ring-2 ring-violet-600 ring-offset-2 ring-offset-slate-50"
                                                        : ""
                                                }`}
                                                style={{
                                                    background: isMulticolor
                                                        ? MULTICOLOR_GRADIENT
                                                        : preset,
                                                }}
                                            >
                                                {selected && (
                                                    <Check
                                                        className={`size-4 drop-shadow ${
                                                            preset === "#FFFFFF" ||
                                                            preset === "#F59E0B" ||
                                                            preset === "#D4AF37" ||
                                                            preset === "#C0C0C0"
                                                                ? "text-slate-800"
                                                                : "text-white"
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Estado */}
                        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                            <div className="min-w-0">
                                <Label
                                    htmlFor="color-activo"
                                    className="cursor-pointer text-sm font-semibold text-slate-800"
                                >
                                    Color activo
                                </Label>
                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {activo
                                        ? "Disponible para utilizarse en productos."
                                        : "No estará disponible para nuevas asignaciones."}
                                </p>
                            </div>

                            <Switch
                                id="color-activo"
                                checked={activo}
                                onCheckedChange={setActivo}
                            />
                        </div>
                    </div>

                    {/* Acciones siempre visibles */}
                    <DialogFooter className="shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:px-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={saving}
                            className="w-full rounded-xl border-slate-200 sm:w-auto"
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            disabled={saving}
                            className="w-full gap-2 rounded-xl bg-violet-600 shadow-sm hover:bg-violet-700 sm:w-auto"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Guardando…
                                </>
                            ) : (
                                <>
                                    {isEdit ? (
                                        <Check className="size-4" />
                                    ) : (
                                        <Palette className="size-4" />
                                    )}
                                    {isEdit ? "Guardar cambios" : "Crear color"}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
