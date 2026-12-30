
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
    Layers,
    FolderTree,
    FileText,
    ArrowUpDown,
    LoaderCircle,
    CheckCircle2,
} from "lucide-react";

import { categorias_products, subcategorias_products } from "../../../../services/api";
import type { Categoria, Subcategoria } from "../../../../data";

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

type CategoriaOption = Pick<Categoria, "id" | "nombre">;

type Props = {
    open: boolean;
    /** null = crear nueva subcategoría */
    subcategoria: Subcategoria | null;
    onClose: () => void;
    onSaved: () => void;
};

export default function SubcategoriaFormModal({
                                                  open,
                                                  subcategoria,
                                                  onClose,
                                                  onSaved,
                                              }: Props) {
    const isEdit = !!subcategoria;

    const [id, setId] = useState<number | undefined>(undefined);
    const [categoriaId, setCategoriaId] = useState("");
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [orden, setOrden] = useState("");
    const [activo, setActivo] = useState(true);
    const [errors, setErrors] = useState<{
        categoria?: string;
        nombre?: string;
        orden?: string;
    }>({});
    const [saving, setSaving] = useState(false);

    const [categorias, setCategorias] = useState<CategoriaOption[]>([]);
    const [loadingCats, setLoadingCats] = useState(false);
    const [catsError, setCatsError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;

        setId(subcategoria?.id ?? 0);
        setCategoriaId(subcategoria ? String(subcategoria.categoria_id) : "");
        setNombre(subcategoria?.nombre ?? "");
        setDescripcion(subcategoria?.descripcion ?? "");
        setOrden(subcategoria?.orden != null ? String(subcategoria.orden) : "");
        setActivo(subcategoria ? !!subcategoria.activo : true);
        setErrors({});
    }, [open, subcategoria]);

    useEffect(() => {
        if (!open) return;

        let cancelled = false;

        (async () => {
            setLoadingCats(true);
            setCatsError(null);

            try {
                const res = await categorias_products.getAllPaginado(
                    1000,
                    0,
                    "t.nombre",
                    "asc",
                    1
                );

                const list = res?.registros ?? (Array.isArray(res) ? res : []);

                if (!cancelled) setCategorias(list);
            } catch {
                if (!cancelled) setCatsError("No pudimos cargar las categorías.");
            } finally {
                if (!cancelled) setLoadingCats(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [open]);

    const options = useMemo(() => {
        if (
            subcategoria &&
            !categorias.some((c) => c.id === subcategoria.categoria_id)
        ) {
            return [
                {
                    id: subcategoria.categoria_id,
                    nombre: subcategoria.categoria ?? `Categoría #${subcategoria.categoria_id}`,
                },
                ...categorias,
            ];
        }

        return categorias;
    }, [categorias, subcategoria]);

    const validate = () => {
        const next: typeof errors = {};

        if (!categoriaId) {
            next.categoria = "Elegí una categoría.";
        }

        if (!nombre.trim()) {
            next.nombre = "Ingresá el nombre de la subcategoría.";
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

        const payload = {
            id,
            categoria_id: Number(categoriaId),
            nombre: nombre.trim(),
            descripcion: descripcion.trim() || null,
            activo: activo ? 1 : 0,
            orden: orden === "" ? null : Number(orden),
        };

        setSaving(true);

        try {
            if (subcategoria) {
                await subcategorias_products.update(String(subcategoria.id), payload);
                toast.success("Subcategoría actualizada");
            } else {
                await subcategorias_products.create(payload);
                toast.success("Subcategoría creada");
            }

            onSaved();
            onClose();
        } catch (err: any) {
            toast.error(
                err?.response?.data?.message ??
                `No pudimos ${isEdit ? "guardar los cambios" : "crear la subcategoría"}.`
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
            <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:w-full">
                <DialogHeader className="shrink-0 border-b border-slate-100 bg-slate-50/80 px-5 py-5 text-left sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            {isEdit ? (
                                <Layers className="size-5" aria-hidden="true" />
                            ) : (
                                <FolderTree className="size-5" aria-hidden="true" />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-lg font-bold tracking-tight text-slate-900">
                                {isEdit ? "Editar subcategoría" : "Nueva subcategoría"}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-sm leading-5 text-slate-500">
                                {isEdit
                                    ? "Actualizá la información de esta subcategoría."
                                    : "Completá los datos para organizar mejor tus productos."}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="min-h-0 flex-1 overflow-y-auto"
                    noValidate
                >
                    <div className="grid gap-5 px-5 py-5 sm:px-6 sm:py-6">
                        <div className="grid gap-2">
                            <Label
                                htmlFor="sub-categoria"
                                className="text-sm font-semibold text-slate-700"
                            >
                                Categoría <span className="text-red-500">*</span>
                            </Label>

                            <select
                                id="sub-categoria"
                                value={categoriaId}
                                onChange={(e) => {
                                    setCategoriaId(e.target.value);
                                    setErrors((prev) => ({ ...prev, categoria: undefined }));
                                }}
                                disabled={loadingCats}
                                aria-invalid={!!errors.categoria}
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#315477] focus:ring-2 focus:ring-[#315477]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70 aria-[invalid=true]:border-red-400"
                            >
                                <option value="">
                                    {loadingCats
                                        ? "Cargando categorías..."
                                        : "Seleccioná una categoría"}
                                </option>

                                {options.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.nombre}
                                    </option>
                                ))}
                            </select>

                            {errors.categoria && (
                                <p className="text-sm text-red-600">{errors.categoria}</p>
                            )}

                            {catsError && (
                                <p className="text-sm text-red-600">{catsError}</p>
                            )}

                            {!loadingCats && !catsError && options.length === 0 && (
                                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                                    No hay categorías activas. Primero creá una en el ABM de Categorías.
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label
                                htmlFor="sub-nombre"
                                className="text-sm font-semibold text-slate-700"
                            >
                                Nombre <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                id="sub-nombre"
                                value={nombre}
                                onChange={(e) => {
                                    setNombre(e.target.value);
                                    setErrors((prev) => ({ ...prev, nombre: undefined }));
                                }}
                                maxLength={255}
                                aria-invalid={!!errors.nombre}
                                placeholder="Ej.: Anteojos de sol"
                                className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#315477]/20"
                            />

                            <div className="flex items-center justify-between gap-3">
                                {errors.nombre ? (
                                    <p className="text-sm text-red-600">{errors.nombre}</p>
                                ) : (
                                    <span className="text-xs text-slate-400">
                                        Nombre identificativo de la subcategoría.
                                    </span>
                                )}

                                <span className="shrink-0 text-xs text-slate-400">
                                    {nombre.length}/255
                                </span>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label
                                htmlFor="sub-descripcion"
                                className="text-sm font-semibold text-slate-700"
                            >
                                <span className="inline-flex items-center gap-2">
                                    <FileText className="size-4 text-slate-400" aria-hidden="true" />
                                    Descripción
                                    <span className="font-normal text-slate-400">(opcional)</span>
                                </span>
                            </Label>

                            <Textarea
                                id="sub-descripcion"
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                                maxLength={255}
                                rows={3}
                                placeholder="Agregá una breve descripción..."
                                className="min-h-24 resize-y rounded-xl border-slate-200 focus-visible:ring-[#315477]/20"
                            />

                            <p className="text-right text-xs text-slate-400">
                                {descripcion.length}/255
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="grid content-start gap-2">
                                <Label
                                    htmlFor="sub-orden"
                                    className="text-sm font-semibold text-slate-700"
                                >
                                    <span className="inline-flex items-center gap-2">
                                        <ArrowUpDown className="size-4 text-slate-400" aria-hidden="true" />
                                        Orden de visualización
                                    </span>
                                </Label>

                                <Input
                                    id="sub-orden"
                                    inputMode="numeric"
                                    value={orden}
                                    onChange={(e) => {
                                        setOrden(e.target.value);
                                        setErrors((prev) => ({ ...prev, orden: undefined }));
                                    }}
                                    aria-invalid={!!errors.orden}
                                    placeholder="Ej.: 1"
                                    className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#315477]/20"
                                />

                                {errors.orden ? (
                                    <p className="text-sm text-red-600">{errors.orden}</p>
                                ) : (
                                    <p className="text-xs leading-5 text-slate-400">
                                        Opcional. Define la posición en el listado.
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:mt-0 sm:self-start">
                                <div className="min-w-0">
                                    <Label
                                        htmlFor="sub-activo"
                                        className="cursor-pointer text-sm font-semibold text-slate-800"
                                    >
                                        Subcategoría activa
                                    </Label>
                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        {activo
                                            ? "Disponible para su uso."
                                            : "Marcada como inactiva."}
                                    </p>
                                </div>

                                <Switch
                                    id="sub-activo"
                                    checked={activo}
                                    onCheckedChange={setActivo}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="sticky bottom-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:px-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={saving}
                            className="w-full rounded-xl sm:w-auto"
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            disabled={saving || loadingCats || !!catsError || options.length === 0}
                            className="w-full rounded-xl bg-[#315477] text-white hover:bg-[#263f5c] sm:w-auto"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="size-4" aria-hidden="true" />
                                    {isEdit ? "Guardar cambios" : "Crear subcategoría"}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}