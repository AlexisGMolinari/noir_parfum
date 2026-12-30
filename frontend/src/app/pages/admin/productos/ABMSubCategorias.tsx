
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
    Layers,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { subcategorias_products } from "../../../../services/api";
import type { Subcategoria } from "../../../../data";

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
import SubcategoriaFormModal from "../../../components/admin/subcategorias/SubcategoriaFormModal";
import SubcategoriaViewModal from "../../../components/admin/subcategorias/SubcategoriaViewModal";

const PAGE_SIZES = [10, 25, 50];

/** Adapta la respuesta paginada del backend: { registros, totalRegistros } */
function normalizeList(res: any): { items: Subcategoria[]; total: number | null } {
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
            className="inline-flex items-center gap-1 font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            {label}
            <ArrowUpDown
                className={`size-3.5 ${orderColumn === column ? "text-primary" : "text-muted-foreground"}`}
                aria-hidden="true"
            />
        </button>
    );
}

export default function ABMSubCategorias() {
    const [items, setItems] = useState<Subcategoria[]>([]);
    const [total, setTotal] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [pageNumber, setPageNumber] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [orderColumn, setOrderColumn] = useState("t.id");
    const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
    const [mostrarInactivas, setMostrarInactivas] = useState(false);

    const [form, setForm] = useState<{ open: boolean; subcategoria: Subcategoria | null }>({
        open: false,
        subcategoria: null,
    });
    const [viewTarget, setViewTarget] = useState<Subcategoria | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Subcategoria | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fetchSubcategorias = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await subcategorias_products.getAllPaginado(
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
            setError(getErrorMessage(err, "No pudimos cargar las subcategorías."));
        } finally {
            setLoading(false);
        }
    }, [pageSize, pageNumber, orderColumn, orderDir, mostrarInactivas]);

    useEffect(() => {
        fetchSubcategorias();
    }, [fetchSubcategorias]);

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
            await subcategorias_products.delete(String(deleteTarget.id));
            toast.success("Subcategoría eliminada");
            setDeleteTarget(null);

            if (items.length === 1 && pageNumber > 0) {
                setPageNumber((p) => p - 1);
            } else {
                fetchSubcategorias();
            }
        } catch (err) {
            toast.error(getErrorMessage(err, "No pudimos eliminar la subcategoría."));
        } finally {
            setDeleting(false);
        }
    };

    const from = items.length === 0 ? 0 : pageNumber * pageSize + 1;
    const to = pageNumber * pageSize + items.length;
    const hasNext =
        total !== null ? (pageNumber + 1) * pageSize < total : items.length === pageSize;

    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />

            <main className="ml-0 min-w-0 w-full px-4 pb-6 pt-20 sm:px-6 sm:pb-8 sm:pt-20 lg:ml-64 lg:w-auto lg:p-8">
                <div className="mx-auto max-w-[1400px]">
                    <header className="mb-6 sm:mb-8">
                        <Link
                            to="/admin/productos"
                            className="mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315477]"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Volver a gestión de productos
                        </Link>

                        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="min-w-0">
                                <p className="mb-2 text-sm font-semibold tracking-wide text-[#315477]">
                                    ADMINISTRACIÓN / CATÁLOGO
                                </p>

                                <div className="flex items-center gap-3">
                                    <div className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 sm:flex">
                                        <Layers className="size-5" aria-hidden="true" />
                                    </div>

                                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        Subcategorías
                                    </h1>
                                </div>

                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                    Organizá tus productos en subdivisiones para mantener el catálogo ordenado.
                                </p>
                            </div>

                            <Button
                                onClick={() => setForm({ open: true, subcategoria: null })}
                                className="w-full shrink-0 bg-[#315477] text-white hover:bg-[#263f5c] sm:w-auto"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                Nueva subcategoría
                            </Button>
                        </div>
                    </header>

                    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Listado de subcategorías
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Consultá, editá y administrá las subcategorías existentes.
                                </p>
                            </div>

                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                                <div className="flex items-center gap-2">
                                    <Switch
                                        id="mostrar-inactivas"
                                        checked={mostrarInactivas}
                                        onCheckedChange={(v) => {
                                            setMostrarInactivas(v);
                                            setPageNumber(0);
                                        }}
                                    />
                                    <Label
                                        htmlFor="mostrar-inactivas"
                                        className="cursor-pointer text-sm text-slate-600"
                                    >
                                        Mostrar inactivas
                                    </Label>
                                </div>

                                <div className="flex items-center justify-between gap-3 sm:justify-start">
                                    <Label
                                        htmlFor="page-size"
                                        className="text-sm text-slate-500"
                                    >
                                        Filas por página
                                    </Label>

                                    <select
                                        id="page-size"
                                        value={pageSize}
                                        onChange={(e) => {
                                            setPageSize(Number(e.target.value));
                                            setPageNumber(0);
                                        }}
                                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-[#315477] focus:ring-2 focus:ring-[#315477]/15"
                                    >
                                        {PAGE_SIZES.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                                <RefreshCw className="size-7 animate-spin text-[#315477]" aria-hidden="true" />
                                <p className="text-sm text-slate-500">Cargando subcategorías...</p>
                            </div>
                        ) : error ? (
                            <div className="flex min-h-64 flex-col items-center justify-center px-4 py-12 text-center">
                                <p className="text-sm text-red-600">{error}</p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-4"
                                    onClick={fetchSubcategorias}
                                >
                                    Reintentar
                                </Button>
                            </div>
                        ) : items.length === 0 ? (
                            <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
                                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                    <Layers className="size-7" aria-hidden="true" />
                                </div>
                                <h3 className="font-semibold text-slate-800">
                                    Todavía no hay subcategorías
                                </h3>
                                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    Creá la primera subcategoría para empezar a organizar tu catálogo.
                                </p>
                                <Button
                                    onClick={() => setForm({ open: true, subcategoria: null })}
                                    className="mt-5 bg-[#315477] text-white hover:bg-[#263f5c]"
                                >
                                    <Plus className="size-4" aria-hidden="true" />
                                    Nueva subcategoría
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/* Tarjetas para celulares */}
                                <div className="divide-y divide-slate-100 md:hidden">
                                    {items.map((sub) => (
                                        <article key={sub.id} className="p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="break-words font-semibold text-slate-900">
                                                        {sub.nombre}
                                                    </h3>
                                                    <p className="mt-1 text-sm text-slate-500">
                                                        {sub.categoria ?? `Categoría #${sub.categoria_id}`}
                                                    </p>
                                                </div>

                                                <Badge
                                                    variant={sub.activo ? "default" : "secondary"}
                                                    className="shrink-0"
                                                >
                                                    {sub.activo ? "Activa" : "Inactiva"}
                                                </Badge>
                                            </div>

                                            <p className="mt-3 break-words text-sm leading-5 text-slate-500">
                                                {sub.descripcion || "Sin descripción"}
                                            </p>

                                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                                <span className="text-xs text-slate-500">
                                                    Orden: {sub.orden ?? "—"}
                                                </span>

                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Ver ${sub.nombre}`}
                                                        onClick={() => setViewTarget(sub)}
                                                    >
                                                        <Eye className="size-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Editar ${sub.nombre}`}
                                                        onClick={() => setForm({ open: true, subcategoria: sub })}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Eliminar ${sub.nombre}`}
                                                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                                        onClick={() => setDeleteTarget(sub)}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                {/* Tabla para tabletas y escritorio */}
                                <div className="hidden overflow-x-auto md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                                                <TableHead className="pl-6">
                                                    <SortHeader
                                                        label="Nombre"
                                                        column="t.nombre"
                                                        orderColumn={orderColumn}
                                                        onSort={toggleSort}
                                                    />
                                                </TableHead>
                                                <TableHead>Categoría</TableHead>
                                                <TableHead>Descripción</TableHead>
                                                <TableHead>
                                                    <SortHeader
                                                        label="Orden"
                                                        column="t.orden"
                                                        orderColumn={orderColumn}
                                                        onSort={toggleSort}
                                                    />
                                                </TableHead>
                                                <TableHead>Estado</TableHead>
                                                <TableHead className="pr-6 text-right">Acciones</TableHead>
                                            </TableRow>
                                        </TableHeader>

                                        <TableBody>
                                            {items.map((sub) => (
                                                <TableRow key={sub.id} className="transition-colors hover:bg-slate-50/70">
                                                    <TableCell className="max-w-56 pl-6 font-medium text-slate-800">
                                                        <span className="break-words">{sub.nombre}</span>
                                                    </TableCell>
                                                    <TableCell className="text-slate-600">
                                                        {sub.categoria ?? `#${sub.categoria_id}`}
                                                    </TableCell>
                                                    <TableCell className="max-w-xs">
                                                        <span className="block truncate text-slate-500">
                                                            {sub.descripcion || "—"}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-slate-600">
                                                        {sub.orden ?? "—"}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={sub.activo ? "default" : "secondary"}>
                                                            {sub.activo ? "Activa" : "Inactiva"}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="pr-6">
                                                        <div className="flex justify-end gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Ver ${sub.nombre}`}
                                                                onClick={() => setViewTarget(sub)}
                                                            >
                                                                <Eye className="size-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Editar ${sub.nombre}`}
                                                                onClick={() => setForm({ open: true, subcategoria: sub })}
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Eliminar ${sub.nombre}`}
                                                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                                                onClick={() => setDeleteTarget(sub)}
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
                            </>
                        )}

                        <footer className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <span className="text-sm text-slate-500">
                                {items.length > 0
                                    ? `Mostrando ${from}–${to}${total !== null ? ` de ${total}` : ""}`
                                    : "Sin resultados"}
                            </span>

                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pageNumber === 0 || loading}
                                    onClick={() => setPageNumber((p) => p - 1)}
                                    className="flex-1 sm:flex-none"
                                >
                                    <ChevronLeft className="size-4" aria-hidden="true" />
                                    Anterior
                                </Button>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!hasNext || loading}
                                    onClick={() => setPageNumber((p) => p + 1)}
                                    className="flex-1 sm:flex-none"
                                >
                                    Siguiente
                                    <ChevronRight className="size-4" aria-hidden="true" />
                                </Button>
                            </div>
                        </footer>
                    </section>
                </div>
            </main>

            <SubcategoriaFormModal
                open={form.open}
                subcategoria={form.subcategoria}
                onClose={() => setForm((f) => ({ ...f, open: false }))}
                onSaved={fetchSubcategorias}
            />

            <SubcategoriaViewModal
                subcategoria={viewTarget}
                onClose={() => setViewTarget(null)}
            />

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(o) => !o && !deleting && setDeleteTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            ¿Eliminar “{deleteTarget?.nombre}”?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>
                            Cancelar
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={deleting}
                            onClick={(e) => {
                                e.preventDefault();
                                handleDelete();
                            }}
                        >
                            {deleting ? "Eliminando…" : "Eliminar"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}