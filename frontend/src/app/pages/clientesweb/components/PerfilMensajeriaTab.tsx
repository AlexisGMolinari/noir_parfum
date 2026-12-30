import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
    MessageSquare,
    Send,
    ChevronLeft,
    Clock,
    CheckCircle,
    Archive,
    Plus,
    X,
} from 'lucide-react';
import { EmptyState } from './EmptyState';
import { mensajeria } from '../../../../services/api';
import { Conversacion, MensajeRespuesta } from '../../../../data';
import { toast } from 'sonner';

const statusLabels: Record<string, string> = {
    abierta: 'Abierta',
    respondida: 'Respondida',
    cerrada: 'Cerrada',
};

const statusStyles: Record<string, string> = {
    abierta: 'bg-blue-50 text-blue-700 border-blue-200',
    respondida: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cerrada: 'bg-slate-100 text-slate-600 border-slate-200',
};

const formatMessageTime = (dateStr: string): string => {
    try {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    } catch {
        return '';
    }
};

const formatDate = (dateStr: string): string => {
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoy';
        if (diffDays === 1) return 'Ayer';
        if (diffDays < 7) return `${diffDays} días`;
        return date.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
    } catch {
        return '';
    }
};

export const PerfilMensajeriaTab: React.FC = () => {
    const [searchParams] = useSearchParams();
    const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
    const [selectedConversacion, setSelectedConversacion] = useState<Conversacion | null>(null);
    const [mensaje, setMensaje] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [showNewForm, setShowNewForm] = useState(false);
    const [nuevoAsunto, setNuevoAsunto] = useState('');
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const [creating, setCreating] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const loadConversaciones = useCallback(async () => {
        try {
            const data = await mensajeria.getConversaciones();
            setConversaciones(data);
        } catch {
            toast.error('No se pudieron cargar las conversaciones');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadConversaciones();
    }, [loadConversaciones]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [selectedConversacion?.mensajes]);

    const handleSelectConversacion = async (conv: Conversacion) => {
        try {
            const data = await mensajeria.getConversacion(conv.id);
            setSelectedConversacion(data);
            inputRef.current?.focus();
        } catch {
            toast.error('No se pudo cargar la conversación');
        }
    };

    // Si la URL contiene un ID de conversación (ej: desde notificación), abrir automáticamente
    useEffect(() => {
        const conversacionId = searchParams.get('conversacion');
        if (conversacionId && conversaciones.length > 0) {
            const convId = parseInt(conversacionId, 10);
            if (!isNaN(convId)) {
                // Buscar en la lista ya cargada
                const found = conversaciones.find(c => c.id === convId);
                if (found) {
                    handleSelectConversacion(found);
                    return;
                }
                // Si no está en la lista, cargarla directamente desde el API
                (async () => {
                    try {
                        const data = await mensajeria.getConversacion(convId);
                        setSelectedConversacion(data);
                        inputRef.current?.focus();
                    } catch {
                        toast.error('No se pudo cargar la conversación');
                    }
                })();
            }
        }
    }, [searchParams, conversaciones]);

    const handleSendMessage = async () => {
        if (!selectedConversacion || !mensaje.trim() || sending) return;

        setSending(true);
        try {
            await mensajeria.enviarMensaje(selectedConversacion.id, mensaje.trim());
            setMensaje('');
            // Recargar la conversación
            const data = await mensajeria.getConversacion(selectedConversacion.id);
            setSelectedConversacion(data);
            // Recargar la lista
            await loadConversaciones();
            toast.success('Mensaje enviado');
        } catch {
            toast.error('No se pudo enviar el mensaje');
        } finally {
            setSending(false);
        }
    };

    const handleCreateConversacion = async () => {
        if (!nuevoAsunto.trim() || !nuevoMensaje.trim() || creating) return;

        setCreating(true);
        try {
            const result = await mensajeria.crearConversacion({
                asunto: nuevoAsunto.trim(),
                mensaje: nuevoMensaje.trim(),
            });
            setNuevoAsunto('');
            setNuevoMensaje('');
            setShowNewForm(false);
            await loadConversaciones();
            toast.success('Consulta creada exitosamente');
            // Abrir la nueva conversación
            const nuevaConv = conversaciones.find(c => c.id === result.conversacion_id);
            if (nuevaConv) {
                handleSelectConversacion(nuevaConv);
            }
        } catch {
            toast.error('No se pudo crear la consulta');
        } finally {
            setCreating(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const activeCount = conversaciones.filter(c => c.estado !== 'cerrada').length;

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="animate-pulse space-y-4">
                        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-20 bg-gray-100 rounded"></div>
                        <div className="h-20 bg-gray-100 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                            <MessageSquare className="w-5 h-5 mr-2 text-[#2563EB]" />
                            Mis Consultas y Respuestas
                            {activeCount > 0 && (
                                <span className="ml-2 inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                    {activeCount} activa{activeCount !== 1 ? 's' : ''}
                                </span>
                            )}
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Canal directo de mensajería interna con el equipo de Óptica Antúnez
                        </p>
                    </div>
                    <button
                        onClick={() => setShowNewForm(true)}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Nueva Consulta
                    </button>
                </div>

                {conversaciones.length === 0 ? (
                    <EmptyState
                        icon={MessageSquare}
                        title="No tenés conversaciones activas"
                        description="¿Tenés dudas sobre cristales, graduaciones, tratamientos o disponibilidad de un armazón? Podés iniciar una consulta directamente desde la ficha de cualquier producto."
                        actionLabel="Ver Catálogo de Productos"
                        actionPath="/catalog"
                    />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        {/* Lista de conversaciones */}
                        <div className={`lg:col-span-2 ${selectedConversacion ? 'hidden lg:block' : ''}`}>
                            <div className="space-y-2">
                                {conversaciones.map((conv) => (
                                    <button
                                        key={conv.id}
                                        onClick={() => handleSelectConversacion(conv)}
                                        className={`w-full text-left p-4 rounded-lg border transition-all hover:shadow-md ${
                                            selectedConversacion?.id === conv.id
                                                ? 'border-[#2563EB] bg-blue-50'
                                                : 'border-gray-100 hover:border-gray-200'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-semibold text-gray-900 truncate">
                                                        {conv.asunto}
                                                    </p>
                                                    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded-full ${
                                                        statusStyles[conv.estado] || statusStyles['abierta']
                                                    }`}>
                                                        {statusLabels[conv.estado] || conv.estado}
                                                    </span>
                                                </div>
                                                {conv.producto_nombre && (
                                                    <p className="text-xs text-gray-500 mt-1 truncate">
                                                        📦 {conv.producto_nombre}
                                                    </p>
                                                )}
                                                <p className="text-xs text-gray-400 mt-1 line-clamp-1">
                                                    {conv.ultimo_mensaje || 'Sin mensajes'}
                                                </p>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-xs text-gray-400">
                                                    {formatDate(conv.fecha_actualizacion || conv.fecha_creacion)}
                                                </p>
                                                {conv.no_leidos > 0 && (
                                                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-[#2563EB] rounded-full mt-1">
                                                        {conv.no_leidos}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Panel de chat */}
                        <div className={`lg:col-span-3 ${!selectedConversacion ? 'hidden lg:flex' : 'flex'}`}>
                            {selectedConversacion ? (
                                <div className="flex flex-col h-full w-full">
                                    {/* Header del chat */}
                                    <div className="flex items-center gap-3 p-4 border-b border-gray-100">
                                        <button
                                            onClick={() => setSelectedConversacion(null)}
                                            className="lg:hidden p-1 rounded hover:bg-gray-100"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                                                {selectedConversacion.asunto}
                                            </h3>
                                            {selectedConversacion.producto_nombre && (
                                                <p className="text-xs text-gray-500 truncate">
                                                    📦 {selectedConversacion.producto_nombre}
                                                </p>
                                            )}
                                        </div>
                                        <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded-full ${
                                            statusStyles[selectedConversacion.estado] || statusStyles['abierta']
                                        }`}>
                                            {statusLabels[selectedConversacion.estado] || selectedConversacion.estado}
                                        </span>
                                    </div>

                                    {/* Mensajes */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '400px' }}>
                                        {selectedConversacion.mensajes && selectedConversacion.mensajes.length > 0 ? (
                                            selectedConversacion.mensajes.map((msg: MensajeRespuesta) => (
                                                <div
                                                    key={msg.id}
                                                    className={`flex ${msg.emisor_tipo === 'cliente' ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${
                                                            msg.emisor_tipo === 'cliente'
                                                                ? 'bg-[#2563EB] text-white rounded-br-md'
                                                                : 'bg-gray-100 text-gray-900 rounded-bl-md'
                                                        }`}
                                                    >
                                                        {msg.emisor_tipo === 'admin' && (
                                                            <p className="text-xs font-medium text-gray-500 mb-1">
                                                                Administración
                                                            </p>
                                                        )}
                                                        <p className="text-sm whitespace-pre-wrap">{msg.mensaje}</p>
                                                        <p className={`text-xs mt-1 ${
                                                            msg.emisor_tipo === 'cliente' ? 'text-blue-100' : 'text-gray-400'
                                                        }`}>
                                                            {formatMessageTime(msg.fecha_envio)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center text-gray-400 py-8">
                                                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                                <p className="text-sm">No hay mensajes aún</p>
                                            </div>
                                        )}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Input de mensaje */}
                                    <div className="p-4 border-t border-gray-100">
                                        <div className="flex gap-2">
                                            <textarea
                                                ref={inputRef}
                                                value={mensaje}
                                                onChange={(e) => setMensaje(e.target.value)}
                                                onKeyDown={handleKeyDown}
                                                placeholder="Escribí tu mensaje..."
                                                rows={2}
                                                className="flex-1 resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                                            />
                                            <button
                                                onClick={handleSendMessage}
                                                disabled={!mensaje.trim() || sending}
                                                className="self-end inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                {sending ? (
                                                    <Clock className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Send className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1.5">
                                            Presioná Enter para enviar, Shift+Enter para nueva línea
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="hidden lg:flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
                                    <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
                                    <p className="text-sm font-medium">Seleccioná una conversación</p>
                                    <p className="text-xs mt-1">o creá una nueva consulta</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal para crear nueva consulta */}
            {showNewForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Nueva Consulta</h3>
                            <button
                                onClick={() => setShowNewForm(false)}
                                className="p-1 rounded hover:bg-gray-100"
                            >
                                <X className="w-5 h-5 text-gray-400" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Asunto *
                                </label>
                                <input
                                    type="text"
                                    value={nuevoAsunto}
                                    onChange={(e) => setNuevoAsunto(e.target.value)}
                                    placeholder="Ej: Consulta sobre cristales progresivos"
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Mensaje *
                                </label>
                                <textarea
                                    value={nuevoMensaje}
                                    onChange={(e) => setNuevoMensaje(e.target.value)}
                                    placeholder="Describí tu consulta con detalle..."
                                    rows={4}
                                    className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                                />
                            </div>
                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => setShowNewForm(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleCreateConversacion}
                                    disabled={!nuevoAsunto.trim() || !nuevoMensaje.trim() || creating}
                                    className="px-4 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {creating ? 'Creando...' : 'Enviar Consulta'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
