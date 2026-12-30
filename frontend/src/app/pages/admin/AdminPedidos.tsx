import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '../../components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../../components/ui/table';
import { adminMensajeria, adminPedidos } from '../../../services/api';
import type { PedidoAdmin, PedidoEstadoAdmin } from '../../../data';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Eye, Package, Search } from 'lucide-react';

const PAGE_SIZE = 10;

const formatCurrency = (value: number | string): string =>
    Number(value || 0).toLocaleString('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2,
    });

const formatDate = (value: string): string => {
    if (!value) return '—';
    const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' });
};

export function AdminPedidos() {
    const [items, setItems] = useState<PedidoAdmin[]>([]);
    const [estados, setEstados] = useState<PedidoEstadoAdmin[]>([]);
    const [totalRegistros, setTotalRegistros] = useState(0);
    const [pagina, setPagina] = useState(0);
    const [busqueda, setBusqueda] = useState('');
    const [filtro, setFiltro] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [pedidoSeleccionado, setPedidoSeleccionado] = useState<PedidoAdmin | null>(null);
    const [estadoSeleccionado, setEstadoSeleccionado] = useState('');
    const [cambiandoEstado, setCambiandoEstado] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [codigoEnvio, setCodigoEnvio] = useState('');
    const [enviandoMensaje, setEnviandoMensaje] = useState(false);

    const cargarPedidos = useCallback(async () => {
        setLoading(true);
        setError(false);
        try {
            const response = await adminPedidos.getAllPaginado({
                pageSize: PAGE_SIZE,
                pageNumber: pagina,
                orderColumn: 'p.fecha_creacion',
                orderDir: 'desc',
                filter: filtro || undefined,
            });
            setItems(Array.isArray(response?.registros) ? response.registros : []);
            setTotalRegistros(Number(response?.totalRegistros) || 0);
        } catch {
            setError(true);
            toast.error('No se pudieron cargar los pedidos.');
        } finally {
            setLoading(false);
        }
    }, [pagina, filtro]);

    useEffect(() => {
        void cargarPedidos();
    }, [cargarPedidos]);

    useEffect(() => {
        let active = true;
        adminPedidos.getEstados()
            .then((response) => {
                if (active) setEstados(Array.isArray(response) ? response : []);
            })
            .catch(() => toast.error('No se pudieron cargar los estados de pedidos.'));
        return () => { active = false; };
    }, []);

    const buscarPedidos = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPagina(0);
        setFiltro(busqueda.trim());
    };

    const abrirDetalle = async (pedido: PedidoAdmin) => {
        try {
            const detalle = await adminPedidos.getDetalle(pedido.id);
            setPedidoSeleccionado(detalle as PedidoAdmin);
            setEstadoSeleccionado(String(detalle.pedido_estado_id));
            setMensaje('');
            setCodigoEnvio('');
        } catch {
            toast.error('No se pudo cargar el detalle del pedido.');
        }
    };

    const cambiarEstado = async () => {
        if (!pedidoSeleccionado || !estadoSeleccionado) return;
        if (Number(estadoSeleccionado) === Number(pedidoSeleccionado.pedido_estado_id)) return;

        setCambiandoEstado(true);
        try {
            const estado = estados.find((item) => item.id === Number(estadoSeleccionado));
            await adminPedidos.cambiarEstado(pedidoSeleccionado.id, Number(estadoSeleccionado));
            setPedidoSeleccionado({
                ...pedidoSeleccionado,
                pedido_estado_id: Number(estadoSeleccionado),
                estado_nombre: estado?.nombre || pedidoSeleccionado.estado_nombre,
                estado_color: estado?.color_hex || pedidoSeleccionado.estado_color,
            });
            toast.success('Estado del pedido actualizado.');
            void cargarPedidos();
        } catch (requestError: any) {
            toast.error(requestError.response?.data?.message || 'No se pudo actualizar el estado.');
        } finally {
            setCambiandoEstado(false);
        }
    };

    const enviarMensaje = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!pedidoSeleccionado || (!mensaje.trim() && !codigoEnvio.trim())) {
            toast.error('Escribí un mensaje o ingresá un código de envío.');
            return;
        }

        setEnviandoMensaje(true);
        try {
            await adminMensajeria.enviarMensajePedido(
                pedidoSeleccionado.id,
                mensaje.trim(),
                codigoEnvio.trim()
            );
            setMensaje('');
            setCodigoEnvio('');
            toast.success('La información se envió al cliente por mensajería interna.');
        } catch (requestError: any) {
            toast.error(requestError.response?.data?.message || 'No se pudo enviar el mensaje.');
        } finally {
            setEnviandoMensaje(false);
        }
    };

    const paginas = Math.ceil(totalRegistros / PAGE_SIZE);

    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />
            <main className="ml-0 min-w-0 w-full px-4 pb-8 pt-20 sm:px-6 lg:ml-64 lg:w-auto lg:p-8">
                <div className="mx-auto max-w-[1600px]">
                    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="mb-2 text-sm text-slate-500">Administración / Pedidos</p>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Pedidos</h1>
                            <p className="mt-2 text-sm text-slate-500">Consultá compras, actualizá su estado y escribile al cliente.</p>
                        </div>
                        <form onSubmit={buscarPedidos} className="flex w-full gap-2 sm:max-w-md">
                            <div className="relative min-w-0 flex-1">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={busqueda}
                                    onChange={(event) => setBusqueda(event.target.value)}
                                    placeholder="Buscar código, cliente o email..."
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                            <Button type="submit" className="bg-[#315477] text-white hover:bg-[#243e59]">Buscar</Button>
                        </form>
                    </header>

                    <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Pedido</TableHead>
                                            <TableHead>Cliente</TableHead>
                                            <TableHead>Fecha</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                            <TableHead className="text-right">Detalle</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loading ? (
                                            <TableRow><TableCell colSpan={6} className="py-12 text-center text-slate-500">Cargando pedidos...</TableCell></TableRow>
                                        ) : error ? (
                                            <TableRow><TableCell colSpan={6} className="py-12 text-center text-rose-600">No se pudo cargar la lista.</TableCell></TableRow>
                                        ) : items.length === 0 ? (
                                            <TableRow><TableCell colSpan={6} className="py-12 text-center text-slate-500">No hay pedidos para mostrar.</TableCell></TableRow>
                                        ) : items.map((pedido) => (
                                            <TableRow key={pedido.id}>
                                                <TableCell>
                                                    <p className="font-semibold text-slate-900">{pedido.tracking_code}</p>
                                                    <p className="text-xs text-slate-500">#{pedido.id}</p>
                                                </TableCell>
                                                <TableCell>
                                                    <p className="font-medium text-slate-800">{`${pedido.cliente_nombre || ''} ${pedido.cliente_apellidos || ''}`.trim() || 'Cliente'}</p>
                                                    <p className="text-xs text-slate-500">{pedido.cliente_email}</p>
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap">{formatDate(pedido.fecha_creacion)}</TableCell>
                                                <TableCell><Badge variant="outline">{pedido.estado_nombre}</Badge></TableCell>
                                                <TableCell className="text-right font-semibold">{formatCurrency(pedido.total)}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="outline" size="sm" onClick={() => void abrirDetalle(pedido)}>
                                                        <Eye className="mr-2 size-4" /> Ver
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                                <span>{totalRegistros} pedidos</span>
                                <div className="flex items-center justify-end gap-2">
                                    <Button variant="outline" size="sm" disabled={pagina <= 0 || loading} onClick={() => setPagina((current) => Math.max(0, current - 1))} aria-label="Página anterior">
                                        <ChevronLeft className="size-4" />
                                    </Button>
                                    <span>Página {paginas === 0 ? 0 : pagina + 1} de {paginas}</span>
                                    <Button variant="outline" size="sm" disabled={pagina + 1 >= paginas || loading} onClick={() => setPagina((current) => current + 1)} aria-label="Página siguiente">
                                        <ChevronRight className="size-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>

            <Dialog open={Boolean(pedidoSeleccionado)} onOpenChange={(open) => { if (!open) setPedidoSeleccionado(null); }}>
                <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
                    {pedidoSeleccionado && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Pedido {pedidoSeleccionado.tracking_code}</DialogTitle>
                                <DialogDescription>Detalle de compra y contacto del cliente.</DialogDescription>
                            </DialogHeader>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cliente</p>
                                    <p className="mt-2 font-semibold text-slate-900">{`${pedidoSeleccionado.cliente_nombre || ''} ${pedidoSeleccionado.cliente_apellidos || ''}`.trim()}</p>
                                    <p className="mt-1 text-sm text-slate-600">{pedidoSeleccionado.cliente_email}</p>
                                    <p className="text-sm text-slate-600">{pedidoSeleccionado.cliente_telefono}</p>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Compra</p>
                                    <p className="mt-2 text-sm text-slate-700">Fecha: {formatDate(pedidoSeleccionado.fecha_creacion)}</p>
                                    <p className="mt-1 text-sm text-slate-700">Estado: <span className="font-semibold">{pedidoSeleccionado.estado_nombre}</span></p>
                                    <p className="mt-1 text-sm text-slate-700">Pago: {pedidoSeleccionado.metodo_pago} ({Number(pedidoSeleccionado.pagado) === 1 ? 'Pagado' : 'Pendiente'})</p>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-2 font-semibold text-slate-900">Productos</h3>
                                <div className="divide-y rounded-xl border border-slate-200">
                                    {(pedidoSeleccionado.items || []).map((item) => (
                                        <div key={item.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex items-start gap-3">
                                                <Package className="mt-0.5 size-4 text-slate-400" />
                                                <div>
                                                    <p className="font-medium text-slate-800">{item.nombre_producto}</p>
                                                    <p className="text-xs text-slate-500">SKU {item.sku} · Cantidad {item.cantidad}</p>
                                                </div>
                                            </div>
                                            <p className="text-sm font-semibold text-slate-800">{formatCurrency(item.subtotal)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1 text-sm text-slate-600">
                                    <p className="font-semibold text-slate-900">Entrega</p>
                                    <p>{pedidoSeleccionado.direccion_entrega}</p>
                                    {pedidoSeleccionado.observaciones && <p className="whitespace-pre-wrap">Aclaraciones: {pedidoSeleccionado.observaciones}</p>}
                                </div>
                                <div className="space-y-1 text-right text-sm text-slate-600">
                                    <p>Subtotal: {formatCurrency(pedidoSeleccionado.subtotal)}</p>
                                    <p>Envío: {formatCurrency(pedidoSeleccionado.costo_envio)}</p>
                                    <p>Descuento: {formatCurrency(pedidoSeleccionado.descuento)}</p>
                                    <p className="pt-1 text-base font-bold text-slate-900">Total: {formatCurrency(pedidoSeleccionado.total)}</p>
                                </div>
                            </div>

                            <section className="space-y-3 rounded-xl border border-slate-200 p-4">
                                <div>
                                    <h3 className="font-semibold text-slate-900">Actualizar estado</h3>
                                    <p className="text-sm text-slate-500">El cliente recibirá una notificación del cambio.</p>
                                </div>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <select
                                        value={estadoSeleccionado}
                                        onChange={(event) => setEstadoSeleccionado(event.target.value)}
                                        className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                                    >
                                        {estados.map((estado) => <option key={estado.id} value={estado.id}>{estado.nombre}</option>)}
                                    </select>
                                    <Button disabled={cambiandoEstado || Number(estadoSeleccionado) === Number(pedidoSeleccionado.pedido_estado_id)} onClick={() => void cambiarEstado()} className="bg-[#315477] text-white hover:bg-[#243e59]">
                                        {cambiandoEstado ? 'Guardando...' : 'Guardar estado'}
                                    </Button>
                                </div>
                            </section>

                            <form onSubmit={(event) => void enviarMensaje(event)} className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                                <div>
                                    <h3 className="font-semibold text-slate-900">Enviar información al cliente</h3>
                                    <p className="text-sm text-slate-500">El mensaje y el código de envío se enviarán por la mensajería interna.</p>
                                </div>
                                <input
                                    value={codigoEnvio}
                                    onChange={(event) => setCodigoEnvio(event.target.value)}
                                    maxLength={100}
                                    placeholder="Código de envío (opcional)"
                                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                                />
                                <textarea
                                    value={mensaje}
                                    onChange={(event) => setMensaje(event.target.value)}
                                    maxLength={5000}
                                    rows={3}
                                    placeholder="Escribí una aclaración o actualización del pedido..."
                                    className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                />
                                <div className="flex justify-end">
                                    <Button type="submit" disabled={enviandoMensaje || (!mensaje.trim() && !codigoEnvio.trim())} className="bg-[#315477] text-white hover:bg-[#243e59]">
                                        {enviandoMensaje ? 'Enviando...' : 'Enviar mensaje'}
                                    </Button>
                                </div>
                            </form>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}