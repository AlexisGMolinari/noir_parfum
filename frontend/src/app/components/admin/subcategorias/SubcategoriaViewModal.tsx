
import type { Subcategoria } from "../../../../data";
import {
    FolderTree,
    Layers,
    FileText,
    ArrowUpDown,
    Hash,
} from "lucide-react";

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

type Props = {
    subcategoria: Subcategoria | null;
    onClose: () => void;
};

function Field({
                   label,
                   children,
                   icon: Icon,
               }: {
    label: string;
    children: React.ReactNode;
    icon?: React.ElementType;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {Icon && <Icon className="size-4 text-slate-400" aria-hidden="true" />}
                {label}
            </dt>
            <dd className="mt-2 break-words text-sm font-medium text-slate-800">
                {children}
            </dd>
        </div>
    );
}

export default function SubcategoriaViewModal({
                                                  subcategoria,
                                                  onClose,
                                              }: Props) {
    return (
        <Dialog open={!!subcategoria} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="w-[calc(100%-1rem)] max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:w-full">
                <DialogHeader className="border-b border-slate-100 bg-slate-50/80 px-5 py-5 text-left sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            <Layers className="size-5" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <DialogTitle className="break-words text-lg font-bold tracking-tight text-slate-900">
                                {subcategoria?.nombre ?? "Detalle de subcategoría"}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-sm leading-5 text-slate-500">
                                Información y configuración de la subcategoría.
                            </DialogDescription>

                            {subcategoria && (
                                <div className="mt-3">
                                    <Badge
                                        variant={subcategoria.activo ? "default" : "secondary"}
                                        className="rounded-full px-3 py-1"
                                    >
                                        {subcategoria.activo ? "Activa" : "Inactiva"}
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                {subcategoria && (
                    <div className="grid gap-3 px-5 py-5 sm:grid-cols-2 sm:px-6 sm:py-6">
                        <div className="sm:col-span-2">
                            <Field label="Categoría" icon={FolderTree}>
                                {subcategoria.categoria ?? `Categoría #${subcategoria.categoria_id}`}
                            </Field>
                        </div>

                        <div className="sm:col-span-2">
                            <Field label="Descripción" icon={FileText}>
                                {subcategoria.descripcion || "Sin descripción"}
                            </Field>
                        </div>

                        <Field label="Orden de visualización" icon={ArrowUpDown}>
                            {subcategoria.orden ?? "Sin definir"}
                        </Field>

                        <Field label="Identificador" icon={Hash}>
                            #{subcategoria.id}
                        </Field>
                    </div>
                )}

                <DialogFooter className="border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="w-full rounded-xl sm:w-auto"
                    >
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}