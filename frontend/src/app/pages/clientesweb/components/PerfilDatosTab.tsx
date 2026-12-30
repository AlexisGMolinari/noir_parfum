import React, { useState, useEffect, useCallback } from 'react';
import { Edit2, Lock, Plus, MapPin, Trash2, CheckCircle2, Home, X, AlertCircle } from 'lucide-react';
import { getClienteActual, clientesWeb } from '../../../../services/api';
import { DireccionEnvio } from '../../../../data';

interface PerfilDatosTabProps {
    onDatosActualizados?: () => void;
}

export const PerfilDatosTab: React.FC<PerfilDatosTabProps> = ({ onDatosActualizados }) => {
    const [cargando, setCargando] = useState(true);
    const [cargandoDirecciones, setCargandoDirecciones] = useState(false);

    // Estados de modales
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [editingAddressId, setEditingAddressId] = useState<number | null>(null);

    // Estado para los datos personales
    const [formData, setFormData] = useState({
        id: '',
        nombre: '',
        apellidos: '',
        email: '',
        telefono: '',
        documento: '',
        dia: '',
        mes: '',
        anio: '',
        recibe_novedades: 0,
        localidad_id: 1,
        localidad: '',
        activo: 1,
    });

    // Estado para direcciones de envío
    const [direcciones, setDirecciones] = useState<DireccionEnvio[]>([]);
    const [addressForm, setAddressForm] = useState({
        calle: '',
        depto: '',
        entre_calles: '',
        descripcion: '',
        es_principal: 0,
    });

    // Estado para cambio de contraseña
    const [passwordData, setPasswordData] = useState({
        actual: '',
        nueva: '',
        repetir: '',
    });
    const [passMessage, setPassMessage] = useState({ text: '', type: '' });
    const [guardandoPass, setGuardandoPass] = useState(false);
    const [guardandoDatos, setGuardandoDatos] = useState(false);
    const [guardandoDireccion, setGuardandoDireccion] = useState(false);

    // 1. Cargar datos del cliente
    const cargarDatosCliente = useCallback(async () => {
        const clienteGuardado = localStorage.getItem('cliente');
        const token = localStorage.getItem('cliente_token');

        if (!token) {
            setCargando(false);
            return;
        }

        if (clienteGuardado) {
            try {
                const localData = JSON.parse(clienteGuardado);
                setFormData((prev) => ({
                    ...prev,
                    id: localData.id || '',
                    nombre: localData.nombre || '',
                    apellidos: localData.apellidos || '',
                    email: localData.email || '',
                    telefono: localData.telefono || '',
                    documento: localData.documento || '',
                    recibe_novedades: localData.recibe_novedades || 0,
                }));
            } catch (e) {
                console.error('Error leyendo localstorage:', e);
            }
        }

        try {
            const serverData = await getClienteActual();
            setFormData((prev) => ({
                ...prev,
                id: serverData.id || prev.id,
                nombre: serverData.nombre || prev.nombre,
                apellidos: serverData.apellidos || prev.apellidos,
                email: serverData.email || prev.email,
                telefono: serverData.telefono || prev.telefono,
                documento: serverData.documento || prev.documento,
                dia: serverData.dia || '',
                mes: serverData.mes || '',
                anio: serverData.anio || '',
                localidad: serverData.localidad || '',
                localidad_id: serverData.localidad_id || prev.localidad_id,
                recibe_novedades: serverData.recibe_novedades ?? prev.recibe_novedades,
            }));
        } catch (error) {
            console.error('Error al cargar datos del cliente:', error);
        } finally {
            setCargando(false);
        }
    }, []);

    // 2. Cargar direcciones de envío
    const cargarDirecciones = useCallback(async () => {
        setCargandoDirecciones(true);
        try {
            const data = await clientesWeb.getDirecciones();
            setDirecciones(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error al cargar direcciones de envío:', error);
        } finally {
            setCargandoDirecciones(false);
        }
    }, []);

    useEffect(() => {
        cargarDatosCliente();
        cargarDirecciones();
    }, [cargarDatosCliente, cargarDirecciones]);

    // Manejador de cambios en datos personales
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? ((e.target as HTMLInputElement).checked ? 1 : 0) : value,
        }));
    };

    // Manejador de cambios en formulario de direcciones
    const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setAddressForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? ((e.target as HTMLInputElement).checked ? 1 : 0) : value,
        }));
    };

    // Manejador de cambios en contraseña
    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData((prev) => ({ ...prev, [name]: value }));
        setPassMessage({ text: '', type: '' });
    };

    // Guardar datos personales
    const handleSubmitDatos = async (e: React.FormEvent) => {
        e.preventDefault();
        setGuardandoDatos(true);
        const clienteId = Number(formData.id);
        const clientePayload = {
            id: clienteId,
            telefono: Number(formData.telefono),
            email: formData.email,
            documento: Number(formData.documento),
            dia: Number(formData.dia),
            mes: Number(formData.mes),
            anio: Number(formData.anio),
            recibe_novedades: Number(formData.recibe_novedades),
            nombre: formData.nombre,
            apellidos: formData.apellidos,
            localidad_id: Number(formData.localidad_id || 1),
            activo: Number(formData.activo || 1),
        };

        try {
            await clientesWeb.updateCliente(clienteId, clientePayload);
            const clienteActualizado = {
                ...JSON.parse(localStorage.getItem('cliente') || '{}'),
                ...clientePayload,
            };
            localStorage.setItem('cliente', JSON.stringify(clienteActualizado));
            setIsEditModalOpen(false);
            if (onDatosActualizados) {
                onDatosActualizados();
            }
            alert('¡Datos personales actualizados con éxito!');
        } catch (error: any) {
            console.error('Error al actualizar datos:', error);
            alert(error.response?.data?.message || 'Hubo un error al guardar los datos personales.');
        } finally {
            setGuardandoDatos(false);
        }
    };

    // Guardar cambio de contraseña
    const handleSubmitPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!passwordData.actual || !passwordData.nueva || !passwordData.repetir) {
            setPassMessage({ text: 'Por favor, completa todos los campos de contraseña.', type: 'error' });
            return;
        }
        if (passwordData.nueva !== passwordData.repetir) {
            setPassMessage({ text: 'La nueva contraseña no coincide en ambos campos.', type: 'error' });
            return;
        }
        if (passwordData.nueva.length < 6) {
            setPassMessage({ text: 'La nueva contraseña debe tener al menos 6 caracteres.', type: 'error' });
            return;
        }

        setGuardandoPass(true);
        try {
            await clientesWeb.cambiarClave(passwordData.actual, passwordData.nueva);
            alert('¡Contraseña actualizada correctamente!');
            setPasswordData({ actual: '', nueva: '', repetir: '' });
            setPassMessage({ text: '', type: '' });
            setIsPasswordModalOpen(false);
        } catch (error: any) {
            console.error('Error al cambiar contraseña:', error);
            setPassMessage({
                text: error.response?.data?.message || 'Ocurrió un error al intentar cambiar la contraseña.',
                type: 'error',
            });
        } finally {
            setGuardandoPass(false);
        }
    };

    // Abrir modal de dirección para crear
    const handleOpenNewAddressModal = () => {
        setEditingAddressId(null);
        setAddressForm({
            calle: '',
            depto: '',
            entre_calles: '',
            descripcion: '',
            es_principal: direcciones.length === 0 ? 1 : 0,
        });
        setIsAddressModalOpen(true);
    };

    // Abrir modal de dirección para editar
    const handleOpenEditAddressModal = (dir: DireccionEnvio) => {
        setEditingAddressId(dir.id);
        setAddressForm({
            calle: dir.calle || '',
            depto: dir.depto || '',
            entre_calles: dir.entre_calles || '',
            descripcion: dir.descripcion || '',
            es_principal: dir.es_principal || 0,
        });
        setIsAddressModalOpen(true);
    };

    // Guardar dirección (crear o editar)
    const handleSubmitAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!addressForm.calle.trim()) {
            alert('Por favor ingrese la calle y numeración.');
            return;
        }

        setGuardandoDireccion(true);
        try {
            if (editingAddressId) {
                await clientesWeb.updateDireccion(editingAddressId, addressForm);
            } else {
                await clientesWeb.createDireccion(addressForm);
            }
            setIsAddressModalOpen(false);
            await cargarDirecciones();
        } catch (error: any) {
            console.error('Error al guardar la dirección:', error);
            alert(error.response?.data?.message || 'Error al guardar la dirección.');
        } finally {
            setGuardandoDireccion(false);
        }
    };

    // Eliminar dirección
    const handleDeleteAddress = async (id: number) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar esta dirección de entrega?')) {
            return;
        }
        try {
            await clientesWeb.deleteDireccion(id);
            await cargarDirecciones();
        } catch (error: any) {
            console.error('Error al eliminar la dirección:', error);
            alert(error.response?.data?.message || 'Error al eliminar la dirección.');
        }
    };

    // Establecer dirección como principal
    const handleSetPrincipalAddress = async (id: number) => {
        try {
            await clientesWeb.setDireccionPrincipal(id);
            await cargarDirecciones();
        } catch (error: any) {
            console.error('Error al establecer dirección principal:', error);
            alert('Error al actualizar la dirección principal.');
        }
    };

    if (cargando) {
        return (
            <div className="flex items-center justify-center py-12 text-gray-500">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
                Cargando información del perfil...
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* 1. INFORMACIÓN PERSONAL */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 mb-6 gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Datos Personales</h2>
                        <p className="text-sm text-gray-500">Información básica vinculada a tu cuenta de cliente</p>
                    </div>
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="flex items-center text-sm font-semibold text-[#2563EB] hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                        <Edit2 className="w-4 h-4 mr-2" />
                        Editar Datos
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Nombre Completo</p>
                        <p className="text-base font-medium text-gray-900">
                            {formData.nombre || formData.apellidos ? `${formData.nombre} ${formData.apellidos}`.trim() : '-'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Correo Electrónico</p>
                        <p className="text-base font-medium text-gray-900">{formData.email || '-'}</p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Teléfono / WhatsApp</p>
                        <p className="text-base font-medium text-gray-900">{formData.telefono || '-'}</p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Documento (DNI)</p>
                        <p className="text-base font-medium text-gray-900">{formData.documento || '-'}</p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Fecha de Nacimiento</p>
                        <p className="text-base font-medium text-gray-900">
                            {formData.dia && formData.mes && formData.anio
                                ? `${String(formData.dia).padStart(2, '0')}/${String(formData.mes).padStart(2, '0')}/${formData.anio}`
                                : '-'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Localidad</p>
                        <p className="text-base font-medium text-gray-900">{formData.localidad || 'Marcos Juárez'}</p>
                    </div>
                </div>
            </div>

            {/* 2. DIRECCIONES DE ENVÍO */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 mb-6 gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                            <MapPin className="w-5 h-5 mr-2 text-[#2563EB]" />
                            Direcciones de Entrega
                        </h2>
                        <p className="text-sm text-gray-500">Direcciones guardadas para coordinar tus envíos rápidamente</p>
                    </div>
                    <button
                        onClick={handleOpenNewAddressModal}
                        className="flex items-center text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Nueva Dirección
                    </button>
                </div>

                {cargandoDirecciones ? (
                    <div className="py-6 text-center text-gray-400 text-sm">Cargando direcciones...</div>
                ) : direcciones.length === 0 ? (
                    <div className="text-center py-8 px-4 border border-dashed border-gray-200 rounded-lg">
                        <Home className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600 font-medium">Aún no registraste ninguna dirección de entrega</p>
                        <p className="text-gray-400 text-sm mt-1 mb-4">
                            Agrega una dirección para coordinar la entrega de tus pedidos fácilmente por WhatsApp.
                        </p>
                        <button
                            onClick={handleOpenNewAddressModal}
                            className="inline-flex items-center text-sm font-medium text-[#2563EB] hover:underline cursor-pointer"
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Agregar primera dirección
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {direcciones.map((dir) => (
                            <div
                                key={dir.id}
                                className={`border rounded-xl p-5 flex flex-col justify-between transition-all ${
                                    dir.es_principal === 1
                                        ? 'border-blue-300 bg-blue-50/40 shadow-xs'
                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-gray-900 text-base">{dir.calle}</span>
                                            {dir.depto && (
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-medium">
                                                    Depto: {dir.depto}
                                                </span>
                                            )}
                                        </div>
                                        {dir.es_principal === 1 && (
                                            <span className="inline-flex items-center text-xs font-semibold bg-blue-100 text-[#1F3A5F] px-2.5 py-1 rounded-full whitespace-nowrap">
                                                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-[#2563EB]" />
                                                Principal
                                            </span>
                                        )}
                                    </div>

                                    {dir.entre_calles && (
                                        <p className="text-xs text-gray-500 mb-1">
                                            <strong className="text-gray-600">Entre calles:</strong> {dir.entre_calles}
                                        </p>
                                    )}

                                    {dir.descripcion && (
                                        <p className="text-xs text-gray-500 italic mt-1">
                                            "{dir.descripcion}"
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100 text-xs">
                                    {dir.es_principal !== 1 ? (
                                        <button
                                            onClick={() => handleSetPrincipalAddress(dir.id)}
                                            className="text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
                                        >
                                            Marcar como principal
                                        </button>
                                    ) : (
                                        <span className="text-gray-400 font-medium">Predeterminada</span>
                                    )}

                                    <div className="flex items-center space-x-3">
                                        <button
                                            onClick={() => handleOpenEditAddressModal(dir)}
                                            className="text-gray-500 hover:text-gray-800 flex items-center font-medium cursor-pointer"
                                            title="Editar dirección"
                                        >
                                            <Edit2 className="w-3.5 h-3.5 mr-1" />
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDeleteAddress(dir.id)}
                                            className="text-red-500 hover:text-red-700 flex items-center font-medium cursor-pointer"
                                            title="Eliminar dirección"
                                        >
                                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                                            Eliminar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 3. SEGURIDAD Y ACCESO */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                            <Lock className="w-5 h-5 mr-2 text-[#2563EB]" />
                            Seguridad de la Cuenta
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Gestiona tu contraseña de acceso para mantener tu cuenta protegida
                        </p>
                    </div>
                    <button
                        onClick={() => setIsPasswordModalOpen(true)}
                        className="flex items-center text-sm font-semibold text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                        <Lock className="w-4 h-4 mr-2 text-gray-500" />
                        Cambiar Contraseña
                    </button>
                </div>
            </div>

            {/* MODAL 1: EDITAR DATOS PERSONALES */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-gray-100 my-8">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-xl font-bold text-[#1F3A5F]">Editar Datos Personales</h3>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 rounded-lg p-1 transition-colors cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitDatos} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Nombre</label>
                                    <input
                                        type="text"
                                        name="nombre"
                                        value={formData.nombre}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Apellidos</label>
                                    <input
                                        type="text"
                                        name="apellidos"
                                        value={formData.apellidos}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Teléfono</label>
                                    <input
                                        type="text"
                                        name="telefono"
                                        value={formData.telefono}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">DNI / Documento</label>
                                    <input
                                        type="text"
                                        name="documento"
                                        value={formData.documento}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Correo Electrónico</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Fecha de Nacimiento</label>
                                <div className="grid grid-cols-3 gap-3">
                                    <input
                                        type="number"
                                        name="dia"
                                        placeholder="Día"
                                        min="1"
                                        max="31"
                                        value={formData.dia}
                                        onChange={handleChange}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                    <input
                                        type="number"
                                        name="mes"
                                        placeholder="Mes"
                                        min="1"
                                        max="12"
                                        value={formData.mes}
                                        onChange={handleChange}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                    <input
                                        type="number"
                                        name="anio"
                                        placeholder="Año"
                                        min="1920"
                                        max="2026"
                                        value={formData.anio}
                                        onChange={handleChange}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="recibe_novedades"
                                    name="recibe_novedades"
                                    checked={Number(formData.recibe_novedades) === 1}
                                    onChange={handleChange}
                                    className="h-4 w-4 text-[#2563EB] focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                                />
                                <label htmlFor="recibe_novedades" className="text-sm text-gray-600 cursor-pointer">
                                    Deseo recibir novedades y promociones exclusivas de Óptica Antúnez
                                </label>
                            </div>

                            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="px-4 py-2 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardandoDatos}
                                    className="px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {guardandoDatos ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: CAMBIAR CONTRASEÑA */}
            {isPasswordModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-xl font-bold text-[#1F3A5F]">Cambiar Contraseña</h3>
                            <button
                                onClick={() => setIsPasswordModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 rounded-lg p-1 transition-colors cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitPassword} className="p-6 space-y-4">
                            {passMessage.text && (
                                <div
                                    className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
                                        passMessage.type === 'error'
                                            ? 'bg-red-50 text-red-700 border border-red-100'
                                            : 'bg-green-50 text-green-700 border border-green-100'
                                    }`}
                                >
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{passMessage.text}</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Contraseña Actual</label>
                                <input
                                    type="password"
                                    name="actual"
                                    value={passwordData.actual}
                                    onChange={handlePasswordChange}
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Nueva Contraseña</label>
                                <input
                                    type="password"
                                    name="nueva"
                                    value={passwordData.nueva}
                                    onChange={handlePasswordChange}
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                                <p className="text-xs text-gray-400 mt-1">Mínimo 6 caracteres, con mayúscula, minúscula y número.</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">Repetir Nueva Contraseña</label>
                                <input
                                    type="password"
                                    name="repetir"
                                    value={passwordData.repetir}
                                    onChange={handlePasswordChange}
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsPasswordModalOpen(false)}
                                    className="px-4 py-2 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardandoPass}
                                    className="px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {guardandoPass ? 'Actualizando...' : 'Actualizar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: AGREGAR O EDITAR DIRECCIÓN */}
            {isAddressModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100 my-8">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                            <h3 className="text-xl font-bold text-[#1F3A5F]">
                                {editingAddressId ? 'Editar Dirección de Entrega' : 'Nueva Dirección de Entrega'}
                            </h3>
                            <button
                                onClick={() => setIsAddressModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 rounded-lg p-1 transition-colors cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitAddress} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                                    Calle y Numeración *
                                </label>
                                <input
                                    type="text"
                                    name="calle"
                                    placeholder="Ej: Av. San Martín 450"
                                    value={addressForm.calle}
                                    onChange={handleAddressChange}
                                    required
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                                    Piso / Depto / Lote (Opcional)
                                </label>
                                <input
                                    type="text"
                                    name="depto"
                                    placeholder="Ej: 2do B"
                                    value={addressForm.depto}
                                    onChange={handleAddressChange}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                                    Entre Calles (Opcional)
                                </label>
                                <input
                                    type="text"
                                    name="entre_calles"
                                    placeholder="Ej: Entre Belgrano y Moreno"
                                    value={addressForm.entre_calles}
                                    onChange={handleAddressChange}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                                    Indicaciones adicionales (Opcional)
                                </label>
                                <textarea
                                    name="descripcion"
                                    rows={2}
                                    placeholder="Ej: Portón blanco, timbre derecho..."
                                    value={addressForm.descripcion}
                                    onChange={handleAddressChange}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                />
                            </div>

                            <div className="flex items-center space-x-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="es_principal"
                                    name="es_principal"
                                    checked={Number(addressForm.es_principal) === 1}
                                    onChange={handleAddressChange}
                                    className="h-4 w-4 text-[#2563EB] focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                                />
                                <label htmlFor="es_principal" className="text-sm text-gray-700 font-medium cursor-pointer">
                                    Establecer como dirección principal de entrega
                                </label>
                            </div>

                            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsAddressModalOpen(false)}
                                    className="px-4 py-2 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={guardandoDireccion}
                                    className="px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {guardandoDireccion ? 'Guardando...' : editingAddressId ? 'Guardar Cambios' : 'Agregar Dirección'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
