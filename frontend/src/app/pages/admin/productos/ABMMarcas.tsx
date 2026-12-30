import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
    ArrowLeft,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    Globe,
    Image as ImageIcon,
    LoaderCircle,
    Pencil,
    Plus,
    RefreshCw,
    Tag,
    Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { marcas_products, getImageUrl } from "../../../../services/api";
import type { Marca } from "../../../../data";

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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "../../../components/ui/alert-dialog";
import { ImageWithFallback } from "../../../components/figma/ImageWithFallback";
import MarcaFormModal from "../../../components/admin/marcas/MarcaFormModal";
import MarcaViewModal from "../../../components/admin/marcas/MarcaViewModal";
import { displayHost, isHttpUrl } from "../../../components/admin/marcas/marcaUtils";

const PAGE_SIZES = [10, 25, 50];

/** Adapta la respuesta paginada del backend: { registros, totalRegistros } */
function normalizeList(res: any): { items: Marca[]; total: number | null } {
    if (Array.isArray(res)) return { items: res, total: null };
    const items = res?.registros ?? res?.data ?? res?.items ?? res?.rows ?? [];
    const total = res?.totalRegistros ?? res?.total ?? res?.count ?? null;

    return {
        items: Array.isArray(items) ? items : [],
        total: total !== null ? Number(total) : null,
    };
}

function getErrorMessage(err: any, fallback: string) {
    return err?.response?.data?.message ?? err?.response?.data?.error ?? fallback;
}

function SortHeader({
                        label,
                        column,
                        orderColumn,
                        onSort,
                    }: {
    label: string;
    column: string;
    orderColumn: string;
    onSort: (column: string) => void;
}) {
    return (
        <button
            type="button"
            onClick={() => onSort(column)}
            className="inline-flex items-center gap-2 rounded-md font-semibold text-slate-600 transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
            {label}
            <ArrowUpDown
                className={`size-3.5 ${
                    orderColumn === column ? "text-violet-600" : "text-slate-400"
                }`}
                aria-hidden="true"
            />
        </button>
    );
}

