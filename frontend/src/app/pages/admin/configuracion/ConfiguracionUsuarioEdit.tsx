
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { AdminSidebar } from '../../../components/admin/AdminSidebar';
import { usuarios, accesos } from '../../../../services/api';
import { toast } from 'sonner';
import {
    ArrowLeft,
    UserRound,
    Mail,
    LockKeyhole,
    ShieldCheck,
    KeyRound,
    Save,
    UserPlus,
    LoaderCircle,
    Check,
} from 'lucide-react';

interface CategoriaAcceso {
    id: number;
    nombre: string;
}

interface Acceso {
    id: number;
    categoria_id: number;
    nombre: string;
    orden: number;
}

type FormDataUsuario = {
    nombre: string;
    email: string;
    password: string;
    activo: number;
    roles: string;
};

export function ConfiguracionUsuarioEdit() {
    const { id } = useParams();
    const navigate = useNavigate();

    const esNuevo = !id;

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [todosLosAccesos, setTodosLosAccesos] = useState<Acceso[]>([]);
    const [categoriasAcceso, setCategoriasAcceso] = useState<CategoriaAcceso[]>([]);
    const [accesosSeleccionados, setAccesosSeleccionados] = useState<number[]>([]);

    const [formData, setFormData] = useState<FormDataUsuario>({
        nombre: '',
        email: '',
        password: '',
        activo: 1,
        roles: 'ROLE_USER',
    });

    useEffect(() => {
        const cargarDatos = async () => {
            setCargando(true);

            try {
                // Cargar categorías y accesos disponibles
                try {
                    const responseAccesos = await accesos.getAllAccesos();

                    const respuesta = responseAccesos as {
                        categorias?: CategoriaAcceso[];
                        accesos?: Acceso[];
                    };

                    setCategoriasAcceso(
                        Array.isArray(respuesta.categorias)
                            ? respuesta.categorias
                            : []
                    );

                    setTodosLosAccesos(
                        Array.isArray(respuesta.accesos)
                            ? respuesta.accesos
                            : []
                    );
                } catch (error) {
                    console.error('Error al cargar los accesos:', error);
                    setCategoriasAcceso([]);
                    setTodosLosAccesos([]);
                    toast.error('No se pudieron cargar los accesos disponibles.');
                }

                // En modo alta no hay usuario para consultar
                if (esNuevo) {
                    return;
                }

                const userData = await usuarios.getUsuarioById(id);

                if (!userData) {
                    toast.error('No se encontraron los datos del usuario.');
                    return;
                }

                setFormData({
                    nombre: userData.nombre || '',
                    email: userData.email || '',
                    password: '',
                    activo: userData.activo ? 1 : 0,
                    roles: Array.isArray(userData.roles)
                        ? userData.roles[0] || 'ROLE_USER'
                        : userData.roles || 'ROLE_USER',
                });

                const accesosAsignados = await usuarios.getAccesos(id);

                if (Array.isArray(accesosAsignados)) {
                    const idsAsignados = accesosAsignados.map((acceso) =>
                        typeof acceso === 'number' ? acceso : acceso.id
                    );

                    setAccesosSeleccionados(idsAsignados);
                }
            } catch (error) {
                console.error('Error al cargar los datos del usuario:', error);
                toast.error(
                    esNuevo
                        ? 'No se pudieron cargar los datos necesarios para el alta.'
                        : 'No se pudieron cargar los datos del usuario.'
                );
            } finally {
                setCargando(false);
            }
        };

        cargarDatos();
    }, [id, esNuevo]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: name === 'activo' ? Number(value) : value,
        }));
    };

    const handleAccesoToggle = (accesoId: number) => {
        setAccesosSeleccionados((prev) =>
            prev.includes(accesoId)
                ? prev.filter((idAcceso) => idAcceso !== accesoId)
                : [...prev, accesoId]
        );
    };


    const accesosAgrupados = categoriasAcceso
        .map((categoria) => ({
            ...categoria,
            accesos: todosLosAccesos
                .filter((acceso) => acceso.categoria_id === categoria.id)
                .sort((a, b) => a.orden - b.orden),
        }))
        .filter((categoria) => categoria.accesos.length > 0);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!formData.nombre.trim() || !formData.email.trim()) {
            toast.error('Completá el nombre y el email.');
            return;
        }

        if (esNuevo && !formData.password.trim()) {
            toast.error('La contraseña es obligatoria para crear un usuario.');
            return;
        }

        setGuardando(true);

        try {
            const usuarioPayload = {
                nombre: formData.nombre.trim(),
                email: formData.email.trim(),
                activo: Number(formData.activo),
                roles: formData.roles,
                ...(formData.password.trim()
                    ? { password: formData.password }
                    : {}),
            };

            if (esNuevo) {
                await usuarios.createUsuario(
                    usuarioPayload,
                    accesosSeleccionados
                );

                toast.success('¡Usuario creado correctamente!');
            } else {
                await usuarios.updateUsuario(
                    id!,
                    usuarioPayload,
                    accesosSeleccionados
                );

                toast.success('¡Usuario actualizado correctamente!');
            }

            navigate('/admin/usuarios');
        } catch (error) {
            console.error('Error al guardar el usuario:', error);

            toast.error(
                esNuevo
                    ? 'Hubo un error al crear el usuario.'
                    : 'Hubo un error al actualizar el usuario.'
            );
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) {
        return (
            <div className="min-h-screen bg-slate-50">
                <AdminSidebar />

                <main className="ml-0 flex min-h-screen items-center justify-center p-4 md:ml-64">
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                        <LoaderCircle className="h-5 w-5 animate-spin text-blue-600" />
                        Cargando formulario...
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <AdminSidebar />

            <main className="ml-0 min-w-0 md:ml-64">
                <div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">

                    {/* Encabezado */}
                    <header className="mb-7">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/usuarios')}
                            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Volver al listado
                        </button>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                                    <UserRound className="h-4 w-4" />
                                    <span>Administración</span>
                                    <span>/</span>
                                    <span>Usuarios</span>
                                </div>

                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    {esNuevo ? 'Crear usuario' : 'Editar usuario'}
                                </h1>

                                <p className="mt-2 text-sm text-slate-500">
                                    {esNuevo
                                        ? 'Completá los datos y definí los accesos del nuevo usuario.'
                                        : `Modificá los datos y permisos de ${formData.nombre || 'este usuario'}.`}
                                </p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center self-start rounded-2xl bg-blue-100 text-blue-600 sm:h-14 sm:w-14">
                                {esNuevo
                                    ? <UserPlus className="h-6 w-6" />
                                    : <UserRound className="h-6 w-6" />}
                            </div>
                        </div>
                    </header>

                    <form
                        id="usuario-form"
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        {/* Datos personales */}
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <UserRound className="h-5 w-5" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-slate-900">
                                        Datos del usuario
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Información básica de la cuenta
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="nombre"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Nombre completo *
                                    </label>

                                    <div className="relative">
                                        <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                        <input
                                            id="nombre"
                                            type="text"
                                            name="nombre"
                                            value={formData.nombre}
                                            onChange={handleChange}
                                            placeholder="Nombre y apellido"
                                            autoComplete="name"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Correo electrónico *
                                    </label>

                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="usuario@ejemplo.com"
                                            autoComplete="email"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Contraseña {esNuevo ? '*' : '(opcional)'}
                                    </label>

                                    <div className="relative">
                                        <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                        <input
                                            id="password"
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder={esNuevo
                                                ? 'Ingresá una contraseña'
                                                : 'Dejar vacía para mantenerla'}
                                            autoComplete={esNuevo ? 'new-password' : 'new-password'}
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                            required={esNuevo}
                                        />
                                    </div>

                                    <p className="mt-2 text-xs leading-5 text-slate-500">
                                        La contraseña debe tener al menos 8 caracteres, mayúsculas, minúsculas y un número.
                                    </p>
                                </div>

                                <div>
                                    <label
                                        htmlFor="roles"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Rol del usuario *
                                    </label>

                                    <div className="relative">
                                        <ShieldCheck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                        <select
                                            id="roles"
                                            name="roles"
                                            value={formData.roles}
                                            onChange={handleChange}
                                            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                        >
                                            <option value="ROLE_USER">Usuario</option>
                                            <option value="ROLE_ADMIN">Administrador</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="lg:col-span-2">
                                    <label
                                        htmlFor="activo"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Estado de la cuenta
                                    </label>

                                    <select
                                        id="activo"
                                        name="activo"
                                        value={formData.activo}
                                        onChange={handleChange}
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:max-w-sm"
                                    >
                                        <option value={1}>Activo</option>
                                        <option value={0}>Inactivo</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        {/* Accesos */}
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                        <KeyRound className="h-5 w-5" />
                                    </div>

                                    <div>
                                        <h2 className="font-semibold text-slate-900">
                                            Accesos al sistema
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Seleccioná los módulos que podrá utilizar
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                                    {accesosSeleccionados.length} seleccionados
                                </span>
                            </div>

                            <div className="p-5 sm:p-6">

                                {accesosAgrupados.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
                                        <KeyRound className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                                        <p className="text-sm font-medium text-slate-600">
                                            No hay accesos disponibles
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            No se encontraron permisos para asignar.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                                        {accesosAgrupados.map((categoria) => (
                                            <div
                                                key={categoria.id}
                                                className="overflow-hidden rounded-xl border border-slate-200"
                                            >
                                                <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                                                    <h3 className="text-sm font-semibold text-slate-800">
                                                        {categoria.nombre}
                                                    </h3>
                                                </div>

                                                <div className="space-y-1 p-3">
                                                    {categoria.accesos.map((acc) => {
                                                        const seleccionado =
                                                            accesosSeleccionados.includes(acc.id);

                                                        return (
                                                            <label
                                                                key={acc.id}
                                                                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                                                                    seleccionado
                                                                        ? 'border-blue-200 bg-blue-50/70'
                                                                        : 'border-transparent hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={seleccionado}
                                                                    onChange={() =>
                                                                        handleAccesoToggle(acc.id)
                                                                    }
                                                                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                                />

                                                                <span className="min-w-0 flex-1 text-sm text-slate-700">
                                                                    {acc.nombre}
                                                                </span>

                                                                {seleccionado && (
                                                                    <Check className="h-4 w-4 shrink-0 text-blue-600" />
                                                                )}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Acciones */}
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <button
                                type="button"
                                onClick={() => navigate('/admin/usuarios')}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                form="usuario-form"
                                disabled={guardando}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {guardando ? (
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                ) : esNuevo ? (
                                    <UserPlus className="h-4 w-4" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}

                                {guardando
                                    ? 'Guardando...'
                                    : esNuevo
                                        ? 'Crear usuario'
                                        : 'Guardar cambios'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}