
import { Link } from 'react-router';
import {
  ArrowLeft,
  ArrowUpRight,
  FolderTree,
  Layers,
  Tag,
  Package,
  Palette,
  type LucideIcon,
} from 'lucide-react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';

type ManagementCard = {
  title: string;
  description: string;
  to: string;
  icon: LucideIcon;
  number: string;
  color: string;
  iconColor: string;
};

const cards: ManagementCard[] = [
  {
    title: 'Categorías',
    description: 'Organizá tus productos por categorías principales.',
    to: '/admin/productos/categorias',
    icon: FolderTree,
    number: '01',
    color: 'hover:border-blue-200 hover:bg-blue-50/30',
    iconColor: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
  },
  {
    title: 'Subcategorías',
    description: 'Definí subdivisiones para clasificar mejor tus productos.',
    to: '/admin/productos/subcategorias',
    icon: Layers,
    number: '02',
    color: 'hover:border-violet-200 hover:bg-violet-50/30',
    iconColor: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white',
  },
  {
    title: 'Marcas',
    description: 'Administrá las marcas disponibles en tu tienda.',
    to: '/admin/productos/marcas',
    icon: Tag,
    number: '03',
    color: 'hover:border-emerald-200 hover:bg-emerald-50/30',
    iconColor: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
  },
  {
    title: 'Productos',
    description: 'Creá, editá y mantené actualizados tus productos e imágenes.',
    to: '/admin/productos/productos',
    icon: Package,
    number: '04',
    color: 'hover:border-orange-200 hover:bg-orange-50/30',
    iconColor: 'bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white',
  },
  {
    title: 'Gama de colores',
    description: 'Configurá los colores disponibles para tus productos.',
    to: '/admin/productos/colores',
    icon: Palette,
    number: '05',
    color: 'hover:border-pink-200 hover:bg-pink-50/30',
    iconColor: 'bg-pink-50 text-pink-600 group-hover:bg-pink-600 group-hover:text-white',
  },
];

export default function ProductManagement() {
  return (
      <div className="min-h-screen bg-slate-50">
        <AdminSidebar />
        <main className="ml-0 min-w-0 w-full px-4 pb-6 pt-20 sm:px-6 sm:pb-8 sm:pt-20 lg:ml-64 lg:w-auto lg:p-8">
          <div className="mx-auto max-w-[1400px]">
            <header className="mb-6 sm:mb-8">
              <Link
                  to="/admin"
                  className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver al panel
              </Link>

              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-2 text-sm font-medium text-[#315477]">
                    ADMINISTRACIÓN / CATÁLOGO
                  </p>

                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Gestión de productos
                  </h1>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                    Administrá el catálogo de tu tienda desde un solo lugar.
                    Elegí una sección para comenzar.
                  </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <Package className="h-5 w-5 text-[#315477]" />
                  <span className="text-sm font-medium text-slate-700">
                  Catálogo de productos
                </span>
                </div>
              </div>
            </header>

            <section aria-label="Secciones de gestión de productos">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Secciones disponibles
                </h2>

                <span className="text-sm text-slate-500">
                {cards.length} secciones
              </span>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {cards.map(
                    ({
                       title,
                       description,
                       to,
                       icon: Icon,
                       number,
                       color,
                       iconColor,
                     }) => (
                        <Link
                            key={to}
                            to={to}
                            className={`group relative flex min-h-[200px] min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315477] focus-visible:ring-offset-2 sm:min-h-[220px] sm:p-6 ${color}`}
                        >
                          <div className="mb-6 flex items-start justify-between">
                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors duration-200 ${iconColor}`}
                            >
                              <Icon className="h-6 w-6" aria-hidden="true" />
                            </div>

                            <span className="text-sm font-semibold tracking-wider text-slate-300">
                        {number}
                      </span>
                          </div>

                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-slate-900">
                              {title}
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                              {description}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-sm font-semibold text-[#315477]">
                        Administrar sección
                      </span>

                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-[#315477] group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                          </div>
                        </Link>
                    ),
                )}
              </div>
            </section>

            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:mt-8 sm:flex sm:items-center sm:gap-4 sm:p-5">
              <div className="mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 sm:mb-0">
                <Layers className="h-5 w-5 text-slate-600" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Mantené organizado tu catálogo
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Una buena estructura de categorías, marcas y productos facilita
                  la administración y ayuda a los clientes a encontrar lo que buscan.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
  );
}