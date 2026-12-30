
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
    FolderTree,
    ImagePlus,
    Upload,
    CheckCircle2,
    CircleAlert,
    X,
} from "lucide-react";

import { categorias_products, getImageUrl } from "../../../../services/api";
import type { Categoria } from "../../../../data";

import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Switch } from "../../ui/switch";
import { Textarea } from "../../ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../../ui/dialog";

const MAX_IMAGE_MB = 5;

type Props = {
    open: boolean;
    categoria: Categoria | null;
    onClose: () => void;
    onSaved: () => void;
};

export default function CategoriaFormModal({
                                               open,
                                               categoria,
                                               onClose,
                                               onSaved,
                                           }: Props) {
    const isEdit = !!categoria;

    const [id, setId] = useState<number | undefined>(undefined);
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [orden, setOrden] = useState("");
    const [activo, setActivo] = useState(true);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [errors, setErrors] = useState<{
        nombre?: string;
        orden?: string;
        imagen?: string;
    }>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;

        setId(categoria?.id ?? 0);
        setNombre(categoria?.nombre ?? "");
        setDescripcion(categoria?.descripcion ?? "");
        setOrden(categoria?.orden != null ? String(categoria.orden) : "");
        setActivo(categoria ? !!categoria.activo : true);
        setFile(null);
        setErrors({});
    }, [open, categoria]);

    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setPreview(url);
            return () => URL.revokeObjectURL(url);
        }

        setPreview(getImageUrl(categoria?.imagen ?? undefined, "categorias"));
    }, [file, categoria]);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null;

        if (!selected) return;

        if (!selected.type.startsWith("image/")) {
            setErrors((prev) => ({
                ...prev,
                imagen: "El archivo tiene que ser una imagen.",
            }));
            e.target.value = "";
            return;
        }

        if (selected.size > MAX_IMAGE_MB * 1024 * 1024) {
            setErrors((prev) => ({
                ...prev,
                imagen: `La imagen no puede pesar más de ${MAX_IMAGE_MB} MB.`,
            }));
            e.target.value = "";
            return;
        }

        setErrors((prev) => ({ ...prev, imagen: undefined }));
        setFile(selected);
    };

    const validate = () => {
        const next: typeof errors = {};

        if (!nombre.trim()) {
            next.nombre = "Ingresá el nombre de la categoría.";
        } else if (nombre.trim().length > 255) {
            next.nombre = "El nombre no puede superar los 255 caracteres.";
        }

        if (orden !== "" && !/^-?\d+$/.test(orden)) {
            next.orden = "El orden tiene que ser un número entero.";
        }

        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        const fd = new FormData();
        fd.append("id", String(id));
        fd.append("nombre", nombre.trim());
        fd.append("descripcion", descripcion.trim());
        fd.append("activo", activo ? "1" : "0");

        if (orden !== "") fd.append("orden", orden);
        if (file) fd.append("imagen", file);

        setSaving(true);

        try {
            if (categoria) {
                await categorias_products.update(String(categoria.id), fd);
                toast.success("Categoría actualizada");
            } else {
                await categorias_products.create(fd);
                toast.success("Categoría creada");
            }

            onSaved();
            onClose();
        } catch (err: any) {
            toast.error(
                err?.response?.data?.message ??
                `No pudimos ${
                    isEdit ? "guardar los cambios" : "crear la categoría"
                }.`
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(value) => !value && !saving && onClose()}>
            <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-0 shadow-2xl sm:max-w-xl">
                {/* Encabezado */}
                <DialogHeader className="border-b border-slate-100 bg-white px-5 py-5 text-left sm:px-7 sm:py-6">
                    <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#315477]">
                            <FolderTree className="h-6 w-6" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
                                {isEdit ? "Editar categoría" : "Nueva categoría"}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-sm leading-5 text-slate-500">
                                {isEdit
                                    ? "Actualizá la información de esta categoría."
                                    : "Completá los datos para incorporar una categoría al catálogo."}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7" noValidate>
                    {/* Información general */}
                    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Información general
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Los datos principales para identificar la categoría.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="cat-nombre"
                                className="text-sm font-medium text-slate-700"
                            >
                                Nombre <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                id="cat-nombre"
                                value={nombre}
                                onChange={(e) => {
                                    setNombre(e.target.value);
                                    if (errors.nombre) {
                                        setErrors((prev) => ({
                                            ...prev,
                                            nombre: undefined,
                                        }));
                                    }
                                }}
                                placeholder="Ej. Indumentaria"
                                maxLength={255}
                                aria-invalid={!!errors.nombre}
                                autoFocus
                                className={`h-11 rounded-xl border-slate-200 bg-white px-3 text-sm transition placeholder:text-slate-400 focus-visible:ring-[#315477]/20 ${
                                    errors.nombre
                                        ? "border-red-300 focus-visible:ring-red-200"
                                        : "focus-visible:border-[#315477]"
                                }`}
                            />

                            <div className="flex items-start justify-between gap-3">
                                {errors.nombre ? (
                                    <p className="flex items-center gap-1.5 text-xs text-red-600">
                                        <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                                        {errors.nombre}
                                    </p>
                                ) : (
                                    <span className="text-xs text-slate-400">
                                        Nombre visible en el catálogo.
                                    </span>
                                )}

                                <span className="shrink-0 text-xs text-slate-400">
                                    {nombre.length}/255
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="cat-descripcion"
                                className="text-sm font-medium text-slate-700"
                            >
                                Descripción
                            </Label>

                            <Textarea
                                id="cat-descripcion"
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                                placeholder="Describí brevemente esta categoría..."
                                maxLength={255}
                                rows={3}
                                className="resize-y rounded-xl border-slate-200 bg-white text-sm leading-6 placeholder:text-slate-400 focus-visible:border-[#315477] focus-visible:ring-[#315477]/20"
                            />

                            <p className="text-right text-xs text-slate-400">
                                {descripcion.length}/255
                            </p>
                        </div>
                    </section>

                    {/* Imagen */}
                    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Imagen de categoría
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Usá una imagen clara para identificar visualmente esta sección.
                            </p>
                        </div>

                        <div className="flex flex-col gap-4 min-[420px]:flex-row">
                            <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 min-[420px]:h-32 min-[420px]:w-32">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Vista previa de la categoría"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                                        <ImagePlus className="h-8 w-8" />
                                        <span className="text-xs">Sin imagen</span>
                                    </div>
                                )}

                                {file && (
                                    <span className="absolute bottom-2 right-2 rounded-full bg-emerald-600 p-1 text-white shadow">
                                        <CheckCircle2 className="h-4 w-4" />
                                    </span>
                                )}
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col justify-center">
                                <label
                                    htmlFor="cat-imagen"
                                    className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center transition hover:border-[#315477] hover:bg-blue-50/50"
                                >
                                    <Upload className="mb-2 h-5 w-5 text-[#315477]" />

                                    <span className="text-sm font-semibold text-slate-700">
                                        {file ? "Elegir otra imagen" : "Seleccionar imagen"}
                                    </span>

                                    <span className="mt-1 break-all text-xs text-slate-500">
                                        {file ? file.name : "JPG, PNG, WEBP · Máximo 5 MB"}
                                    </span>

                                    <input
                                        id="cat-imagen"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFile}
                                        className="sr-only"
                                    />
                                </label>

                                {isEdit && !file && categoria?.imagen && (
                                    <p className="mt-2 text-xs leading-5 text-slate-500">
                                        Si no seleccionás otra imagen, se conserva la actual.
                                    </p>
                                )}
                            </div>
                        </div>

                        {errors.imagen && (
                            <p className="flex items-center gap-1.5 text-xs text-red-600">
                                <CircleAlert className="h-3.5 w-3.5 shrink-0" />
                                {errors.imagen}
                            </p>
                        )}
                    </section>

                    {/* Configuración */}
                    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Configuración
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Definí el orden y la disponibilidad de la categoría.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="cat-orden"
                                    className="text-sm font-medium text-slate-700"
                                >
                                    Orden de visualización
                                </Label>

                                <Input
                                    id="cat-orden"
                                    type="number"
                                    step="1"
                                    inputMode="numeric"
                                    value={orden}
                                    onChange={(e) => {
                                        setOrden(e.target.value);
                                        if (errors.orden) {
                                            setErrors((prev) => ({
                                                ...prev,
                                                orden: undefined,
                                            }));
                                        }
                                    }}
                                    placeholder="Ej. 1"
                                    aria-invalid={!!errors.orden}
                                    className={`h-11 rounded-xl border-slate-200 bg-white text-sm focus-visible:ring-[#315477]/20 ${
                                        errors.orden
                                            ? "border-red-300"
                                            : "focus-visible:border-[#315477]"
                                    }`}
                                />

                                {errors.orden && (
                                    <p className="text-xs text-red-600">{errors.orden}</p>
                                )}
                            </div>

                            <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                                <div className="min-w-0">
                                    <Label
                                        htmlFor="cat-activo"
                                        className="cursor-pointer text-sm font-semibold text-slate-800"
                                    >
                                        Categoría activa
                                    </Label>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {activo ? "Disponible" : "Deshabilitada"}
                                    </p>
                                </div>

                                <Switch
                                    id="cat-activo"
                                    checked={activo}
                                    onCheckedChange={setActivo}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Acciones */}
                    <DialogFooter className="sticky bottom-0 -mx-5 -mb-5 flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 p-5 sm:-mx-7 sm:-mb-7 sm:flex-row sm:gap-3 sm:p-7">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={saving}
                            className="h-11 w-full rounded-xl border-slate-200 bg-white px-5 sm:w-auto"
                        >
                            <X className="mr-2 h-4 w-4" />
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            disabled={saving}
                            className="h-11 w-full rounded-xl bg-[#315477] px-5 text-white shadow-sm transition hover:bg-[#243f5b] sm:w-auto"
                        >
                            {saving ? (
                                <>
                                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    {isEdit ? "Guardar cambios" : "Crear categoría"}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}