import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
    colores_products,
    getImageUrl,
    marcas_products,
    productos,
    productos_colores,
    productos_imagenes,
    subcategorias_products,
} from "../../../../services/api";
import type { Color, Marca, Producto, ProductoImagen, Subcategoria } from "../../../../data";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Switch } from "../../../components/ui/switch";
import { Textarea } from "../../../components/ui/textarea";
import { ImageWithFallback } from "../../../components/figma/ImageWithFallback";
import ProductoColoresSelector from "../../../components/admin/productos/ProductoColoresSelector";
import ProductoImagenesSecundarias, {
    type ImageItem,
} from "../../../components/admin/productos/ProductoImagenesSecundarias";
import {
    PRODUCTOS_LIST_ROUTE,
    asArray,
    extractId,
    formatPrice,
    getErrorMessage,
    parseProductColors,
    unwrapOne,
    validateImageFile,
    type ProductColorRel,
} from "../../../components/admin/productos/productoUtils";
import { AdminSidebar } from "../../../components/admin/AdminSidebar";

const MAX_INT = 2147483647;


const selectClass =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:opacity-50";
type FormValues = {
    id: number;
    sku: string;
    nombre: string;
    descripcion: string;
    marcaId: string;
    subcategoriaId: string;
    precio: string;
    precioOferta: string;
    precioLista: string;
    calibre: string;
    puente: string;
    activo: boolean;
    destacado: boolean;
};

type Errors = Partial<
    Record<
        "id" | "sku" | "nombre" | "marcaId" | "subcategoriaId" | "precio" | "precioOferta" | "precioLista" | "calibre" | "puente" | "imagen",
        string
    >
>;

const EMPTY: FormValues = {
    id: 0,
    sku: "",
    nombre: "",
    descripcion: "",
    marcaId: "",
    subcategoriaId: "",
    precio: "",
    precioOferta: "",
    precioLista: "",
    calibre: "",
    puente: "",
    activo: true,
    destacado: false,
};

const FIELD_IDS: Record<keyof Errors, string> = {
    id: "1",
    sku: "prod-sku",
    nombre: "prod-nombre",
    marcaId: "prod-marca",
    subcategoriaId: "prod-subcategoria",
    precio: "prod-precio",
    precioOferta: "prod-precio-oferta",
    precioLista: "prod-precio-lista",
    calibre: "prod-calibre",
    puente: "prod-puente",
    imagen: "prod-imagen",
};

const optionalNumberChanged = (
    value: string,
    original: number | string | null | undefined
) => {
    const trimmed = value.trim();
    if (trimmed === "") return original !== null && original !== undefined && original !== "";
    return Number(trimmed) !== Number(original);
};


function Section({
                     title,
                     description,
                     children,
                 }: {
    title: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-base font-semibold text-slate-900">
                {title}
            </h2>
            {description && (
                <p className="mt-1 text-sm leading-5 text-slate-500">
                    {description}
                </p>
            )}
            <div className="mt-5 min-w-0">{children}</div>
        </section>
    );
}

function PriceField({
                        id,
                        label,
                        value,
                        onChange,
                        error,
                        optional,
                    }: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    error?: string;
    optional?: boolean;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>
                {label}
                {optional && <span className="font-normal text-muted-foreground"> (opcional)</span>}
            </Label>
            <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          $
        </span>
                <Input
                    id={id}
                    inputMode="numeric"
                    className="h-10 rounded-xl border-slate-200 pl-7 shadow-sm focus-visible:ring-violet-500"
                    value={value}
                    onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
                    aria-invalid={!!error}
                />
            </div>
            {error ? (
                <p className="text-sm text-destructive">{error}</p>
            ) : (
                value !== "" && <p className="text-xs text-muted-foreground">{formatPrice(Number(value))}</p>
            )}
        </div>
    );
}

function FieldError({ message }: { message?: string }) {
    return message ? <p className="text-sm text-destructive">{message}</p> : null;
}

