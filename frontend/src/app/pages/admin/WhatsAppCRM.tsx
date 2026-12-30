import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { Textarea } from '../../components/ui/textarea';
import {
  Clock,
  CheckCircle,
  Phone,
  UserRound,
  Search,
  Send,
  ExternalLink,
  Package,
  MessageSquare,
  Archive,
} from 'lucide-react';
import { adminMensajeria } from '../../../services/api';
import { Conversacion, MensajeRespuesta } from '../../../data';
import { toast } from 'sonner';

type ConversationStatus = 'abierta' | 'respondida' | 'cerrada';

const statusLabels: Record<ConversationStatus, string> = {
  abierta: 'Abierta',
  respondida: 'Respondida',
  cerrada: 'Cerrada',
};

const statusStyles: Record<ConversationStatus, string> = {
  abierta: 'bg-amber-50 text-amber-700 border-amber-200',
  respondida: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cerrada: 'bg-slate-100 text-slate-600 border-slate-200',
};

const statusApiMap: Record<string, ConversationStatus> = {
  pending: 'abierta',
  responded: 'respondida',
  closed: 'cerrada',
};

const statusUiMap: Record<ConversationStatus, string> = {
  abierta: 'pending',
  respondida: 'responded',
  cerrada: 'closed',
};

const initials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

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

