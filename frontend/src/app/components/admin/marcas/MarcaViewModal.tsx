import type { ReactNode } from "react";
import {
    Globe,
    Hash,
    Image as ImageIcon,
    FileText,
    Tag,
    CheckCircle2,
} from "lucide-react";

import { getImageUrl } from "../../../../services/api";
import type { Marca } from "../../../../data";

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
import { isHttpUrl } from "./marcaUtils";

type Props = {
    marca: Marca | null;
    onClose: () => void;
};

function Field({
                   label,
                   children,
                   icon: Icon,
               }: {
    label: string;
    children: ReactNode;
    icon?: typeof Tag;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {Icon && (
                    <Icon
                        className="size-4 shrink-0 text-slate-400"
                        aria-hidden="true"
                    />
                )}
                {label}
            </dt>

            <dd className="mt-2 break-words text-sm font-medium leading-6 text-slate-800">
                {children}
            </dd>
        </div>
    );
}

export default function MarcaViewModal({ marca, onClose }: Props) {
    return (
        <Dialog open={!!marca} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:w-full">
                <DialogHeader className="shrink-0 border-b border-slate-100 bg-slate-50/80 px-5 py-5 text-left sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            <Tag className="size-5" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <DialogTitle className="break-words text-lg font-bold tracking-tight text-slate-900">
                                {marca?.nombre ?? "Detalle de marca"}
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-sm leading-5 text-slate-500">
                                Información y datos de la marca registrada.
                            </DialogDescription>

                            {marca && (
                                <div className="mt-3">
                                    <Badge
                                        variant={marca.activo ? "default" : "secondary"}
                                        className={
                                            marca.activo
                                                ? "rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700 hover:bg-emerald-50"
                                                : "rounded-full px-3 py-1"
                                        }
                                    >
                                        {marca.activo ? "Activa" : "Inactiva"}
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                {marca && (
                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
                        {/* Logo */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                            <div className="flex h-36 items-center justify-center p-4 sm:h-44">
                                <ImageWithFallback
                                    src={getImageUrl(
                                        marca.logo ?? undefined,
                                        "marcas"
                                    )}
                                    alt={`Logo de ${marca.nombre}`}
                                    className="size-full object-contain"
                                />
                            </div>

                            <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-4 py-3">
                                <ImageIcon
                                    className="size-4 text-slate-400"
                                    aria-hidden="true"
                                />
                                <span className="text-xs font-medium text-slate-500">
                                    Logo de la marca
                                </span>
                            </div>
                        </div>

                        {/* Datos */}
                        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <Field label="Descripción" icon={FileText}>
                                    {marca.descripcion || "Sin descripción"}
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field label="Sitio web" icon={Globe}>
                                    {isHttpUrl(marca.sitio_web) ? (
                                        <a
                                            href={marca.sitio_web!}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="break-all text-violet-700 underline-offset-4 hover:underline"
                                        >
                                            {marca.sitio_web}
                                        </a>
                                    ) : (
                                        marca.sitio_web || "Sin sitio web"
                                    )}
                                </Field>
                            </div>

                            <Field label="Estado" icon={CheckCircle2}>
                                <span
                                    className={
                                        marca.activo
                                            ? "text-emerald-700"
                                            : "text-slate-500"
                                    }
                                >
                                    {marca.activo ? "Activa" : "Inactiva"}
                                </span>
                            </Field>

                            <Field label="Identificador" icon={Hash}>
                                #{marca.id}
                            </Field>
                        </dl>
                    </div>
                )}

                <DialogFooter className="shrink-0 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="w-full rounded-xl border-slate-200 sm:w-auto"
                    >
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