export default function ProductoForm() {
    const { id } = useParams();
    const isEdit = !!id;
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [producto, setProducto] = useState<Producto | null>(null);
    const [f, setF] = useState<FormValues>(EMPTY);
    const [errors, setErrors] = useState<Errors>({});

    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
    const [colores, setColores] = useState<Color[]>([]);

    const [imagenFile, setImagenFile] = useState<File | null>(null);
    const [imagenPreview, setImagenPreview] = useState("");

    const [selectedColorIds, setSelectedColorIds] = useState<number[]>([]);
    const [originalColors, setOriginalColors] = useState<ProductColorRel[]>([]);

    const [images, setImages] = useState<ImageItem[]>([]);
    const [originalImages, setOriginalImages] = useState<ProductoImagen[]>([]);

    const [saving, setSaving] = useState(false);
    const [progress, setProgress] = useState<string | null>(null);

    const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
        setF((prev) => ({ ...prev, [key]: value }));

    // ---------- Carga inicial (catálogos + datos del producto si es edición) ----------
    const load = useCallback(async () => {
        setLoading(true);
        setLoadError(null);
        try {
            const [marcasRes, subsRes, coloresRes] = await Promise.all([
                marcas_products.getAllPaginado(1000, 0, "t.nombre", "asc", 1),
                subcategorias_products.getAllPaginado(1000, 0, "t.nombre", "asc", 1),
                colores_products.getAllPaginado(1000, 0, "t.nombre", "asc", 0), // todos: puede haber colores inactivos ya asignados
            ]);
            setMarcas(asArray(marcasRes));
            setSubcategorias(asArray(subsRes));
            setColores(asArray(coloresRes));

            if (id) {
                const [prodRes, colRes, imgRes] = await Promise.all([
                    productos.getById(id),
                    productos.getColores(id),
                    productos_imagenes.getByProducto(id),
                ]);
                const p = unwrapOne(prodRes) as Producto;
                setProducto(p);
                setF({
                    id: p.id,
                    sku: p.sku ?? "",
                    nombre: p.nombre ?? "",
                    descripcion: p.descripcion ?? "",
                    marcaId: String(p.marca_id ?? ""),
                    subcategoriaId: String(p.subcategoria_id ?? ""),
                    precio: p.precio != null ? String(p.precio) : "",
                    precioOferta: p.precio_oferta ? String(p.precio_oferta) : "",
                    precioLista: p.precio_lista != null ? String(p.precio_lista) : "",
                    calibre: p.calibre != null ? String(p.calibre) : "",
                    puente: p.puente != null ? String(p.puente) : "",
                    activo: !!p.activo,
                    destacado: !!p.destacado,
                });
                setImagenFile(null);

                const rels = parseProductColors(colRes);
                setOriginalColors(rels);
                setSelectedColorIds(rels.map((r) => r.colorId));

                const imgs = (asArray(imgRes) as ProductoImagen[]).sort((a, b) => a.orden - b.orden);
                setOriginalImages(imgs);
                setImages(
                    imgs.map((i) => ({
                        key: `srv-${i.id}`,
                        id: i.id,
                        url: getImageUrl(i.imagen, "productos", "secundarias"),
                    }))
                );
            }
        } catch (err) {
            setLoadError(getErrorMessage(err, "No pudimos cargar los datos del producto."));
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        load();
    }, [load]);

    // ---------- Vista previa de la imagen principal ----------
    useEffect(() => {
        if (imagenFile) {
            const url = URL.createObjectURL(imagenFile);
            setImagenPreview(url);
            return () => URL.revokeObjectURL(url);
        }
        setImagenPreview(getImageUrl(producto?.imagen_principal, "productos"));
    }, [imagenFile, producto]);

    // ---------- Opciones de los selectores (con respaldo si la actual está inactiva) ----------
    const marcaOptions = useMemo(() => {
        if (producto && !marcas.some((m) => m.id === producto.marca_id)) {
            return [
                { id: producto.marca_id, nombre: producto.marca ?? `Marca #${producto.marca_id}` } as Marca,
                ...marcas,
            ];
        }
        return marcas;
    }, [marcas, producto]);

    const subGroups = useMemo(() => {
        let list = subcategorias;
        if (producto && !list.some((s) => s.id === producto.subcategoria_id)) {
            list = [
                {
                    id: producto.subcategoria_id,
                    nombre: producto.subcategoria ?? `Sub-categoría #${producto.subcategoria_id}`,
                    categoria: producto.categoria,
                } as Subcategoria,
                ...list,
            ];
        }
        const groups = new Map<string, Subcategoria[]>();
        list.forEach((s) => {
            const key = s.categoria ?? "Sin categoría";
            groups.set(key, [...(groups.get(key) ?? []), s]);
        });
        return [...groups.entries()];
    }, [subcategorias, producto]);

    // En la lista de colores mostramos los activos y los que el producto ya tiene
    const colorOptions = useMemo(
        () => colores.filter((c) => c.activo || selectedColorIds.includes(c.id)),
        [colores, selectedColorIds]
    );

    // ---------- Imagen principal ----------
    const handleMainImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (!file) return setImagenFile(null);
        const problem = validateImageFile(file);
        if (problem) {
            setErrors((p) => ({ ...p, imagen: problem }));
            e.target.value = "";
            return;
        }
        setErrors((p) => ({ ...p, imagen: undefined }));
        setImagenFile(file);
    };

    // ---------- Validación ----------
    const validate = () => {
        const e: Errors = {};
        if (!f.sku.trim()) e.sku = "Ingresá el SKU.";
        else if (f.sku.trim().length > 50) e.sku = "El SKU no puede superar los 50 caracteres.";
        if (!f.nombre.trim()) e.nombre = "Ingresá el nombre del producto.";
        else if (f.nombre.trim().length > 255) e.nombre = "El nombre no puede superar los 255 caracteres.";
        if (!f.marcaId) e.marcaId = "Elegí una marca.";
        if (!f.subcategoriaId) e.subcategoriaId = "Elegí una sub-categoría.";

        if (f.precio === "") e.precio = "Ingresá el precio.";
        else if (Number(f.precio) > MAX_INT) e.precio = "El valor es demasiado grande.";
        if (f.precioLista === "") e.precioLista = "Ingresá el precio de lista.";
        else if (Number(f.precioLista) > MAX_INT) e.precioLista = "El valor es demasiado grande.";
        if (f.precioOferta !== "" && Number(f.precioOferta) > MAX_INT) {
            e.precioOferta = "El valor es demasiado grande.";
        }
        if (f.calibre.trim() !== "" && (!Number.isFinite(Number(f.calibre)) || Number(f.calibre) < 0.01)) {
            e.calibre = "Ingresá un valor mayor a cero.";
        }
        if (f.puente.trim() !== "" && (!Number.isFinite(Number(f.puente)) || Number(f.puente) < 0.01)) {
            e.puente = "Ingresá un valor mayor a cero.";
        }

        if (!isEdit && !imagenFile) e.imagen = "Subí la imagen principal.";
        else if (errors.imagen) e.imagen = errors.imagen;

        setErrors(e);
        const first = Object.keys(e)[0] as keyof Errors | undefined;
        if (first) document.getElementById(FIELD_IDS[first])?.focus();
        return !first;
    };

    // ---------- Guardado ----------
    const handleSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (!validate()) return;

        setSaving(true);

        try {
            // 1) Producto (multipart/form-data por la imagen principal)
            setProgress("Guardando producto…");

            const fd = new FormData();

            fd.append("id", String(f.id));
            fd.append("sku", f.sku.trim());
            fd.append("nombre", f.nombre.trim());
            fd.append("descripcion", f.descripcion.trim());
            fd.append("marca_id", f.marcaId);
            fd.append("subcategoria_id", f.subcategoriaId);
            fd.append("precio", f.precio);
            fd.append("precio_lista", f.precioLista);
            fd.append("calibre", f.calibre.trim());
            fd.append("puente", f.puente.trim());

            // Solo enviamos precio_oferta si tiene un valor.
            if (f.precioOferta !== "") {
                fd.append("precio_oferta", f.precioOferta);
            }

            fd.append("destacado", f.destacado ? "1" : "0");
            fd.append("activo", f.activo ? "1" : "0");

            if (imagenFile) {
                fd.append("imagen_principal", imagenFile);
            }

            let productoId: number | null;

            /*
             * En edición verificamos si realmente cambió algún dato
             * del producto principal.
             *
             * Si solamente se modificaron colores o imágenes secundarias,
             * no llamamos a productos.update().
             */
            const productoModificado =
                !isEdit ||
                imagenFile !== null ||
                f.sku.trim() !== (producto?.sku ?? "") ||
                f.nombre.trim() !== (producto?.nombre ?? "") ||
                f.descripcion.trim() !== (producto?.descripcion ?? "") ||
                Number(f.marcaId) !== Number(producto?.marca_id) ||
                Number(f.subcategoriaId) !== Number(producto?.subcategoria_id) ||
                Number(f.precio) !== Number(producto?.precio) ||
                Number(f.precioLista) !== Number(producto?.precio_lista) ||
                (f.precioOferta === ""
                    ? Number(producto?.precio_oferta ?? 0) !== 0
                    : Number(f.precioOferta) !== Number(producto?.precio_oferta ?? 0)) ||
                optionalNumberChanged(f.calibre, producto?.calibre) ||
                optionalNumberChanged(f.puente, producto?.puente) ||
                (f.destacado ? 1 : 0) !== Number(producto?.destacado ?? 0) ||
                (f.activo ? 1 : 0) !== Number(producto?.activo ?? 0);

            try {
                if (productoModificado) {
                    const res = isEdit
                        ? await productos.update(id!, fd)
                        : await productos.create(fd);

                    productoId = isEdit ? Number(id) : extractId(res);
                } else {
                    /*
                     * No cambió ningún dato del producto principal.
                     * Seguimos directamente con colores e imágenes secundarias.
                     */
                    productoId = Number(id);
                }
            } catch (err) {
                toast.error(
                    getErrorMessage(
                        err,
                        `No pudimos ${
                            isEdit ? "guardar los cambios" : "crear el producto"
                        }.`
                    )
                );
                return;
            }

            const hasExtras =
                selectedColorIds.length > 0 ||
                images.length > 0 ||
                originalColors.length > 0 ||
                originalImages.length > 0;

            if (productoId === null) {
                if (hasExtras) {
                    toast.warning(
                        "El producto se creó, pero no pudimos asociar colores e imágenes. Abrilo desde la lista para cargarlos."
                    );
                } else {
                    toast.success("Producto creado");
                }

                navigate(PRODUCTOS_LIST_ROUTE);
                return;
            }

            const failures: string[] = [];

            // 2) Colores: se agregan los nuevos y se quitan los desmarcados
            setProgress("Guardando colores…");

            const current = new Set(selectedColorIds);

            const toAdd = selectedColorIds.filter(
                (cid) =>
                    !originalColors.some(
                        (o) => o.colorId === cid
                    )
            );

            const toRemove = originalColors.filter(
                (o) => !current.has(o.colorId)
            );

            const colorResults = await Promise.allSettled([
                ...toAdd.map((cid) =>
                    productos_colores.create({
                        id: 0,
                        producto_id: productoId,
                        color_id: cid,
                    })
                ),

                ...toRemove.map((o) =>
                    o.relationId !== null
                        ? productos_colores.quitarRelacion(
                            String(o.relationId)
                        ) : Promise.reject(
                            new Error("Falta el id de la relación")
                        )
                ),
            ]);

            const failedColors = colorResults.filter(
                (r) => r.status === "rejected"
            ).length;

            if (failedColors) {
                failures.push(`${failedColors} cambio(s) de colores`);
            }

            // 3) Imágenes secundarias: bajas, altas y reordenamiento
            setProgress("Actualizando imágenes…");

            let failedImages = 0;

            const keptIds = new Set(
                images
                    .filter((i) => i.id !== undefined)
                    .map((i) => i.id)
            );

            // Eliminar imágenes que ya no están en el formulario
            for (const old of originalImages.filter(
                (o) => !keptIds.has(o.id)
            )) {
                try {
                    await productos_imagenes.delete(String(old.id));
                } catch {
                    failedImages++;
                }
            }

            // Crear nuevas imágenes y actualizar orden de las existentes
            for (let index = 0; index < images.length; index++) {
                const img = images[index];
                const orden = index + 1;

                try {
                    // Nueva imagen
                    if (img.file) {
                        const imgFd = new FormData();

                        imgFd.append("id", String(img.id ?? 0));
                        imgFd.append("producto_id", String(productoId));
                        imgFd.append("imagen", img.file);
                        imgFd.append("orden", String(orden));

                        await productos_imagenes.create(imgFd);
                    }

                    // Imagen existente
                    else if (img.id !== undefined) {
                        const prev = originalImages.find(
                            (o) => o.id === img.id
                        );

                        // Solo actualizamos si cambió su posición
                        if (prev && prev.orden !== orden) {
                            const imgFd = new FormData();

                            imgFd.append("id", String(img.id));
                            imgFd.append("producto_id", String(productoId));
                            imgFd.append("orden", String(orden));

                            await productos_imagenes.update(
                                String(img.id),
                                imgFd
                            );
                        }
                    }
                } catch {
                    failedImages++;
                }
            }

            if (failedImages) {
                failures.push(`${failedImages} cambio(s) de imágenes`);
            }

            // 4) Resultado
            if (failures.length === 0) {
                toast.success(
                    isEdit
                        ? "Producto actualizado"
                        : "Producto creado"
                );

                navigate(PRODUCTOS_LIST_ROUTE);
            } else {
                toast.warning(
                    `El producto se guardó, pero fallaron: ${failures.join(
                        " y "
                    )}. Revisá y volvé a guardar.`
                );

                if (isEdit) {
                    await load();
                } else {
                    navigate(
                        `${PRODUCTOS_LIST_ROUTE}/${productoId}/editar`,
                        { replace: true }
                    );
                }
            }
        } finally {
            setSaving(false);
            setProgress(null);
        }
    };


    // ---------- Render ----------
    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />

            <main className="ml-0 min-w-0 w-full px-4 pb-6 pt-20 sm:px-6 sm:pb-8 lg:ml-64 lg:w-auto lg:p-8">
                <div className="mx-auto w-full max-w-[1400px]">
                    {/* ---------- Encabezado ---------- */}
                    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-col gap-4">
                            <Link
                                to={PRODUCTOS_LIST_ROUTE}
                                className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                            >
                                <ArrowLeft className="size-4" aria-hidden="true" />
                                Volver
                            </Link>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    {isEdit ? "Editar producto" : "Nuevo producto"}
                                </h1>
                                <p className="mt-1 text-sm leading-6 text-slate-500">
                                    {isEdit
                                        ? "Modificá lo que necesites y guardá los cambios."
                                        : "Completá los datos del producto."}
                                </p>
                            </div>
                        </div>
                    </header>

                    {/* ---------- Cargando ---------- */}
                    {loading && (
                        <div className="flex min-h-56 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500 shadow-sm">
                            <Loader2 className="size-5 animate-spin text-violet-600" aria-hidden="true" />
                            Cargando…
                        </div>
                    )}

                    {/* ---------- Error de carga ---------- */}
                    {!loading && loadError && (
                        <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-8">
                            <p className="text-sm text-red-600">{loadError}</p>
                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-4 rounded-xl border-slate-200"
                                onClick={load}
                            >
                                Reintentar
                            </Button>
                        </div>
                    )}

                    {/* ---------- Formulario ---------- */}
                    {!loading && !loadError && (
                        <form onSubmit={handleSubmit} noValidate>
                            <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-3 lg:gap-6">
                                {/* ---------- Columna principal ---------- */}
                                <div className="grid min-w-0 content-start gap-5 lg:col-span-2 lg:gap-6">
                                    <Section title="Información general">
                                        <div className="grid gap-5">
                                            <div className="grid gap-4 sm:grid-cols-3">
                                                <div className="grid min-w-0 gap-2">
                                                    <Label htmlFor="prod-sku">SKU</Label>
                                                    <Input
                                                        id="prod-sku"
                                                        value={f.sku}
                                                        onChange={(e) => set("sku", e.target.value)}
                                                        maxLength={50}
                                                        className="h-10 rounded-xl border-slate-200 font-mono shadow-sm focus-visible:ring-violet-500"
                                                        aria-invalid={!!errors.sku}
                                                    />
                                                    <FieldError message={errors.sku} />
                                                </div>

                                                <div className="grid min-w-0 gap-2 sm:col-span-2">
                                                    <Label htmlFor="prod-nombre">Nombre</Label>
                                                    <Input
                                                        id="prod-nombre"
                                                        value={f.nombre}
                                                        onChange={(e) => set("nombre", e.target.value)}
                                                        maxLength={255}
                                                        className="h-10 rounded-xl border-slate-200 shadow-sm focus-visible:ring-violet-500"
                                                        aria-invalid={!!errors.nombre}
                                                    />
                                                    <FieldError message={errors.nombre} />
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="prod-descripcion">Descripción</Label>
                                                <Textarea
                                                    id="prod-descripcion"
                                                    value={f.descripcion}
                                                    onChange={(e) => set("descripcion", e.target.value)}
                                                    maxLength={255}
                                                    rows={3}
                                                    className="resize-y rounded-xl border-slate-200 shadow-sm focus-visible:ring-violet-500"
                                                />
                                                <p className="text-right text-xs text-slate-500">
                                                    {f.descripcion.length}/255
                                                </p>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="grid min-w-0 gap-2">
                                                    <Label htmlFor="prod-marca">Marca</Label>
                                                    <select
                                                        id="prod-marca"
                                                        value={f.marcaId}
                                                        onChange={(e) => set("marcaId", e.target.value)}
                                                        className={selectClass}
                                                        aria-invalid={!!errors.marcaId}
                                                    >
                                                        <option value="">Seleccioná una marca</option>
                                                        {marcaOptions.map((m) => (
                                                            <option key={m.id} value={m.id}>
                                                                {m.nombre}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <FieldError message={errors.marcaId} />
                                                </div>

                                                <div className="grid min-w-0 gap-2">
                                                    <Label htmlFor="prod-subcategoria">Sub-categoría</Label>
                                                    <select
                                                        id="prod-subcategoria"
                                                        value={f.subcategoriaId}
                                                        onChange={(e) => set("subcategoriaId", e.target.value)}
                                                        className={selectClass}
                                                        aria-invalid={!!errors.subcategoriaId}
                                                    >
                                                        <option value="">Seleccioná una sub-categoría</option>
                                                        {subGroups.map(([categoria, subs]) => (
                                                            <optgroup key={categoria} label={categoria}>
                                                                {subs.map((s) => (
                                                                    <option key={s.id} value={s.id}>
                                                                        {s.nombre}
                                                                    </option>
                                                                ))}
                                                            </optgroup>
                                                        ))}
                                                    </select>
                                                    <FieldError message={errors.subcategoriaId} />
                                                </div>
                                            </div>
                                        </div>
                                    </Section>

                                    <Section
                                        title="Medidas del lente"
                                        description="Campos opcionales para los productos que utilizan estas medidas."
                                    >
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div className="grid min-w-0 gap-2">
                                                <Label htmlFor="prod-calibre">Calibre</Label>
                                                <Input
                                                    id="prod-calibre"
                                                    type="number"
                                                    min={0.01}
                                                    step="any"
                                                    value={f.calibre}
                                                    onChange={(e) => set("calibre", e.target.value)}
                                                    className="h-10 rounded-xl border-slate-200 shadow-sm focus-visible:ring-violet-500"
                                                    aria-invalid={!!errors.calibre}
                                                />
                                                <FieldError message={errors.calibre} />
                                            </div>

                                            <div className="grid min-w-0 gap-2">
                                                <Label htmlFor="prod-puente">Puente</Label>
                                                <Input
                                                    id="prod-puente"
                                                    type="number"
                                                    min={0.01}
                                                    step="any"
                                                    value={f.puente}
                                                    onChange={(e) => set("puente", e.target.value)}
                                                    className="h-10 rounded-xl border-slate-200 shadow-sm focus-visible:ring-violet-500"
                                                    aria-invalid={!!errors.puente}
                                                />
                                                <FieldError message={errors.puente} />
                                            </div>
                                        </div>
                                    </Section>

                                    <Section
                                        title="Precios"
                                        description="Valores en pesos argentinos, sin decimales."
                                    >
                                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                            <PriceField
                                                id="prod-precio"
                                                label="Precio"
                                                value={f.precio}
                                                onChange={(v) => set("precio", v)}
                                                error={errors.precio}
                                            />
                                            <PriceField
                                                id="prod-precio-oferta"
                                                label="Precio de oferta"
                                                optional
                                                value={f.precioOferta}
                                                onChange={(v) => set("precioOferta", v)}
                                                error={errors.precioOferta}
                                            />
                                            <PriceField
                                                id="prod-precio-lista"
                                                label="Precio de lista"
                                                value={f.precioLista}
                                                onChange={(v) => set("precioLista", v)}
                                                error={errors.precioLista}
                                            />
                                        </div>
                                    </Section>

                                    <Section
                                        title="Colores disponibles"
                                        description="Elegí todos los colores en los que se vende este producto."
                                    >
                                        <ProductoColoresSelector
                                            colores={colorOptions}
                                            selected={selectedColorIds}
                                            onChange={setSelectedColorIds}
                                        />
                                    </Section>

                                    {isEdit && (
                                        <Section
                                            title="Imágenes secundarias"
                                            description="Fotos adicionales que se muestran en el detalle del producto."
                                        >
                                            <ProductoImagenesSecundarias
                                                items={images}
                                                onChange={setImages}
                                            />
                                        </Section>
                                    )}
                                </div>

                                {/* ---------- Columna lateral ---------- */}
                                <div className="order-first grid min-w-0 content-start gap-5 lg:order-none lg:sticky lg:top-6 lg:gap-6 lg:self-start">
                                    <Section title="Imagen principal">
                                        <div className="grid gap-4">
                                            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
                                                {imagenPreview ? (
                                                    <ImageWithFallback
                                                        src={imagenPreview}
                                                        alt="Imagen principal del producto"
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center gap-3 text-sm text-slate-400">
                                                        <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-50">
                                                            <ImagePlus
                                                                className="size-8 text-violet-500"
                                                                aria-hidden="true"
                                                            />
                                                        </div>
                                                        <span>Sin imagen</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="prod-imagen">Archivo de imagen</Label>
                                                <Input
                                                    id="prod-imagen"
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleMainImage}
                                                    aria-invalid={!!errors.imagen}
                                                    className="h-auto min-w-0 rounded-xl border-slate-200 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-violet-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-violet-700 hover:file:bg-violet-100"
                                                />
                                                <FieldError message={errors.imagen} />
                                            </div>

                                            {isEdit && !imagenFile && (
                                                <p className="text-xs leading-5 text-slate-500">
                                                    Si no elegís otra imagen, se mantiene la actual.
                                                </p>
                                            )}
                                        </div>
                                    </Section>

                                    <Section title="Visibilidad">
                                        <div className="grid gap-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <Label htmlFor="prod-activo">Activo</Label>
                                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                                        Los inactivos no se muestran en la tienda.
                                                    </p>
                                                </div>
                                                <Switch
                                                    id="prod-activo"
                                                    checked={f.activo}
                                                    onCheckedChange={(v) => set("activo", v)}
                                                />
                                            </div>

                                            <div className="border-t border-slate-100" />

                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <Label htmlFor="prod-destacado">Destacado</Label>
                                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                                        Resalta el producto en la tienda.
                                                    </p>
                                                </div>
                                                <Switch
                                                    id="prod-destacado"
                                                    checked={f.destacado}
                                                    onCheckedChange={(v) => set("destacado", v)}
                                                />
                                            </div>
                                        </div>
                                    </Section>
                                </div>
                            </div>

                            {/* ---------- Barra de acciones ---------- */}
                            <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,0.04)] backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                                {progress && (
                                    <span
                                        className="mr-auto flex items-center gap-2 text-sm text-slate-500"
                                        role="status"
                                    >
                                        <Loader2
                                            className="size-4 animate-spin text-violet-600"
                                            aria-hidden="true"
                                        />
                                        {progress}
                                    </span>
                                )}

                                <Button
                                    type="button"
                                    variant="outline"
                                    className="rounded-xl border-slate-200 bg-white"
                                    disabled={saving}
                                    onClick={() => navigate(PRODUCTOS_LIST_ROUTE)}
                                >
                                    Cancelar
                                </Button>

                                <Button
                                    type="submit"
                                    className="rounded-xl bg-violet-600 text-white hover:bg-violet-700"
                                    disabled={saving}
                                >
                                    {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear producto"}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
}