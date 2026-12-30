import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import {
    Bell, BellOff, Tag, MessageSquare, Package, Megaphone,
    CheckCheck, ExternalLink, ChevronRight
} from 'lucide-react';
import { EmptyState } from './EmptyState';
import { notificaciones, isClienteAuthenticated } from '../../../../services/api';
import { NotificacionCliente } from '../../../../data';
import { toast } from 'sonner';
import { navigateFromNotification } from '../../../utils/notificationNavigation';

const TIPO_CONFIG: Record<string, { icon: React.ElementType; color: string; bgColor: string; label: string }> = {
    descuento_favorito: {
        icon: Tag,
        color: 'text-green-700',
        bgColor: 'bg-green-100',
        label: 'Descuento en Favorito'
    },
    respuesta_consulta: {
        icon: MessageSquare,
        color: 'text-blue-700',
        bgColor: 'bg-blue-100',
        label: 'Respuesta a Consulta'
    },
    estado_pedido: {
        icon: Package,
        color: 'text-purple-700',
        bgColor: 'bg-purple-100',
        label: 'Estado de Pedido'
    },
    promocion: {
        icon: Megaphone,
        color: 'text-orange-700',
        bgColor: 'bg-orange-100',
        label: 'Promoción'
    }
};

function formatearFechaRelativa(fechaStr: string): string {
    try {
        const fecha = new Date(fechaStr);
        const ahora = new Date();
        const diffMs = ahora.getTime() - fecha.getTime();
        const diffMin = Math.floor(diffMs / 60000);
        const diffHr = Math.floor(diffMs / 3600000);
        const diffDias = Math.floor(diffMs / 86400000);

        if (diffMin < 1) return 'Justo ahora';
        if (diffMin < 60) return `Hace ${diffMin} min`;
        if (diffHr < 24) return `Hace ${diffHr}h`;
        if (diffDias < 7) return `Hace ${diffDias} días`;
        return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
        return fechaStr;
    }
}

