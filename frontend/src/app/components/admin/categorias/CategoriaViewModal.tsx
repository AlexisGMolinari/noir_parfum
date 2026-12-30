import { getImageUrl } from "../../../../services/api";
import type { Categoria } from "../../../../data";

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

import {
    FolderTree,
    Hash,
    CalendarDays,
    ArrowDownWideNarrow,
    FileText,
    CheckCircle2,
    XCircle,
    ImageIcon,
} from "lucide-react";

type Props = {
    categoria: Categoria | null;
    onClose: () => void;
};

function DetailCard({
    label,
    children,
    icon: Icon,
}: {
    label: string;
    children: React.ReactNode;
    icon: React.ElementType;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300 sm:p-4">
            <div className="mb-2 flex items-center gap-2 text-slate-500">
                <Icon className="size-4 shrink-0" />
                <span className="text-xs font-medium uppercase tracking-wide">
                    {label}
                </span>
            </div>

            <div className="break-words text-sm font-medium text-slate-800">
                {children}
            </div>
        </div>
    );
}

export default function CategoriaViewModal({
    categoria,
    onClose,
}: Props) {
    return (
        <Dialog open={!!categoria} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-0 shadow-2xl sm:max-w-xl">
                {categoria && (
                    <>
                        <DialogHeader className="border-b border-slate-200 bg-white px-5 py-5 pr-12 sm:px-6">
                            <div className="flex items-start gap-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                    <FolderTree className="size-5" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <DialogTitle className="break-words text-lg font-bold text-slate-900 sm:text-xl">
                                        {categoria.nombre}
                                    </DialogTitle>

                                    <DialogDescription className="mt-1 text-sm text-slate-500">
                                        Información detallada de la categoría
                                    </DialogDescription>

                                    <div className="mt-3">
                                        <Badge
                                            variant={categoria.activo ? "default" : "secondary"}
                                            className={
                                                categoria.activo
                                                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                    : "border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-100"
                                            }
                                        >
                                            {categoria.activo ? (
                                                <CheckCircle2 className="mr-1.5 size-3.5" />
                                            ) : (
                                                <XCircle className="mr-1.5 size-3.5" />
                                            )}

                                            {categoria.activo ? "Activa" : "Inactiva"}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-5 p-5 sm:p-6">
                            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                                    <ImageIcon className="size-4 text-slate-500" />
                                    <h3 className="text-sm font-semibold text-slate-800">
                                        Imagen de la categoría
                                    </h3>
                                </div>

                                <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                                    <ImageWithFallback
                                        src={getImageUrl(
                                            categoria.imagen ?? undefined,
                                            "categorias"
                                        )}
                                        alt={categoria.nombre}
                                        className="size-full object-cover"
                                    />
                                </div>
                            </section>

                            <section>
                                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                                    Información general
                                </h3>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <DetailCard label="ID" icon={Hash}>
                                        {categoria.id}
                                    </DetailCard>

                                    <DetailCard label="Orden" icon={ArrowDownWideNarrow}>
                                        {categoria.orden ?? "—"}
                                    </DetailCard>

                                    <div className="sm:col-span-2">
                                        <DetailCard label="Descripción" icon={FileText}>
                                            {categoria.descripcion?.trim() || "Sin descripción"}
                                        </DetailCard>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <DetailCard label="Fecha de creación" icon={CalendarDays}>
                                            {categoria.fecha_creacion
                                                ? new Date(
                                                      categoria.fecha_creacion
                                                  ).toLocaleDateString("es-AR", {
                                                      day: "2-digit",
                                                      month: "long",
                                                      year: "numeric",
                                                  })
                                                : "—"}
                                        </DetailCard>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <DialogFooter className="border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                className="w-full rounded-xl sm:w-auto"
                            >
                                Cerrar
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}