import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import {
    ShoppingCart,
    Trash2,
    Plus,
    Minus,
    ArrowRight,
    MessageCircle,
    AlertCircle,
    RefreshCw,
    Sparkles,
    CheckCircle2,
    Store,
    ShieldCheck,
    CreditCard,
    Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { carrito, getImageUrl, getClienteActual, pedidos } from '../../../../services/api';
import type { CarritoItem, CarritoResumen, ClienteActual } from '../../../../data';
import { EmptyState } from './EmptyState';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import {
    formatCurrency,
    calcularPlanesCuotas,
    CUOTAS_DISCLAIMER
} from '../../../utils/cuotasUtils';

export const PerfilCarritoTab: React.FC = () => {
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
    const [cliente, setCliente] = useState<ClienteActual | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [clearingCart, setClearingCart] = useState<boolean>(false);
    const [selectedCuota, setSelectedCuota] = useState<number>(3);
    const [checkingOut, setCheckingOut] = useState<boolean>(false);

    const cargarCarrito = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [dataCarrito, dataCliente] = await Promise.all([
                carrito.getAll(),
                getClienteActual().catch(() => null),
            ]);

            if (dataCarrito && Array.isArray(dataCarrito.items)) {
                setItems(dataCarrito.items);
                setResumen(dataCarrito.resumen);
            } else {
                setItems([]);
            }

            if (dataCliente) {
                setCliente(dataCliente);
            }
        } catch (err: any) {
            console.error('Error al cargar carrito:', err);
            setError(err?.response?.data?.message || 'No se pudo cargar el carrito de compras.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarCarrito();
    }, [cargarCarrito]);

    // Escuchar actualizaciones globales
    useEffect(() => {
        const handleCartUpdated = () => {
            cargarCarrito();
        };

        window.addEventListener('cart-updated', handleCartUpdated);
        return () => window.removeEventListener('cart-updated', handleCartUpdated);
    }, [cargarCarrito]);

    const handleActualizarCantidad = async (productoId: number, nuevaCantidad: number) => {
        if (updatingId !== null) return;
        setUpdatingId(productoId);
        try {
            await carrito.updateCantidad(productoId, nuevaCantidad);
            await cargarCarrito();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'No se pudo actualizar la cantidad');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleEliminarItem = async (productoId: number, nombreProducto: string) => {
        if (updatingId !== null) return;
        setUpdatingId(productoId);
        try {
            await carrito.removeItem(productoId);
            toast.success(`"${nombreProducto}" eliminado del carrito`);
            await cargarCarrito();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'No se pudo eliminar el producto');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleVaciarCarrito = async () => {
        if (clearingCart) return;
        if (!window.confirm('¿Estás seguro de que deseas vaciar todos los productos del carrito?')) {
            return;
        }

        setClearingCart(true);
        try {
            await carrito.vaciar();
            toast.success('El carrito fue vaciado correctamente');
            await cargarCarrito();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'No se pudo vaciar el carrito');
        } finally {
            setClearingCart(false);
        }
    };

    const handleFinalizarWhatsApp = async () => {
        if (!resumen.todos_disponibles) {
            toast.warning('Uno o más productos no se encuentran disponibles. Revisa tu carrito antes de continuar.');
            return;
        }

        if (items.length === 0) {
            toast.warning('Tu carrito está vacío.');
            return;
        }

        // Construir la dirección de entrega
        const direccion = cliente?.direccion_entrega || `${cliente?.nombre} ${cliente?.apellidos}`.trim();
        if (!direccion) {
            toast.warning('Por favor, completá tu dirección de entrega en la sección de Configuración de Perfil antes de continuar.');
            navigate('/perfil?tab=datos');
            return;
        }

        setCheckingOut(true);
        try {
            const response = await pedidos.checkoutWhatsApp(direccion);
            toast.success(response.message || 'Pedido registrado correctamente');

            // Abrir WhatsApp con el enlace generado por el backend
            if (response.whatsapp_url) {
                window.open(response.whatsapp_url, '_blank');
            }

            // Recargar el carrito (ya debería estar vacío)
            await cargarCarrito();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'No se pudo procesar el pedido. Intentá nuevamente.');
        } finally {
            setCheckingOut(false);
        }
    };

    const planesCuotas = calcularPlanesCuotas(resumen.total);

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                <div className="pb-4 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mb-2" />
                        <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
                    </div>
                </div>

                <div className="space-y-4">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="flex gap-4 p-4 border border-gray-100 rounded-xl animate-pulse">
                            <div className="w-24 h-24 bg-gray-200 rounded-lg" />
                            <div className="flex-1 space-y-2.5">
                                <div className="h-4 bg-gray-200 rounded w-1/4" />
                                <div className="h-5 bg-gray-200 rounded w-3/4" />
                                <div className="h-4 bg-gray-100 rounded w-1/3" />
                            </div>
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
                <h3 className="text-lg font-bold text-gray-800">No se pudo cargar el carrito</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto">{error}</p>
                <Button onClick={cargarCarrito} variant="outline" className="mt-2">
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
                        <ShoppingCart className="w-5 h-5 mr-2 text-[#2563EB]" />
                        Mi Carrito de Compras
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Productos seleccionados listos para revisar y coordinar tu pedido por WhatsApp
                    </p>
                </div>

                <EmptyState
                    icon={ShoppingCart}
                    title="Tu carrito está actualmente vacío"
                    description="Agrega armazones, lentes de sol o accesorios desde nuestro catálogo para calcular subtotales, ver opciones de financiación y confirmar tu compra directamente por WhatsApp."
                    actionLabel="Explorar Catálogo"
                    actionPath="/catalog"
                />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                {/* Cabecera */}
                <div className="pb-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3 mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <ShoppingCart className="w-5 h-5 text-[#2563EB]" />
                            Mi Carrito de Compras
                            <Badge variant="secondary" className="bg-blue-50 text-[#2563EB] font-bold">
                                {resumen.cantidad_total} {resumen.cantidad_total === 1 ? 'unidad' : 'unidades'}
                            </Badge>
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Revisa el detalle de tus productos seleccionados y coordina la entrega personalizada por WhatsApp
                        </p>
                    </div>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleVaciarCarrito}
                        disabled={clearingCart || items.length === 0}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 text-xs font-semibold"
                    >
                        <Trash2 className="w-4 h-4 mr-1.5" />
                        Vaciar Carrito
                    </Button>
                </div>

                {/* Grilla Principal: Ítems a la izquierda y Resumen a la derecha */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Lista de productos */}
                    <div className="lg:col-span-7 space-y-4">
                        {items.map((item) => (
                            <div
                                key={item.carrito_item_id}
                                className={`p-4 rounded-xl border transition-all ${
                                    item.disponible
                                        ? 'bg-white border-gray-200 hover:border-gray-300'
                                        : 'bg-red-50/40 border-red-200'
                                }`}
                            >
                                <div className="flex gap-4">
                                    {/* Imagen */}
                                    <Link
                                        to={`/product/${item.producto_id}`}
                                        className="w-24 h-24 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0 group"
                                    >
                                        <img
                                            src={getImageUrl(item.imagen_principal, 'productos')}
                                            alt={item.nombre}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                        />
                                    </Link>

                                    {/* Información */}
                                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                                        {item.marca} • {item.nombre_subcategoria}
                                                    </span>
                                                    <Link to={`/product/${item.producto_id}`}>
                                                        <h3 className="text-base font-bold text-gray-900 hover:text-[#2563EB] transition-colors line-clamp-1">
                                                            {item.nombre}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-xs text-gray-400 font-mono mt-0.5">
                                                        SKU: {item.sku}
                                                    </p>
                                                </div>

                                                <button
                                                    onClick={() => handleEliminarItem(item.producto_id, item.nombre)}
                                                    disabled={updatingId === item.producto_id}
                                                    className="text-gray-400 hover:text-red-500 p-1 rounded-md transition-colors"
                                                    title="Eliminar del carrito"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {!item.disponible && (
                                                <Badge variant="destructive" className="text-xs mt-1">
                                                    Sin stock temporalmente
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Precios y Controles de Cantidad */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-100">
                                            {/* Precios */}
                                            <div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-base font-extrabold text-gray-900">
                                                        {formatCurrency(item.subtotal)}
                                                    </span>
                                                    {item.descuento_unitario > 0 && (
                                                        <span className="text-xs text-gray-400 line-through">
                                                            {formatCurrency(item.subtotal_base)}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {formatCurrency(item.precio_unitario)} c/u
                                                </span>
                                            </div>

                                            {/* Selector de cantidad */}
                                            <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                                                <button
                                                    onClick={() => handleActualizarCantidad(item.producto_id, item.cantidad - 1)}
                                                    disabled={updatingId === item.producto_id || item.cantidad <= 1}
                                                    className="p-1.5 text-gray-600 hover:text-gray-900 disabled:opacity-30 transition-colors"
                                                    title="Disminuir cantidad"
                                                >
                                                    <Minus className="w-3.5 h-3.5" />
                                                </button>
                                                <span className="px-3 text-sm font-bold text-gray-800 min-w-[28px] text-center">
                                                    {item.cantidad}
                                                </span>
                                                <button
                                                    onClick={() => handleActualizarCantidad(item.producto_id, item.cantidad + 1)}
                                                    disabled={updatingId === item.producto_id || !item.disponible}
                                                    className="p-1.5 text-gray-600 hover:text-gray-900 disabled:opacity-30 transition-colors"
                                                    title="Aumentar cantidad"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Resumen de Compra y Opciones de Financiación (Columna derecha) */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-5 space-y-5 sticky top-24">
                            <h3 className="font-bold text-gray-900 text-base pb-3 border-b border-gray-200">
                                Resumen del Pedido
                            </h3>

                            {/* Desglose de totales */}
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal de productos ({resumen.cantidad_total})</span>
                                    <span>{formatCurrency(resumen.subtotal)}</span>
                                </div>

                                {resumen.descuento_total > 0 && (
                                    <div className="flex justify-between text-green-600 font-semibold">
                                        <span>Descuentos en promociones</span>
                                        <span>-{formatCurrency(resumen.descuento_total)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between text-gray-600">
                                    <span>Envío / Entrega</span>
                                    <span className="text-gray-500 italic">A coordinar</span>
                                </div>

                                <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                                    <span className="text-base font-bold text-gray-900">Total Estimado</span>
                                    <span className="text-2xl font-black text-[#2563EB]">
                                        {formatCurrency(resumen.total)}
                                    </span>
                                </div>
                            </div>

                            {/* Opciones de Financiación Orientativas */}
                            <div className="space-y-3 pt-3 border-t border-gray-200">
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide">
                                    <CreditCard className="w-4 h-4 text-[#2563EB]" />
                                    Planes de Financiación Estimativos
                                </div>

                                <div className="space-y-2">
                                    {planesCuotas.map((plan) => (
                                        <label
                                            key={plan.cuotas}
                                            onClick={() => setSelectedCuota(plan.cuotas)}
                                            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                                                selectedCuota === plan.cuotas
                                                    ? 'bg-blue-50/80 border-[#2563EB] text-blue-900 font-semibold'
                                                    : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="plan_cuotas"
                                                    checked={selectedCuota === plan.cuotas}
                                                    onChange={() => setSelectedCuota(plan.cuotas)}
                                                    className="text-[#2563EB] focus:ring-[#2563EB]"
                                                />
                                                <span>{plan.descripcion}</span>
                                            </div>
                                            <span className="font-bold text-gray-900">
                                                {plan.cuotas > 1
                                                    ? `${plan.cuotas}x ${formatCurrency(plan.montoCuota)}`
                                                    : formatCurrency(plan.montoCuota)}
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                <p className="text-[11px] text-gray-400 italic leading-relaxed pt-1">
                                    * {CUOTAS_DISCLAIMER}
                                </p>
                            </div>

                            {/* Botones de acción */}
                            <div className="space-y-2.5 pt-2">
                                <Button
                                    onClick={handleFinalizarWhatsApp}
                                    disabled={!resumen.todos_disponibles || checkingOut || items.length === 0}
                                    className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm py-5 gap-2 shadow-sm"
                                >
                                    {checkingOut ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <MessageCircle className="w-5 h-5" />
                                    )}
                                    {checkingOut ? 'Procesando Pedido...' : 'Coordinar Pedido por WhatsApp'}
                                </Button>

                                <Link to="/catalog" className="block w-full">
                                    <Button variant="outline" className="w-full text-xs font-semibold">
                                        Continuar Comprando
                                    </Button>
                                </Link>
                            </div>

                            {/* Garantía y Confianza */}
                            <div className="pt-3 border-t border-gray-200/60 flex items-center justify-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-1.5">
                                    <ShieldCheck className="w-4 h-4 text-green-600" />
                                    <span>Garantía Oficial Óptica</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Store className="w-4 h-4 text-[#2563EB]" />
                                    <span>Retiro en Local o Envío</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
