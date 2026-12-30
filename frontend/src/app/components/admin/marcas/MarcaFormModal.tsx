import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
    Globe,
    Image as ImageIcon,
    LoaderCircle,
    Tag,
    FileText,
    CheckCircle2,
    Upload,
} from "lucide-react";
import { toast } from "sonner";

import { marcas_products, getImageUrl } from "../../../../services/api";
import type { Marca } from "../../../../data";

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
import { isHttpUrl } from "./marcaUtils";

const MAX_IMAGE_MB = 5;

type Props = {
    /** null = crear nueva marca */
    open: boolean;
    marca: Marca | null;
    onClose: () => void;
    onSaved: () => void;
};

export default function MarcaFormModal({
                                           open,
                                           marca,
                                           onClose,
                                           onSaved,
                                       }: Props) {
    const isEdit = !!marca;

    const [id, setId] = useState<number | undefined>(undefined);
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [sitioWeb, setSitioWeb] = useState("");
    const [activo, setActivo] = useState(true);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [errors, setErrors] = useState<{
        nombre?: string;
        sitioWeb?: string;
        logo?: string;
    }>({});
    const [saving, setSaving] = useState(false);

    // Cargar datos cada vez que se abre el modal.
    useEffect(() => {
        if (!open) return;

        setId(marca?.id ?? 0);
        setNombre(marca?.nombre ?? "");
        setDescripcion(marca?.descripcion ?? "");
        setSitioWeb(marca?.sitio_web ?? "");
        setActivo(marca ? !!marca.activo : true);
        setFile(null);
        setErrors({});
    }, [open, marca]);

    // Vista previa: logo nuevo si hay, si no el actual.
    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setPreview(url);

            return () => URL.revokeObjectURL(url);
        }

        setPreview(getImageUrl(marca?.logo ?? undefined, "marcas"));
    }, [file, marca]);

    const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null;

        if (!selected) return setFile(null);

        if (!selected.type.startsWith("image/")) {
            setErrors((p) => ({
                ...p,
                logo: "El archivo tiene que ser una imagen.",
            }));
            e.target.value = "";
            return;
        }

        if (selected.size > MAX_IMAGE_MB * 1024 * 1024) {
            setErrors((p) => ({
                ...p,
                logo: `El logo no puede pesar más de ${MAX_IMAGE_MB} MB.`,
            }));
            e.target.value = "";
            return;
        }

        setErrors((p) => ({ ...p, logo: undefined }));
        setFile(selected);
    };

    const validate = () => {
        const next: typeof errors = {};

        if (!nombre.trim()) {
            next.nombre = "Ingresá el nombre de la marca.";
        } else if (nombre.trim().length > 255) {
            next.nombre = "El nombre no puede superar los 255 caracteres.";
        }

        if (sitioWeb.trim() && !isHttpUrl(sitioWeb.trim())) {
            next.sitioWeb =
                "Ingresá una URL válida, empezando con http:// o https://";
        }

        setErrors((p) => ({ ...next, logo: p.logo }));

        return Object.keys(next).length === 0 && !errors.logo;
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validate()) return;

        // Create y Update usan POST multipart/form-data por el logo.
        const fd = new FormData();
        fd.append("id", String(id));
        fd.append("nombre", nombre.trim());
        fd.append("descripcion", descripcion.trim());
        fd.append("sitio_web", sitioWeb.trim());
        fd.append("activo", activo ? "1" : "0");

        // Si no hay archivo nuevo, se conserva el logo actual.
        if (file) fd.append("logo", file);

        setSaving(true);

        try {
            if (marca) {
                await marcas_products.update(String(marca.id), fd);
                toast.success("Marca actualizada");
            } else {
                await marcas_products.create(fd);
                toast.success("Marca creada");
            }

            onSaved();
            onClose();
        } catch (err: any) {
            toast.error(
                err?.response?.data?.message ??
                `No pudimos ${
                    isEdit ? "guardar los cambios" : "crear la marca"
                }.`
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => !o && !saving && onClose()}
        >
            <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:w-full">
                <DialogHeader className="shrink-0 border-b border-slate-100 bg-slate-50/80 px-5 py-5 text-left sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            <Tag className="size-5" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-lg font-bold tracking-tight text-slate-900">
                                {isEdit ? "Editar marca" : "Nueva marca"}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-sm leading-5 text-slate-500">
                                {isEdit
                                    ? "Modificá los datos y guardá los cambios."
                                    : "Completá los datos para registrar una nueva marca."}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col overflow-hidden"
                    noValidate
                >
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
                        {/* Nombre */}
                        <div className="grid gap-2">
                            <Label
                                htmlFor="marca-nombre"
                                className="text-sm font-semibold text-slate-700"
                            >
                                Nombre <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                id="marca-nombre"
                                value={nombre}
                                onChange={(e) => {
                                    setNombre(e.target.value);
                                    if (errors.nombre) {
                                        setErrors((p) => ({
                                            ...p,
                                            nombre: undefined,
                                        }));
                                    }
                                }}
                                maxLength={255}
                                aria-invalid={!!errors.nombre}
                                placeholder="Ej. Adidas"
                                autoFocus
                                className="h-11 rounded-xl border-slate-200 bg-white focus-visible:ring-violet-500"
                            />

                            <div className="flex items-center justify-between gap-2">
                                {errors.nombre ? (
                                    <p className="text-sm text-red-600">
                                        {errors.nombre}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-400">
                                        Nombre comercial de la marca.
                                    </p>
                                )}

                                <span className="shrink-0 text-xs text-slate-400">
                                    {nombre.length}/255
                                </span>
                            </div>
                        </div>

                        {/* Descripción */}
                        <div className="grid gap-2">
                            <Label
                                htmlFor="marca-descripcion"
                                className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                            >
                                <FileText
                                    className="size-4 text-slate-400"
                                    aria-hidden="true"
                                />
                                Descripción
                            </Label>

                            <Textarea
                                id="marca-descripcion"
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                                maxLength={255}
                                rows={3}
                                placeholder="Información adicional sobre la marca..."
                                className="resize-y rounded-xl border-slate-200 bg-white focus-visible:ring-violet-500"
                            />

                            <p className="text-right text-xs text-slate-400">
                                {descripcion.length}/255
                            </p>
                        </div>

                        {/* Sitio web */}
                        <div className="grid gap-2">
                            <Label
                                htmlFor="marca-sitio"
                                className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                            >
                                <Globe
                                    className="size-4 text-slate-400"
                                    aria-hidden="true"
                                />
                                Sitio web
                            </Label>

                            <Input
                                id="marca-sitio"
                                type="url"
                                inputMode="url"
                                placeholder="https://www.ejemplo.com"
                                value={sitioWeb}
                                onChange={(e) => {
                                    setSitioWeb(e.target.value);
                                    if (errors.sitioWeb) {
                                        setErrors((p) => ({
                                            ...p,
                                            sitioWeb: undefined,
                                        }));
                                    }
                                }}
                                maxLength={255}
                                aria-invalid={!!errors.sitioWeb}
                                className="h-11 rounded-xl border-slate-200 bg-white focus-visible:ring-violet-500"
                            />

                            {errors.sitioWeb ? (
                                <p className="text-sm text-red-600">
                                    {errors.sitioWeb}
                                </p>
                            ) : (
                                <p className="text-xs text-slate-400">
                                    Incluí el protocolo https:// o http://.
                                </p>
                            )}
                        </div>

                        {/* Logo */}
                        <div className="grid gap-3">
                            <Label
                                htmlFor="marca-logo"
                                className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                            >
                                <ImageIcon
                                    className="size-4 text-slate-400"
                                    aria-hidden="true"
                                />
                                Logo de la marca
                            </Label>

                            <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                                <div className="flex size-24 shrink-0 items-center justify-center self-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 sm:self-auto">
                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Vista previa del logo"
                                            className="size-full object-contain"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center gap-1 text-slate-300">
                                            <ImageIcon className="size-8" />
                                            <span className="text-[10px]">
                                                Sin logo
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-700">
                                        {file ? file.name : "Elegí una imagen"}
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        Formatos de imagen compatibles. Tamaño máximo:{" "}
                                        {MAX_IMAGE_MB} MB.
                                    </p>

                                    <div className="mt-3">
                                        <Label
                                            htmlFor="marca-logo"
                                            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                                        >
                                            <Upload
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            {file ? "Cambiar imagen" : "Seleccionar imagen"}
                                        </Label>

                                        <Input
                                            id="marca-logo"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFile}
                                            className="sr-only"
                                        />
                                    </div>
                                </div>
                            </div>

                            {errors.logo && (
                                <p className="text-sm text-red-600">
                                    {errors.logo}
                                </p>
                            )}

                            {isEdit && !file && marca?.logo && (
                                <p className="text-xs leading-5 text-slate-500">
                                    Si no elegís otro logo, se mantiene el actual.
                                </p>
                            )}
                        </div>

                        {/* Estado */}
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                            <div className="flex min-w-0 items-start gap-3">
                                <div
                                    className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${
                                        activo
                                            ? "bg-emerald-50 text-emerald-600"
                                            : "bg-slate-100 text-slate-400"
                                    }`}
                                >
                                    <CheckCircle2
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </div>

                                <div className="min-w-0">
                                    <Label
                                        htmlFor="marca-activo"
                                        className="cursor-pointer text-sm font-semibold text-slate-700"
                                    >
                                        Marca activa
                                    </Label>
                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        {activo
                                            ? "La marca está habilitada."
                                            : "La marca quedará desactivada."}
                                    </p>
                                </div>
                            </div>

                            <Switch
                                id="marca-activo"
                                checked={activo}
                                onCheckedChange={setActivo}
                            />
                        </div>
                    </div>

                    {/* Acciones */}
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
                            className="w-full rounded-xl bg-violet-600 shadow-sm hover:bg-violet-700 sm:w-auto"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle className="mr-2 size-4 animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="mr-2 size-4" />
                                    {isEdit ? "Guardar cambios" : "Crear marca"}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