export function WhatsAppCRM() {
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [selectedConversacion, setSelectedConversacion] = useState<Conversacion | null>(null);
  const [response, setResponse] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<string>('pending');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversaciones = useCallback(async () => {
    try {
      const estadoApi = statusApiMap[filtro] || undefined;
      const data = await adminMensajeria.getConversaciones(estadoApi, busqueda.trim() || undefined);
      setConversaciones(data);
    } catch {
      toast.error('No se pudieron cargar las conversaciones');
    } finally {
      setLoading(false);
    }
  }, [filtro, busqueda]);

  useEffect(() => {
    loadConversaciones();
  }, [loadConversaciones]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConversacion?.mensajes]);

  const pendingQueries = conversaciones.filter((c) => c.estado === 'abierta');
  const respondedQueries = conversaciones.filter((c) => c.estado === 'respondida');
  const closedQueries = conversaciones.filter((c) => c.estado === 'cerrada');

  const handleSelectConversacion = async (conv: Conversacion) => {
    try {
      const data = await adminMensajeria.getConversacion(conv.id);
      setSelectedConversacion(data);
      setResponse('');
    } catch {
      toast.error('No se pudo cargar la conversación');
    }
  };

  const updateStatus = async (status: ConversationStatus) => {
    if (!selectedConversacion) return;

    try {
      await adminMensajeria.cambiarEstado(selectedConversacion.id, status);
      // Recargar
      const data = await adminMensajeria.getConversacion(selectedConversacion.id);
      setSelectedConversacion(data);
      await loadConversaciones();
      toast.success(
          status === 'respondida'
              ? 'Consulta marcada como respondida.'
              : status === 'cerrada'
                  ? 'Consulta cerrada correctamente.'
                  : 'Consulta reabierta.'
      );
    } catch {
      toast.error('No se pudo actualizar el estado');
    }
  };

  const handleSendResponse = async () => {
    if (!selectedConversacion) return;

    if (!response.trim()) {
      toast.error('Escribí una respuesta antes de continuar.');
      return;
    }

    setSending(true);
    try {
      await adminMensajeria.responder(selectedConversacion.id, response.trim());
      setResponse('');
      // Recargar la conversación
      const data = await adminMensajeria.getConversacion(selectedConversacion.id);
      setSelectedConversacion(data);
      await loadConversaciones();
      toast.success('Respuesta enviada correctamente');
    } catch {
      toast.error('No se pudo enviar la respuesta');
    } finally {
      setSending(false);
    }
  };

  const handleOpenWhatsApp = (telefono: string | null | undefined) => {
    if (!telefono) {
      toast.error('El cliente no tiene un teléfono registrado.');
      return;
    }
    const phone = String(telefono).replace(/\D/g, '');
    if (!phone) {
      toast.error('El teléfono no es válido.');
      return;
    }
    window.open(`https://wa.me/${phone}`, '_blank', 'noopener,noreferrer');
  };

  const ConversationCard = ({ conv }: { conv: Conversacion }) => {
    const isSelected = selectedConversacion?.id === conv.id;
    const clienteNombre = `${conv.cliente_nombre || ''} ${conv.cliente_apellidos || ''}`.trim();

    return (
        <button
            type="button"
            onClick={() => handleSelectConversacion(conv)}
            className={`w-full rounded-xl border p-4 text-left transition-all duration-200 ${
                isSelected
                    ? 'border-emerald-300 bg-emerald-50/70 shadow-sm ring-1 ring-emerald-200'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }`}
        >
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 text-sm font-bold text-emerald-800">
                {initials(clienteNombre || 'C')}
              </div>
              {conv.no_leidos > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {clienteNombre || 'Cliente'}
                </p>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {formatDate(conv.fecha_actualizacion || conv.fecha_creacion)}
                </span>
              </div>

              <p className="mb-1 text-xs font-medium text-slate-600 truncate">
                {conv.asunto}
              </p>

              {conv.producto_nombre && (
                <p className="mb-1 text-[11px] text-slate-400 truncate">
                  📦 {conv.producto_nombre}
                </p>
              )}

              <p className="mb-3 line-clamp-2 text-xs leading-5 text-slate-500">
                {conv.ultimo_mensaje || 'Sin mensajes'}
              </p>

              <div className="flex items-center justify-between gap-2">
                {conv.cliente_telefono && (
                  <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-slate-400">
                    <Phone className="h-3 w-3 shrink-0" />
                    {conv.cliente_telefono}
                  </span>
                )}

                <Badge
                    variant="outline"
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusStyles[conv.estado as ConversationStatus]}`}
                >
                  {statusLabels[conv.estado as ConversationStatus] || conv.estado}
                </Badge>
              </div>
            </div>
          </div>
        </button>
    );
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-[#F5F7FA]">
          <AdminSidebar />
          <main className="ml-0 min-w-0 w-full md:ml-64 md:w-[calc(100%-16rem)]">
            <div className="mx-auto min-w-0 max-w-[1700px] p-3 sm:p-5 lg:p-8">
              <div className="animate-pulse space-y-6">
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                <div className="grid grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 bg-gray-100 rounded-2xl"></div>
                  ))}
                </div>
              </div>
            </div>
          </main>
        </div>
    );
  }

  return (
      <div className="min-h-screen bg-[#F5F7FA]">
        <AdminSidebar />

        <main className="ml-0 min-w-0 w-full md:ml-64 md:w-[calc(100%-16rem)]">
          <div className="mx-auto min-w-0 max-w-[1700px] p-3 sm:p-5 lg:p-8">
            {/* Encabezado */}
            <header className="mb-7 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                  <MessageSquare className="h-4 w-4" />
                  <span>Atención al cliente</span>
                  <span>/</span>
                  <span className="text-slate-600">Mensajería Interna</span>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                  Centro de conversaciones
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Gestioná las consultas y respuestas de tus clientes desde un solo lugar.
                </p>
              </div>
            </header>

            {/* Indicadores */}
            <section className="mb-5 grid grid-cols-2 gap-3 sm:mb-7 sm:gap-4 xl:grid-cols-4">
              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total de consultas
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                      {conversaciones.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Todas las conversaciones
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                    <MessageSquare className="h-6 w-6 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Pendientes
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-amber-600">
                      {pendingQueries.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Requieren atención
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
                    <Clock className="h-6 w-6 text-amber-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Respondidas
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
                      {respondedQueries.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Atendidas
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
                    <CheckCircle className="h-6 w-6 text-emerald-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Cerradas
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-600">
                      {closedQueries.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Consultas finalizadas
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                    <Archive className="h-6 w-6 text-slate-500" />
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Bandeja y conversación */}
            <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(320px,390px)_minmax(0,1fr)] xl:gap-5">
              {/* Lista de consultas */}
              <Card className="flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-2xl border-slate-200 shadow-sm xl:min-h-[680px]">
                <div className="border-b border-slate-100 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-slate-900">
                        Conversaciones
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {conversaciones.length} resultados
                      </p>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                      <MessageSquare className="h-5 w-5 text-emerald-600" />
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar cliente o asunto..."
                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {([
                      ['all', 'Todas'],
                      ['pending', 'Pendientes'],
                      ['responded', 'Respondidas'],
                      ['closed', 'Cerradas'],
                    ] as const).map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setFiltro(value)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                filtro === value
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                        >
                          {label}
                        </button>
                    ))}
                  </div>
                </div>

                <CardContent className="flex-1 space-y-3 overflow-y-auto p-4">
                  {conversaciones.length > 0 ? (
                      conversaciones.map((conv) => (
                          <ConversationCard key={conv.id} conv={conv} />
                      ))
                  ) : (
                      <div className="flex min-h-64 flex-col items-center justify-center text-center">
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                          <Search className="h-6 w-6 text-slate-400" />
                        </div>
                        <p className="font-semibold text-slate-700">
                          No hay conversaciones
                        </p>
                        <p className="mt-1 max-w-56 text-sm text-slate-400">
                          Cuando los clientes inicien consultas, aparecerán acá.
                        </p>
                      </div>
                  )}
                </CardContent>
              </Card>

              {/* Detalle */}
              <Card className="flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-2xl border-slate-200 shadow-sm xl:min-h-[680px]">
                {selectedConversacion ? (
                    <>
                      {/* Cabecera del cliente */}
                      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-white p-5 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 font-bold text-emerald-800">
                            {initials(`${selectedConversacion.cliente_nombre || ''} ${selectedConversacion.cliente_apellidos || ''}`.trim() || 'C')}
                          </div>
                          <div className="min-w-0">
                            <h2 className="truncate font-bold text-slate-900">
                              {`${selectedConversacion.cliente_nombre || ''} ${selectedConversacion.cliente_apellidos || ''}`.trim() || 'Cliente'}
                            </h2>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              {selectedConversacion.cliente_telefono && (
                                <p className="flex items-center gap-1.5">
                                  <Phone className="h-3 w-3" />
                                  {selectedConversacion.cliente_telefono}
                                </p>
                              )}
                              {selectedConversacion.cliente_email && (
                                <p>{selectedConversacion.cliente_email}</p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                              variant="outline"
                              className={`rounded-full px-3 py-1 ${statusStyles[selectedConversacion.estado as ConversationStatus]}`}
                          >
                            {statusLabels[selectedConversacion.estado as ConversationStatus] || selectedConversacion.estado}
                          </Badge>

                          {selectedConversacion.cliente_telefono && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-lg"
                                onClick={() => handleOpenWhatsApp(selectedConversacion.cliente_telefono)}
                            >
                              <ExternalLink className="mr-2 h-4 w-4" />
                              WhatsApp
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Asunto y producto */}
                      <div className="border-b border-slate-100 bg-[#F8FAFC] px-5 py-3">
                        <p className="text-sm font-semibold text-slate-700">{selectedConversacion.asunto}</p>
                        {selectedConversacion.producto_nombre && (
                          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                            <Package className="h-3 w-3" />
                            <span>Producto: {selectedConversacion.producto_nombre}</span>
                            {selectedConversacion.producto_sku && (
                              <span className="text-slate-400">({selectedConversacion.producto_sku})</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Área de mensajes */}
                      <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-5" style={{ maxHeight: '400px' }}>
                        {selectedConversacion.mensajes && selectedConversacion.mensajes.length > 0 ? (
                          <div className="space-y-4">
                            {selectedConversacion.mensajes.map((msg: MensajeRespuesta) => (
                              <div
                                key={msg.id}
                                className={`flex ${msg.emisor_tipo === 'cliente' ? 'justify-start' : 'justify-end'}`}
                              >
                                <div className="max-w-[85%]">
                                  <p className={`mb-1 text-xs font-semibold ${
                                    msg.emisor_tipo === 'cliente' ? 'text-slate-500' : 'text-emerald-600'
                                  }`}>
                                    {msg.emisor_tipo === 'cliente'
                                      ? `${selectedConversacion.cliente_nombre || ''} ${selectedConversacion.cliente_apellidos || ''}`.trim()
                                      : 'Administrador'}
                                  </p>
                                  <div className={`rounded-2xl p-4 shadow-sm ${
                                    msg.emisor_tipo === 'cliente'
                                      ? 'rounded-tl-sm border border-slate-200 bg-white'
                                      : 'rounded-tr-sm border border-emerald-100 bg-emerald-50'
                                  }`}>
                                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                      {msg.mensaje}
                                    </p>
                                  </div>
                                  <p className="mt-1 text-[11px] text-slate-400">
                                    {formatMessageTime(msg.fecha_envio)}
                                  </p>
                                </div>
                              </div>
                            ))}
                            <div ref={messagesEndRef} />
                          </div>
                        ) : (
                          <div className="flex h-full items-center justify-center text-center text-slate-400">
                            <div>
                              <MessageSquare className="mx-auto h-8 w-8 opacity-50" />
                              <p className="mt-2 text-sm">No hay mensajes aún</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Compositor de respuesta */}
                      <div className="min-w-0 border-t border-slate-100 bg-white p-3 sm:p-5">
                        <label className="mb-2 block text-sm font-semibold text-slate-800">
                          Escribir una respuesta
                        </label>

                        <Textarea
                            placeholder="Hola, gracias por comunicarte con nosotros..."
                            value={response}
                            onChange={(e) => setResponse(e.target.value)}
                            className="min-h-28 resize-y rounded-xl border-slate-200 bg-slate-50 text-sm focus-visible:ring-emerald-500"
                            rows={4}
                        />

                        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <p className="text-xs text-slate-400">
                            {response.length} caracteres
                          </p>

                          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
                            {selectedConversacion.estado === 'abierta' && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="rounded-xl"
                                    onClick={() => updateStatus('respondida')}
                                >
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Marcar respondida
                                </Button>
                            )}

                            {selectedConversacion.estado !== 'cerrada' ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full rounded-xl"
                                    onClick={() => updateStatus('cerrada')}
                                >
                                  <Archive className="mr-2 h-4 w-4" />
                                  Cerrar
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full rounded-xl"
                                    onClick={() => updateStatus('abierta')}
                                >
                                  <MessageSquare className="mr-2 h-4 w-4" />
                                  Reabrir
                                </Button>
                            )}

                            <Button
                                type="button"
                                disabled={sending}
                                className="w-full rounded-xl bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
                                onClick={handleSendResponse}
                            >
                              <Send className="mr-2 h-4 w-4" />
                              {sending ? 'Enviando...' : 'Enviar respuesta'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </>
                ) : (
                    <CardContent className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50">
                        <MessageSquare className="h-9 w-9 text-emerald-500" />
                      </div>

                      <h2 className="text-xl font-bold text-slate-800">
                        Tus conversaciones
                      </h2>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                        Seleccioná una consulta de la lista para ver los datos del cliente y preparar una respuesta.
                      </p>
                    </CardContent>
                )}
              </Card>
            </section>

            <footer className="mt-5 flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <span>Mensajería interna de atención al cliente</span>
              <span>Los datos provienen de la base de datos del sistema.</span>
            </footer>
          </div>
        </main>
      </div>
  );
}