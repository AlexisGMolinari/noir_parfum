import { Check, Palette } from "lucide-react";

import type { Color } from "../../../../data";
import ColorSwatch from "../colores/ColorSwatch";

type Props = {
    colores: Color[];
    selected: number[];
    onChange: (ids: number[]) => void;
};

export default function ProductoColoresSelector({ colores, selected, onChange }: Props) {
    if (colores.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300">
                    <Palette className="size-6" />
                </div>
                <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        No hay colores disponibles
                    </p>
                    <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
                        Todavía no hay colores cargados. Creálos en “Gama de colores”.
                    </p>
                </div>
            </div>
        );
    }

    const toggle = (id: number) =>
        onChange(selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        Colores disponibles
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Seleccioná todos los colores que correspondan.
                    </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300">
                    <Check className="size-3.5" />
                    {selected.length} seleccionado{selected.length === 1 ? "" : "s"}
                </span>
            </div>

            <div
                className="flex flex-wrap gap-2.5"
                role="group"
                aria-label="Colores disponibles"
            >
                {colores.map((c) => {
                    const isSelected = selected.includes(c.id);

                    return (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => toggle(c.id)}
                            aria-pressed={isSelected}
                            className={`group inline-flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
                                isSelected
                                    ? "border-violet-400 bg-violet-50 text-violet-900 shadow-sm ring-1 ring-violet-300 dark:border-violet-700 dark:bg-violet-950/50 dark:text-violet-200 dark:ring-violet-800"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-violet-800 dark:hover:bg-violet-950/30"
                            }`}
                        >
                            <ColorSwatch
                                hex={c.codigo_hax}
                                className="size-7 shrink-0 !rounded-full ring-1 ring-black/10 dark:ring-white/10"
                            />

                            <span className="font-medium">{c.nombre}</span>

                            {!c.activo && (
                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                    Inactivo
                                </span>
                            )}

                            {isSelected && (
                                <span className="ml-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white dark:bg-violet-500">
                                    <Check className="size-3.5" aria-hidden="true" />
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                <Palette className="mt-0.5 size-4 shrink-0 text-slate-400" />
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {selected.length === 0
                        ? "Ningún color seleccionado."
                        : `${selected.length} color${selected.length === 1 ? "" : "es"} seleccionado${selected.length === 1 ? "" : "s"}.`}
                    {" "}Podés seleccionar varios colores para el mismo producto.
                </p>
            </div>
        </div>
    );
}
