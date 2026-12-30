import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
    ArrowLeft,
    ArrowUpDown,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Eye,
    LoaderCircle,
    Palette,
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { colores_products } from "../../../../services/api";
import type { Color } from "../../../../data";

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
import { AdminSidebar } from "../../../components/admin/AdminSidebar";
import ColorFormModal from "../../../components/admin/colores/ColorFormModal";
import ColorViewModal from "../../../components/admin/colores/ColorViewModal";
import ColorSwatch from "../../../components/admin/colores/ColorSwatch";
import { normalizeHex } from "../../../components/admin/colores/colorUtils";

const PAGE_SIZES = [10, 25, 50];

/** Adapta la respuesta paginada del backend: { registros, totalRegistros } */
function normalizeList(res: any): { items: Color[]; total: number | null } {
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
            className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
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

export default function ABMColores() {
    const [items, setItems] = useState<Color[]>([]);
    const [total, setTotal] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [pageNumber, setPageNumber] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [orderColumn, setOrderColumn] = useState("t.id");
    const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
    const [mostrarInactivos, setMostrarInactivos] = useState(false);

    const [form, setForm] = useState<{ open: boolean; color: Color | null }>({
        open: false,
        color: null,
    });
    const [viewTarget, setViewTarget] = useState<Color | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Color | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fetchColores = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await colores_products.getAllPaginado(
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                mostrarInactivos ? 0 : 1
            );

            const { items, total } = normalizeList(res);
            setItems(items);
            setTotal(total);
        } catch (err) {
            setError(getErrorMessage(err, "No pudimos cargar los colores."));
        } finally {
            setLoading(false);
        }
    }, [pageSize, pageNumber, orderColumn, orderDir, mostrarInactivos]);

    useEffect(() => {
        fetchColores();
    }, [fetchColores]);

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
            await colores_products.delete(String(deleteTarget.id));

            toast.success("Color eliminado");
            setDeleteTarget(null);

            // Si era el último de la página, volvemos a la anterior.
            if (items.length === 1 && pageNumber > 0) {
                setPageNumber((p) => p - 1);
            } else {
                fetchColores();
            }
        } catch (err) {
            toast.error(getErrorMessage(err, "No pudimos eliminar el color."));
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
                    <header className="mb-6">
                        <Link
                            to="/admin/productos"
                            className="mb-5 inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Volver a productos
                        </Link>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 sm:size-14">
                                    <Palette className="size-6 sm:size-7" aria-hidden="true" />
                                </div>

                                <div className="min-w-0">
                                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        Gama de colores
                                    </h1>
                                    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                                        Definí y administrá los colores disponibles para tus productos.
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={() => setForm({ open: true, color: null })}
                                className="w-full shrink-0 gap-2 rounded-xl bg-violet-600 shadow-sm transition-colors hover:bg-violet-700 sm:w-auto"
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                Nuevo color
                            </Button>
                        </div>
                    </header>

                    {/* Panel principal */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        {/* Filtros */}
                        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3 sm:justify-start sm:bg-transparent sm:p-0">
                                <div className="min-w-0">
                                    <Label
                                        htmlFor="mostrar-inactivos"
                                        className="cursor-pointer text-sm font-semibold text-slate-700"
                                    >
                                        Mostrar inactivos
                                    </Label>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Incluir colores desactivados
                                    </p>
                                </div>

                                <Switch
                                    id="mostrar-inactivos"
                                    checked={mostrarInactivos}
                                    onCheckedChange={(v) => {
                                        setMostrarInactivos(v);
                                        setPageNumber(0);
                                    }}
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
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
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition-colors focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                                >
                                    {PAGE_SIZES.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Cargando */}
                        {loading && (
                            <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                                <LoaderCircle className="size-9 animate-spin text-violet-600" />
                                <div>
                                    <p className="font-semibold text-slate-700">
                                        Cargando colores
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Estamos buscando los colores disponibles.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Error */}
                        {!loading && error && (
                            <div className="flex min-h-64 flex-col items-center justify-center px-4 py-12 text-center">
                                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                                    <XCircle className="size-6" />
                                </div>
                                <h2 className="font-semibold text-slate-800">
                                    No pudimos cargar los colores
                                </h2>
                                <p className="mt-1 max-w-md text-sm text-slate-500">
                                    {error}
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={fetchColores}
                                    className="mt-4 gap-2 rounded-xl"
                                >
                                    <RefreshCw className="size-4" />
                                    Reintentar
                                </Button>
                            </div>
                        )}

                        {/* Sin resultados */}
                        {!loading && !error && items.length === 0 && (
                            <div className="flex min-h-64 flex-col items-center justify-center px-4 py-12 text-center">
                                <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                                    <Palette className="size-8" />
                                </div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    Todavía no hay colores
                                </h2>
                                <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                                    Agregá tu primer color para empezar a definir la gama de tus productos.
                                </p>
                                <Button
                                    onClick={() => setForm({ open: true, color: null })}
                                    className="mt-5 gap-2 rounded-xl bg-violet-600 hover:bg-violet-700"
                                >
                                    <Plus className="size-4" />
                                    Crear primer color
                                </Button>
                            </div>
                        )}

                        {/* Tabla para escritorio */}
                        {!loading && !error && items.length > 0 && (
                            <>
                                <div className="hidden overflow-x-auto md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="border-slate-100 bg-slate-50/80 hover:bg-slate-50/80">
                                                <TableHead className="w-24 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                    Color
                                                </TableHead>
                                                <TableHead className="py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                    <SortHeader
                                                        label="Nombre"
                                                        column="t.nombre"
                                                        orderColumn={orderColumn}
                                                        onSort={toggleSort}
                                                    />
                                                </TableHead>
                                                <TableHead className="py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                    Código HEX
                                                </TableHead>
                                                <TableHead className="w-32 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                    Estado
                                                </TableHead>
                                                <TableHead className="w-40 px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                    Acciones
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>

                                        <TableBody>
                                            {items.map((color) => (
                                                <TableRow
                                                    key={color.id}
                                                    className="border-slate-100 transition-colors hover:bg-violet-50/30"
                                                >
                                                    <TableCell className="px-6 py-4">
                                                        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm w-fit">
                                                            <ColorSwatch
                                                                hex={color.codigo_hax}
                                                                className="size-9 rounded-lg"
                                                            />
                                                        </div>
                                                    </TableCell>

                                                    <TableCell className="py-4">
                                                        <span className="font-semibold text-slate-800">
                                                            {color.nombre}
                                                        </span>
                                                    </TableCell>

                                                    <TableCell className="py-4">
                                                        <span className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-sm text-slate-600">
                                                            {normalizeHex(color.codigo_hax) ?? color.codigo_hax}
                                                        </span>
                                                    </TableCell>

                                                    <TableCell className="py-4">
                                                        <Badge
                                                            variant={color.activo ? "default" : "secondary"}
                                                            className={
                                                                color.activo
                                                                    ? "gap-1.5 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                                    : "gap-1.5 border border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-100"
                                                            }
                                                        >
                                                            {color.activo ? (
                                                                <CheckCircle2 className="size-3.5" />
                                                            ) : (
                                                                <XCircle className="size-3.5" />
                                                            )}
                                                            {color.activo ? "Activo" : "Inactivo"}
                                                        </Badge>
                                                    </TableCell>

                                                    <TableCell className="px-6 py-4">
                                                        <div className="flex justify-end gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Ver ${color.nombre}`}
                                                                title="Ver color"
                                                                onClick={() => setViewTarget(color)}
                                                                className="rounded-lg text-slate-500 hover:bg-violet-100 hover:text-violet-700"
                                                            >
                                                                <Eye className="size-4" />
                                                            </Button>

                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Editar ${color.nombre}`}
                                                                title="Editar color"
                                                                onClick={() => setForm({ open: true, color })}
                                                                className="rounded-lg text-slate-500 hover:bg-violet-100 hover:text-violet-700"
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>

                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Eliminar ${color.nombre}`}
                                                                title="Eliminar color"
                                                                onClick={() => setDeleteTarget(color)}
                                                                className="rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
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

                                {/* Tarjetas para móvil */}
                                <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 md:hidden">
                                    {items.map((color) => (
                                        <article
                                            key={color.id}
                                            className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                                        >
                                            <div className="flex min-w-0 items-start gap-3">
                                                <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                                                    <ColorSwatch
                                                        hex={color.codigo_hax}
                                                        className="size-full rounded-lg"
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h3 className="break-words font-semibold text-slate-900">
                                                        {color.nombre}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Código HEX
                                                    </p>

                                                    <p className="mt-0.5 break-all font-mono text-sm text-slate-700">
                                                        {normalizeHex(color.codigo_hax) ?? color.codigo_hax}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                                                <Badge
                                                    variant={color.activo ? "default" : "secondary"}
                                                    className={
                                                        color.activo
                                                            ? "gap-1 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                            : "gap-1 border border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-100"
                                                    }
                                                >
                                                    {color.activo ? (
                                                        <CheckCircle2 className="size-3" />
                                                    ) : (
                                                        <XCircle className="size-3" />
                                                    )}
                                                    {color.activo ? "Activo" : "Inactivo"}
                                                </Badge>

                                                <div className="flex shrink-0 items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Ver ${color.nombre}`}
                                                        onClick={() => setViewTarget(color)}
                                                        className="size-9 rounded-lg text-slate-500 hover:bg-violet-100 hover:text-violet-700"
                                                    >
                                                        <Eye className="size-4" />
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Editar ${color.nombre}`}
                                                        onClick={() => setForm({ open: true, color })}
                                                        className="size-9 rounded-lg text-slate-500 hover:bg-violet-100 hover:text-violet-700"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Eliminar ${color.nombre}`}
                                                        onClick={() => setDeleteTarget(color)}
                                                        className="size-9 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </>
                        )}

                        {/* Paginación */}
                        {!loading && !error && items.length > 0 && (
                            <footer className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="text-center text-sm text-slate-500 sm:text-left">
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
                                    {total === null && " colores"}
                                </p>

                                <div className="flex items-center justify-between gap-2 sm:justify-end">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={pageNumber === 0 || loading}
                                        onClick={() => setPageNumber((p) => p - 1)}
                                        className="gap-1.5 rounded-xl border-slate-200 bg-white"
                                    >
                                        <ChevronLeft className="size-4" />
                                        Anterior
                                    </Button>

                                    <span className="whitespace-nowrap px-1 text-xs font-medium text-slate-500">
                                        Página {pageNumber + 1}
                                    </span>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!hasNext || loading}
                                        onClick={() => setPageNumber((p) => p + 1)}
                                        className="gap-1.5 rounded-xl border-slate-200 bg-white"
                                    >
                                        Siguiente
                                        <ChevronRight className="size-4" />
                                    </Button>
                                </div>
                            </footer>
                        )}
                    </section>
                </div>
            </main>

            <ColorFormModal
                open={form.open}
                color={form.color}
                onClose={() => setForm((f) => ({ ...f, open: false }))}
                onSaved={fetchColores}
            />

            <ColorViewModal
                color={viewTarget}
                onClose={() => setViewTarget(null)}
            />

            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(o) => !o && !deleting && setDeleteTarget(null)}
            >
                <AlertDialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <AlertDialogHeader>
                        <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Trash2 className="size-5" />
                        </div>

                        <AlertDialogTitle className="text-lg font-bold text-slate-900">
                            ¿Eliminar “{deleteTarget?.nombre}”?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="leading-6 text-slate-500">
                            Esta acción no se puede deshacer. El color será eliminado del sistema.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-2 flex-col-reverse gap-2 sm:flex-row">
                        <AlertDialogCancel
                            disabled={deleting}
                            className="mt-0 rounded-xl border-slate-200"
                        >
                            Cancelar
                        </AlertDialogCancel>

                        <AlertDialogAction
                            disabled={deleting}
                            onClick={(e) => {
                                e.preventDefault();
                                handleDelete();
                            }}
                            className="rounded-xl bg-red-600 text-white hover:bg-red-700"
                        >
                            {deleting ? (
                                <>
                                    <LoaderCircle className="mr-2 size-4 animate-spin" />
                                    Eliminando…
                                </>
                            ) : (
                                <>
                                    <Trash2 className="mr-2 size-4" />
                                    Eliminar color
                                </>
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
