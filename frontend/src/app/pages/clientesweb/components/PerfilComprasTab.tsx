import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
    ShoppingBag,
    Package,
    Truck,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronRight,
    RefreshCw,
    AlertCircle,
    MapPin,
    Calendar,
    Receipt,
    User,
} from 'lucide-react';
import { pedidos, isClienteAuthenticated, getClienteActual, clientesWeb } from '../../../../services/api';
import type { Pedido, PedidoItem, PedidoEstadoTimeline, DireccionEnvio, ClienteActual } from '../../../../data';
import { EmptyState } from './EmptyState';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { formatCurrency } from '../../../utils/cuotasUtils';
import { toast } from 'sonner';

const ESTADO_ICON: Record<string, React.ElementType> = {
    'Iniciado': Clock,
    'En Preparacion': Package,
    'Enviado': Truck,
    'Entregado': CheckCircle2,
    'Cancelado': XCircle,
};

function parseDate(dateStr: string): Date | null {
    if (!dateStr) return null;
    // El backend devuelve fechas en formato "Y-m-d H:i:s" (ej: "2026-08-18 19:54:40")
    // Reemplazamos el espacio por "T" para que Date() lo interprete correctamente
    const normalized = dateStr.replace(' ', 'T') + 'Z';
    const d = new Date(normalized);
    if (isNaN(d.getTime())) {
        // Fallback: intentar sin el sufijo Z
        const d2 = new Date(dateStr);
        if (!isNaN(d2.getTime())) return d2;
        return null;
    }
    return d;
}

