
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
    ArrowLeft,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Plus,
    Trash2,
    FolderTree,
    RefreshCw,
    Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

import { categorias_products, getImageUrl } from "../../../../services/api";
import type { Categoria } from "../../../../data";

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
import { AdminSidebar } from "../../../components/admin/AdminSidebar";
import CategoriaFormModal from "../../../components/admin/categorias/CategoriaFormModal";
import CategoriaViewModal from "../../../components/admin/categorias/CategoriaViewModal";

const PAGE_SIZES = [10, 25, 50];

function normalizeList(res: any): { items: Categoria[]; total: number | null } {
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
            className="inline-flex items-center gap-2 font-semibold transition hover:text-[#315477] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315477]"
        >
            {label}
            <ArrowUpDown
                className={`h-3.5 w-3.5 ${
                    orderColumn === column ? "text-[#315477]" : "text-slate-400"
                }`}
                aria-hidden="true"
            />
        </button>
    );
}

export default function ABMCategorias() {
    const [items, setItems] = useState<Categoria[]>([]);
    const [total, setTotal] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [pageNumber, setPageNumber] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [orderColumn, setOrderColumn] = useState("t.id");
    const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
    const [mostrarInactivas, setMostrarInactivas] = useState(false);

    const [form, setForm] = useState<{ open: boolean; categoria: Categoria | null }>({
        open: false,
        categoria: null,
    });
    const [viewTarget, setViewTarget] = useState<Categoria | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Categoria | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fetchCategorias = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await categorias_products.getAllPaginado(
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
            setError(getErrorMessage(err, "No pudimos cargar las categorías."));
        } finally {
            setLoading(false);
        }
    }, [pageSize, pageNumber, orderColumn, orderDir, mostrarInactivas]);

    useEffect(() => {
        fetchCategorias();
    }, [fetchCategorias]);

    const toggleSort = (column: string) => {
        if (column === orderColumn) {
            setOrderDir((dir) => (dir === "asc" ? "desc" : "asc"));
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
            await categorias_products.delete(String(deleteTarget.id));
            toast.success("Categoría eliminada");
            setDeleteTarget(null);

            if (items.length === 1 && pageNumber > 0) {
                setPageNumber((page) => page - 1);
            } else {
                fetchCategorias();
            }
        } catch (err) {
            toast.error(getErrorMessage(err, "No pudimos eliminar la categoría."));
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

            <main className="ml-0 min-w-0 p-4 sm:p-6 lg:ml-64 lg:p-8">
                <div className="mx-auto max-w-[1600px]">
                    {/* Encabezado */}
                    <header className="mb-8">
                        <Link
                            to="/admin/productos"
                            className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315477]"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Volver al catálogo
                        </Link>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="mb-2 text-sm font-medium text-[#315477]">
                                    ADMINISTRACIÓN / CATÁLOGO
                                </p>

                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    Categorías
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                    Organizá los productos de tu tienda y mantené el catálogo ordenado.
                                </p>
                            </div>

                            <Button
                                onClick={() => setForm({ open: true, categoria: null })}
                                className="h-11 w-full rounded-xl bg-[#315477] px-5 text-white shadow-sm transition hover:bg-[#243f5b] sm:w-auto"
                            >
                                <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                                Nueva categoría
                            </Button>
                        </div>
                    </header>

                    {/* Resumen */}
                    <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <FolderTree className="h-6 w-6" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-slate-500">Categorías en esta página</p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {loading ? "—" : items.length}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                <LayersIcon />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-slate-500">Total de categorías</p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">
                                    {loading ? "—" : total ?? "—"}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Filtros */}
                    <section className="mb-4 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="flex items-center gap-3">
                            <Switch
                                id="mostrar-inactivas"
                                checked={mostrarInactivas}
                                onCheckedChange={(value) => {
                                    setMostrarInactivas(value);
                                    setPageNumber(0);
                                }}
                            />
                            <div>
                                <Label
                                    htmlFor="mostrar-inactivas"
                                    className="cursor-pointer text-sm font-medium text-slate-700"
                                >
                                    Mostrar inactivas
                                </Label>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Incluir categorías deshabilitadas
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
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
                                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#315477] focus:ring-2 focus:ring-[#315477]/10"
                            >
                                {PAGE_SIZES.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {/* Tabla para escritorio y tablet */}
                    <section className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm md:block">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-900">Listado de categorías</h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Consultá y administrá las categorías existentes.
                                </p>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={loading}
                                onClick={fetchCategorias}
                                className="rounded-lg"
                            >
                                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                                Actualizar
                            </Button>
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                                        <TableHead className="w-24 px-5 text-xs uppercase tracking-wide text-slate-500">
                                            Imagen
                                        </TableHead>
                                        <TableHead className="text-xs uppercase tracking-wide text-slate-500">
                                            <SortHeader
                                                label="Nombre"
                                                column="t.nombre"
                                                orderColumn={orderColumn}
                                                onSort={toggleSort}
                                            />
                                        </TableHead>
                                        <TableHead className="hidden max-w-xs text-xs uppercase tracking-wide text-slate-500 lg:table-cell">
                                            Descripción
                                        </TableHead>
                                        <TableHead className="w-24 text-xs uppercase tracking-wide text-slate-500">
                                            <SortHeader
                                                label="Orden"
                                                column="t.orden"
                                                orderColumn={orderColumn}
                                                onSort={toggleSort}
                                            />
                                        </TableHead>
                                        <TableHead className="w-28 text-xs uppercase tracking-wide text-slate-500">
                                            Estado
                                        </TableHead>
                                        <TableHead className="w-36 pr-5 text-right text-xs uppercase tracking-wide text-slate-500">
                                            Acciones
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {loading && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-36 text-center text-slate-500">
                                                Cargando categorías…
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading && error && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-36 text-center">
                                                <p className="text-sm text-red-600">{error}</p>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-3"
                                                    onClick={fetchCategorias}
                                                >
                                                    Reintentar
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading && !error && items.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-40 text-center">
                                                <FolderTree className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                                                <p className="font-medium text-slate-700">
                                                    Todavía no hay categorías
                                                </p>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    Creá la primera con “Nueva categoría”.
                                                </p>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!loading &&
                                        !error &&
                                        items.map((cat) => (
                                            <TableRow key={cat.id} className="transition hover:bg-slate-50/70">
                                                <TableCell className="px-5">
                                                    <div className="h-12 w-12 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                                        <ImageWithFallback
                                                            src={getImageUrl(cat.imagen ?? undefined, "categorias")}
                                                            alt={cat.nombre}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <p className="font-semibold text-slate-800">{cat.nombre}</p>
                                                    <p className="mt-1 text-xs text-slate-400">ID: {cat.id}</p>
                                                </TableCell>

                                                <TableCell className="hidden max-w-xs truncate text-sm text-slate-500 lg:table-cell">
                                                    {cat.descripcion || "Sin descripción"}
                                                </TableCell>

                                                <TableCell className="font-medium text-slate-600">
                                                    {cat.orden ?? "—"}
                                                </TableCell>

                                                <TableCell>
                                                    <Badge
                                                        variant={cat.activo ? "default" : "secondary"}
                                                        className={
                                                            cat.activo
                                                                ? "border-0 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                                : "border-0 bg-slate-100 text-slate-500 hover:bg-slate-100"
                                                        }
                                                    >
                                                        <span
                                                            className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                                                                cat.activo ? "bg-emerald-500" : "bg-slate-400"
                                                            }`}
                                                        />
                                                        {cat.activo ? "Activa" : "Inactiva"}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell className="pr-5">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Ver ${cat.nombre}`}
                                                            title="Ver categoría"
                                                            className="rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                                            onClick={() => setViewTarget(cat)}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Editar ${cat.nombre}`}
                                                            title="Editar categoría"
                                                            className="rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                                                            onClick={() => setForm({ open: true, categoria: cat })}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Eliminar ${cat.nombre}`}
                                                            title="Eliminar categoría"
                                                            className="rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                                                            onClick={() => setDeleteTarget(cat)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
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
                            <h2 className="text-base font-semibold text-slate-900">
                                Categorías
                            </h2>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={loading}
                                onClick={fetchCategorias}
                                className="h-9 rounded-lg bg-white"
                            >
                                <RefreshCw className={`mr-2 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                                Actualizar
                            </Button>
                        </div>

                        {loading && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                                Cargando categorías…
                            </div>
                        )}

                        {!loading && error && (
                            <div className="rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm">
                                <p className="text-sm text-red-600">{error}</p>
                                <Button variant="outline" size="sm" className="mt-3" onClick={fetchCategorias}>
                                    Reintentar
                                </Button>
                            </div>
                        )}

                        {!loading && !error && items.length === 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-sm">
                                <FolderTree className="mx-auto mb-3 h-9 w-9 text-slate-300" />
                                <p className="font-semibold text-slate-800">No hay categorías todavía</p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Creá la primera para empezar a organizar tus productos.
                                </p>
                            </div>
                        )}

                        {!loading &&
                            !error &&
                            items.map((cat) => (
                                <article
                                    key={cat.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                            <ImageWithFallback
                                                src={getImageUrl(cat.imagen ?? undefined, "categorias")}
                                                alt={cat.nombre}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <h3 className="break-words font-semibold text-slate-900">
                                                    {cat.nombre}
                                                </h3>

                                                <Badge
                                                    variant={cat.activo ? "default" : "secondary"}
                                                    className={
                                                        cat.activo
                                                            ? "border-0 bg-emerald-50 text-emerald-700"
                                                            : "border-0 bg-slate-100 text-slate-500"
                                                    }
                                                >
                                                    {cat.activo ? "Activa" : "Inactiva"}
                                                </Badge>
                                            </div>

                                            <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-500">
                                                {cat.descripcion || "Sin descripción"}
                                            </p>

                                            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                                                <span>ID: {cat.id}</span>
                                                <span>Orden: {cat.orden ?? "—"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 rounded-lg border-slate-200 px-2 text-slate-600"
                                            onClick={() => setViewTarget(cat)}
                                        >
                                            <Eye className="mr-1.5 h-4 w-4" />
                                            Ver
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 rounded-lg border-slate-200 px-2 text-slate-600"
                                            onClick={() => setForm({ open: true, categoria: cat })}
                                        >
                                            <Pencil className="mr-1.5 h-4 w-4" />
                                            Editar
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 rounded-lg border-red-100 px-2 text-red-600 hover:bg-red-50 hover:text-red-700"
                                            onClick={() => setDeleteTarget(cat)}
                                        >
                                            <Trash2 className="mr-1.5 h-4 w-4" />
                                            Eliminar
                                        </Button>
                                    </div>
                                </article>
                            ))}
                    </section>

                    {/* Paginación */}
                    <footer className="mt-5 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <span className="text-center text-sm text-slate-500 sm:text-left">
                            {items.length > 0
                                ? `Mostrando ${from}–${to}${total !== null ? ` de ${total}` : ""}`
                                : "Sin resultados"}
                        </span>

                        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={pageNumber === 0 || loading}
                                onClick={() => setPageNumber((page) => page - 1)}
                                className="h-10 rounded-xl border-slate-200 px-3"
                            >
                                <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                                Anterior
                            </Button>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!hasNext || loading}
                                onClick={() => setPageNumber((page) => page + 1)}
                                className="h-10 rounded-xl border-slate-200 px-3"
                            >
                                Siguiente
                                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                            </Button>
                        </div>
                    </footer>
                </div>
            </main>

            <CategoriaFormModal
                open={form.open}
                categoria={form.categoria}
                onClose={() => setForm((current) => ({ ...current, open: false }))}
                onSaved={fetchCategorias}
            />

            <CategoriaViewModal
                categoria={viewTarget}
                onClose={() => setViewTarget(null)}
            />

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(open) => !open && !deleting && setDeleteTarget(null)}
            >
                <AlertDialogContent className="max-w-md rounded-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            ¿Eliminar “{deleteTarget?.nombre}”?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting} className="rounded-xl">
                            Cancelar
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={deleting}
                            onClick={(e) => {
                                e.preventDefault();
                                handleDelete();
                            }}
                            className="rounded-xl bg-red-600 hover:bg-red-700"
                        >
                            {deleting ? "Eliminando…" : "Eliminar categoría"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

function LayersIcon() {
    return <ImageIcon className="h-6 w-6" aria-hidden="true" />;
}