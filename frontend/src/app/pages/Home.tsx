import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Glasses,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { ProductCard } from '../components/ProductCard';
import { productosPublicos, getImageUrl } from '../../services/api';
import type { ProductosListado } from '../../data';

interface CategoriaHome {
    id: number;
    nombre: string;
    imagen?: string | null;
    activo: number;
    orden?: number;
}

interface RespuestaPaginada<T> {
    registros: T[];
    totalRegistros: number;
}

export function Home() {
    const [featuredProducts, setFeaturedProducts] = useState<ProductosListado[]>([]);
    const [categories, setCategories] = useState<CategoriaHome[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [errorProducts, setErrorProducts] = useState(false);
    const [errorCategories, setErrorCategories] = useState(false);

    const categoryScrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let mounted = true;

        const cargarProductos = async () => {
            try {
                const response: RespuestaPaginada<ProductosListado> =
                    await productosPublicos.getAllProductosDestacados();

                if (mounted) {
                    setFeaturedProducts(response.registros ?? []);
                }
            } catch (error) {
                console.error('Error al cargar productos destacados:', error);
                if (mounted) setErrorProducts(true);
            } finally {
                if (mounted) setLoadingProducts(false);
            }
        };

        const cargarCategorias = async () => {
            try {
                const response: RespuestaPaginada<CategoriaHome> =
                    await productosPublicos.getAllCategoriasPaginado(
                        100,
                        0,
                        't.id',
                        'asc',
                        1
                    );

                if (mounted) {
                    setCategories(response.registros ?? []);
                }
            } catch (error) {
                console.error('Error al cargar categorías:', error);
                if (mounted) setErrorCategories(true);
            } finally {
                if (mounted) setLoadingCategories(false);
            }
        };

        void cargarProductos();
        void cargarCategorias();

        return () => {
            mounted = false;
        };
    }, []);

    const scrollCategories = (direction: 'left' | 'right') => {
        categoryScrollRef.current?.scrollBy({
            left: direction === 'left' ? -300 : 300,
            behavior: 'smooth',
        });
    };

    return (
        <main className="min-h-screen bg-white text-slate-900">
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-[#f3f1ec]">
                <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#d9e4ef] blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 md:py-24 lg:gap-16">
                    <div className="max-w-xl">
                        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-300/70 bg-white/70 px-4 py-2 text-sm font-medium text-slate-700">
                            <Sparkles className="h-4 w-4" />
                            Encontrá tu próximo estilo
                        </span>

                        <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                            Una mirada que
                            <span className="block text-[#315477]">
                                habla por vos.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
                            Explorá nuestra colección de anteojos y encontrá
                            el diseño que mejor va con vos.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/catalog">
                                <Button
                                    size="lg"
                                    className="h-12 rounded-full bg-[#243e59] px-7 text-white hover:bg-[#172c41]"
                                >
                                    Explorar colección
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>

                            <a href="#categorias">
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="h-12 rounded-full border-slate-300 bg-white/70 px-7 text-slate-800 hover:bg-white"
                                >
                                    Ver categorías
                                </Button>
                            </a>
                        </div>

                        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                            <span className="flex items-center gap-2">
                                <Glasses className="h-4 w-4 text-[#315477]" />
                                Diferentes estilos
                            </span>
                            <span className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-[#315477]" />
                                Encontrá el tuyo
                            </span>
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-xl">
                        <div className="absolute inset-5 rounded-[2rem] bg-[#d9e0e5] rotate-3" />
                        <img
                            src="/imgHome/img_home.jpg"
                            alt="Colección de anteojos"
                            className="relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl"
                        />

                        <div className="absolute -bottom-5 left-5 rounded-2xl border border-white/70 bg-white/95 px-5 py-4 shadow-lg sm:left-8">
                            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                                Tu estilo
                            </p>
                            <p className="mt-1 text-lg font-semibold text-slate-900">
                                Tu manera de mirar
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categorías */}
            <section id="categorias" className="scroll-mt-24 py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-8 flex items-end justify-between gap-4">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#315477]">
                                Encontrá tu estilo
                            </p>
                            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                Explorá por categoría
                            </h2>
                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Descubrí opciones para cada ocasión.
                            </p>
                        </div>

                        <div className="hidden gap-2 sm:flex">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label="Categorías anteriores"
                                onClick={() => scrollCategories('left')}
                                className="rounded-full"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label="Categorías siguientes"
                                onClick={() => scrollCategories('right')}
                                className="rounded-full"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>

                    {loadingCategories ? (
                        <div className="flex gap-5 overflow-hidden">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-64 min-w-[220px] flex-1 animate-pulse rounded-2xl bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : errorCategories ? (
                        <p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-600">
                            No pudimos cargar las categorías. Intentá nuevamente más tarde.
                        </p>
                    ) : categories.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 p-6 text-sm text-slate-600">
                            Próximamente vas a encontrar nuestras categorías acá.
                        </p>
                    ) : (
                        <div
                            ref={categoryScrollRef}
                            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
                            style={{ scrollbarWidth: 'thin' }}
                        >
                            {categories.map((category) => (
                                <Link
                                    key={category.id}
                                    to={'/catalog?category=' + category.id}
                                    className="group min-w-[220px] max-w-[280px] flex-1 snap-start"
                                >
                                    <div className="relative h-64 overflow-hidden rounded-2xl bg-[#f1f2f3]">
                                        {category.imagen ? (
                                            <img
                                                src={getImageUrl(category.imagen, 'categorias')}
                                                alt={category.nombre}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <Glasses className="h-14 w-14 text-slate-300" />
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />

                                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                                            <h3 className="text-lg font-semibold">
                                                {category.nombre}
                                            </h3>
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur transition-colors group-hover:bg-white group-hover:text-slate-900">
                                                <ArrowRight className="h-4 w-4" />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Productos destacados */}
            <section className="bg-[#f7f7f5] py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#315477]">
                                Una selección para vos
                            </p>
                            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                Productos destacados
                            </h2>
                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Conocé algunos de nuestros productos seleccionados.
                            </p>
                        </div>

                        <Link
                            to="/catalog"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-[#315477] transition-colors hover:text-[#172c41]"
                        >
                            Ver catálogo completo
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {loadingProducts ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="h-[390px] animate-pulse rounded-2xl bg-white"
                                />
                            ))}
                        </div>
                    ) : errorProducts ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                            <p className="text-slate-600">
                                No pudimos cargar los productos destacados.
                            </p>
                            <Button
                                className="mt-4 rounded-full bg-[#243e59] hover:bg-[#172c41]"
                                onClick={() => window.location.reload()}
                            >
                                Reintentar
                            </Button>
                        </div>
                    ) : featuredProducts.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                            <Glasses className="mx-auto h-10 w-10 text-slate-300" />
                            <p className="mt-3 font-medium">
                                Estamos preparando nuestra selección.
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Mientras tanto, podés explorar el catálogo completo.
                            </p>
                            <Link to="/catalog">
                                <Button className="mt-5 rounded-full bg-[#243e59] hover:bg-[#172c41]">
                                    Ver catálogo
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {featuredProducts.slice(0, 8).map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Cierre */}
            <section className="px-5 py-16 sm:px-8 sm:py-20">
                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#243e59] px-7 py-10 text-white sm:px-12 sm:py-12 md:flex-row md:items-center">
                    <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                            Encontrá el indicado
                        </p>
                        <h2 className="max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
                            Tu próximo par de anteojos puede estar acá.
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                            Explorá todos los productos y descubrí las opciones disponibles.
                        </p>
                    </div>

                    <Link to="/catalog" className="shrink-0">
                        <Button
                            size="lg"
                            className="h-12 rounded-full bg-white px-7 text-[#243e59] hover:bg-slate-100"
                        >
                            Explorar catálogo
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </section>
        </main>
    );
}