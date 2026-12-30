import { useEffect, useState } from "react";
import { Star, Tag, Layers3, CalendarDays, Image as ImageIcon, Palette, Package, Clock3 } from "lucide-react";

import {
    colores_products,
    getImageUrl,
    productos,
    productos_imagenes,
} from "../../../../services/api";
import type { Color, Producto, ProductoImagen } from "../../../../data";

import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../../ui/dialog";
import { ImageWithFallback } from "../../figma/ImageWithFallback";
import ColorSwatch from "../colores/ColorSwatch";
import { asArray, formatDate, formatPrice, parseProductColors } from "./productoUtils";

type Props = {
    producto: Producto | null;
    onClose: () => void;
};

type Extra = { colores: Color[]; imagenes: ProductoImagen[] };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3.5 transition-colors hover:border-violet-200 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-violet-800">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {label}
            </dt>
            <dd className="mt-1.5 break-words text-sm font-medium text-slate-800 dark:text-slate-100">
                {children}
            </dd>
        </div>
    );
}

export default function ProductoViewModal({ producto, onClose }: Props) {
    const [extra, setExtra] = useState<Extra | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    // Colores e imágenes secundarias se piden al abrir el detalle
    useEffect(() => {
        if (!producto) return;
        let cancelled = false;
        setExtra(null);
        setError(false);
        setLoading(true);

        (async () => {
            try {
                const id = String(producto.id);
                const [colRes, imgRes, catalogRes] = await Promise.all([
                    productos.getColores(id),
                    productos_imagenes.getByProducto(id),
                    colores_products.getAllPaginado(1000, 0, "t.nombre", "asc", 0),
                ]);
                const catalog = asArray(catalogRes) as Color[];
                const colores = parseProductColors(colRes)
                    .map((rel) => catalog.find((c) => c.id === rel.colorId))
                    .filter((c): c is Color => !!c);
                const imagenes = (asArray(imgRes) as ProductoImagen[]).sort((a, b) => a.orden - b.orden);
                if (!cancelled) setExtra({ colores, imagenes });
            } catch {
                if (!cancelled) setError(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [producto]);

    return (
        <Dialog open={!!producto} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-2xl sm:w-full sm:max-w-3xl sm:p-6 dark:border-slate-700 dark:bg-slate-950">
                <DialogHeader className="space-y-3 border-b border-slate-200 pb-4 text-left dark:border-slate-800">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                            <Package className="size-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <DialogTitle className="break-words text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                                    {producto?.nombre}
                                </DialogTitle>

                                {!!producto?.destacado && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                        <Star className="size-3.5 fill-current" aria-label="Destacado" />
                                        Destacado
                                    </span>
                                )}
                            </div>

                            <DialogDescription className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                                <span>SKU</span>
                                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                    {producto?.sku}
                                </span>
                            </DialogDescription>
                        </div>

                        {producto && (
                            <Badge
                                variant={producto.activo ? "default" : "secondary"}
                                className="shrink-0 rounded-full px-3 py-1"
                            >
                                {producto.activo ? "Activo" : "Inactivo"}
                            </Badge>
                        )}
                    </div>
                </DialogHeader>

                {producto && (
                    <div className="grid gap-5 pt-1">
                        {/* Imagen principal y precios */}
                        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                            <div className="group relative flex min-h-56 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:min-h-72 dark:border-slate-800 dark:bg-slate-900">
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-50/80 via-transparent to-slate-100/70 dark:from-violet-950/30 dark:to-slate-800/30" />
                                <ImageWithFallback
                                    src={getImageUrl(producto.imagen_principal, "productos")}
                                    alt={producto.nombre}
                                    className="relative z-10 max-h-64 w-full object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:max-h-72"
                                />
                            </div>

                            <div className="flex flex-col gap-3">
                                <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-4 sm:p-5 dark:border-violet-900 dark:from-violet-950/50 dark:to-slate-900">
                                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                                        <Tag className="size-4" />
                                        Precio actual
                                    </div>
                                    <p className="break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                                        {formatPrice(producto.precio)}
                                    </p>
                                    {!!producto.precio_oferta && (
                                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                            Oferta: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatPrice(producto.precio_oferta)}</span>
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Precio de lista
                                    </p>
                                    <p className="mt-1 text-xl font-semibold text-slate-800 dark:text-slate-100">
                                        {formatPrice(producto.precio_lista)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Información del producto */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Layers3 className="size-4 text-violet-600 dark:text-violet-400" />
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Información del producto
                                </h3>
                            </div>

                            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <Field label="Marca">
                                    {producto.marca ?? `#${producto.marca_id}`}
                                </Field>

                                <Field label="Sub-categoría">
                                    {producto.subcategoria ?? `#${producto.subcategoria_id}`}
                                    {producto.categoria && (
                                        <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400">
                                            {producto.categoria}
                                        </span>
                                    )}
                                </Field>

                                <Field label="Estado">
                                    <Badge
                                        variant={producto.activo ? "default" : "secondary"}
                                        className="rounded-full"
                                    >
                                        {producto.activo ? "Activo" : "Inactivo"}
                                    </Badge>
                                </Field>

                                <div className="sm:col-span-2 lg:col-span-3">
                                    <Field label="Descripción">
                                        <span className="whitespace-pre-line font-normal">
                                            {producto.descripcion || "—"}
                                        </span>
                                    </Field>
                                </div>
                            </dl>
                        </section>

                        {/* Fechas */}
                        <section className="space-y-3">
                            <div className="flex items-center gap-2">
                                <CalendarDays className="size-4 text-violet-600 dark:text-violet-400" />
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Registro
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                                    <CalendarDays className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Creado</p>
                                        <p className="mt-1 break-words text-sm font-medium text-slate-800 dark:text-slate-100">
                                            {formatDate(producto.fecha_creacion)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                                    <Clock3 className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Última actualización</p>
                                        <p className="mt-1 break-words text-sm font-medium text-slate-800 dark:text-slate-100">
                                            {formatDate(producto.fecha_actualizacion)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Colores */}
                        <section className="space-y-3" aria-label="Colores">
                            <div className="flex items-center gap-2">
                                <Palette className="size-4 text-violet-600 dark:text-violet-400" />
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Colores disponibles
                                </h3>
                                {extra && (
                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        {extra.colores.length}
                                    </span>
                                )}
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                {loading && (
                                    <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                        <span className="size-4 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                                        Cargando colores e imágenes…
                                    </p>
                                )}

                                {error && (
                                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                                        No pudimos cargar los colores y las imágenes.
                                    </p>
                                )}

                                {extra &&
                                    (extra.colores.length === 0 ? (
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Sin colores asociados.
                                        </p>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {extra.colores.map((c) => (
                                                <span
                                                    key={c.id}
                                                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-3 text-sm font-medium text-slate-700 transition-colors hover:border-violet-200 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-violet-800 dark:hover:bg-violet-950/40"
                                                >
                                                    <ColorSwatch
                                                        hex={c.codigo_hax}
                                                        className="size-5 !rounded-full"
                                                    />
                                                    {c.nombre}
                                                </span>
                                            ))}
                                        </div>
                                    ))}
                            </div>
                        </section>

                        {/* Imágenes secundarias */}
                        <section className="space-y-3" aria-label="Imágenes secundarias">
                            <div className="flex items-center gap-2">
                                <ImageIcon className="size-4 text-violet-600 dark:text-violet-400" />
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Imágenes secundarias
                                </h3>
                                {extra && (
                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        {extra.imagenes.length}
                                    </span>
                                )}
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900">
                                {extra &&
                                    (extra.imagenes.length === 0 ? (
                                        <p className="py-2 text-sm text-slate-500 dark:text-slate-400">
                                            Sin imágenes secundarias.
                                        </p>
                                    ) : (
                                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                            {extra.imagenes.map((img) => (
                                                <li
                                                    key={img.id}
                                                    className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                                                >
                                                    <ImageWithFallback
                                                        src={getImageUrl(img.imagen, "productos", "secundarias")}
                                                        alt={`Imagen ${img.orden} de ${producto.nombre}`}
                                                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                    <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/75 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                        Imagen {img.orden}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    ))}
                            </div>
                        </section>
                    </div>
                )}

                <DialogFooter className="border-t border-slate-200 pt-4 dark:border-slate-800">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="w-full rounded-xl border-slate-300 bg-white font-medium transition-colors hover:border-violet-300 hover:bg-violet-50 sm:w-auto dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-violet-950/40"
                    >
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
