import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Trash2, Images, Grip, Upload } from "lucide-react";

import { Button } from "../../ui/button";
import { ImageWithFallback } from "../../figma/ImageWithFallback";
import { validateImageFile } from "./productoUtils";

export type ImageItem = {
    key: string;
    /** id en la base (solo imágenes ya guardadas) */
    id?: number;
    url: string;
    /** archivo pendiente de subir (solo imágenes nuevas) */
    file?: File;
};

type Props = {
    items: ImageItem[];
    onChange: (items: ImageItem[]) => void;
};

const newKey = () => `new-${Math.random().toString(36).slice(2)}`;

export default function ProductoImagenesSecundarias({ items, onChange }: Props) {
    const [error, setError] = useState<string | null>(null);

    // Liberar las vistas previas locales al desmontar
    const itemsRef = useRef(items);
    itemsRef.current = items;
    useEffect(
        () => () => {
            itemsRef.current.forEach((i) => i.file && URL.revokeObjectURL(i.url));
        },
        []
    );

    const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files: File[] = Array.from(e.target.files ?? []);
        const added: ImageItem[] = [];
        const errors: string[] = [];

        files.forEach((file) => {
            const problem = validateImageFile(file);
            if (problem) errors.push(`${file.name}: ${problem}`);
            else added.push({ key: newKey(), url: URL.createObjectURL(file), file });
        });

        setError(errors.length ? errors.join(" ") : null);
        if (added.length) onChange([...items, ...added]);
        e.target.value = "";
    };

    const move = (index: number, dir: -1 | 1) => {
        const target = index + dir;
        if (target < 0 || target >= items.length) return;
        const next = [...items];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };

    const remove = (index: number) => {
        const item = items[index];
        if (item.file) URL.revokeObjectURL(item.url);
        onChange(items.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <Images className="size-4 text-violet-600 dark:text-violet-400" />
                        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Galería de imágenes
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {items.length}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Agregá imágenes y ordenalas como quieras.
                    </p>
                </div>

                <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-violet-500 focus-within:ring-offset-2 dark:focus-within:ring-offset-slate-950">
                    <ImagePlus className="size-4" aria-hidden="true" />
                    Agregar imágenes
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFiles}
                        className="sr-only"
                    />
                </label>
            </div>

            {items.length === 0 ? (
                <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition-colors hover:border-violet-400 hover:bg-violet-50/50 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-violet-700 dark:hover:bg-violet-950/20">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300">
                        <Upload className="size-6" aria-hidden="true" />
                    </span>
                    <span className="space-y-1">
                        <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Agregá imágenes del producto
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                            Seleccioná uno o varios archivos para comenzar la galería.
                        </span>
                    </span>
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFiles}
                        className="sr-only"
                    />
                </label>
            ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {items.map((item, index) => (
                        <li
                            key={item.key}
                            className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-violet-800"
                        >
                            <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                                <ImageWithFallback
                                    src={item.url}
                                    alt={`Imagen secundaria ${index + 1}`}
                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />

                                <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/75 px-2 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                                    <Grip className="size-3.5 text-slate-300" />
                                    Imagen {index + 1}
                                </div>

                                {item.file && (
                                    <span className="absolute right-2 top-2 rounded-lg bg-emerald-500 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                                        Nueva
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center justify-between gap-1 border-t border-slate-100 p-2 dark:border-slate-800">
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-8 rounded-lg text-slate-600 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-violet-950/50 dark:hover:text-violet-300"
                                        disabled={index === 0}
                                        onClick={() => move(index, -1)}
                                        aria-label={`Mover la imagen ${index + 1} hacia adelante`}
                                        title="Mover hacia adelante"
                                    >
                                        <ChevronLeft className="size-4" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-8 rounded-lg text-slate-600 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-30 dark:text-slate-300 dark:hover:bg-violet-950/50 dark:hover:text-violet-300"
                                        disabled={index === items.length - 1}
                                        onClick={() => move(index, 1)}
                                        aria-label={`Mover la imagen ${index + 1} hacia atrás`}
                                        title="Mover hacia atrás"
                                    >
                                        <ChevronRight className="size-4" />
                                    </Button>
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                                    onClick={() => remove(index)}
                                    aria-label={`Quitar la imagen ${index + 1}`}
                                    title="Eliminar imagen"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        </li>
                    ))}

                    <li>
                        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 text-center transition-all duration-200 hover:border-violet-400 hover:bg-violet-50/50 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-violet-700 dark:hover:bg-violet-950/20">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm dark:bg-slate-800 dark:text-violet-300">
                                <ImagePlus className="size-5" aria-hidden="true" />
                            </span>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Agregar más
                            </span>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleFiles}
                                className="sr-only"
                            />
                        </label>
                    </li>
                </ul>
            )}

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                >
                    {error}
                </div>
            )}

            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                <Images className="mt-0.5 size-4 shrink-0 text-slate-400" />
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    El número indica el orden en que se muestran las imágenes. Usá las flechas para reordenarlas.
                    Los cambios se aplican al guardar el producto.
                </p>
            </div>
        </div>
    );
}
