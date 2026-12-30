import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
    ArrowLeft,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    Package,
    Pencil,
    Plus,
    RefreshCw,
    Star,
} from "lucide-react";

import { productos, getImageUrl } from "../../../../services/api";
import type { Producto } from "../../../../data";

import { AdminSidebar } from "../../../components/admin/AdminSidebar";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Switch } from "../../../components/ui/switch";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../../components/ui/table";
import { ImageWithFallback } from "../../../components/figma/ImageWithFallback";
import ProductoViewModal from "../../../components/admin/productos/ProductoViewModal";
import {
    PRODUCTOS_LIST_ROUTE,
    asArray,
    formatPrice,
    getErrorMessage,
} from "../../../components/admin/productos/productoUtils";

const PAGE_SIZES = [10, 25, 50];

function SortHeader({
                        label,
                        column,
                        orderColumn,
                        orderDir,
                        onSort,
                    }: {
    label: string;
    column: string;
    orderColumn: string;
    orderDir: "asc" | "desc";
    onSort: (column: string) => void;
}) {
    const selected = orderColumn === column;

    return (
        <button
            type="button"
            onClick={() => onSort(column)}
            className={`inline-flex items-center gap-2 font-semibold transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                selected ? "text-violet-700" : "text-slate-600"
            }`}
        >
            {label}
            <ArrowUpDown
                className={`size-3.5 ${
                    selected ? "text-violet-600" : "text-slate-400"
                }`}
                aria-hidden="true"
            />
            <span className="sr-only">
                {selected
                    ? `Orden ${orderDir === "asc" ? "ascendente" : "descendente"}`
                    : "Ordenar"}
            </span>
        </button>
    );
}