function formatDate(dateStr: string): string {
    const d = parseDate(dateStr);
    if (!d) return dateStr;
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr: string): string {
    const d = parseDate(dateStr);
    if (!d) return dateStr;
    return d.toLocaleDateString('es-AR', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
}

// Modal de detalle del pedido
const PedidoDetalleModal: React.FC<{
    pedido: Pedido;
    onClose: () => void;
}> = ({ pedido, onClose }) => {
    const estados = pedido.estados_timeline || [];
    const estadoActualId = pedido.pedido_estado_id;

    const [cliente, setCliente] = useState<ClienteActual | null>(null);
    const [direccionPrincipal, setDireccionPrincipal] = useState<DireccionEnvio | null>(null);

    useEffect(() => {
        let cancelled = false;
        const loadData = async () => {
            try {
                const [cl, dirs] = await Promise.all([
                    getClienteActual().catch(() => null),
                    clientesWeb.getDirecciones().catch(() => []),
                ]);
                if (!cancelled) {
                    setCliente(cl);
                    // Buscar la dirección marcada como principal
                    const principal = Array.isArray(dirs)
                        ? (dirs.find((d: DireccionEnvio) => d.es_principal === 1 && d.activo === 1) || null)
                        : null;
                    setDireccionPrincipal(principal);
                }
            } catch {
                // Silenciar errores, mostrar datos disponibles
            }
        };
        loadData();
        return () => { cancelled = true; };
    }, []);

    // Construir la dirección formateada desde la dirección principal
    const direccionFormateada = (): string => {
        if (direccionPrincipal) {
            const partes: string[] = [];
            if (direccionPrincipal.calle) partes.push(direccionPrincipal.calle);
            if (direccionPrincipal.depto) partes.push(direccionPrincipal.depto);
            if (direccionPrincipal.entre_calles) partes.push(`(entre ${direccionPrincipal.entre_calles})`);
            if (direccionPrincipal.descripcion) partes.push(direccionPrincipal.descripcion);
            return partes.join(', ');
        }
        // Fallback: usar la dirección guardada en el pedido
        return pedido.direccion_entrega || '';
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div
                className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Cabecera */}
                <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex items-center justify-between rounded-t-2xl z-10">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Detalle del Pedido
                        </h2>
                        <p className="text-sm text-gray-500 font-mono">
                            #{pedido.tracking_code}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <XCircle className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                <div className="p-5 space-y-6">
                    {/* Timeline de estados */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
                            Seguimiento del Pedido
                        </h3>
                        <div className="flex items-center gap-1 overflow-x-auto pb-2">
                            {estados.map((estado, idx) => {
                                const isCompleted = estado.id < estadoActualId;
                                const isCurrent = estado.id === estadoActualId;
                                const Icon = ESTADO_ICON[estado.nombre] || Package;

                                return (
                                    <React.Fragment key={estado.id}>
                                        <div className="flex flex-col items-center min-w-[80px]">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                                                    isCurrent
                                                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] shadow-sm'
                                                        : isCompleted
                                                            ? 'border-green-500 bg-green-50 text-green-600'
                                                            : 'border-gray-200 bg-gray-50 text-gray-300'
                                                }`}
                                            >
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <span
                                                className={`text-[11px] font-semibold mt-1.5 text-center leading-tight ${
                                                    isCurrent ? 'text-[#2563EB]' : isCompleted ? 'text-green-600' : 'text-gray-400'
                                                }`}
                                            >
                                                {estado.nombre}
                                            </span>
                                        </div>
                                        {idx < estados.length - 1 && (
                                            <div
                                                className={`flex-1 h-0.5 min-w-[20px] mt-[-20px] ${
                                                    isCompleted ? 'bg-green-400' : 'bg-gray-200'
                                                }`}
                                            />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>

                    {/* Información general */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>Fecha: <strong>{formatDateTime(pedido.fecha_creacion)}</strong></span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <Receipt className="w-4 h-4 text-gray-400" />
                            <span>Pago: <strong>{pedido.metodo_pago}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                            {pedido.pagado ? (
                                <Badge variant="secondary" className="bg-green-50 text-green-700 text-xs">
                                    Pagado
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="bg-amber-50 text-amber-700 text-xs">
                                    Pendiente de pago
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Nombre del cliente */}
                    {cliente && (
                        <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 text-sm mb-1">
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="font-bold text-gray-700">Cliente</span>
                            </div>
                            <p className="text-sm text-gray-900 font-semibold">
                                {cliente.nombre} {cliente.apellidos}
                            </p>
                        </div>
                    )}

                    {/* Dirección de entrega */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-sm mb-1">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="font-bold text-gray-700">Dirección de Entrega</span>
                        </div>
                        <p className="text-sm text-gray-900">
                            {direccionFormateada() || pedido.direccion_entrega || 'Sin dirección registrada'}
                        </p>
                    </div>

                    {/* Productos */}
                    {pedido.items && pedido.items.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
                                Productos Comprados
                            </h3>
                            <div className="space-y-2">
                                {pedido.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 truncate">
                                                {item.nombre_producto}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                SKU: {item.sku} • {item.cantidad} unidad{item.cantidad > 1 ? 'ades' : ''}
                                            </p>
                                        </div>
                                        <div className="text-right ml-3">
                                            <p className="text-sm font-bold text-gray-900">
                                                {formatCurrency(item.subtotal)}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {formatCurrency(item.precio_unitario)} c/u
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Totales */}
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span>{formatCurrency(pedido.subtotal)}</span>
                        </div>
                        {pedido.descuento > 0 && (
                            <div className="flex justify-between text-green-600 font-semibold">
                                <span>Descuento</span>
                                <span>-{formatCurrency(pedido.descuento)}</span>
                            </div>
                        )}
                        {pedido.costo_envio > 0 && (
                            <div className="flex justify-between text-gray-600">
                                <span>Envío</span>
                                <span>{formatCurrency(pedido.costo_envio)}</span>
                            </div>
                        )}
                        <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline">
                            <span className="text-base font-bold text-gray-900">Total</span>
                            <span className="text-xl font-black text-[#2563EB]">
                                {formatCurrency(pedido.total)}
                            </span>
                        </div>
                    </div>

                    {/* Observaciones */}
                    {pedido.observaciones && (
                        <div className="text-sm">
                            <span className="font-semibold text-gray-700">Observaciones:</span>
                            <p className="text-gray-600 mt-1 italic">{pedido.observaciones}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const PerfilComprasTab: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [pedidosList, setPedidosList] = useState<Pedido[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);

    const cargarPedidos = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await pedidos.getMisPedidos();
            if (Array.isArray(data)) {
                setPedidosList(data);
            } else {
                setPedidosList([]);
            }
        } catch (err: any) {
            console.error('Error al cargar pedidos:', err);
            setError(err?.response?.data?.message || 'No se pudo cargar el historial de compras.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarPedidos();
    }, [cargarPedidos]);

    // Si la URL contiene un ID de pedido (ej: desde notificación), abrir el detalle
    useEffect(() => {
        const pedidoId = searchParams.get('pedido');
        if (pedidoId && pedidosList.length > 0) {
            const pedId = parseInt(pedidoId, 10);
            if (!isNaN(pedId)) {
                const found = pedidosList.find(p => p.id === pedId);
                if (found) {
                    handleVerDetalle(found);
                    return;
                }
                // Si no está en la lista, cargarlo directamente
                (async () => {
                    try {
                        const data = await pedidos.getPedidoDetalle(pedId);
                        if (data) {
                            setSelectedPedido(data);
                        }
                    } catch {
                        toast.error('No se pudo cargar el detalle del pedido');
                    }
                })();
            }
        }
    }, [searchParams, pedidosList]);

    const handleVerDetalle = async (pedido: Pedido) => {
        try {
            const data = await pedidos.getPedidoDetalle(pedido.id);
            if (data) {
                setSelectedPedido(data);
            }
        } catch {
            toast.error('No se pudo cargar el detalle del pedido');
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                <div className="pb-4 border-b border-gray-100">
                    <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mb-2" />
                    <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
                </div>
                <div className="space-y-4">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="p-4 border border-gray-100 rounded-xl animate-pulse">
                            <div className="flex justify-between">
                                <div className="space-y-2">
                                    <div className="h-4 w-32 bg-gray-200 rounded" />
                                    <div className="h-3 w-48 bg-gray-100 rounded" />
                                </div>
                                <div className="h-8 w-24 bg-gray-200 rounded" />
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
                <h3 className="text-lg font-bold text-gray-800">No se pudo cargar el historial</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto">{error}</p>
                <Button onClick={cargarPedidos} variant="outline" className="mt-2">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reintentar
                </Button>
            </div>
        );
    }

    if (pedidosList.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="pb-4 border-b border-gray-100 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                        <ShoppingBag className="w-5 h-5 mr-2 text-[#2563EB]" />
                        Historial de Compras y Pedidos
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Consulta el estado, detalle y seguimiento de todos tus pedidos realizados
                    </p>
                </div>

                <EmptyState
                    icon={ShoppingBag}
                    title="Aún no has realizado ninguna compra"
                    description="Cuando confirmes un pedido en la tienda, podrás ver aquí el desglose de productos, los precios congelados y realizar el seguimiento en tiempo real."
                    actionLabel="Explorar Catálogo de Productos"
                    actionPath="/catalog"
                />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="pb-4 border-b border-gray-100 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-[#2563EB]" />
                        Historial de Compras y Pedidos
                        <Badge variant="secondary" className="bg-blue-50 text-[#2563EB] font-bold">
                            {pedidosList.length} {pedidosList.length === 1 ? 'pedido' : 'pedidos'}
                        </Badge>
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Consulta el estado, detalle y seguimiento de todos tus pedidos realizados
                    </p>
                </div>

                <div className="space-y-3">
                    {pedidosList.map((pedido) => {
                        const EstadoIcon = ESTADO_ICON[pedido.estado_nombre] || Package;
                        return (
                            <div
                                key={pedido.id}
                                className="group p-4 border border-gray-200 rounded-xl hover:border-[#2563EB]/30 hover:shadow-sm transition-all cursor-pointer"
                                onClick={() => handleVerDetalle(pedido)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        {/* Estado */}
                                        <div
                                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                                            style={{
                                                backgroundColor: (pedido.estado_color || '#2563EB') + '15',
                                                color: pedido.estado_color || '#2563EB',
                                            }}
                                        >
                                            <EstadoIcon className="w-5 h-5" />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold text-gray-900">
                                                    #{pedido.tracking_code}
                                                </span>
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs font-semibold"
                                                    style={{
                                                        backgroundColor: (pedido.estado_color || '#2563EB') + '15',
                                                        color: pedido.estado_color || '#2563EB',
                                                    }}
                                                >
                                                    {pedido.estado_nombre}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatDate(pedido.fecha_creacion)}
                                                </span>
                                                <span>•</span>
                                                <span className="truncate">
                                                    {pedido.direccion_entrega}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Total y flecha */}
                                    <div className="flex items-center gap-3 ml-4">
                                        <div className="text-right">
                                            <p className="text-base font-bold text-gray-900">
                                                {formatCurrency(pedido.total)}
                                            </p>
                                            {pedido.pagado ? (
                                                <Badge variant="secondary" className="bg-green-50 text-green-700 text-[10px] mt-0.5">
                                                    Pagado
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="bg-amber-50 text-amber-700 text-[10px] mt-0.5">
                                                    Pendiente
                                                </Badge>
                                            )}
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#2563EB] transition-colors" />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Modal de detalle */}
            {selectedPedido && (
                <PedidoDetalleModal
                    pedido={selectedPedido}
                    onClose={() => setSelectedPedido(null)}
                />
            )}
        </div>
    );
};
