import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  TrendingUp,
  Package,
  AlertCircle,
  MessageCircle,
  ShoppingCart,
  DollarSign,
  ArrowUpRight,
  Boxes,
  ClipboardList,
  CalendarDays,
} from 'lucide-react';
import {
  dashboardMetrics,
  salesAnalytics,
  topProducts,
} from '../../../data/mockData';
import { adminMensajeria, adminPedidos } from '../../../services/api';

const formatoMoneda = (valor: number) =>
    valor.toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    });

const formatoNumero = (valor: number) =>
    valor.toLocaleString('es-AR');

const tooltipStyle = {
  borderRadius: '12px',
  border: '1px solid #e5e7eb',
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
  padding: '10px 14px',
};

export function AdminDashboard() {
  const [realMetrics, setRealMetrics] = useState<{
    pendingOrders: number | null;
    pendingQueries: number | null;
  }>({ pendingOrders: null, pendingQueries: null });

  useEffect(() => {
    let active = true;

    const loadMetrics = async () => {
      const [ordersResult, queriesResult] = await Promise.all([
        adminPedidos.getContadores().catch(() => null),
        adminMensajeria.getContadores().catch(() => null),
      ]);

      if (active) {
        setRealMetrics({
          pendingOrders: ordersResult ? Number(ordersResult.pendientes) || 0 : null,
          pendingQueries: queriesResult ? Number(queriesResult.no_leidos) || 0 : null,
        });
      }
    };

    void loadMetrics();
    return () => { active = false; };
  }, []);

  const maxIngresos = Math.max(
      1,
      ...topProducts.map((product) => Number(product.revenue) || 0)
  );

  const metricas = [
    {
      titulo: 'Ventas del día',
      valor: formatoNumero(Number(dashboardMetrics.todaySales) || 0),
      descripcion: 'Actividad comercial de hoy',
      icono: ShoppingCart,
      color: 'blue',
    },
    {
      titulo: 'Productos con stock bajo',
      valor: formatoNumero(Number(dashboardMetrics.lowStock) || 0),
      descripcion: 'Menos de 10 unidades',
      icono: Boxes,
      color: 'orange',
    },
    {
      titulo: 'Pedidos pendientes',
      valor: realMetrics.pendingOrders === null ? '—' : formatoNumero(realMetrics.pendingOrders),
      descripcion: 'Pedidos en estado Iniciado',
      icono: ClipboardList,
      color: 'violet',
      destino: '/admin/pedidos',
    },
    {
      titulo: 'Consultas sin responder',
      valor: realMetrics.pendingQueries === null ? '—' : formatoNumero(realMetrics.pendingQueries),
      descripcion: 'Mensajes de clientes pendientes',
      icono: MessageCircle,
      color: 'emerald',
      destino: '/admin/whatsapp',
    },
  ];

  const estilosIcono: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600',
    violet: 'bg-violet-50 text-violet-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  };

  return (
      <div className="min-h-screen bg-slate-50">
        <AdminSidebar />

        <main className="ml-0 min-w-0 w-full px-4 pb-6 pt-20 sm:px-6 sm:pb-8 sm:pt-20 lg:ml-64 lg:w-auto lg:p-8">
          <div className="mx-auto max-w-[1600px]">
            {/* Encabezado */}
            <header className="mb-6 flex min-w-0 flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                  <span>Administración</span>
                  <span>/</span>
                  <span className="text-slate-700">Dashboard</span>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Resumen general
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Revisá el estado de tu tienda y detectá qué necesita atención.
                </p>
              </div>

              <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                <span>Resumen del día</span>
              </div>
            </header>

            {/* Indicadores principales */}
            <section className="mb-8">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Indicadores principales
                </h2>

                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                Otros indicadores y gráficos: demostración
              </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {metricas.map((metrica) => {
                  const Icono = metrica.icono;
                  const necesitaAtencion =
                      metrica.color === 'orange' ||
                      metrica.color === 'violet' ||
                      metrica.color === 'emerald';

                  const contenido = (
                      <Card className="group h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <CardContent className="p-5">
                          <div className="mb-5 flex items-start justify-between gap-3">
                            <p className="text-sm font-medium text-slate-500">
                              {metrica.titulo}
                            </p>

                            <div
                                className={`rounded-xl p-2.5 ${estilosIcono[metrica.color]}`}
                            >
                              <Icono className="h-5 w-5" />
                            </div>
                          </div>

                          <div className="text-3xl font-bold tracking-tight text-slate-900">
                            {metrica.valor}
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                        <span
                            className={`h-1.5 w-1.5 rounded-full ${
                                necesitaAtencion ? 'bg-orange-400' : 'bg-blue-500'
                            }`}
                        />
                            <p className="text-xs text-slate-500">
                              {metrica.descripcion}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                  );

                  return metrica.destino ? (
                    <Link
                      key={metrica.titulo}
                      to={metrica.destino}
                      className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {contenido}
                    </Link>
                  ) : (
                    <div key={metrica.titulo}>{contenido}</div>
                  );
                })}
              </div>
            </section>

            {/* Gráficos */}
            <section className="mb-6 grid min-w-0 grid-cols-1 gap-4 sm:mb-8 sm:gap-6 2xl:grid-cols-2">
              <Card className="min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-base font-semibold text-slate-900">
                      Ventas mensuales
                    </CardTitle>
                    <p className="mt-1 text-sm text-slate-500">
                      Cantidad de ventas por mes
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-2.5">
                    <ShoppingCart className="h-5 w-5 text-blue-600" />
                  </div>
                </CardHeader>

                <CardContent className="min-w-0 pt-5">
                  <div className="h-[290px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                          data={salesAnalytics}
                          margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                      >
                        <CartesianGrid
                            stroke="#eef2f7"
                            strokeDasharray="4 4"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            dy={10}
                        />

                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            allowDecimals={false}
                        />

                        <Tooltip
                            contentStyle={tooltipStyle}
                            cursor={{ fill: '#f1f5f9' }}
                            formatter={(value: number) => [
                              formatoNumero(Number(value)),
                              'Ventas',
                            ]}
                        />

                        <Bar
                            dataKey="ventas"
                            name="Ventas"
                            fill="#315477"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={42}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-base font-semibold text-slate-900">
                      Evolución de ingresos
                    </CardTitle>
                    <p className="mt-1 text-sm text-slate-500">
                      Facturación mensual estimada
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-2.5">
                    <DollarSign className="h-5 w-5 text-emerald-600" />
                  </div>
                </CardHeader>

                <CardContent className="pt-5">
                  <div className="h-[290px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                          data={salesAnalytics}
                          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                            stroke="#eef2f7"
                            strokeDasharray="4 4"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            dy={10}
                        />

                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            tickFormatter={(value: number) =>
                                value >= 1000
                                    ? `$${(value / 1000).toLocaleString('es-AR')}k`
                                    : `$${value}`
                            }
                            width={55}
                        />

                        <Tooltip
                            contentStyle={tooltipStyle}
                            formatter={(value: number) => [
                              formatoMoneda(Number(value)),
                              'Ingresos',
                            ]}
                        />

                        <Line
                            type="monotone"
                            dataKey="ingresos"
                            name="Ingresos"
                            stroke="#059669"
                            strokeWidth={3}
                            dot={{
                              r: 4,
                              fill: '#059669',
                              stroke: '#ffffff',
                              strokeWidth: 2,
                            }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Ranking de productos */}
            <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-slate-100 px-4 py-5 sm:px-6">
                <div>
                  <CardTitle className="text-base font-semibold text-slate-900">
                    Productos más vendidos
                  </CardTitle>
                  <p className="mt-1 text-sm text-slate-500">
                    Ranking por ingresos generados
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-2.5">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
              </CardHeader>

              <CardContent className="p-0">
                {topProducts.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {topProducts.map((product, index) => {
                        const porcentaje =
                            ((Number(product.revenue) || 0) / maxIngresos) * 100;

                        return (
                            <div
                                key={`${product.productName}-${index}`}
                                className="flex min-w-0 flex-col gap-4 px-4 py-4 transition hover:bg-slate-50/70 sm:px-6 sm:py-5 sm:flex-row sm:items-center"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-4">
                                <div
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                                        index === 0
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                  {String(index + 1).padStart(2, '0')}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-semibold text-slate-800">
                                    {product.productName}
                                  </p>

                                  <div className="mt-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className="h-full rounded-full bg-blue-600 transition-all"
                                        style={{ width: `${porcentaje}%` }}
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-6 sm:min-w-[220px] sm:justify-end">
                                <div className="text-left sm:text-right">
                                  <p className="text-sm font-semibold text-slate-900">
                                    {formatoNumero(Number(product.sales) || 0)}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    unidades vendidas
                                  </p>
                                </div>

                                <div className="text-right">
                                  <p className="font-semibold text-slate-900">
                                    {formatoMoneda(Number(product.revenue) || 0)}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    ingresos
                                  </p>
                                </div>
                              </div>
                            </div>
                        );
                      })}
                    </div>
                ) : (
                    <div className="px-6 py-12 text-center">
                      <Package className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                      <p className="font-medium text-slate-700">
                        Todavía no hay productos para mostrar
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        El ranking aparecerá cuando haya datos disponibles.
                      </p>
                    </div>
                )}
              </CardContent>
            </Card>

            <p className="mt-6 text-center text-xs text-slate-400">
              Los pedidos pendientes y mensajes sin responder son datos reales; el resto de indicadores y gráficos son demostrativos.
            </p>
          </div>
        </main>
      </div>
  );
}