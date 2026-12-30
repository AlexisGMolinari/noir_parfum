import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Heart, Trash2, ShoppingCart, TrendingDown, ArrowRight, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { favoritos, carrito, getImageUrl } from '../../../../services/api';
import type { FavoritoItem } from '../../../../data';
import { EmptyState } from './EmptyState';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';

export const PerfilFavoritosTab: React.FC = () => {
    const navigate = useNavigate();
    const [items, setItems] = useState<FavoritoItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [addingToCartId, setAddingToCartId] = useState<number | null>(null);

    const cargarFavoritos = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await favoritos.getAll();
            setItems(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error('Error al cargar favoritos:', err);
            setError(err?.response?.data?.message || 'No se pudieron cargar tus favoritos. Intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarFavoritos();
    }, [cargarFavoritos]);

    const handleEliminar = async (productoId: number, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDeletingId(productoId);
        try {
            await favoritos.remove(productoId);
            setItems(prev => prev.filter(item => item.producto_id !== productoId));
            toast.success('Producto eliminado de tus favoritos');
        } catch (err: any) {
            console.error('Error al eliminar favorito:', err);
            toast.error(err?.response?.data?.message || 'No se pudo eliminar de favoritos');
        } finally {
            setDeletingId(null);
        }
    };

    const handleMoverAlCarrito = async (item: FavoritoItem, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (item.activo === 0 || addingToCartId !== null) return;

        setAddingToCartId(item.producto_id);
        try {
            await carrito.addItem(item.producto_id, 1);
            toast.success(`"${item.nombre}" agregado al carrito`, {
                action: {
                    label: 'Ver Carrito',
                    onClick: () => navigate('/perfil?tab=carrito'),
                },
            });
        } catch (err: any) {
            console.error('Error al mover al carrito:', err);
            toast.error(err?.response?.data?.message || 'No se pudo agregar al carrito');
        } finally {
            setAddingToCartId(null);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                <div className="pb-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mb-2" />
                        <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(n => (
                        <div key={n} className="border border-gray-100 rounded-xl overflow-hidden p-4 space-y-3">
                            <div className="w-full h-48 bg-gray-200 rounded-lg animate-pulse" />
                            <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                            <div className="h-5 w-3/4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-6 w-1/2 bg-gray-200 rounded animate-pulse" />
                            <div className="h-9 w-full bg-gray-100 rounded animate-pulse" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                    <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Ocurrió un inconveniente</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto">{error}</p>
                <Button onClick={cargarFavoritos} variant="outline" className="mt-2">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reintentar
                </Button>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="pb-4 border-b border-gray-100 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                        <Heart className="w-5 h-5 mr-2 text-[#2563EB]" />
                        Mis Productos Favoritos
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Guarda tus armazones y accesorios preferidos para seguir su precio y agregarlos al carrito
                    </p>
                </div>

                <EmptyState
                    icon={Heart}
                    title="Tu lista de favoritos está vacía"
                    description="Marca con un corazón los productos que más te gusten del catálogo para guardarlos aquí, comparar precios y recibir alertas cuando tengan descuentos especiales."
                    actionLabel="Explorar Catálogo"
                    actionPath="/catalog"
                />
            </div>
        );
    }

    // Contadores de alertas
    const totalConDescuento = items.filter(item => item.tiene_descuento_respecto_guardado).length;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                {/* Header de la pestaña */}
                <div className="pb-4 border-b border-gray-100 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                <Heart className="w-5 h-5 mr-2 text-[#2563EB]" />
                                Mis Productos Favoritos
                            </h2>
                            <Badge variant="secondary" className="bg-blue-50 text-[#2563EB] font-semibold">
                                {items.length} {items.length === 1 ? 'producto' : 'productos'}
                            </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Comparativa en tiempo real de precios guardados vs. precios vigentes del catálogo
                        </p>
                    </div>

                    {totalConDescuento > 0 && (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-700">
                            <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                            <span>{totalConDescuento} {totalConDescuento === 1 ? 'producto bajó' : 'productos bajaron'} de precio</span>
                        </div>
                    )}
                </div>

                {/* Grilla de productos favoritos */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map(item => {
                        const hasCatalogDiscount = (item.precio_oferta || 0) > 0 && (item.precio_oferta || 0) < item.precio;
                        const formattedDate = item.fecha_agregado ? new Date(item.fecha_agregado).toLocaleDateString('es-AR') : '';

                        return (
                            <div
                                key={item.favorito_id}
                                className="group relative bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                            >
                                <div>
                                    {/* Imagen y Badges */}
                                    <div className="relative overflow-hidden bg-gray-50">
                                        <Link to={`/product/${item.producto_id}`} className="block">
                                            <img
                                                src={getImageUrl(item.imagen_principal, 'productos')}
                                                alt={item.nombre}
                                                className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </Link>

                                        {/* Alerta de Descuento respecto al precio guardado */}
                                        {item.tiene_descuento_respecto_guardado && (
                                            <Badge className="absolute top-3 left-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 shadow-sm">
                                                <TrendingDown className="w-3.5 h-3.5" />
                                                ¡Bajó -{item.porcentaje_descuento}%!
                                            </Badge>
                                        )}

                                        {/* Badge de Oferta de Catálogo si no tiene alerta de baja */}
                                        {!item.tiene_descuento_respecto_guardado && hasCatalogDiscount && (
                                            <Badge className="absolute top-3 left-3 bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm">
                                                Oferta
                                            </Badge>
                                        )}

                                        {/* Estado de stock */}
                                        {item.activo === 0 && (
                                            <Badge className="absolute top-3 right-12 bg-gray-600 text-white">
                                                Sin stock
                                            </Badge>
                                        )}

                                        {/* Botón de eliminar favorito */}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="absolute top-3 right-3 bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-full shadow-sm transition-colors"
                                            onClick={(e) => handleEliminar(item.producto_id, e)}
                                            disabled={deletingId === item.producto_id}
                                            title="Quitar de favoritos"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    {/* Contenido de la tarjeta */}
                                    <div className="p-4 space-y-2">
                                        <div className="flex items-center justify-between text-xs text-gray-500">
                                            <span className="font-medium text-gray-700">{item.marca}</span>
                                            <span>Guardado: {formattedDate}</span>
                                        </div>

                                        <Link to={`/product/${item.producto_id}`}>
                                            <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-[#2563EB] transition-colors">
                                                {item.nombre}
                                            </h3>
                                        </Link>

                                        {/* Sección de precios y comparativa */}
                                        <div className="pt-2 border-t border-gray-100">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-xl font-extrabold text-gray-900">
                                                    ${item.precio_actual.toLocaleString('es-AR')}
                                                </span>

                                                {/* Si el precio actual es menor al que se guardó */}
                                                {item.tiene_descuento_respecto_guardado && (
                                                    <span className="text-xs text-gray-400 line-through">
                                                        ${item.precio_al_guardar.toLocaleString('es-AR')}
                                                    </span>
                                                )}

                                                {/* Si tiene oferta de catálogo normal y no baja respecto al guardado */}
                                                {!item.tiene_descuento_respecto_guardado && hasCatalogDiscount && (
                                                    <span className="text-xs text-gray-400 line-through">
                                                        ${item.precio.toLocaleString('es-AR')}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Mensaje de ahorro o cuotas */}
                                            {item.tiene_descuento_respecto_guardado ? (
                                                <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                                                    <span>Ahorrás ${item.ahorro.toLocaleString('es-AR')} desde que lo guardaste</span>
                                                </p>
                                            ) : (
                                                <p className="text-xs text-green-600 font-medium mt-1">
                                                    12 cuotas sin interés
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Botones de acción */}
                                <div className="p-4 pt-0 space-y-2">
                                    <Button
                                        className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center gap-2 font-medium"
                                        disabled={item.activo === 0 || addingToCartId === item.producto_id}
                                        onClick={(e) => handleMoverAlCarrito(item, e)}
                                    >
                                        <ShoppingCart className="w-4 h-4" />
                                        {item.activo === 0
                                            ? 'Sin stock'
                                            : addingToCartId === item.producto_id
                                            ? 'Agregando...'
                                            : 'Mover al carrito'}
                                    </Button>

                                    <Link
                                        to={`/product/${item.producto_id}`}
                                        className="w-full block text-center text-xs text-gray-500 hover:text-[#2563EB] font-medium py-1 transition-colors"
                                    >
                                        Ver detalles del producto &rarr;
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
