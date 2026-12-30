import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, ShoppingCart, User, Menu, X, LogOut, Settings, Heart, Bell } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '../ui/dropdown-menu';
import { isClienteAuthenticated, isAdminAuthenticated, logoutAll, carrito, notificaciones } from '../../../services/api';
import { CartDrawer } from '../cart/CartDrawer';
import { NotificacionCliente } from '../../../data';
import { navigateFromNotification } from '../../utils/notificationNavigation';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [notifCount, setNotifCount] = useState(0);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notificacionesList, setNotificacionesList] = useState<NotificacionCliente[]>([]);
  const navigate = useNavigate();

  // 1. Verificamos si hay un CLIENTE autenticado con token válido
  const isClient = isClienteAuthenticated();

  // 2. Verificamos si hay un ADMIN autenticado con token y roles válidos
  const isAdmin = isAdminAuthenticated();

  // 3. El usuario está autenticado si es cliente o si es admin
  const isAuthenticated = isClient || isAdmin;

  // Actualizar contador del carrito
  const actualizarContadorCarrito = useCallback(async () => {
    if (isClienteAuthenticated()) {
      try {
        const res = await carrito.getCount();
        setCartCount(res?.count || 0);
      } catch (error) {
        console.error('Error al obtener contador del carrito:', error);
      }
    } else {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    actualizarContadorCarrito();

    const handleCartUpdated = () => {
      actualizarContadorCarrito();
    };

    window.addEventListener('cart-updated', handleCartUpdated);
    window.addEventListener('storage', handleCartUpdated);

    return () => {
      window.removeEventListener('cart-updated', handleCartUpdated);
      window.removeEventListener('storage', handleCartUpdated);
    };
  }, [actualizarContadorCarrito]);

  // Actualizar contador de notificaciones
  const actualizarContadorNotificaciones = useCallback(async () => {
    if (isClienteAuthenticated()) {
      try {
        const [countData, allData] = await Promise.all([
          notificaciones.getNoLeidasCount(),
          notificaciones.getAll()
        ]);
        setNotifCount(countData?.count || 0);
        setNotificacionesList(Array.isArray(allData) ? allData.slice(0, 5) : []);
      } catch (error) {
        console.error('Error al obtener notificaciones:', error);
      }
    } else {
      setNotifCount(0);
      setNotificacionesList([]);
    }
  }, []);

  useEffect(() => {
    actualizarContadorNotificaciones();

    const handleNotifUpdated = () => {
      actualizarContadorNotificaciones();
    };

    window.addEventListener('notifications-updated', handleNotifUpdated);

    // Polling cada 60 segundos para detectar nuevas notificaciones
    const pollingInterval = setInterval(() => {
      actualizarContadorNotificaciones();
    }, 60000);

    return () => {
      window.removeEventListener('notifications-updated', handleNotifUpdated);
      clearInterval(pollingInterval);
    };
  }, [actualizarContadorNotificaciones]);

  // Marcar notificación como leída desde el dropdown
  const handleMarcarNotificacionLeida = async (id: number) => {
    try {
      await notificaciones.marcarComoLeida(id);
      setNotificacionesList(prev =>
        prev.map(n => n.id === id ? { ...n, leida: 1 } : n)
      );
      setNotifCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error al marcar notificación como leída:', error);
    }
  };

  const handleNotificacionClick = (notif: NotificacionCliente) => {
    if (notif.leida === 0) {
      handleMarcarNotificacionLeida(notif.id);
    }
    setNotifDropdownOpen(false);
    navigateFromNotification(notif, navigate);
  };

  // 4. Función para cerrar sesión
  const handleLogout = () => {
    logoutAll();
    navigate('/login');
  };

  return (
      <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
        {/* Main Header */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <img
                  src="/logo/Logo_optica_antunez_png.png"
                  alt="Óptica Antúnez"
                  className="h-12 w-auto object-contain"
              />
            </Link>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-xl">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                    type="search"
                    placeholder="Buscar anteojos, lentes, accesorios..."
                    className="pl-10 pr-4 w-full rounded-full border-gray-300"
                />
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6">
              <Link to="/catalog" className="text-gray-700 hover:text-[#2563EB] transition-colors">
                Productos
              </Link>
              {/*<Link to="/catalog?category=ofertas" className="text-red-600 font-medium hover:text-red-700 transition-colors">*/}
              {/*  Ofertas*/}
              {/*</Link>*/}
              {/*<Link to="/catalog?category=deportivos" className="text-gray-700 hover:text-[#2563EB] transition-colors">*/}
              {/*  Deportivos*/}
              {/*</Link>*/}
              {/*<Link to="/contact" className="text-gray-700 hover:text-[#2563EB] transition-colors">*/}
              {/*  Contacto*/}
              {/*</Link>*/}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">

              {/* LÓGICA DEL ÍCONO DE USUARIO */}
              {isAuthenticated ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger className="p-2 hover:bg-gray-100 rounded-md outline-none focus:ring-2 focus:ring-gray-200 transition-colors cursor-pointer flex items-center justify-center">
                      <User className="h-5 w-5" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-48 bg-white shadow-md border rounded-md z-50">

                      {/* BOTÓN "CONFIGURACIÓN" (SOLO ADMINS) */}
                      {isAdmin && (
                          <DropdownMenuItem
                              onClick={() => navigate('/admin')}
                              className="cursor-pointer flex items-center px-3 py-2 hover:bg-gray-100 outline-none text-gray-700"
                          >
                            <Settings className="w-4 h-4 mr-2" />
                            <span>Configuración</span>
                          </DropdownMenuItem>
                      )}

                      {/* BOTÓN "MI PERFIL" (PARA ADMINS LLEVA A /admin/perfil) */}
                      {isAdmin && (
                          <DropdownMenuItem
                              onClick={() => navigate('/admin/perfil')}
                              className="cursor-pointer flex items-center px-3 py-2 hover:bg-gray-100 outline-none text-gray-700"
                          >
                            <User className="w-4 h-4 mr-2" />
                            <span>Mi Perfil</span>
                          </DropdownMenuItem>
                      )}

                      {/* BOTÓN "MI PERFIL" (PARA CLIENTES LLEVA A /perfil) */}
                      {isClient && !isAdmin && (
                        <>
                          <DropdownMenuItem
                              onClick={() => navigate('/perfil')}
                              className="cursor-pointer flex items-center px-3 py-2 hover:bg-gray-100 outline-none text-gray-700"
                          >
                            <User className="w-4 h-4 mr-2" />
                            <span>Mi Perfil</span>
                          </DropdownMenuItem>

                          <DropdownMenuItem
                              onClick={() => navigate('/perfil?tab=favoritos')}
                              className="cursor-pointer flex items-center px-3 py-2 hover:bg-gray-100 outline-none text-gray-700"
                          >
                            <Heart className="w-4 h-4 mr-2 text-red-500" />
                            <span>Mis Favoritos</span>
                          </DropdownMenuItem>

                          <DropdownMenuItem
                              onClick={() => navigate('/perfil?tab=carrito')}
                              className="cursor-pointer flex items-center px-3 py-2 hover:bg-gray-100 outline-none text-gray-700"
                          >
                            <ShoppingCart className="w-4 h-4 mr-2 text-[#2563EB]" />
                            <span>Mi Carrito</span>
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />
                        </>
                      )}

                      {/* BOTÓN "CERRAR SESIÓN" (AMBOS) */}
                      <DropdownMenuItem
                          onClick={handleLogout}
                          className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50 flex items-center px-3 py-2 outline-none"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        <span>Cerrar Sesión</span>
                      </DropdownMenuItem>

                    </DropdownMenuContent>
                  </DropdownMenu>
              ) : (
                  <Link to="/login" aria-label="Iniciar Sesión">
                    <Button variant="ghost" className="relative flex items-center gap-2 px-3">
                      <User className="h-5 w-5" />
                      <span className="text-sm whitespace-nowrap">Iniciar Sesión</span>
                    </Button>
                  </Link>
              )}

              {/* Botón Notificaciones (solo clientes) */}
              {isClient && (
                <div className="relative">
                  <Button
                      variant="ghost"
                      size="icon"
                      className="relative cursor-pointer"
                      onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                      title="Ver notificaciones"
                  >
                    <Bell className="h-5 w-5" />
                    {notifCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[11px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-xs">
                        {notifCount > 99 ? '99+' : notifCount}
                      </span>
                    )}
                  </Button>

                  {/* Dropdown de Notificaciones */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
                      <div className="p-3 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-800">Notificaciones</h3>
                        {notifCount > 0 && (
                          <button
                              onClick={async () => {
                                await notificaciones.marcarTodasComoLeidas();
                                actualizarContadorNotificaciones();
                              }}
                              className="text-xs text-[#2563EB] hover:text-[#1d4ed8] cursor-pointer"
                          >
                            Marcar todas leídas
                          </button>
                        )}
                      </div>
                      <div className="overflow-y-auto max-h-80">
                        {notificacionesList.length === 0 ? (
                          <div className="p-6 text-center">
                            <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">No tenés notificaciones</p>
                          </div>
                        ) : (
                          notificacionesList.map(notif => {
                            const tipoConfig = {
                                descuento_favorito: { color: 'text-green-600', bg: 'bg-green-50', label: 'Descuento' },
                                respuesta_consulta: { color: 'text-blue-600', bg: 'bg-blue-50', label: 'Consulta' },
                                estado_pedido: { color: 'text-purple-600', bg: 'bg-purple-50', label: 'Pedido' },
                                promocion: { color: 'text-orange-600', bg: 'bg-orange-50', label: 'Promoción' }
                            }[notif.tipo] || { color: 'text-gray-600', bg: 'bg-gray-50', label: 'Notificación' };

                            return (
                              <div
                                  key={notif.id}
                                  onClick={() => handleNotificacionClick(notif)}
                                  className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${
                                      notif.leida === 0 ? 'bg-blue-50/30' : ''
                                  }`}
                              >
                                <div className="flex items-start gap-2">
                                  {notif.leida === 0 && (
                                    <span className="w-2 h-2 bg-[#2563EB] rounded-full mt-1.5 flex-shrink-0" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-0.5">
                                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${tipoConfig.bg} ${tipoConfig.color}`}>
                                        {tipoConfig.label}
                                      </span>
                                    </div>
                                    <p className="text-xs font-medium text-gray-800 truncate">{notif.titulo}</p>
                                    <p className="text-xs text-gray-500 truncate">{notif.mensaje}</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                      {notificacionesList.length > 0 && (
                        <div className="p-2 border-t border-gray-100 text-center">
                          <button
                              onClick={() => {
                                navigate('/perfil?tab=notificaciones');
                                setNotifDropdownOpen(false);
                              }}
                              className="text-xs text-[#2563EB] hover:text-[#1d4ed8] cursor-pointer"
                          >
                            Ver todas las notificaciones
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Botón Carrito con Drawer */}
              <Button
                  variant="ghost"
                  size="icon"
                  className="relative cursor-pointer"
                  onClick={() => setCartDrawerOpen(true)}
                  title="Ver carrito de compras"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#2563EB] text-white text-[11px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-xs">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Button>
              <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                  type="search"
                  placeholder="Buscar productos..."
                  className="pl-10 pr-4 w-full rounded-full"
              />
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
            <div className="lg:hidden border-t bg-white">
              <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
                <Link
                    to="/catalog"
                    className="text-gray-700 hover:text-[#2563EB] py-2"
                    onClick={() => setMobileMenuOpen(false)}
                >
                  Productos
                </Link>
                <Link
                    to="/catalog?category=ofertas"
                    className="text-red-600 font-medium py-2"
                    onClick={() => setMobileMenuOpen(false)}
                >
                  Ofertas
                </Link>
                <Link
                    to="/catalog?category=deportivos"
                    className="text-gray-700 hover:text-[#2563EB] py-2"
                    onClick={() => setMobileMenuOpen(false)}
                >
                  Deportivos
                </Link>
                <Link
                    to="/contact"
                    className="text-gray-700 hover:text-[#2563EB] py-2"
                    onClick={() => setMobileMenuOpen(false)}
                >
                  Contacto
                </Link>
              </nav>
            </div>
        )}

        {/* Drawer de Carrito Rápido */}
        <CartDrawer
            isOpen={cartDrawerOpen}
            onClose={() => setCartDrawerOpen(false)}
        />
      </header>
  );
}