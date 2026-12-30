
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { AdminSidebar } from '../../../components/admin/AdminSidebar';
import { usuarios } from '../../../../services/api';
import {
    Users,
    UserPlus,
    Pencil,
    Search,
    X,
    ShieldCheck,
    UserRound,
    RefreshCw,
} from 'lucide-react';

interface UsuarioLista {
    id: number;
    nombre: string;
    email: string;
    activo: number | boolean;
    es_admin?: boolean;
}

export function ConfiguracionUsuarios() {
    const navigate = useNavigate();

    const [listaUsuarios, setListaUsuarios] = useState<UsuarioLista[]>([]);
    const [cargando, setCargando] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [pageSize, setPageSize] = useState(25);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    const cargarUsuarios = async (filtro = '') => {
        setCargando(true);

        try {
            const response = await usuarios.getAllUsuarios(filtro, 0, pageSize);
            setListaUsuarios(response.registros || response.data || []);
            setSelectedUserId(null);
        } catch (error) {
            console.error('Error al cargar la lista de usuarios:', error);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarUsuarios();
    }, [pageSize]);

    const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            cargarUsuarios(busqueda);
        }
    };

    const handleClearSearch = () => {
        setBusqueda('');
        cargarUsuarios('');
    };

    const handleNuevo = () => {
        navigate('/admin/configuracion/usuarios/nuevo');
    };

    const handleEditar = () => {
        if (selectedUserId === null) {
            return;
        }

        navigate(`/admin/configuracion/usuarios/editar/${selectedUserId}`);
    };

    const activos = listaUsuarios.filter((user) => Boolean(user.activo)).length;
    const administradores = listaUsuarios.filter((user) => Boolean(user.es_admin)).length;

    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />

            <main className="ml-0 min-w-0 md:ml-64">
                <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">

                    {/* Encabezado */}
                    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                                <Users className="h-4 w-4" />
                                <span>Administración</span>
                                <span>/</span>
                                <span className="text-slate-700">Usuarios</span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Gestión de usuarios
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Administrá los usuarios, sus estados y los accesos al sistema.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleNuevo}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto"
                        >
                            <UserPlus className="h-4 w-4" />
                            Nuevo usuario
                        </button>
                    </header>

                    {/* Indicadores */}
                    <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Usuarios encontrados
                                    </p>
                                    <p className="mt-2 text-3xl font-bold text-slate-900">
                                        {listaUsuarios.length}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                                    <Users className="h-5 w-5 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Activos en la página
                                    </p>
                                    <p className="mt-2 text-3xl font-bold text-emerald-600">
                                        {activos}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                                    <UserRound className="h-5 w-5 text-emerald-600" />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Administradores en la página
                                    </p>
                                    <p className="mt-2 text-3xl font-bold text-violet-600">
                                        {administradores}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50">
                                    <ShieldCheck className="h-5 w-5 text-violet-600" />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Tabla */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Listado de usuarios
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Seleccioná un usuario para modificar sus datos.
                                </p>
                            </div>

                            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                                <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        type="text"
                                        placeholder="Buscar por nombre..."
                                        value={busqueda}
                                        onChange={(e) => setBusqueda(e.target.value)}
                                        onKeyDown={handleSearch}
                                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                    />

                                    {busqueda && (
                                        <button
                                            type="button"
                                            onClick={handleClearSearch}
                                            aria-label="Limpiar búsqueda"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>

                                <select
                                    value={pageSize}
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                    aria-label="Cantidad de usuarios por página"
                                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value={10}>10 por página</option>
                                    <option value={25}>25 por página</option>
                                    <option value={50}>50 por página</option>
                                </select>

                                <button
                                    type="button"
                                    onClick={() => cargarUsuarios(busqueda)}
                                    disabled={cargando}
                                    aria-label="Actualizar listado"
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <RefreshCw className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} />
                                    Actualizar
                                </button>

                                <button
                                    type="button"
                                    onClick={handleEditar}
                                    disabled={selectedUserId === null}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                                >
                                    <Pencil className="h-4 w-4" />
                                    Editar
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">ID</th>
                                    <th className="px-5 py-4 font-semibold">Usuario</th>
                                    <th className="px-5 py-4 font-semibold">Email</th>
                                    <th className="px-5 py-4 font-semibold">Estado</th>
                                    <th className="px-5 py-4 font-semibold">Administrador</th>
                                </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                {cargando ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                                            Cargando usuarios...
                                        </td>
                                    </tr>
                                ) : listaUsuarios.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-12 text-center">
                                            <Users className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                                            <p className="font-medium text-slate-600">
                                                No se encontraron usuarios
                                            </p>
                                            <p className="mt-1 text-slate-400">
                                                Probá con otra búsqueda o creá un usuario nuevo.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    listaUsuarios.map((user) => {
                                        const seleccionado = selectedUserId === user.id;

                                        return (
                                            <tr
                                                key={user.id}
                                                onClick={() => setSelectedUserId(user.id)}
                                                onDoubleClick={() => navigate(`/admin/configuracion/usuarios/editar/${user.id}`)}
                                                className={`cursor-pointer transition ${
                                                    seleccionado
                                                        ? 'bg-blue-50'
                                                        : 'hover:bg-slate-50'
                                                }`}
                                            >
                                                <td className="px-5 py-4 font-medium text-slate-500">
                                                    {user.id}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                                                            seleccionado
                                                                ? 'bg-blue-100 text-blue-700'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            {user.nombre.trim().charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="font-semibold text-slate-800">
                                                                {user.nombre}
                                                            </span>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {user.email}
                                                </td>

                                                <td className="px-5 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                            user.activo
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}>
                                                            <span className={`h-1.5 w-1.5 rounded-full ${
                                                                user.activo ? 'bg-emerald-500' : 'bg-slate-400'
                                                            }`} />
                                                            {user.activo ? 'Activo' : 'Inactivo'}
                                                        </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {user.es_admin ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                                                                <ShieldCheck className="h-3.5 w-3.5" />
                                                                Sí
                                                            </span>
                                                    ) : (
                                                        <span className="text-slate-400">No</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                                </tbody>
                            </table>
                        </div>

                        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500">
                            {listaUsuarios.length} usuarios cargados en esta página
                            {selectedUserId !== null && (
                                <span className="ml-2 text-blue-600">
                                    · Usuario ID {selectedUserId} seleccionado
                                </span>
                            )}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}