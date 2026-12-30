import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, MessageCircle, AlertCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from '../ui/sheet';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { carrito, getImageUrl, isClienteAuthenticated, pedidos } from '../../../services/api';
import type { CarritoItem, CarritoResumen } from '../../../data';
import { formatCurrency, calcularPlanesCuotas, CUOTAS_DISCLAIMER } from '../../utils/cuotasUtils';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [items, setItems] = useState<CarritoItem[]>([]);
    const [resumen, setResumen] = useState<CarritoResumen>({
        cantidad_items: 0,
        cantidad_total: 0,
        subtotal: 0,
        descuento_total: 0,
        total: 0,
        items_disponibles_count: 0,
        todos_disponibles: true,
    });
    const [loading, setLoading] = useState<boolean>(false);
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const cargarCarrito = useCallback(async () => {
        if (!isClienteAuthenticated()) {
            setItems([]);
            return;
        }

        setLoading(true);
        try {
            const data = await carrito.getAll();
            if (data && Array.isArray(data.items)) {
                setItems(data.items);
                setResumen(data.resumen);
            } else {
                setItems([]);
            }
        } catch (error) {
            console.error('Error al cargar carrito:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isOpen) {
            cargarCarrito();
        }
    }, [isOpen, cargarCarrito]);

    // Escuchar actualizaciones globales del carrito
    useEffect(() => {
        const handleCartUpdated = () => {
            if (isOpen) {
                cargarCarrito();
            }
        };

        window.addEventListener('cart-updated', handleCartUpdated);
        return () => window.removeEventListener('cart-updated', handleCartUpdated);
    }, [isOpen, cargarCarrito]);

    const handleActualizarCantidad = async (productoId: number, nuevaCantidad: number) => {
        if (updatingId !== null) return;
        setUpdatingId(productoId);
        try {
            await carrito.updateCantidad(productoId, nuevaCantidad);
            await cargarCarrito();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'No se pudo actualizar la cantidad');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleEliminarItem = async (productoId: number) => {
        if (updatingId !== null) return;
        setUpdatingId(productoId);
        try {
            await carrito.removeItem(productoId);
            toast.success('Producto eliminado del carrito');
            await cargarCarrito();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'No se pudo eliminar el producto');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleIrAlCarritoCompleto = () => {
        onClose();
        navigate('/perfil?tab=carrito');
    };

    const handleCoordinarWhatsApp = async () => {
        if (!resumen.todos_disponibles) {
            toast.warning('Hay productos sin disponibilidad en tu carrito. Revisa los ítems antes de coordinar.');
            return;
        }
        if (items.length === 0) {
            toast.warning('Tu carrito está vacío.');
            return;
        }
        // Redirigir al perfil para completar el checkout con dirección
        onClose();
        navigate('/perfil?tab=carrito');
        toast.info('Completá tu pedido desde la sección Mi Carrito');
    };

    const cuotasInfo = calcularPlanesCuotas(resumen.total);
    const plan3Cuotas = cuotasInfo.find((p) => p.cuotas === 3);

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent side="right" className="w-full sm:max-w-md flex flex-col p-0 z-50">
                <SheetHeader className="p-4 border-b border-gray-100 flex-shrink-0">
                    <div className="flex items-center justify-between pr-6">
                        <SheetTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <ShoppingCart className="w-5 h-5 text-[#2563EB]" />
                            Mi Carrito
                            {resumen.cantidad_total > 0 && (
                                <Badge variant="secondary" className="bg-blue-50 text-[#2563EB] font-bold">
                                    {resumen.cantidad_total} {resumen.cantidad_total === 1 ? 'unidad' : 'unidades'}
                                </Badge>
                            )}
                        </SheetTitle>
                    </div>
                    <SheetDescription className="text-xs text-gray-500">
                        Productos seleccionados listos para coordinar por WhatsApp
                    </SheetDescription>
                </SheetHeader>

                {/* Contenido scrolleable */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {!isClienteAuthenticated() ? (
                        <div className="text-center py-12 px-4 space-y-4">
                            <div className="w-12 h-12 bg-blue-50 text-[#2563EB] rounded-full flex items-center justify-center mx-auto">
                                <ShoppingCart className="w-6 h-6" />
                            </div>
                            <h3 className="font-semibold text-gray-800">Inicia sesión como cliente</h3>
                            <p className="text-xs text-gray-500">
                                Para guardar tus productos en el carrito y coordinar tu compra, inicia sesión con tu cuenta.
                            </p>
                            <Button
                                className="w-full bg-[#2563EB] hover:bg-[#1D4ED8]"
                                onClick={() => {
                                    onClose();
                                    navigate('/login');
                                }}
                            >
                                Iniciar Sesión
                            </Button>
                        </div>
                    ) : loading && items.length === 0 ? (
                        <div className="space-y-3 py-4">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="flex gap-3 p-3 border border-gray-100 rounded-lg animate-pulse">
                                    <div className="w-16 h-16 bg-gray-200 rounded-md" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                                        <div className="h-3 bg-gray-100 rounded w-1/2" />
                                        <div className="h-4 bg-gray-200 rounded w-1/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-12 px-4 space-y-4">
                            <div className="w-14 h-14 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto">
                                <ShoppingCart className="w-7 h-7" />
                            </div>
                            <h3 className="font-semibold text-gray-800">Tu carrito está vacío</h3>
                            <p className="text-xs text-gray-500">
                                Explora nuestro catálogo y agrega los armazones o lentes que más te gusten.
                            </p>
                            <Button
                                variant="outline"
                                className="w-full border-[#2563EB] text-[#2563EB] hover:bg-blue-50"
                                onClick={() => {
                                    onClose();
                                    navigate('/catalog');
                                }}
                            >
                                Explorar Catálogo
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {items.map((item) => (
                                <div
                                    key={item.carrito_item_id}
                                    className={`flex gap-3 p-3 rounded-xl border transition-colors ${
                                        item.disponible ? 'bg-white border-gray-100' : 'bg-red-50/50 border-red-100'
                                    }`}
                                >
                                    <img
                                        src={getImageUrl(item.imagen_principal, 'productos')}
                                        alt={item.nombre}
                                        className="w-16 h-16 object-cover rounded-lg border border-gray-100 bg-gray-50 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-1">
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide truncate">
                                                {item.marca}
                                            </p>
                                            <button
                                                onClick={() => handleEliminarItem(item.producto_id)}
                                                disabled={updatingId === item.producto_id}
                                                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                                title="Eliminar del carrito"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                        <h4 className="text-sm font-medium text-gray-900 truncate">
                                            {item.nombre}
                                        </h4>

                                        {!item.disponible && (
                                            <Badge variant="destructive" className="text-[10px] py-0 px-1.5 mt-0.5">
                                                Sin stock
                                            </Badge>
                                        )}

                                        <div className="flex items-center justify-between mt-2">
                                            <div>
                                                <span className="text-sm font-bold text-gray-900">
                                                    {formatCurrency(item.subtotal)}
                                                </span>
                                                {item.cantidad > 1 && (
                                                    <span className="text-[11px] text-gray-400 ml-1.5">
                                                        ({formatCurrency(item.precio_unitario)} c/u)
                                                    </span>
                                                )}
                                            </div>

                                            {/* Controles de cantidad */}
                                            <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                                                <button
                                                    onClick={() => handleActualizarCantidad(item.producto_id, item.cantidad - 1)}
                                                    disabled={updatingId === item.producto_id || item.cantidad <= 1}
                                                    className="p-1 text-gray-600 hover:text-gray-900 disabled:opacity-40 disabled:hover:text-gray-600"
                                                    title="Disminuir"
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="px-2 text-xs font-bold text-gray-800 min-w-[20px] text-center">
                                                    {item.cantidad}
                                                </span>
                                                <button
                                                    onClick={() => handleActualizarCantidad(item.producto_id, item.cantidad + 1)}
                                                    disabled={updatingId === item.producto_id || !item.disponible}
                                                    className="p-1 text-gray-600 hover:text-gray-900 disabled:opacity-40 disabled:hover:text-gray-600"
                                                    title="Aumentar"
                                                >
                                                    <Plus className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer fijo con totales y acciones */}
                {isClienteAuthenticated() && items.length > 0 && (
                    <SheetFooter className="p-4 border-t border-gray-100 bg-gray-50/80 flex-shrink-0 space-y-3">
                        <div className="space-y-1.5 w-full">
                            {resumen.descuento_total > 0 && (
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>Subtotal base</span>
                                    <span>{formatCurrency(resumen.subtotal)}</span>
                                </div>
                            )}
                            {resumen.descuento_total > 0 && (
                                <div className="flex justify-between text-xs text-green-600 font-medium">
                                    <span>Ahorro en ofertas</span>
                                    <span>-{formatCurrency(resumen.descuento_total)}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-baseline pt-1">
                                <span className="text-sm font-bold text-gray-800">Total Estimado</span>
                                <span className="text-lg font-extrabold text-[#2563EB]">
                                    {formatCurrency(resumen.total)}
                                </span>
                            </div>

                            {/* Plan de cuotas orientativo */}
                            {plan3Cuotas && (
                                <div className="p-2 bg-blue-50/70 border border-blue-100 rounded-lg flex items-center gap-2 text-xs text-blue-800">
                                    <Sparkles className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                                    <span>
                                        Hasta <strong>3 cuotas</strong> sin interés de{' '}
                                        <strong>{formatCurrency(plan3Cuotas.montoCuota)}</strong>
                                    </span>
                                </div>
                            )}

                            <p className="text-[10px] text-gray-400 italic leading-tight">
                                * {CUOTAS_DISCLAIMER}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 w-full pt-1">
                            <Button
                                variant="outline"
                                onClick={handleIrAlCarritoCompleto}
                                className="w-full text-xs font-semibold"
                            >
                                Ver Detalle
                                <ArrowRight className="w-3.5 h-3.5 ml-1" />
                            </Button>
                            <Button
                                onClick={handleCoordinarWhatsApp}
                                disabled={!resumen.todos_disponibles}
                                className="w-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold gap-1.5"
                            >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Coordinar
                            </Button>
                        </div>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    );
};