export default function ABMProductos() {
    const navigate = useNavigate();

    const [items, setItems] = useState<Producto[]>([]);
    const [total, setTotal] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [pageNumber, setPageNumber] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [orderColumn, setOrderColumn] = useState("p.id");
    const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
    const [mostrarInactivos, setMostrarInactivos] = useState(false);

    const [viewTarget, setViewTarget] = useState<Producto | null>(null);

    const fetchProductos = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await productos.getAllPaginado(
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                mostrarInactivos ? 0 : 1
            );

            setItems(asArray(res));

            const totalRes =
                res?.totalRegistros ?? res?.total ?? res?.count ?? null;

            setTotal(totalRes !== null ? Number(totalRes) : null);
        } catch (err) {
            setError(
                getErrorMessage(err, "No pudimos cargar los productos.")
            );
        } finally {
            setLoading(false);
        }
    }, [pageSize, pageNumber, orderColumn, orderDir, mostrarInactivos]);

    useEffect(() => {
        fetchProductos();
    }, [fetchProductos]);

    const toggleSort = (column: string) => {
        if (column === orderColumn) {
            setOrderDir((dir) => (dir === "asc" ? "desc" : "asc"));
        } else {
            setOrderColumn(column);
            setOrderDir("asc");
        }

        setPageNumber(0);
    };

    const from = items.length === 0 ? 0 : pageNumber * pageSize + 1;
    const to = pageNumber * pageSize + items.length;

    const hasNext =
        total !== null
            ? (pageNumber + 1) * pageSize < total
            : items.length === pageSize;

    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />

            <main className="ml-0 min-w-0 w-full px-4 pb-6 pt-20 sm:px-6 sm:pb-8 sm:pt-20 lg:ml-64 lg:w-auto lg:p-8">
                <div className="mx-auto max-w-[1400px]">
                    {/* Encabezado */}
                    <header className="mb-6">
                        <Link
                            to="/admin/productos"
                            className="mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Volver
                        </Link>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="min-w-0">
                                <div className="mb-2 flex items-center gap-2">
                                    <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                                        <Package className="size-5" />
                                    </span>
                                    <span className="text-sm font-semibold text-violet-700">
                                        Catálogo
                                    </span>
                                </div>

                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    Productos
                                </h1>

                                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
                                    Administrá tu catálogo: datos, precios,
                                    colores e imágenes.
                                </p>
                            </div>

                            <Button
                                onClick={() =>
                                    navigate(`${PRODUCTOS_LIST_ROUTE}/nuevo`)
                                }
                                className="w-full shrink-0 gap-2 rounded-xl bg-violet-600 font-semibold text-white shadow-sm transition-colors hover:bg-violet-700 sm:w-auto"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                Nuevo producto
                            </Button>
                        </div>
                    </header>

                    {/* Controles */}
                    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3 sm:justify-start sm:bg-transparent sm:p-0">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                                        <Package className="size-4" />
                                    </div>

                                    <div>
                                        <Label
                                            htmlFor="mostrar-inactivos"
                                            className="cursor-pointer text-sm font-semibold text-slate-800"
                                        >
                                            Mostrar inactivos
                                        </Label>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Incluir productos desactivados
                                        </p>
                                    </div>
                                </div>

                                <Switch
                                    id="mostrar-inactivos"
                                    checked={mostrarInactivos}
                                    onCheckedChange={(value) => {
                                        setMostrarInactivos(value);
                                        setPageNumber(0);
                                    }}
                                    className="shrink-0 data-[state=checked]:bg-violet-600"
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
                                <Label
                                    htmlFor="page-size"
                                    className="text-sm font-medium text-slate-500"
                                >
                                    Filas por página
                                </Label>

                                <select
                                    id="page-size"
                                    value={pageSize}
                                    onChange={(event) => {
                                        setPageSize(Number(event.target.value));
                                        setPageNumber(0);
                                    }}
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                                >
                                    {PAGE_SIZES.map((size) => (
                                        <option key={size} value={size}>
                                            {size}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Escritorio: tabla */}
                    <section className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Listado de productos
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Consultá y administrá los productos de tu catálogo.
                                </p>
                            </div>

                            {total !== null && (
                                <Badge
                                    variant="secondary"
                                    className="rounded-lg bg-violet-50 px-3 py-1 text-violet-700 hover:bg-violet-50"
                                >
                                    {total} productos
                                </Badge>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-slate-100 bg-slate-50/80 hover:bg-slate-50/80">
                                        <TableHead className="w-20 pl-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Imagen
                                        </TableHead>

                                        <TableHead className="min-w-52 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <SortHeader
                                                label="Producto"
                                                column="t.nombre"
                                                orderColumn={orderColumn}
                                                orderDir={orderDir}
                                                onSort={toggleSort}
                                            />
                                        </TableHead>

                                        <TableHead className="hidden min-w-32 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:table-cell">
                                            Marca
                                        </TableHead>

                                        <TableHead className="hidden min-w-40 text-xs font-semibold uppercase tracking-wide text-slate-500 xl:table-cell">
                                            Subcategoría
                                        </TableHead>

                                        <TableHead className="min-w-32 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <SortHeader
                                                label="Precio"
                                                column="t.precio"
                                                orderColumn={orderColumn}
                                                orderDir={orderDir}
                                                onSort={toggleSort}
                                            />
                                        </TableHead>

                                        <TableHead className="w-28 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Estado
                                        </TableHead>

                                        <TableHead className="w-28 pr-5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Acciones
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {loading && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="h-40 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-3 text-slate-500">
                                                    <RefreshCw className="size-6 animate-spin text-violet-600" />
                                                    <span className="text-sm">
                                                        Cargando productos...
                                                    </span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading && error && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="h-40 text-center"
                                            >
                                                <p className="text-sm text-red-600">
                                                    {error}
                                                </p>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-3 gap-2 rounded-lg border-violet-200 text-violet-700 hover:bg-violet-50"
                                                    onClick={fetchProductos}
                                                >
                                                    <RefreshCw className="size-4" />
                                                    Reintentar
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading &&
                                        !error &&
                                        items.length === 0 && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={7}
                                                    className="h-40 text-center"
                                                >
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                                                            <Package className="size-6" />
                                                        </div>
                                                        <p className="font-medium text-slate-800">
                                                            No hay productos
                                                        </p>
                                                        <p className="text-sm text-slate-500">
                                                            Creá tu primer producto
                                                            con el botón Nuevo producto.
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}

                                    {!loading &&
                                        !error &&
                                        items.map((p) => (
                                            <TableRow
                                                key={p.id}
                                                className="border-slate-100 transition-colors hover:bg-violet-50/30"
                                            >
                                                <TableCell className="pl-5">
                                                    <div className="size-12 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                                        <ImageWithFallback
                                                            src={getImageUrl(
                                                                p.imagen_principal,
                                                                "productos"
                                                            )}
                                                            alt={p.nombre}
                                                            className="size-full object-cover"
                                                        />
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <div className="flex max-w-64 items-center gap-2">
                                                        <span className="truncate font-semibold text-slate-800">
                                                            {p.nombre}
                                                        </span>
                                                        {!!p.destacado && (
                                                            <Star
                                                                className="size-4 shrink-0 fill-amber-400 text-amber-500"
                                                                aria-label="Destacado"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="mt-1 font-mono text-xs text-slate-400">
                                                        {p.sku || "Sin SKU"}
                                                    </div>
                                                </TableCell>

                                                <TableCell className="hidden text-sm text-slate-600 lg:table-cell">
                                                    {p.marca ??
                                                        (p.marca_id
                                                            ? `#${p.marca_id}`
                                                            : "—")}
                                                </TableCell>

                                                <TableCell className="hidden xl:table-cell">
                                                    <div className="text-sm text-slate-700">
                                                        {p.subcategoria ??
                                                            (p.subcategoria_id
                                                                ? `#${p.subcategoria_id}`
                                                                : "—")}
                                                    </div>
                                                    {p.categoria && (
                                                        <div className="mt-1 text-xs text-slate-400">
                                                            {p.categoria}
                                                        </div>
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <div className="font-semibold text-slate-800">
                                                        {formatPrice(p.precio)}
                                                    </div>
                                                    {!!p.precio_oferta && (
                                                        <div className="mt-1 text-xs font-medium text-violet-700">
                                                            Oferta:{" "}
                                                            {formatPrice(
                                                                p.precio_oferta
                                                            )}
                                                        </div>
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            p.activo
                                                                ? "default"
                                                                : "secondary"
                                                        }
                                                        className={
                                                            p.activo
                                                                ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                                : "border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-100"
                                                        }
                                                    >
                                                        {p.activo
                                                            ? "Activo"
                                                            : "Inactivo"}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell className="pr-5">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Ver ${p.nombre}`}
                                                            title="Ver producto"
                                                            onClick={() =>
                                                                setViewTarget(p)
                                                            }
                                                            className="rounded-lg text-slate-500 hover:bg-violet-100 hover:text-violet-700"
                                                        >
                                                            <Eye className="size-4" />
                                                        </Button>

                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Editar ${p.nombre}`}
                                                            title="Editar producto"
                                                            onClick={() =>
                                                                navigate(
                                                                    `${PRODUCTOS_LIST_ROUTE}/${p.id}/editar`
                                                                )
                                                            }
                                                            className="rounded-lg text-slate-500 hover:bg-violet-100 hover:text-violet-700"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </div>
                    </section>

                    {/* Móvil: tarjetas */}
                    <section className="space-y-3 md:hidden">
                        <div className="flex items-center justify-between gap-3 px-1">
                            <h2 className="text-sm font-semibold text-slate-800">
                                Listado de productos
                            </h2>

                            {total !== null && (
                                <span className="text-xs font-medium text-slate-500">
                                    {total} productos
                                </span>
                            )}
                        </div>

                        {loading && (
                            <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">
                                <RefreshCw className="size-7 animate-spin text-violet-600" />
                                <p className="text-sm">
                                    Cargando productos...
                                </p>
                            </div>
                        )}

                        {!loading && error && (
                            <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
                                <p className="text-sm text-red-600">{error}</p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-4 gap-2 rounded-xl border-violet-200 text-violet-700 hover:bg-violet-50"
                                    onClick={fetchProductos}
                                >
                                    <RefreshCw className="size-4" />
                                    Reintentar
                                </Button>
                            </div>
                        )}

                        {!loading &&
                            !error &&
                            items.length === 0 && (
                                <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-8 text-center shadow-sm">
                                    <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                                        <Package className="size-7" />
                                    </div>
                                    <h3 className="font-semibold text-slate-900">
                                        No hay productos
                                    </h3>
                                    <p className="mt-1 max-w-xs text-sm text-slate-500">
                                        Todavía no hay productos para mostrar.
                                        Podés crear el primero desde acá.
                                    </p>
                                    <Button
                                        onClick={() =>
                                            navigate(
                                                `${PRODUCTOS_LIST_ROUTE}/nuevo`
                                            )
                                        }
                                        className="mt-4 gap-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700"
                                    >
                                        <Plus className="size-4" />
                                        Nuevo producto
                                    </Button>
                                </div>
                            )}

                        {!loading &&
                            !error &&
                            items.map((p) => (
                                <article
                                    key={p.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                                >
                                    <div className="flex gap-3 p-3.5 sm:gap-4 sm:p-4">
                                        <div className="size-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:size-28">
                                            <ImageWithFallback
                                                src={getImageUrl(
                                                    p.imagen_principal,
                                                    "productos"
                                                )}
                                                alt={p.nombre}
                                                className="size-full object-cover"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                                <Badge
                                                    variant={
                                                        p.activo
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                    className={
                                                        p.activo
                                                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                            : "border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-100"
                                                    }
                                                >
                                                    {p.activo
                                                        ? "Activo"
                                                        : "Inactivo"}
                                                </Badge>

                                                {!!p.destacado && (
                                                    <Star
                                                        className="size-4 shrink-0 fill-amber-400 text-amber-500"
                                                        aria-label="Destacado"
                                                    />
                                                )}
                                            </div>

                                            <h3 className="break-words text-sm font-bold leading-5 text-slate-900 sm:text-base">
                                                {p.nombre}
                                            </h3>

                                            <p className="mt-1 truncate font-mono text-xs text-slate-400">
                                                {p.sku || "Sin SKU"}
                                            </p>

                                            <p className="mt-2 text-lg font-bold text-violet-700">
                                                {formatPrice(p.precio)}
                                            </p>

                                            {!!p.precio_oferta && (
                                                <p className="mt-0.5 text-xs font-medium text-violet-600">
                                                    Oferta:{" "}
                                                    {formatPrice(p.precio_oferta)}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3">
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-slate-400">
                                                Marca
                                            </p>
                                            <p className="mt-1 break-words text-sm font-medium text-slate-700">
                                                {p.marca ??
                                                    (p.marca_id
                                                        ? `#${p.marca_id}`
                                                        : "—")}
                                            </p>
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-slate-400">
                                                Subcategoría
                                            </p>
                                            <p className="mt-1 break-words text-sm font-medium text-slate-700">
                                                {p.subcategoria ??
                                                    (p.subcategoria_id
                                                        ? `#${p.subcategoria_id}`
                                                        : "—")}
                                            </p>
                                            {p.categoria && (
                                                <p className="mt-0.5 break-words text-xs text-slate-400">
                                                    {p.categoria}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-2 border-t border-slate-100 p-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setViewTarget(p)}
                                            className="min-w-0 flex-1 gap-2 rounded-xl border-violet-200 bg-white text-violet-700 hover:bg-violet-50 hover:text-violet-800"
                                        >
                                            <Eye className="size-4 shrink-0" />
                                            Ver detalle
                                        </Button>

                                        <Button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `${PRODUCTOS_LIST_ROUTE}/${p.id}/editar`
                                                )
                                            }
                                            className="min-w-0 flex-1 gap-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700"
                                        >
                                            <Pencil className="size-4 shrink-0" />
                                            Editar
                                        </Button>
                                    </div>
                                </article>
                            ))}
                    </section>

                    {/* Paginación */}
                    <footer className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-center text-sm text-slate-500 sm:text-left">
                            {items.length > 0
                                ? `Mostrando ${from}–${to}${
                                    total !== null ? ` de ${total}` : ""
                                }`
                                : "Sin resultados"}
                        </p>

                        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={pageNumber === 0 || loading}
                                onClick={() =>
                                    setPageNumber((page) => page - 1)
                                }
                                className="gap-1.5 rounded-xl border-slate-200 text-slate-700 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                            >
                                <ChevronLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Anterior
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!hasNext || loading}
                                onClick={() =>
                                    setPageNumber((page) => page + 1)
                                }
                                className="gap-1.5 rounded-xl border-slate-200 text-slate-700 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                            >
                                Siguiente
                                <ChevronRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    </footer>

                    <ProductoViewModal
                        producto={viewTarget}
                        onClose={() => setViewTarget(null)}
                    />
                </div>
            </main>
        </div>
    );
}