export const PerfilNotificacionesTab: React.FC = () => {
    const navigate = useNavigate();
    const [notificacionesList, setNotificacionesList] = useState<NotificacionCliente[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState<string>('todas');
    const [unreadCount, setUnreadCount] = useState(0);

    const cargarNotificaciones = useCallback(async () => {
        if (!isClienteAuthenticated()) {
            setLoading(false);
            return;
        }
        try {
            const [data, countData] = await Promise.all([
                notificaciones.getAll(),
                notificaciones.getNoLeidasCount()
            ]);
            setNotificacionesList(Array.isArray(data) ? data : []);
            setUnreadCount(countData?.count || 0);
        } catch (error) {
            console.error('Error al cargar notificaciones:', error);
            toast.error('No se pudieron cargar las notificaciones');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        cargarNotificaciones();
    }, [cargarNotificaciones]);

    useEffect(() => {
        const handleUpdated = () => {
            cargarNotificaciones();
        };
        window.addEventListener('notifications-updated', handleUpdated);
        return () => {
            window.removeEventListener('notifications-updated', handleUpdated);
        };
    }, [cargarNotificaciones]);

    const handleMarcarComoLeida = async (id: number) => {
        try {
            await notificaciones.marcarComoLeida(id);
            setNotificacionesList(prev =>
                prev.map(n => n.id === id ? { ...n, leida: 1 } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error al marcar como leída:', error);
        }
    };

    const handleMarcarTodasComoLeidas = async () => {
        try {
            await notificaciones.marcarTodasComoLeidas();
            setNotificacionesList(prev => prev.map(n => ({ ...n, leida: 1 })));
            setUnreadCount(0);
            toast.success('Todas las notificaciones marcadas como leídas');
        } catch (error) {
            console.error('Error al marcar todas como leídas:', error);
            toast.error('No se pudieron marcar las notificaciones');
        }
    };

    const handleNotificacionClick = (notificacion: NotificacionCliente) => {
        if (notificacion.leida === 0) {
            handleMarcarComoLeida(notificacion.id);
        }
        navigateFromNotification(notificacion, navigate);
    };

    const notificacionesFiltradas = filtro === 'todas'
        ? notificacionesList
        : notificacionesList.filter(n => n.tipo === filtro);

    const filtrosDisponibles = [
        { key: 'todas', label: 'Todas', count: notificacionesList.length },
        { key: 'respuesta_consulta', label: 'Consultas', count: notificacionesList.filter(n => n.tipo === 'respuesta_consulta').length },
        { key: 'estado_pedido', label: 'Pedidos', count: notificacionesList.filter(n => n.tipo === 'estado_pedido').length },
        { key: 'descuento_favorito', label: 'Descuentos', count: notificacionesList.filter(n => n.tipo === 'descuento_favorito').length },
        { key: 'promocion', label: 'Promociones', count: notificacionesList.filter(n => n.tipo === 'promocion').length }
    ];

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                {/* Header */}
                <div className="pb-4 border-b border-gray-100 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                <Bell className="w-5 h-5 mr-2 text-[#2563EB]" />
                                Centro de Notificaciones
                            </h2>
                            <p className="text-sm text-gray-500 mt-0.5">
                                Avisos de bajas de precio en favoritos, respuestas a tus consultas y estados de compras
                            </p>
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarcarTodasComoLeidas}
                                className="text-sm text-[#2563EB] hover:text-[#1d4ed8] flex items-center gap-1 cursor-pointer"
                            >
                                <CheckCheck className="w-4 h-4" />
                                Marcar todas como leídas
                            </button>
                        )}
                    </div>
                </div>

                {/* Filtros */}
                {notificacionesList.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                        {filtrosDisponibles.map(f => (
                            <button
                                key={f.key}
                                onClick={() => setFiltro(f.key)}
                                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                                    filtro === f.key
                                        ? 'bg-[#2563EB] text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {f.label}
                                {f.count > 0 && (
                                    <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                                        filtro === f.key ? 'bg-white/20' : 'bg-gray-300 text-gray-700'
                                    }`}>
                                        {f.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="animate-pulse flex items-start gap-4 p-4 rounded-lg border border-gray-100">
                                <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!loading && notificacionesList.length === 0 && (
                    <EmptyState
                        icon={BellOff}
                        title="No tenés notificaciones aún"
                        description="Te avisaremos en cuanto haya respuestas a tus consultas, cambios de estado en tus pedidos o promociones especiales en los productos que guardaste en favoritos."
                        actionLabel="Explorar Catálogo"
                        actionPath="/catalog"
                    />
                )}

                {/* Filtered Empty State */}
                {!loading && notificacionesList.length > 0 && notificacionesFiltradas.length === 0 && (
                    <div className="text-center py-12">
                        <BellOff className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No hay notificaciones en esta categoría</p>
                        <button
                            onClick={() => setFiltro('todas')}
                            className="mt-3 text-sm text-[#2563EB] hover:text-[#1d4ed8] cursor-pointer"
                        >
                            Ver todas las notificaciones
                        </button>
                    </div>
                )}

                {/* Lista de Notificaciones */}
                {!loading && notificacionesFiltradas.length > 0 && (
                    <div className="space-y-3">
                        {notificacionesFiltradas.map(notif => {
                            const config = TIPO_CONFIG[notif.tipo] || TIPO_CONFIG.promocion;
                            const IconComp = config.icon;
                            const esNueva = notif.leida === 0;

                            return (
                                <div
                                    key={notif.id}
                                    onClick={() => handleNotificacionClick(notif)}
                                    className={`group flex items-start gap-4 p-4 rounded-lg border transition-all cursor-pointer ${
                                        esNueva
                                            ? 'border-blue-200 bg-blue-50/50 hover:bg-blue-50'
                                            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                                    }`}
                                >
                                    {/* Icono del tipo */}
                                    <div className={`w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
                                        <IconComp className={`w-5 h-5 ${config.color}`} />
                                    </div>

                                    {/* Contenido */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            {esNueva && (
                                                <span className="w-2 h-2 bg-[#2563EB] rounded-full flex-shrink-0" />
                                            )}
                                            <span className={`text-xs font-medium ${config.color}`}>
                                                {config.label}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                · {formatearFechaRelativa(notif.fecha_creacion)}
                                            </span>
                                        </div>
                                        <h4 className="text-sm font-semibold text-gray-800">
                                            {notif.titulo}
                                        </h4>
                                        <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">
                                            {notif.mensaje}
                                        </p>
                                    </div>

                                    {/* Acción */}
                                    {notif.enlace ? (
                                        <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-[#2563EB] flex-shrink-0 mt-1 transition-colors" />
                                    ) : (
                                        <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Badge de no leídas */}
                {unreadCount > 0 && notificacionesList.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                        <p className="text-sm text-gray-500">
                            <span className="font-semibold text-[#2563EB]">{unreadCount}</span> notificación{unreadCount !== 1 ? 'es' : ''} sin leer
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};
