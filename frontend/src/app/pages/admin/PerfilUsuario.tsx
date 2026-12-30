import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { usuarios } from '../../../services/api';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { toast } from 'sonner';
import { Edit2, Lock, Save, ShieldCheck, X } from 'lucide-react';

interface UsuarioPerfilData {
    id: number;
    nombre: string;
    email: string;
    activo: number;
    roles: string | string[];
    accesos?: Array<{ id: number }>;
}

const obtenerRol = (roles: string | string[] | undefined): string =>
    Array.isArray(roles) ? roles[0] || '' : roles || '';

export function PerfilUsuario() {
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [usuarioCargado, setUsuarioCargado] = useState(false);

    // Controlan la visibilidad de los popups
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    // Datos disponibles para las cuentas administrativas.
    const [formData, setFormData] = useState({
        id: 0,
        nombre: '',
        email: '',
        roles: '',
        activo: 1,
        accesos: [] as Array<{ id: number }>,
    });
    const [editData, setEditData] = useState({ nombre: '', email: '' });

    const [passwordData, setPasswordData] = useState({
        nueva: '',
        repetir: ''
    });

    const [passMessage, setPassMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        let activo = true;

        const cargarUsuario = async () => {
            try {
                const serverData = await usuarios.getUsuarioActual() as UsuarioPerfilData;
                if (!activo) return;

                const usuarioActualizado = {
                    id: Number(serverData.id),
                    nombre: serverData.nombre || '',
                    email: serverData.email || '',
                    roles: obtenerRol(serverData.roles),
                    activo: Number(serverData.activo ?? 1),
                    accesos: Array.isArray(serverData.accesos) ? serverData.accesos : [],
                };
                setFormData(usuarioActualizado);
                setUsuarioCargado(usuarioActualizado.id > 0);
                localStorage.setItem('user', JSON.stringify(usuarioActualizado));
            } catch (error) {
                console.error('Error al cargar el perfil administrativo:', error);
                if (activo) toast.error('No se pudieron cargar los datos de tu perfil.');
            } finally {
                if (activo) setCargando(false);
            }
        };

        void cargarUsuario();
        return () => { activo = false; };
    }, []);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
        setPassMessage({ text: '', type: '' });
    };

    const handleSubmitDatos = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!formData.id || !editData.nombre.trim() || !formData.email.trim()) {
            toast.error('Completá un nombre y un email válidos.');
            return;
        }

        setGuardando(true);
        try {
            const usuarioPayload = {
                nombre: editData.nombre.trim(),
                email: formData.email.trim(),
                roles: formData.roles,
                activo: formData.activo,
            };
            await usuarios.updateUsuario(
                formData.id,
                usuarioPayload,
                formData.accesos.map((acceso) => Number(acceso.id))
            );
            const usuarioActualizado = { ...formData, ...usuarioPayload };
            setFormData(usuarioActualizado);
            localStorage.setItem('user', JSON.stringify(usuarioActualizado));
            toast.success('Tus datos se actualizaron correctamente.');
            setIsModalOpen(false);
        } catch (error: any) {
            console.error('Error al actualizar datos:', error);
            toast.error(error.response?.data?.message || 'No se pudieron guardar los datos personales.');
        } finally {
            setGuardando(false);
        }
    };

    const handleSubmitPassword = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (passwordData.nueva !== passwordData.repetir) {
            setPassMessage({ text: 'La nueva contraseña no coincide en ambos campos.', type: 'error' });
            return;
        }
        if (passwordData.nueva.length < 8 || !/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/.test(passwordData.nueva)) {
            setPassMessage({ text: 'Usá al menos 8 caracteres, incluyendo mayúsculas, minúsculas y números.', type: 'error' });
            return;
        }

        try {
            await usuarios.cambiarClave(passwordData.nueva, passwordData.repetir);
            toast.success('La contraseña se actualizó correctamente.');
            setPasswordData({ nueva: '', repetir: '' });
            setPassMessage({ text: '', type: '' });
            setIsPasswordModalOpen(false);
        } catch (error: any) {
            console.error('Error detallado del backend al cambiar contraseña:', error);
            setPassMessage({
                text: error.response?.data?.message || error.message || 'Ocurrió un error al intentar cambiar la contraseña.',
                type: 'error'
            });
        }
    };

    if (cargando) {
        return (
            <div className="min-h-screen bg-slate-50">
                <AdminSidebar />
                <main className="ml-0 px-4 pb-8 pt-20 text-center text-slate-500 sm:px-6 lg:ml-64 lg:p-8">
                    Cargando datos de tu cuenta...
                </main>
            </div>
        );
    }

    if (!usuarioCargado) {
        return (
            <div className="min-h-screen bg-slate-50">
                <AdminSidebar />
                <main className="ml-0 px-4 pb-8 pt-20 sm:px-6 lg:ml-64 lg:p-8">
                    <div className="mx-auto max-w-4xl rounded-2xl border border-rose-200 bg-white p-6 text-rose-700 shadow-sm">
                        No se pudieron cargar los datos de tu perfil. Actualizá la página e intentá nuevamente.
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />
            <main className="ml-0 min-w-0 px-4 pb-8 pt-20 sm:px-6 lg:ml-64 lg:p-8">
              <div className="mx-auto max-w-4xl">
            <p className="mb-2 text-sm text-slate-500">Administración / Configuración</p>
            <h1 className="mb-8 text-3xl font-bold tracking-tight text-[#1F3A5F]">Mi Perfil</h1>

            <div className="space-y-6">

                {/* TARJETA DE INFORMACIÓN PERSONAL */}
                <div className="bg-white shadow-sm border rounded-lg p-6">
                    <div className="flex justify-between items-center border-b pb-4 mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">Información Personal</h2>
                        <button
                            onClick={() => {
                                setEditData({ nombre: formData.nombre, email: formData.email });
                                setIsModalOpen(true);
                            }}
                            className="flex items-center text-sm font-medium text-[#2563EB] hover:text-blue-800 transition-colors bg-blue-50 px-3 py-1.5 rounded-md cursor-pointer"
                        >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Editar Datos
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <p className="text-sm text-gray-500">Nombre</p>
                            <p className="font-medium text-gray-900">{formData.nombre || '—'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Email</p>
                            <p className="font-medium text-gray-900">{formData.email || '—'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Rol</p>
                            <p className="flex items-center gap-2 font-medium text-gray-900">
                                <ShieldCheck className="size-4 text-[#315477]" />
                                {formData.roles || '—'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Estado de la cuenta</p>
                            <p className="font-medium text-gray-900">{formData.activo ? 'Activa' : 'Inactiva'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Accesos asignados</p>
                            <p className="font-medium text-gray-900">{formData.accesos.length}</p>
                        </div>
                    </div>
                </div>

                {/* TARJETA DE SEGURIDAD (CAMBIO DE CONTRASEÑA) */}
                <div className="bg-white shadow-sm border rounded-lg p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">Seguridad y Contraseña</h2>
                        <p className="mt-1 text-sm text-gray-500">Actualizá la contraseña de acceso al panel administrativo.</p>
                    </div>
                    <button
                        onClick={() => {
                            setPasswordData({ nueva: '', repetir: '' });
                            setPassMessage({ text: '', type: '' });
                            setIsPasswordModalOpen(true);
                        }}
                        className="flex items-center text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md cursor-pointer whitespace-nowrap"
                    >
                        <Lock className="mr-2 size-4" />
                        Cambiar Contraseña
                    </button>
                </div>

            </div>

            {/* POPUP (MODAL) PARA EDITAR DATOS PERSONALES */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/30 backdrop-blur-md p-4">
                    <div className="bg-white rounded-lg shadow-2xl border w-full max-w-2xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center border-b p-5 sticky top-0 bg-white">
                            <h2 className="text-xl font-bold text-gray-800">Editar Datos Personales</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitDatos} className="p-5 space-y-6">
                            <div className="grid grid-cols-1 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                                    <input type="text" name="nombre" value={editData.nombre} onChange={handleChange} className="w-full border-gray-300 rounded-md border p-2 bg-gray-50" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input type="email" name="email" value={editData.email} readOnly className="w-full cursor-not-allowed rounded-md border border-gray-300 bg-slate-100 p-2 text-slate-500" />
                                </div>
                            </div>
                            <p className="text-sm text-slate-500">El email se utiliza para iniciar sesión. El rol, estado y accesos actuales se conservan al guardar.</p>

                            <div className="pt-4 flex justify-end gap-3 border-t mt-6 pt-5">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors font-medium cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardando}
                                    className="flex items-center gap-2 rounded-md bg-[#2563EB] px-6 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save className="size-4" />
                                    {guardando ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* POPUP (MODAL) PARA CAMBIAR CONTRASEÑA */}
            {isPasswordModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/30 backdrop-blur-md p-4">
                    <div className="bg-white rounded-lg shadow-2xl border w-full max-w-md overflow-y-auto">

                        <div className="flex justify-between items-center border-b p-5 sticky top-0 bg-white">
                            <h2 className="text-xl font-bold text-gray-800">Cambiar Contraseña</h2>
                            <button
                                onClick={() => setIsPasswordModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitPassword} className="p-5 space-y-4">
                            {passMessage.text && (
                                <div className={`p-3 rounded text-sm ${passMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                                    {passMessage.text}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Contraseña</label>
                                <input type="password" name="nueva" value={passwordData.nueva} onChange={handlePasswordChange} className="w-full border-gray-300 rounded-md border p-2" required />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Repetir Nueva Contraseña</label>
                                <input type="password" name="repetir" value={passwordData.repetir} onChange={handlePasswordChange} className="w-full border-gray-300 rounded-md border p-2" required />
                            </div>
                            <p className="text-xs text-slate-500">Debe tener al menos 8 caracteres, con mayúsculas, minúsculas y números.</p>

                            <div className="pt-4 flex justify-end gap-3 border-t mt-6 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsPasswordModalOpen(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors font-medium cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="bg-gray-800 text-white px-5 py-2 rounded-md hover:bg-gray-900 transition-colors font-medium cursor-pointer"
                                >
                                    Actualizar Contraseña
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
              </div>
            </main>
        </div>
    );
}