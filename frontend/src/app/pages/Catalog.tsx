import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import {SlidersHorizontal, X, ArrowUpDown, RotateCcw, Tag, Check} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Checkbox } from '../components/ui/checkbox';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '../components/ui/select';
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger} from '../components/ui/sheet';
import { ProductCard } from '../components/ProductCard';
import { productosPublicos, favoritos, isClienteAuthenticated } from '../../services/api';
import type { ProductosListado } from '../../data';

interface Categoria {
  id: number;
  nombre: string;
  activo: number;
}

interface Marca {
  id: number;
  nombre: string;
  activo: number;
}

interface Subcategoria {
  id: number;
  categoria_id: number;
  nombre: string;
  activo: number;
}

interface RespuestaPaginada<T> {
  registros: T[];
  totalRegistros: number;
}

const formatoPrecio = (precio: number) =>
    precio.toLocaleString('es-AR', {
      maximumFractionDigits: 0,
    });

const obtenerPrecio = (producto: ProductosListado) =>
    producto.precio_oferta > 0 && producto.precio_oferta < producto.precio
        ? producto.precio_oferta
        : producto.precio;

export function Catalog() {
  const [searchParams] = useSearchParams();

  const [productos, setProductos] = useState<ProductosListado[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);

  const [selectedBrands, setSelectedBrands] = useState<number[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [calibreInput, setCalibreInput] = useState('');
  const [puenteInput, setPuenteInput] = useState('');
  const [calibreFilter, setCalibreFilter] = useState('');
  const [puenteFilter, setPuenteFilter] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number] | null>(null);
  const [sortBy, setSortBy] = useState('relevance');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  useEffect(() => {
    if (isClienteAuthenticated()) {
      favoritos.getIds()
        .then((ids) => {
          if (Array.isArray(ids)) {
            setFavoriteIds(ids);
          }
        })
        .catch((err) => {
          console.error('Error al cargar IDs de favoritos:', err);
        });
    } else {
      setFavoriteIds([]);
    }
  }, []);

  useEffect(() => {
    const categoryId = Number(searchParams.get('category'));

    setSelectedCategories(
        searchParams.has('category') &&
        Number.isInteger(categoryId) &&
        categoryId > 0
            ? [categoryId]
            : []
    );
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;

    const cargarCatalogo = async () => {
      setLoading(true);
      setError(false);

      try {
        const response = await productosPublicos.getAllProductos(
            '',
            0,
            100,
            calibreFilter,
            puenteFilter
        );
        if (mounted) setProductos(response.registros ?? []);
      } catch (requestError) {
        console.error('Error al cargar productos:', requestError);
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void cargarCatalogo();

    return () => {
      mounted = false;
    };
  }, [calibreFilter, puenteFilter]);

  useEffect(() => {
    let mounted = true;

    const cargarFiltros = async () => {
      const resultados = await Promise.allSettled([
        productosPublicos.getAllCategoriasPaginado(100, 0, 't.id', 'asc', 1),
        productosPublicos.getAllMarcasPaginado(100, 0, 't.id', 'asc', 1),
        productosPublicos.getAllSubCategoriasPaginado(100, 0, 't.id', 'asc', 1),
      ]);

      if (!mounted) return;

      const [categoriasResult, marcasResult, subcategoriasResult] = resultados;

      if (categoriasResult.status === 'fulfilled') {
        const response = categoriasResult.value as RespuestaPaginada<Categoria>;
        setCategorias(response.registros ?? []);
      } else {
        console.error('Error al cargar categorías:', categoriasResult.reason);
      }

      if (marcasResult.status === 'fulfilled') {
        const response = marcasResult.value as RespuestaPaginada<Marca>;
        setMarcas(response.registros ?? []);
      } else {
        console.error('Error al cargar marcas:', marcasResult.reason);
      }

      if (subcategoriasResult.status === 'fulfilled') {
        const response = subcategoriasResult.value as RespuestaPaginada<Subcategoria>;
        setSubcategorias(response.registros ?? []);
      } else {
        console.error('Error al cargar subcategorías:', subcategoriasResult.reason);
      }
    };

    void cargarFiltros();

    return () => {
      mounted = false;
    };
  }, []);

  const maxPrecio = useMemo(() => {
    const precios = productos
        .map(obtenerPrecio)
        .filter((precio) => Number.isFinite(precio) && precio >= 0);

    const maximo = precios.length > 0 ? Math.max(...precios) : 1000;

    return Math.max(1000, Math.ceil(maximo / 1000) * 1000);
  }, [productos]);

  const rangoPrecio = priceRange ?? [0, maxPrecio];

  const filteredProducts = useMemo(() => {
    let filtered = [...productos];

    if (selectedBrands.length > 0) {
      filtered = filtered.filter((producto) =>
          selectedBrands.includes(producto.marca_id)
      );
    }

    if (selectedCategories.length > 0) {
      const idsSubcategorias = subcategorias
          .filter((subcategoria) =>
              selectedCategories.includes(subcategoria.categoria_id)
          )
          .map((subcategoria) => subcategoria.id);

      filtered = filtered.filter((producto) =>
          idsSubcategorias.includes(producto.subcategoria_id)
      );
    }

    filtered = filtered.filter((producto) => {
      const precio = obtenerPrecio(producto);

      return precio >= rangoPrecio[0] && precio <= rangoPrecio[1];
    });

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => obtenerPrecio(a) - obtenerPrecio(b));
        break;

      case 'price-desc':
        filtered.sort((a, b) => obtenerPrecio(b) - obtenerPrecio(a));
        break;

      case 'discount':
        filtered.sort((a, b) => {
          const descuentoA =
              a.precio > 0 && a.precio_oferta > 0 && a.precio_oferta < a.precio
                  ? (a.precio - a.precio_oferta) / a.precio
                  : 0;

          const descuentoB =
              b.precio > 0 && b.precio_oferta > 0 && b.precio_oferta < b.precio
                  ? (b.precio - b.precio_oferta) / b.precio
                  : 0;

          return descuentoB - descuentoA;
        });
        break;

      default:
        filtered.sort((a, b) => (b.destacado ?? 0) - (a.destacado ?? 0));
        break;
    }

    return filtered;
  }, [
    productos,
    subcategorias,
    selectedBrands,
    selectedCategories,
    rangoPrecio,
    sortBy,
  ]);

  const filtrosActivos =
      selectedBrands.length > 0 ||
      selectedCategories.length > 0 ||
      calibreInput !== '' ||
      puenteInput !== '' ||
      calibreFilter !== '' ||
      puenteFilter !== '' ||
      priceRange !== null;

  const toggleBrand = (brandId: number) => {
    setSelectedBrands((prev) =>
        prev.includes(brandId)
            ? prev.filter((id) => id !== brandId)
            : [...prev, brandId]
    );
  };

  const toggleCategory = (categoryId: number) => {
    setSelectedCategories((prev) =>
        prev.includes(categoryId)
            ? prev.filter((id) => id !== categoryId)
            : [...prev, categoryId]
    );
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setCalibreInput('');
    setPuenteInput('');
    setCalibreFilter('');
    setPuenteFilter('');
    setPriceRange(null);
    setSortBy('relevance');
  };

  const applyMeasurementFilters = () => {
    setCalibreFilter(calibreInput.trim());
    setPuenteFilter(puenteInput.trim());
  };

  const FilterContent = () => (
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#315477]" />
            <h3 className="font-semibold text-gray-900">Filtrar productos</h3>
          </div>

          {filtrosActivos && (
              <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-[#315477] hover:underline"
              >
                Limpiar
              </button>
          )}
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h4 className="mb-3 text-sm font-semibold text-gray-900">
            Medidas del lente
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="filtro-calibre" className="mb-1.5 block text-xs text-gray-500">
                Calibre
              </label>
              <input
                id="filtro-calibre"
                type="number"
                min={0.01}
                step="any"
                value={calibreInput}
                onChange={(e) => setCalibreInput(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-900 outline-none transition focus:border-[#315477] focus:ring-2 focus:ring-[#315477]/10"
              />
            </div>
            <div>
              <label htmlFor="filtro-puente" className="mb-1.5 block text-xs text-gray-500">
                Puente
              </label>
              <input
                id="filtro-puente"
                type="number"
                min={0.01}
                step="any"
                value={puenteInput}
                onChange={(e) => setPuenteInput(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-900 outline-none transition focus:border-[#315477] focus:ring-2 focus:ring-[#315477]/10"
              />
            </div>
          </div>
          <Button
            type="button"
            onClick={applyMeasurementFilters}
            className="mt-4 w-full rounded-xl bg-[#243e59] text-white hover:bg-[#172c41]"
          >
            <Check className="mr-2 h-4 w-4" />
            Filtrar
          </Button>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h4 className="mb-3 text-sm font-semibold text-gray-900">
            Categorías
          </h4>

          {categorias.length === 0 ? (
              <p className="text-sm text-gray-400">
                No hay categorías disponibles.
              </p>
          ) : (
              <div className="max-h-52 space-y-3 overflow-y-auto">
                {categorias.map((categoria) => (
                    <div key={categoria.id} className="flex items-center gap-3">
                      <Checkbox
                          id={`cat-${categoria.id}`}
                          checked={selectedCategories.includes(categoria.id)}
                          onCheckedChange={() => toggleCategory(categoria.id)}
                      />
                      <Label
                          htmlFor={`cat-${categoria.id}`}
                          className="cursor-pointer text-sm font-normal text-gray-600"
                      >
                        {categoria.nombre}
                      </Label>
                    </div>
                ))}
              </div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h4 className="mb-3 text-sm font-semibold text-gray-900">
            Marcas
          </h4>

          {marcas.length === 0 ? (
              <p className="text-sm text-gray-400">
                No hay marcas disponibles.
              </p>
          ) : (
              <div className="max-h-52 space-y-3 overflow-y-auto">
                {marcas.map((marca) => (
                    <div key={marca.id} className="flex items-center gap-3">
                      <Checkbox
                          id={`marca-${marca.id}`}
                          checked={selectedBrands.includes(marca.id)}
                          onCheckedChange={() => toggleBrand(marca.id)}
                      />
                      <Label
                          htmlFor={`marca-${marca.id}`}
                          className="cursor-pointer text-sm font-normal text-gray-600"
                      >
                        {marca.nombre}
                      </Label>
                    </div>
                ))}
              </div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-5">
          <div className="mb-4 flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#315477]" />
            <h4 className="text-sm font-semibold text-gray-900">
              Precio
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                  htmlFor="precio-min"
                  className="mb-1.5 block text-xs text-gray-500"
              >
                Mínimo
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-3 transition focus-within:border-[#315477] focus-within:ring-2 focus-within:ring-[#315477]/10">
                <span className="mr-1 text-sm text-gray-400">$</span>
                <input
                    id="precio-min"
                    type="number"
                    min={0}
                    max={rangoPrecio[1]}
                    step={100}
                    value={rangoPrecio[0]}
                    onChange={(e) => {
                      const valor = Math.max(
                          0,
                          Number(e.target.value) || 0
                      );

                      setPriceRange([
                        Math.min(valor, rangoPrecio[1]),
                        rangoPrecio[1],
                      ]);
                    }}
                    className="w-full min-w-0 bg-transparent py-2.5 text-sm font-medium text-gray-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label
                  htmlFor="precio-max"
                  className="mb-1.5 block text-xs text-gray-500"
              >
                Máximo
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-3 transition focus-within:border-[#315477] focus-within:ring-2 focus-within:ring-[#315477]/10">
                <span className="mr-1 text-sm text-gray-400">$</span>
                <input
                    id="precio-max"
                    type="number"
                    min={rangoPrecio[0]}
                    step={100}
                    value={rangoPrecio[1]}
                    onChange={(e) => {
                      const valor = Math.max(
                          rangoPrecio[0],
                          Number(e.target.value) || 0
                      );

                      setPriceRange([
                        rangoPrecio[0],
                        valor,
                      ]);
                    }}
                    className="w-full min-w-0 bg-transparent py-2.5 text-sm font-medium text-gray-900 outline-none"
                />
              </div>
            </div>
          </div>

          <p className="mt-2 text-xs text-gray-400">
            Desde ${formatoPrecio(rangoPrecio[0])} hasta $
            {formatoPrecio(rangoPrecio[1])}
          </p>

          {priceRange !== null && (
              <button
                  type="button"
                  onClick={() => setPriceRange(null)}
                  className="mt-3 text-xs font-medium text-[#315477] transition hover:text-[#172c41] hover:underline"
              >
                Restablecer precio
              </button>
          )}
        </div>
      </div>
  );

  return (
      <div className="min-h-screen bg-[#f7f7f5]">
        <section className="border-b border-gray-100 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#315477]">
              Encontrá tu estilo
            </p>

            <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
              Nuestro catálogo
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
              Explorá nuestros anteojos y encontrá el modelo ideal para vos.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-10">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">
                {loading
                    ? 'Cargando productos...'
                    : `${filteredProducts.length} ${
                        filteredProducts.length === 1
                            ? 'producto'
                            : 'productos'
                    }`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button
                      variant="outline"
                      className="relative rounded-full border-gray-200 bg-white px-4 lg:hidden"
                  >
                    <SlidersHorizontal className="mr-2 h-4 w-4" />
                    Filtros
                    {filtrosActivos && (
                        <span className="ml-2 h-2 w-2 rounded-full bg-[#315477]" />
                    )}
                  </Button>
                </SheetTrigger>

                <SheetContent
                    side="left"
                    className="w-[320px] overflow-y-auto bg-white sm:w-[360px]"
                >
                  <SheetHeader>
                    <SheetTitle>Filtrar productos</SheetTitle>
                  </SheetHeader>

                  <div className="mt-7">
                    <FilterContent />
                  </div>

                  <Button
                      className="mt-7 w-full rounded-full bg-[#243e59] hover:bg-[#172c41]"
                      onClick={() => setShowFilters(false)}
                  >
                    Ver {filteredProducts.length} productos
                  </Button>
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="hidden h-4 w-4 text-gray-400 sm:block" />

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[190px] rounded-full border-gray-200 bg-white text-sm">
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="relevance">Destacados</SelectItem>
                    <SelectItem value="price-asc">
                      Precio: menor a mayor
                    </SelectItem>
                    <SelectItem value="price-desc">
                      Precio: mayor a menor
                    </SelectItem>
                    <SelectItem value="discount">
                      Mayor descuento
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {filtrosActivos && (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {selectedCategories.map((id) => {
                  const categoria = categorias.find((item) => item.id === id);

                  return (
                      <button
                          key={`cat-${id}`}
                          type="button"
                          onClick={() => toggleCategory(id)}
                          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 transition-colors hover:border-gray-400"
                      >
                        {categoria?.nombre ?? 'Categoría'}
                        <X className="h-3 w-3" />
                      </button>
                  );
                })}

                {selectedBrands.map((id) => {
                  const marca = marcas.find((item) => item.id === id);

                  return (
                      <button
                          key={`marca-${id}`}
                          type="button"
                          onClick={() => toggleBrand(id)}
                          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 transition-colors hover:border-gray-400"
                      >
                        {marca?.nombre ?? 'Marca'}
                        <X className="h-3 w-3" />
                      </button>
                  );
                })}

                {calibreFilter !== '' && (
                    <button
                        type="button"
                        onClick={() => {
                          setCalibreInput('');
                          setCalibreFilter('');
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:border-gray-400"
                    >
                      Calibre: {calibreFilter}
                      <X className="h-3 w-3" />
                    </button>
                )}

                {puenteFilter !== '' && (
                    <button
                        type="button"
                        onClick={() => {
                          setPuenteInput('');
                          setPuenteFilter('');
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:border-gray-400"
                    >
                      Puente: {puenteFilter}
                      <X className="h-3 w-3" />
                    </button>
                )}

                {priceRange !== null && (
                    <button
                        type="button"
                        onClick={() => setPriceRange(null)}
                        className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:border-gray-400"
                    >
                      ${formatoPrecio(priceRange[0])} – $
                      {formatoPrecio(priceRange[1])}
                      <X className="h-3 w-3" />
                    </button>
                )}

                <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-[#315477] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Limpiar todo
                </button>
              </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <FilterContent />
              </div>
            </aside>

            <main className="min-w-0">
              {loading ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div
                            key={item}
                            className="h-[390px] animate-pulse rounded-2xl bg-white"
                        />
                    ))}
                  </div>
              ) : error ? (
                  <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
                    <p className="text-lg font-medium text-gray-900">
                      No pudimos cargar el catálogo.
                    </p>
                    <p className="mt-2 text-sm text-gray-500">
                      Intentá recargar la página.
                    </p>
                    <Button
                        className="mt-5 rounded-full bg-[#243e59] hover:bg-[#172c41]"
                        onClick={() => window.location.reload()}
                    >
                      Reintentar
                    </Button>
                  </div>
              ) : filteredProducts.length === 0 ? (
                  <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
                    <Tag className="mx-auto h-10 w-10 text-gray-300" />

                    <h2 className="mt-4 text-lg font-semibold text-gray-900">
                      No encontramos productos
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Probá cambiando los filtros para ver más opciones.
                    </p>

                    <Button
                        variant="outline"
                        className="mt-5 rounded-full"
                        onClick={clearFilters}
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Limpiar filtros
                    </Button>
                  </div>
              ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredProducts.map((producto) => (
                        <ProductCard
                            key={producto.id}
                            product={producto}
                            isFavorite={favoriteIds.includes(producto.id)}
                            onToggleFavorite={(id, isFav) => {
                              setFavoriteIds(prev => isFav ? [...prev, id] : prev.filter(x => x !== id));
                            }}
                        />
                    ))}
                  </div>
              )}
            </main>
          </div>
        </div>
      </div>
  );
}
