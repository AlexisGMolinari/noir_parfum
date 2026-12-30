import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import {
    UserCog,
    ShoppingBag,
    MessageSquare,
    Bell,
    Heart,
    ShoppingCart,
    LogOut,
    ShieldCheck
} from 'lucide-react';
import { getClienteActual, logoutCliente } from '../../../services/api';
import { PerfilDatosTab } from './components/PerfilDatosTab';
import { PerfilComprasTab } from './components/PerfilComprasTab';
import { PerfilMensajeriaTab } from './components/PerfilMensajeriaTab';
import { PerfilNotificacionesTab } from './components/PerfilNotificacionesTab';
import { PerfilFavoritosTab } from './components/PerfilFavoritosTab';
import { PerfilCarritoTab } from './components/PerfilCarritoTab';

type TabKey = 'datos' | 'compras' | 'consultas' | 'notificaciones' | 'favoritos' | 'carrito';

interface TabItem {
    key: TabKey;
    label: string;
    icon: typeof UserCog;
    description: string;
}

const TABS: TabItem[] = [
    {
        key: 'datos',
        label: 'Configuración de mi perfil',
        icon: UserCog,
        description: 'Datos personales, direcciones de entrega y seguridad'
    },
    {
        key: 'compras',
        label: 'Mis compras',
        icon: ShoppingBag,
        description: 'Historial de pedidos y estado de envíos'
    },
    {
        key: 'consultas',
        label: 'Mis consultas y respuestas',
        icon: MessageSquare,
        description: 'Mensajería directa con nuestros especialistas'
    },
    {
        key: 'notificaciones',
        label: 'Notificaciones',
        icon: Bell,
        description: 'Alertas de descuentos y estados de compras'
    },
    {
        key: 'favoritos',
        label: 'Mis favoritos',
        icon: Heart,
        description: 'Armazones y productos guardados'
    },
    {
        key: 'carrito',
        label: 'Mi carrito',
        icon: ShoppingCart,
        description: 'Productos seleccionados listos para comprar'
    }
];

export function PerfilCliente() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    // Determinar la pestaña activa desde la URL o por defecto 'datos'
    const tabParam = searchParams.get('tab') as TabKey;
    const [activeTab, setActiveTab] = useState<TabKey>(
        TABS.some((t) => t.key === tabParam) ? tabParam : 'datos'
    );

    const [clienteNombre, setClienteNombre] = useState<string>('');
    const [clienteEmail, setClienteEmail] = useState<string>('');

    // Sincronizar estado local con parámetro en URL
    useEffect(() => {
        if (tabParam && TABS.some((t) => t.key === tabParam) && tabParam !== activeTab) {
            setActiveTab(tabParam);
        }
    }, [tabParam, activeTab]);

    const handleTabChange = (key: TabKey) => {
        setActiveTab(key);
        setSearchParams({ tab: key });
    };

    // Cargar datos básicos de cabecera
    const cargarInfoCabecera = useCallback(async () => {
        const clienteGuardado = localStorage.getItem('cliente');
        if (clienteGuardado) {
            try {
                const c = JSON.parse(clienteGuardado);
                setClienteNombre(`${c.nombre || ''} ${c.apellidos || ''}`.trim());
                setClienteEmail(c.email || '');
            } catch (e) {
                console.error(e);
            }
        }

        try {
            const data = await getClienteActual();
            if (data) {
                setClienteNombre(`${data.nombre || ''} ${data.apellidos || ''}`.trim());
                setClienteEmail(data.email || '');
            }
        } catch (e) {
            console.error('Error al sincronizar cabecera de perfil:', e);
        }
    }, []);

    useEffect(() => {
        cargarInfoCabecera();
    }, [cargarInfoCabecera]);

    const handleLogout = () => {
        if (window.confirm('¿Deseas cerrar tu sesión?')) {
            logoutCliente();
            navigate('/login');
        }
    };

    const getIniciales = (nombreCompleto: string, email: string) => {
        if (nombreCompleto) {
            const partes = nombreCompleto.split(' ').filter(Boolean);
            if (partes.length >= 2) {
                return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
            }
            if (partes.length === 1 && partes[0].length >= 1) {
                return partes[0].substring(0, 2).toUpperCase();
            }
        }
        if (email) {
            return email.substring(0, 2).toUpperCase();
        }
        return 'CL';
    };

    return (
        <div className="bg-gray-50/60 min-h-screen py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* HERO CARD DE CABECERA */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#1F3A5F] to-[#2563EB] text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
                            {getIniciales(clienteNombre, clienteEmail)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold text-[#1F3A5F]">
                                    {clienteNombre || 'Mi Cuenta'}
                                </h1>
                                <span className="inline-flex items-center text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                                    Cliente
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-0.5">{clienteEmail || 'Panel de autogestión'}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer shrink-0"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Cerrar Sesión
                    </button>
                </div>

                {/* ESTRUCTURA PRINCIPAL DE PESTAÑAS (SIDEBAR + CONTENIDO) */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                    {/* BARRA LATERAL DE NAVEGACIÓN (DESKTOP) Y TABS (MOBILE) */}
                    <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-3">
                        {/* Selector Mobile */}
                        <div className="lg:hidden flex overflow-x-auto gap-2 pb-2 scrollbar-none">
                            {TABS.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => handleTabChange(tab.key)}
                                        className={`flex items-center whitespace-nowrap px-3.5 py-2 rounded-xl text-sm font-medium transition-all shrink-0 cursor-pointer ${
                                            isActive
                                                ? 'bg-[#2563EB] text-white shadow-sm font-semibold'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4 mr-1.5 shrink-0" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Menú Lateral Desktop */}
                        <nav className="hidden lg:flex flex-col space-y-1">
                            {TABS.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => handleTabChange(tab.key)}
                                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all text-left cursor-pointer ${
                                            isActive
                                                ? 'bg-[#1F3A5F] text-white shadow-sm font-semibold'
                                                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon
                                                className={`w-5 h-5 shrink-0 ${
                                                    isActive ? 'text-white' : 'text-gray-400'
                                                }`}
                                            />
                                            <span>{tab.label}</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    {/* CONTENIDO PRINCIPAL SEGÚN LA PESTAÑA SELECCIONADA */}
                    <main className="lg:col-span-3">
                        {activeTab === 'datos' && (
                            <PerfilDatosTab onDatosActualizados={cargarInfoCabecera} />
                        )}
                        {activeTab === 'compras' && <PerfilComprasTab />}
                        {activeTab === 'consultas' && <PerfilMensajeriaTab />}
                        {activeTab === 'notificaciones' && <PerfilNotificacionesTab />}
                        {activeTab === 'favoritos' && <PerfilFavoritosTab />}
                        {activeTab === 'carrito' && <PerfilCarritoTab />}
                    </main>
                </div>
            </div>
        </div>
    );
}
export default PerfilCliente;
