import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { Search, Menu, X, LogOut, Settings, User, Heart, Bell } from 'lucide-react';
import { isClienteAuthenticated, isAdminAuthenticated, logoutAll, carrito, notificaciones } from '../../../services/api';
import { CartDrawer } from '../cart/CartDrawer';
import { NotificacionCliente } from '../../../data';
import { navigateFromNotification } from '../../utils/notificationNavigation';

const LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/catalog?origen=Nicho', label: 'Nicho' },
  { to: '/catalog?origen=Diseñador', label: 'Diseñador' },
  { to: '/catalog?origen=Árabe', label: 'Árabe' },
  { to: '/catalog?formato=Decant', label: 'Decants' },
  { to: '/catalog?formato=Decant%202%20ml', label: 'Sets de muestras' },
  { to: '/nosotros', label: 'Nosotros', soloMenu: true },
  { to: '/contacto', label: 'Contacto', soloMenu: true },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [notifCount, setNotifCount] = useState(0);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notificacionesList, setNotificacionesList] = useState<NotificacionCliente[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const isClient = isClienteAuthenticated();
  const isAdmin = isAdminAuthenticated();
  const isAuthenticated = isClient || isAdmin;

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
    const handleCartUpdated = () => { actualizarContadorCarrito(); };
    window.addEventListener('cart-updated', handleCartUpdated);
    window.addEventListener('storage', handleCartUpdated);
    return () => {
      window.removeEventListener('cart-updated', handleCartUpdated);
      window.removeEventListener('storage', handleCartUpdated);
    };
  }, [actualizarContadorCarrito]);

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
    const handleNotifUpdated = () => { actualizarContadorNotificaciones(); };
    window.addEventListener('notifications-updated', handleNotifUpdated);
    const pollingInterval = setInterval(actualizarContadorNotificaciones, 60000);
    return () => {
      window.removeEventListener('notifications-updated', handleNotifUpdated);
      clearInterval(pollingInterval);
    };
  }, [actualizarContadorNotificaciones]);

  const handleMarcarNotificacionLeida = async (id: number) => {
    try {
      await notificaciones.marcarComoLeida(id);
      setNotificacionesList(prev => prev.map(n => n.id === id ? { ...n, leida: 1 } : n));
      setNotifCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error al marcar notificación como leída:', error);
    }
  };

  const handleNotificacionClick = (notif: NotificacionCliente) => {
    if (notif.leida === 0) handleMarcarNotificacionLeida(notif.id);
    setNotifDropdownOpen(false);
    navigateFromNotification(notif, navigate);
  };

  const handleLogout = () => {
    logoutAll();
    navigate('/login');
  };

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    const q = busqueda.trim();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
    setMobileMenuOpen(false);
  };

  const linkActual = (to: string) => {
    const [path, query] = to.split('?');
    if (location.pathname !== path) return false;
    return query ? decodeURIComponent(location.search).includes(query) : true;
  };

  return (
    <header className="noir-cabecera">
      <div className="fila-cab">
        <Link to="/" className="flex items-center">
          <img src="/logo-noir.webp" alt="Noir Parfum" className="marca-img" />
        </Link>

        <nav className="hidden lg:flex">
          {LINKS.filter(l => !l.soloMenu).map(l => (
            <Link key={l.label} to={l.to} className={linkActual(l.to) ? 'actual' : ''}>
              {l.label}
            </Link>
          ))}
        </nav>

        <form className="busca hidden xl:flex" role="search" onSubmit={handleBuscar}>
          <Search className="h-4 w-4" />
          <input
            type="search"
            placeholder="Buscar fragancia…"
            aria-label="Buscar"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </form>

        <div className="iconos">
          {isAuthenticated ? (
            <div className="relative group">
              <button className="icono-btn" aria-label="Cuenta" title="Mi cuenta">
                <User className="h-5 w-5" />
              </button>
              <div className="absolute right-0 top-full hidden group-hover:block pt-2 z-50">
                <div className="w-56 border border-[#262626] bg-[#111111] py-2">
                  {isAdmin && (
                    <>
                      <button onClick={() => navigate('/admin')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#f5f5f5] hover:bg-[#1a1a1a] cursor-pointer">
                        <Settings className="h-4 w-4" /> Configuración
                      </button>
                      <button onClick={() => navigate('/admin/perfil')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#f5f5f5] hover:bg-[#1a1a1a] cursor-pointer">
                        <User className="h-4 w-4" /> Mi Perfil
                      </button>
                    </>
                  )}
                  {isClient && !isAdmin && (
                    <>
                      <button onClick={() => navigate('/perfil')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#f5f5f5] hover:bg-[#1a1a1a] cursor-pointer">
                        <User className="h-4 w-4" /> Mi Perfil
                      </button>
                      <button onClick={() => navigate('/perfil?tab=favoritos')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#f5f5f5] hover:bg-[#1a1a1a] cursor-pointer">
                        <Heart className="h-4 w-4" /> Mis Favoritos
                      </button>
                      <button onClick={() => navigate('/perfil?tab=carrito')} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#f5f5f5] hover:bg-[#1a1a1a] cursor-pointer">
                        Mi Carrito
                      </button>
                    </>
                  )}
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[#e8998a] hover:bg-[#1a1a1a] cursor-pointer">
                    <LogOut className="h-4 w-4" /> Cerrar Sesión
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/login" className="icono-btn" aria-label="Iniciar sesión" title="Iniciar sesión">
              <User className="h-5 w-5" />
            </Link>
          )}

          {isClient && (
            <div className="relative">
              <button
                className="icono-btn"
                aria-label="Notificaciones"
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              >
                <Bell className="h-5 w-5" />
                {notifCount > 0 && <span className="contador">{notifCount > 99 ? '99+' : notifCount}</span>}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 border border-[#262626] bg-[#111111] z-50 max-h-96 overflow-hidden">
                  <div className="p-3 border-b border-[#262626] flex items-center justify-between">
                    <h3 className="jet text-xs uppercase tracking-widest text-[#8a8a8a]">Notificaciones</h3>
                    {notifCount > 0 && (
                      <button
                        onClick={async () => {
                          await notificaciones.marcarTodasComoLeidas();
                          actualizarContadorNotificaciones();
                        }}
                        className="jet text-xs text-[#f5f5f5] underline cursor-pointer"
                      >
                        Marcar todas leídas
                      </button>
                    )}
                  </div>
                  <div className="overflow-y-auto max-h-80">
                    {notificacionesList.length === 0 ? (
                      <div className="p-6 text-center">
                        <Bell className="w-8 h-8 text-[#262626] mx-auto mb-2" />
                        <p className="text-sm text-[#8a8a8a]">No tenés notificaciones</p>
                      </div>
                    ) : (
                      notificacionesList.map(notif => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificacionClick(notif)}
                          className={`p-3 border-b border-[#1a1a1a] cursor-pointer hover:bg-[#1a1a1a] transition-colors ${notif.leida === 0 ? 'bg-[#161616]' : ''}`}
                        >
                          <p className="text-xs font-medium text-[#f5f5f5] truncate">{notif.titulo}</p>
                          <p className="text-xs text-[#8a8a8a] truncate">{notif.mensaje}</p>
                        </div>
                      ))
                    )}
                  </div>
                  {notificacionesList.length > 0 && (
                    <div className="p-2 border-t border-[#262626] text-center">
                      <button
                        onClick={() => { navigate('/perfil?tab=notificaciones'); setNotifDropdownOpen(false); }}
                        className="jet text-xs text-[#f5f5f5] underline cursor-pointer"
                      >
                        Ver todas
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            className="carrito-btn"
            aria-label="Carrito"
            onClick={() => setCartDrawerOpen(true)}
          >
            <span className="jet hidden sm:inline">Carrito</span>
            <ShoppingBagIcon />
            {cartCount > 0 && <span className="jet">({cartCount > 99 ? '99+' : cartCount})</span>}
          </button>

          <button
            className="icono-btn menu-btn"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="noir-menu-movil lg:hidden">
          {LINKS.map(l => (
            <Link key={l.label} to={l.to} onClick={() => setMobileMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
          <form className="flex items-center gap-2 my-3 border border-[#262626] rounded-md bg-[#111111]" role="search" onSubmit={handleBuscar}>
            <span className="pl-3 text-[#8a8a8a]"><Search className="h-4 w-4" /></span>
            <input
              type="search"
              placeholder="Buscar fragancia…"
              aria-label="Buscar"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              className="w-full bg-transparent border-0 py-2.5 pr-3 text-sm text-[#f5f5f5] outline-none"
            />
          </form>
        </div>
      )}

      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </header>
  );
}

function ShoppingBagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
      <path d="M5 8h14l-1 12.5H6zM9 10V6.5a3 3 0 0 1 6 0V10" />
    </svg>
  );
}
