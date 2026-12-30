import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
    LayoutDashboard,
    Package,
    MessageCircle,
    Settings,
    LogOut,
    BarChart3,
    Tag,
    AlertCircle,
    ChevronDown,
    ChevronRight,
    Users,
    UserCircle,
    Menu,
    X,
    Glasses,
    PanelLeftClose,
    ClipboardList,
} from "lucide-react";
import { cn } from "../ui/utils";
import { logoutAdmin } from "../../../services/api";

const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
    { icon: Package, label: "Productos", path: "/admin/productos" },
    { icon: ClipboardList, label: "Pedidos", path: "/admin/pedidos" },
    { icon: Tag, label: "Ofertas", path: "/admin" },
    { icon: AlertCircle, label: "Stock Bajo", path: "/admin" },
    { icon: MessageCircle, label: "Consultas WhatsApp", path: "/admin/whatsapp" },
    { icon: BarChart3, label: "Analíticas", path: "/admin" },
];

export function AdminSidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const [isConfigOpen, setIsConfigOpen] = useState(
        location.pathname.startsWith("/admin/perfil") ||
        location.pathname.startsWith("/admin/usuarios")
    );
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Verificamos si el usuario actual es ADMIN total.
    const userJson = localStorage.getItem("user");
    let isSuperAdmin = false;

    if (userJson) {
        try {
            const user = JSON.parse(userJson);
            isSuperAdmin = user.roles?.includes("ROLE_ADMIN") ?? false;
        } catch (e) {
            console.error("Error leyendo roles", e);
        }
    }

    // Cerramos el menú móvil al navegar.
    useEffect(() => {
        setIsMobileOpen(false);
    }, [location.pathname]);

    // Función para cerrar sesión.
    const handleLogout = () => {
        logoutAdmin();
        navigate("/login");
    };

    const isItemActive = (path: string, label: string) => {
        if (path === "/admin") {
            return label === "Dashboard" && location.pathname === "/admin";
        }

        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
);
};

const closeMobileMenu = () => setIsMobileOpen(false);

return (
    <>
      {/* Botón de menú: solamente visible en móviles */}
      {!isMobileOpen && (
          <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Abrir menú de navegación"
              aria-expanded={isMobileOpen}
              className="fixed left-4 top-4 z-[60] flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
      )}

      {/* Fondo oscuro al abrir el menú en móviles */}
      {isMobileOpen && (
          <button
              type="button"
              aria-label="Cerrar menú de navegación"
              onClick={closeMobileMenu}
              className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-[2px] lg:hidden"
          />
      )}

      <aside
          id="admin-sidebar"
          className={cn(
              "fixed inset-y-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col overflow-hidden bg-[#1F3A5F] text-white shadow-2xl transition-transform duration-300 ease-in-out lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-xl",
              isMobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
      >
        {/* Encabezado / marca */}
        <div className="shrink-0 border-b border-white/10 px-5 py-5">
          <div className="flex items-center justify-between gap-3">
            <Link
                to="/"
                onClick={closeMobileMenu}
                className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 shadow-inner">
                <Glasses className="size-6 text-blue-100" />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight">
                  ÓPTICA Antúnez
                </h1>
                <p className="mt-0.5 text-xs font-medium text-blue-200">
                  Panel de administración
                </p>
              </div>
            </Link>

            <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Cerrar menú"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-blue-100 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Navegación */}
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300/75">
            Menú principal
          </p>

          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = isItemActive(item.path, item.label);

            return (
                <Link
                    key={`${item.label}-${index}`}
                    to={item.path}
                    onClick={closeMobileMenu}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                        "group relative flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300",
                        isActive
                            ? "bg-blue-500 text-white shadow-md shadow-blue-950/20"
                            : "text-blue-100/90 hover:bg-white/[0.08] hover:text-white"
                    )}
                >
                  {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-white" />
                  )}

                  <Icon
                      className={cn(
                          "size-5 shrink-0 transition-colors",
                          isActive
                              ? "text-white"
                              : "text-blue-200 group-hover:text-white"
                      )}
                  />

                  <span className="min-w-0 flex-1 truncate">
                                    {item.label}
                                </span>

                  {isActive && (
                      <span className="size-1.5 shrink-0 rounded-full bg-white/90" />
                  )}
                </Link>
            );
          })}

          {/* Configuración */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300/75">
              Preferencias
            </p>

            <button
                type="button"
                onClick={() => setIsConfigOpen((open) => !open)}
                aria-expanded={isConfigOpen}
                className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300",
                    location.pathname.startsWith("/admin/perfil") ||
                    location.pathname.startsWith("/admin/usuarios")
                        ? "bg-white/[0.08] text-white"
                        : "text-blue-100/90 hover:bg-white/[0.08] hover:text-white"
                )}
            >
                            <span className="flex min-w-0 items-center gap-3">
                                <Settings className="size-5 shrink-0 text-blue-200" />
                                <span>Configuración</span>
                            </span>

              <ChevronDown
                  className={cn(
                      "size-4 shrink-0 transition-transform duration-200",
                      isConfigOpen && "rotate-180"
                  )}
              />
            </button>

            {isConfigOpen && (
                <div className="ml-5 mt-2 space-y-1 border-l border-white/15 pl-3">
                  <Link
                      to="/admin/perfil"
                      onClick={closeMobileMenu}
                      aria-current={
                        location.pathname === "/admin/perfil"
                            ? "page"
                            : undefined
                      }
                      className={cn(
                          "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                          location.pathname === "/admin/perfil"
                              ? "bg-blue-500 text-white"
                              : "text-blue-200 hover:bg-white/[0.08] hover:text-white"
                      )}
                  >
                    <UserCircle className="size-4 shrink-0" />
                    <span>Perfil</span>
                  </Link>

                  {isSuperAdmin && (
                      <Link
                          to="/admin/usuarios"
                          onClick={closeMobileMenu}
                          aria-current={
                            location.pathname.startsWith("/admin/usuarios")
                                ? "page"
                                : undefined
                          }
                          className={cn(
                              "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                              location.pathname.startsWith("/admin/usuarios")
                                  ? "bg-blue-500 text-white"
                                  : "text-blue-200 hover:bg-white/[0.08] hover:text-white"
                          )}
                      >
                        <Users className="size-4 shrink-0" />
                        <span>Usuarios</span>
                      </Link>
                  )}
                </div>
            )}
          </div>
        </nav>

        {/* Pie de menú / cerrar sesión */}
        <div className="shrink-0 border-t border-white/10 bg-[#192F4D]/70 p-3">
          <button
              type="button"
              onClick={handleLogout}
              className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-blue-100 transition-colors hover:bg-red-500/15 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            <LogOut className="size-5 shrink-0 transition-transform group-hover:-translate-x-0.5" />
            <span className="flex-1 text-left">Cerrar sesión</span>
            <ChevronRight className="size-4 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
          </button>

          <div className="mt-3 flex items-center gap-2 px-3 pb-1 text-[10px] text-blue-300/60">
            <PanelLeftClose className="size-3.5" />
            <span>ÓPTICA Antúnez · Administración</span>
          </div>
        </div>
      </aside>
    </>
);
}
