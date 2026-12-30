import type { Color } from "../../../../data";

import { Check, Copy, Hash, Palette, X } from "lucide-react";
import { useState } from "react";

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
import ColorSwatch from "./ColorSwatch";
import { hexToRgb, normalizeHex } from "./colorUtils";

type Props = {
    color: Color | null;
    onClose: () => void;
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {label}
            </dt>
            <dd className="mt-1.5 break-words text-sm font-medium text-slate-800">
                {children}
            </dd>
        </div>
    );
}

export default function ColorViewModal({ color, onClose }: Props) {
    const [copied, setCopied] = useState(false);

    const codigo = color?.codigo_hax ?? "";
    const isMulticolor = codigo.toUpperCase() === "MULTICOLOR";
    const hex = normalizeHex(codigo);

    const copyHex = async () => {
        if (!hex || !navigator.clipboard) return;

        try {
            await navigator.clipboard.writeText(hex);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            setCopied(false);
        }
    };

    return (
        <Dialog
            open={!!color}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl sm:w-full">
                <DialogHeader className="shrink-0 border-b border-slate-100 bg-gradient-to-r from-violet-50 to-white px-5 py-4 pr-12 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                            <Palette className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <DialogTitle className="truncate text-lg font-bold text-slate-900">
                                {color?.nombre ?? "Detalle del color"}
                            </DialogTitle>
                            <DialogDescription className="mt-1 text-sm text-slate-500">
                                Información y propiedades del color
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {color && (
                    <div className="min-h-0 space-y-5 overflow-y-auto p-5 sm:p-6">
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                            <ColorSwatch
                                hex={color.codigo_hax}
                                className="block h-36 w-full rounded-none border-0 shadow-none sm:h-44"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                                <div className="min-w-0">
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                        Código del color
                                    </p>
                                    <p className="mt-1 break-all font-mono text-lg font-semibold text-slate-800">
                                        {isMulticolor ? "MULTICOLOR" : hex ?? codigo}
                                    </p>
                                </div>

                                {hex && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={copyHex}
                                        className="shrink-0 gap-2 rounded-lg border-violet-200 text-violet-700 hover:bg-violet-50 hover:text-violet-800"
                                    >
                                        {copied ? (
                                            <Check className="size-4" />
                                        ) : (
                                            <Copy className="size-4" />
                                        )}
                                        {copied ? "Copiado" : "Copiar HEX"}
                                    </Button>
                                )}
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <Hash className="size-4 text-violet-600" />
                                Información del registro
                            </h3>

                            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Field label="Código HEX">
                                    <span className="font-mono">
                                        {isMulticolor
                                            ? "MULTICOLOR"
                                            : hex ?? (codigo || "—")}
                                    </span>
                                </Field>

                                <Field label="RGB">
                                    <span className="font-mono">
                                        {hexToRgb(codigo) ?? "—"}
                                    </span>
                                </Field>

                                <Field label="Estado">
                                    <Badge
                                        variant={color.activo ? "default" : "secondary"}
                                        className={
                                            color.activo
                                                ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                                                : "border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-100"
                                        }
                                    >
                                        <span
                                            className={`mr-1.5 size-1.5 rounded-full ${
                                                color.activo ? "bg-emerald-500" : "bg-slate-400"
                                            }`}
                                        />
                                        {color.activo ? "Activo" : "Inactivo"}
                                    </Badge>
                                </Field>

                                <Field label="ID">
                                    <span className="font-mono">{color.id}</span>
                                </Field>
                            </dl>
                        </section>
                    </div>
                )}

                <DialogFooter className="shrink-0 border-t border-slate-100 bg-slate-50/80 p-4 sm:px-6">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="w-full gap-2 rounded-xl border-slate-200 bg-white hover:bg-slate-100 sm:w-auto"
                    >
                        <X className="size-4" />
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