export default function ABMMarcas() {
    const [items, setItems] = useState<Marca[]>([]);
    const [total, setTotal] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [pageNumber, setPageNumber] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [orderColumn, setOrderColumn] = useState("t.id");
    const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
    const [mostrarInactivas, setMostrarInactivas] = useState(false);

    const [form, setForm] = useState<{ open: boolean; marca: Marca | null }>({
        open: false,
        marca: null,
    });
    const [viewTarget, setViewTarget] = useState<Marca | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Marca | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fetchMarcas = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await marcas_products.getAllPaginado(
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                mostrarInactivas ? 0 : 1
            );

            const { items, total } = normalizeList(res);
            setItems(items);
            setTotal(total);
        } catch (err) {
            setError(getErrorMessage(err, "No pudimos cargar las marcas."));
        } finally {
            setLoading(false);
        }
    }, [pageSize, pageNumber, orderColumn, orderDir, mostrarInactivas]);

    useEffect(() => {
        fetchMarcas();
    }, [fetchMarcas]);

    const toggleSort = (column: string) => {
        if (column === orderColumn) {
            setOrderDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setOrderColumn(column);
            setOrderDir("asc");
        }

        setPageNumber(0);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;

        setDeleting(true);

        try {
            await marcas_products.delete(String(deleteTarget.id));
            toast.success("Marca eliminada");
            setDeleteTarget(null);

            // Si era el último de la página, volvemos a la anterior.
            if (items.length === 1 && pageNumber > 0) {
                setPageNumber((p) => p - 1);
            } else {
                fetchMarcas();
            }
        } catch (err) {
            const message = getErrorMessage(
                err,
                "No pudimos eliminar la marca."
            );

            setDeleteTarget(null);
            setTimeout(() => toast.error(message), 100);
        } finally {
            setDeleting(false);
        }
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
                    <header className="mb-6 sm:mb-8">
                        <Link
                            to="/admin/productos"
                            className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Volver a productos
                        </Link>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 shadow-sm sm:size-14">
                                    <Tag className="size-6 sm:size-7" aria-hidden="true" />
                                </div>

                                <div className="min-w-0">
                                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        Marcas
                                    </h1>
                                    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                                        Administrá las marcas de tus productos, sus logos y datos web.
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={() => setForm({ open: true, marca: null })}
                                className="w-full shrink-0 rounded-xl bg-violet-600 shadow-sm hover:bg-violet-700 sm:w-auto"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                Nueva marca
                            </Button>
                        </div>
                    </header>

                    {/* Controles */}
                    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3 sm:justify-start sm:bg-transparent sm:p-0">
                                <div className="min-w-0">
                                    <Label
                                        htmlFor="mostrar-inactivas"
                                        className="cursor-pointer text-sm font-semibold text-slate-700"
                                    >
                                        Mostrar marcas inactivas
                                    </Label>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Incluye marcas desactivadas en el listado.
                                    </p>
                                </div>

                                <Switch
                                    id="mostrar-inactivas"
                                    checked={mostrarInactivas}
                                    onCheckedChange={(v) => {
                                        setMostrarInactivas(v);
                                        setPageNumber(0);
                                    }}
                                />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Label htmlFor="page-size" className="text-sm text-slate-500">
                                        Filas por página
                                    </Label>
                                    <select
                                        id="page-size"
                                        value={pageSize}
                                        onChange={(e) => {
                                            setPageSize(Number(e.target.value));
                                            setPageNumber(0);
                                        }}
                                        className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                                    >
                                        {PAGE_SIZES.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={fetchMarcas}
                                    disabled={loading}
                                    className="min-h-10 rounded-xl border-slate-200"
                                    aria-label="Actualizar listado"
                                >
                                    <RefreshCw
                                        className={`size-4 ${loading ? "animate-spin" : ""}`}
                                        aria-hidden="true"
                                    />
                                    <span className="hidden sm:inline">Actualizar</span>
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* Tabla de escritorio y tablet */}
                    <section className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Listado de marcas
                                </h2>
                                <p className="mt-0.5 text-sm text-slate-500">
                                    Consultá y administrá las marcas registradas.
                                </p>
                            </div>

                            {total !== null && (
                                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                    {total} {total === 1 ? "marca" : "marcas"}
                                </span>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-slate-100 bg-slate-50/80 hover:bg-slate-50/80">
                                        <TableHead className="w-20 pl-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Logo
                                        </TableHead>

                                        <TableHead className="min-w-48 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <SortHeader
                                                label="Nombre"
                                                column="t.nombre"
                                                orderColumn={orderColumn}
                                                onSort={toggleSort}
                                            />
                                        </TableHead>

                                        <TableHead className="hidden max-w-xs text-xs font-semibold uppercase tracking-wide text-slate-500 lg:table-cell">
                                            Descripción
                                        </TableHead>

                                        <TableHead className="hidden min-w-40 text-xs font-semibold uppercase tracking-wide text-slate-500 xl:table-cell">
                                            Sitio web
                                        </TableHead>

                                        <TableHead className="w-28 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Estado
                                        </TableHead>

                                        <TableHead className="w-36 pr-5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Acciones
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {loading && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-48 text-center">
                                                <div className="flex flex-col items-center gap-3 text-slate-500">
                                                    <LoaderCircle className="size-7 animate-spin text-violet-600" />
                                                    <span className="text-sm">Cargando marcas...</span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading && error && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-48 text-center">
                                                <p className="text-sm font-medium text-red-600">
                                                    {error}
                                                </p>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-4 rounded-xl"
                                                    onClick={fetchMarcas}
                                                >
                                                    <RefreshCw className="mr-2 size-4" />
                                                    Reintentar
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading && !error && items.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-48 text-center">
                                                <div className="flex flex-col items-center gap-3">
                                                    <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                        <Tag className="size-6" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-slate-700">
                                                            Todavía no hay marcas
                                                        </p>
                                                        <p className="mt-1 text-sm text-slate-500">
                                                            Creá la primera con el botón Nueva marca.
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading &&
                                        !error &&
                                        items.map((marca) => (
                                            <TableRow
                                                key={marca.id}
                                                className="border-slate-100 transition-colors hover:bg-violet-50/30"
                                            >
                                                <TableCell className="pl-5">
                                                    <div className="flex size-12 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1">
                                                        <ImageWithFallback
                                                            src={getImageUrl(
                                                                marca.logo ?? undefined,
                                                                "marcas"
                                                            )}
                                                            alt={`Logo de ${marca.nombre}`}
                                                            className="size-full object-contain"
                                                        />
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <span className="font-semibold text-slate-800">
                                                        {marca.nombre}
                                                    </span>
                                                </TableCell>

                                                <TableCell className="hidden max-w-xs lg:table-cell">
                                                    <p className="truncate text-sm text-slate-500">
                                                        {marca.descripcion || "Sin descripción"}
                                                    </p>
                                                </TableCell>

                                                <TableCell className="hidden xl:table-cell">
                                                    {isHttpUrl(marca.sitio_web) ? (
                                                        <a
                                                            href={marca.sitio_web!}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex max-w-48 items-center gap-1.5 truncate text-sm font-medium text-violet-700 hover:text-violet-900 hover:underline"
                                                        >
                                                            <Globe className="size-3.5 shrink-0" />
                                                            <span className="truncate">
                                                                {displayHost(marca.sitio_web!)}
                                                            </span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-sm text-slate-400">
                                                            {marca.sitio_web || "—"}
                                                        </span>
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <Badge
                                                        variant={marca.activo ? "default" : "secondary"}
                                                        className={
                                                            marca.activo
                                                                ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700 hover:bg-emerald-50"
                                                                : "rounded-full px-2.5 py-1"
                                                        }
                                                    >
                                                        {marca.activo ? "Activa" : "Inactiva"}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell className="pr-5">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Ver ${marca.nombre}`}
                                                            title="Ver detalle"
                                                            className="rounded-lg text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                                                            onClick={() => setViewTarget(marca)}
                                                        >
                                                            <Eye className="size-4" />
                                                        </Button>

                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Editar ${marca.nombre}`}
                                                            title="Editar marca"
                                                            className="rounded-lg text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                                                            onClick={() =>
                                                                setForm({ open: true, marca })
                                                            }
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>

                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Eliminar ${marca.nombre}`}
                                                            title="Eliminar marca"
                                                            className="rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                                                            onClick={() => setDeleteTarget(marca)}
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </div>
                    </section>

                    {/* Tarjetas para celular */}
                    <section className="space-y-3 md:hidden">
                        <div className="flex items-center justify-between px-1">
                            <h2 className="text-sm font-semibold text-slate-700">
                                Listado de marcas
                            </h2>

                            {total !== null && (
                                <span className="text-xs text-slate-500">
                                    {total} {total === 1 ? "marca" : "marcas"}
                                </span>
                            )}
                        </div>

                        {loading && (
                            <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">
                                <LoaderCircle className="size-7 animate-spin text-violet-600" />
                                <span className="text-sm">Cargando marcas...</span>
                            </div>
                        )}

                        {!loading && error && (
                            <div className="rounded-2xl border border-red-200 bg-white p-5 text-center shadow-sm">
                                <p className="text-sm text-red-600">{error}</p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-4 rounded-xl"
                                    onClick={fetchMarcas}
                                >
                                    <RefreshCw className="mr-2 size-4" />
                                    Reintentar
                                </Button>
                            </div>
                        )}

                        {!loading && !error && items.length === 0 && (
                            <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                                <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                                    <Tag className="size-6" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-800">
                                        Todavía no hay marcas
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Creá la primera con el botón Nueva marca.
                                    </p>
                                </div>
                            </div>
                        )}

                        {!loading &&
                            !error &&
                            items.map((marca) => (
                                <article
                                    key={marca.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                                >
                                    <div className="flex items-start gap-3 p-4">
                                        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                                            <ImageWithFallback
                                                src={getImageUrl(
                                                    marca.logo ?? undefined,
                                                    "marcas"
                                                )}
                                                alt={`Logo de ${marca.nombre}`}
                                                className="size-full object-contain"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <h3 className="break-words font-semibold text-slate-900">
                                                    {marca.nombre}
                                                </h3>

                                                <Badge
                                                    variant={marca.activo ? "default" : "secondary"}
                                                    className={
                                                        marca.activo
                                                            ? "shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700 hover:bg-emerald-50"
                                                            : "shrink-0 rounded-full px-2.5 py-1"
                                                    }
                                                >
                                                    {marca.activo ? "Activa" : "Inactiva"}
                                                </Badge>
                                            </div>

                                            <p className="mt-1.5 break-words text-sm leading-5 text-slate-500">
                                                {marca.descripcion || "Sin descripción"}
                                            </p>

                                            {isHttpUrl(marca.sitio_web) ? (
                                                <a
                                                    href={marca.sitio_web!}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-2 inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-violet-700 hover:underline"
                                                >
                                                    <Globe className="size-3.5 shrink-0" />
                                                    <span className="truncate">
                                                        {displayHost(marca.sitio_web!)}
                                                    </span>
                                                </a>
                                            ) : marca.sitio_web ? (
                                                <p className="mt-2 break-words text-sm text-slate-500">
                                                    {marca.sitio_web}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3">
                                        <span className="text-xs text-slate-400">
                                            Marca #{marca.id}
                                        </span>

                                        <div className="flex items-center gap-1">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                aria-label={`Ver ${marca.nombre}`}
                                                title="Ver detalle"
                                                className="size-9 rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                                                onClick={() => setViewTarget(marca)}
                                            >
                                                <Eye className="size-4" />
                                            </Button>

                                            <Button
                                                variant="outline"
                                                size="icon"
                                                aria-label={`Editar ${marca.nombre}`}
                                                title="Editar marca"
                                                className="size-9 rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                                                onClick={() => setForm({ open: true, marca })}
                                            >
                                                <Pencil className="size-4" />
                                            </Button>

                                            <Button
                                                variant="outline"
                                                size="icon"
                                                aria-label={`Eliminar ${marca.nombre}`}
                                                title="Eliminar marca"
                                                className="size-9 rounded-lg border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                onClick={() => setDeleteTarget(marca)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                    </section>

                    {/* Paginación */}
                    <footer className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-5 sm:px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-center text-sm text-slate-500 sm:text-left">
                                {items.length > 0
                                    ? (
                                        <>
                                            Mostrando{" "}
                                            <span className="font-semibold text-slate-700">
                                                {from}–{to}
                                            </span>
                                            {total !== null && (
                                                <>
                                                    {" "}de{" "}
                                                    <span className="font-semibold text-slate-700">
                                                        {total}
                                                    </span>
                                                </>
                                            )}
                                        </>
                                    )
                                    : "Sin resultados"}
                            </p>

                            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pageNumber === 0 || loading}
                                    onClick={() => setPageNumber((p) => p - 1)}
                                    className="min-h-10 rounded-xl border-slate-200 px-3"
                                >
                                    <ChevronLeft className="size-4" aria-hidden="true" />
                                    Anterior
                                </Button>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!hasNext || loading}
                                    onClick={() => setPageNumber((p) => p + 1)}
                                    className="min-h-10 rounded-xl border-slate-200 px-3"
                                >
                                    Siguiente
                                    <ChevronRight className="size-4" aria-hidden="true" />
                                </Button>
                            </div>
                        </div>
                    </footer>

                    {/* Modales */}
                    <MarcaFormModal
                        open={form.open}
                        marca={form.marca}
                        onClose={() => setForm((f) => ({ ...f, open: false }))}
                        onSaved={fetchMarcas}
                    />

                    <MarcaViewModal
                        marca={viewTarget}
                        onClose={() => setViewTarget(null)}
                    />

                    <AlertDialog
                        open={!!deleteTarget}
                        onOpenChange={(o) =>
                            !o && !deleting && setDeleteTarget(null)
                        }
                    >
                        <AlertDialogContent className="w-[calc(100%-1rem)] max-w-md rounded-2xl border-slate-200 p-5 sm:p-6">
                            <AlertDialogHeader>
                                <AlertDialogTitle className="text-lg font-bold text-slate-900">
                                    ¿Eliminar “{deleteTarget?.nombre}”?
                                </AlertDialogTitle>

                                <AlertDialogDescription className="text-sm leading-6 text-slate-500">
                                    Esta acción no se puede deshacer. Si la marca está asociada a productos, es posible que el sistema no permita eliminarla.
                                </AlertDialogDescription>
                            </AlertDialogHeader>

                            <AlertDialogFooter className="mt-2 flex-col-reverse gap-2 sm:flex-row">
                                <AlertDialogCancel
                                    disabled={deleting}
                                    className="mt-0 w-full rounded-xl sm:w-auto"
                                >
                                    Cancelar
                                </AlertDialogCancel>

                                <AlertDialogAction
                                    disabled={deleting}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleDelete();
                                    }}
                                    className="w-full rounded-xl bg-red-600 text-white hover:bg-red-700 sm:w-auto"
                                >
                                    {deleting ? (
                                        <>
                                            <LoaderCircle className="mr-2 size-4 animate-spin" />
                                            Eliminando...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="mr-2 size-4" />
                                            Eliminar marca
                                        </>
                                    )}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </main>
        </div>
    );
}
