import axios from 'axios';
import {ClienteListado, LocalidadListado, Usuarios, ProductosListado, ProductoComentario} from "../data";

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const BASE_URL = API_URL.replace(/\/api\/?$/, '');

const SITIOWEB_URL = `${BASE_URL}/sitioweb`;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

const apiClientesWeb = axios.create({
    baseURL: SITIOWEB_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export {
    API_URL,
    BASE_URL,
    SITIOWEB_URL,
    api,
    apiClientesWeb
};

export interface JwtPayload {
    exp?: number;
    iat?: number;
    roles?: string[];
    username?: string;
    [key: string]: unknown;
}

export const decodeJwtPayload = (token: string): JwtPayload | null => {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) {
            return null;
        }
        const base64Url = parts[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload) as JwtPayload;
    } catch {
        return null;
    }
};

export const isTokenExpired = (token: string | null | undefined): boolean => {
    if (!token) return true;
    const payload = decodeJwtPayload(token);
    if (!payload || typeof payload.exp !== 'number') {
        return true;
    }
    return payload.exp * 1000 <= Date.now();
};

let isRedirecting = false;

export const redirectToLogin = () => {
    if (isRedirecting) return;
    if (typeof window === 'undefined') return;
    if (window.location.pathname === '/login') return;
    isRedirecting = true;
    window.location.href = '/login';
};

export const logoutAdmin = (redirect: boolean = false) => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    if (redirect) {
        redirectToLogin();
    }
};

export const logoutCliente = (redirect: boolean = false) => {
    localStorage.removeItem('cliente_token');
    localStorage.removeItem('cliente');
    if (redirect) {
        redirectToLogin();
    }
};

export const logoutAll = (redirect: boolean = false) => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('cliente_token');
    localStorage.removeItem('cliente');
    if (redirect) {
        redirectToLogin();
    }
};

export const getValidAdminToken = (): string | null => {
    const token = localStorage.getItem('authToken');
    if (!token || isTokenExpired(token)) {
        if (token) {
            logoutAdmin();
        }
        return null;
    }
    return token;
};

export const getValidClienteToken = (): string | null => {
    const token = localStorage.getItem('cliente_token');
    if (!token || isTokenExpired(token)) {
        if (token) {
            logoutCliente();
        }
        return null;
    }
    return token;
};

export const isAdminAuthenticated = (): boolean => {
    const token = getValidAdminToken();
    if (!token) return false;
    const userJson = localStorage.getItem('user');
    if (!userJson) return false;
    try {
        const user = JSON.parse(userJson);
        const roles: string[] = user.roles || [];
        return roles.includes('ROLE_ADMIN') || roles.includes('ROLE_USER');
    } catch {
        logoutAdmin();
        return false;
    }
};

export const isClienteAuthenticated = (): boolean => {
    const token = getValidClienteToken();
    if (!token) return false;
    const clienteJson = localStorage.getItem('cliente');
    if (!clienteJson) return true;
    try {
        const cliente = JSON.parse(clienteJson);
        const roles: string[] = cliente.roles || [];
        return roles.length === 0 || roles.includes('ROLE_CLIENTE');
    } catch {
        return true;
    }
};

api.interceptors.request.use((config) => {
    const token = getValidAdminToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        delete config.headers.Authorization;
    }
    return config;
});

apiClientesWeb.interceptors.request.use((config) => {
    const token = getValidClienteToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        delete config.headers.Authorization;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const isLoginCheck = error.config?.url?.includes('/login_check');
            if (!isLoginCheck) {
                logoutAdmin();
                redirectToLogin();
            }
        }
        return Promise.reject(error);
    }
);

apiClientesWeb.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const isLoginCheck = error.config?.url?.includes('/login_check');
            if (!isLoginCheck) {
                logoutCliente();
                redirectToLogin();
            }
        }
        return Promise.reject(error);
    }
);

export const loginGeneral = async (
    username: string,
    password: string
) => {

    // ==========================================
    // 1. INTENTAR LOGIN COMO CLIENTE WEB (ECOMMERCE)
    // ==========================================

    try {
        const response = await apiClientesWeb.post(
            '/clientes-web/login_check',
            {
                email: username,
                password,
            }
        );

        const { token } = response.data;

        localStorage.setItem(
            'cliente_token',
            token
        );

        const cliente = await getClienteActual();

        const roles: string[] = cliente.roles || [];

        if (roles.includes('ROLE_CLIENTE')) {

            localStorage.setItem(
                'cliente',
                JSON.stringify(cliente)
            );

            return {
                tipo: 'cliente' as const,
                rol: 'ROLE_CLIENTE' as const,
                datos: cliente,
            };
        }

        localStorage.removeItem('cliente_token');

    } catch {
        // Si no es cliente web, intentamos como usuario del sistema (Admin/Operador).
        localStorage.removeItem('cliente_token');
        localStorage.removeItem('cliente');
    }

    // ==========================================
    // 2. INTENTAR LOGIN COMO USUARIO DEL SISTEMA (ADMIN/OPERADOR)
    // ==========================================

    try {
        const response = await api.post(
            '/login_check',
            {
                username,
                password,
            }
        );

        const { token } = response.data;

        localStorage.setItem(
            'authToken',
            token
        );

        const usuario = await usuarios.getUsuarioActual();

        const roles: string | any[] = usuario.roles || [];

        if (roles.includes('ROLE_ADMIN')) {

            localStorage.setItem(
                'user',
                JSON.stringify(usuario)
            );

            return {
                tipo: 'usuario' as const,
                rol: 'ROLE_ADMIN' as const,
                datos: usuario,
            };
        }

        if (roles.includes('ROLE_USER')) {

            localStorage.setItem(
                'user',
                JSON.stringify(usuario)
            );

            return {
                tipo: 'usuario' as const,
                rol: 'ROLE_USER' as const,
                datos: usuario,
            };
        }

        localStorage.removeItem('authToken');
        localStorage.removeItem('user');

        throw new Error(
            'El usuario no tiene un rol administrativo válido.'
        );

    } catch (error: unknown) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');

        if (error instanceof Error) {
            throw error;
        }

        throw new Error(
            'Credenciales no válidas.'
        );
    }
};

export const loginAdmin = async (
    username: string,
    password: string
) => {
    try {
        const response = await api.post(
            '/login_check',
            {
                username,
                password,
            }
        );

        const { token } = response.data;

        localStorage.setItem(
            'authToken',
            token
        );

        // Obtener usuario autenticado
        const usuario = await usuarios.getUsuarioActual();

        const roles: string | any[] = usuario.roles || [];

        const tieneAcceso =
            roles.includes('ROLE_ADMIN') ||
            roles.includes('ROLE_USER');

        if (!tieneAcceso) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');

            throw new Error(
                'No tienes permisos para acceder al sistema de gestión.'
            );
        }

        localStorage.setItem(
            'user',
            JSON.stringify(usuario)
        );

        return usuario;

    } catch (error: unknown) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');

        if (error instanceof Error) {
            throw error;
        }

        throw new Error(
            'Error de autenticación.'
        );
    }
};

export const signOut = () => {
    logoutAdmin();
    return true;
};

export const loginClienteWeb = async (
    email: string,
    password: string
) => {
    try {
        const response = await apiClientesWeb.post(
            '/clientes-web/login_check',
            {
                email,
                password,
            }
        );

        const { token } = response.data;

        localStorage.setItem(
            'cliente_token',
            token
        );

        // Obtener cliente autenticado
        const cliente = await getClienteActual();

        const roles: string[] = cliente.roles || [];

        if (!roles.includes('ROLE_CLIENTE')) {
            localStorage.removeItem('cliente_token');
            localStorage.removeItem('cliente');

            throw new Error(
                'El usuario no tiene permisos para acceder como cliente.'
            );
        }

        localStorage.setItem(
            'cliente',
            JSON.stringify(cliente)
        );

        return cliente;

    } catch (error: unknown) {
        localStorage.removeItem('cliente_token');
        localStorage.removeItem('cliente');

        if (error instanceof Error) {
            throw error;
        }

        throw new Error(
            'Error al iniciar sesión.'
        );
    }
};

export const olvideClave = async (
    email: string,
) => {
    try {
        const response = await apiClientesWeb.post(
            '/clientes-web/olvide-clave',
            {
                email
            }
        );
        return response.data;
    } catch (error: any) {
        throw new Error(
            error.response?.data?.message ??
            error.message ??
            'Ocurrió un error al intentar recuperar la contraseña.'
        );
    }
};

export interface UsuariosResponse {
    registros: Usuarios[];
    totalRegistros: number;
}
export const usuarios = {
    getUsuarioActual: async (): Promise<Usuarios> => {
        const response = await api.get(
            '/usuarios/usuario-actual'
        );

        return response.data;
    },
    getAllUsuarios: async (
        filtro = '',
        pageNumber = 0,
        pageSize = 10
    ): Promise<UsuariosResponse> => {

        const response = await api.get(
            `/usuarios/?orderColumn=nombre&orderDir=asc&pageSize=${pageSize}&pageNumber=${pageNumber}&filter=${filtro}`
        );

        return response.data;
    },
    getUsuarioById: async (
        id: number | string
    ): Promise<Usuarios> => {
        const response = await api.get(`/usuarios/${id}`);

        return response.data;
    },

    createUsuario: async (
        usuario: Partial<Usuarios>,
        accesosIds?: number[]
    ) => {
        const payload: {
            usuario: Partial<Usuarios> & { id: number };
            accesos?: number[];
        } = {
            usuario: {
                id: 0,
                ...usuario,
            },
        };

        if (accesosIds) {
            payload.accesos = accesosIds;
        }

        const response = await api.post('/usuarios/', payload);

        return response.data;
    },
    updateUsuario: async (
        id: number | string,
        usuario: Partial<Usuarios>,
        accesosIds?: number[] // Array de accesos opcional para la pantalla de configuración
    ) => {
        const payload: any = {
            usuario: {
                id: Number(id),
                ...usuario,
            },
        };

        if (accesosIds) {
            payload.accesos = accesosIds;
        }

        const response = await api.put(
            `/usuarios/${id}`,
            payload
        );

        return response.data;
    },
    cambiarEstado: async (
        id: number | string,
        usuarioActual: Usuarios
    ) => {
        const response = await api.put(
            `/usuarios/${id}`,
            {
                usuario: {
                    ...usuarioActual,
                    activo: usuarioActual.activo ? 0 : 1,
                },
            }
        );

        return response.data;
    },
    cambiarClave: async (
        primeraClave: string,
        segundaClave: string
    ) => {
        const response = await api.post(
            '/usuarios/cambiar-clave',
            {
                primeraClave,
                segundaClave,
            }
        );

        return response.data;
    },
    getAccesos: async (id: number | string) => {
        const response = await api.get(`/usuarios/${id}/accesos`);
        return response.data;
    },
}

export interface ClientesResponse {
    registros: ClienteListado[];
    totalRegistros: number;
}
export const clientesAdmin = {
    getAllClientes: async (
        filtro = '',
        pageNumber = 0,
        pageSize = 10
    ): Promise<ClientesResponse> => {

        const response = await api.get(
            `/administrador/clientes/?orderColumn=id&orderDir=asc&pageSize=${pageSize}&pageNumber=${pageNumber}&filter=${filtro}`
        );

        return response.data;
    },
}

export interface LocalidadesResponse {
    registros: LocalidadListado[];
    totalRegistros: number;
}
export const localidadesPublic = {
    getAllLocalidades: async (
        filtro = '',
        pageNumber = 0,
        pageSize = 100
    ): Promise<LocalidadesResponse> => {

        const response = await apiClientesWeb.get(
            `/localidades/?orderColumn=nombre&orderDir=asc&pageSize=${pageSize}&pageNumber=${pageNumber}&filter=${filtro}`
        );

        return response.data;
    },
}

export const getClienteActual = async () => {
    try {
        const response = await apiClientesWeb.get(
            '/clientes-web/cliente-actual'
        );
        return response.data;
    } catch (error: any) {
        throw new Error(
            error.response?.data?.message || 'Error al obtener cliente'
        );
    }
};

export const registerClienteWeb = async (cliente: any) => {
    try {
        const response = await apiClientesWeb.post(
            '/clientes-web/register',
            {
                cliente
            }
        );
        return response.data;
    } catch (error: any) {
        throw new Error(
            error.response?.data?.message || 'Error al registrarse'
        );
    }
};

export const clientesWeb = {
    updateCliente: async (
        id: number,
        cliente: any
    ) => {
        const response =
            await apiClientesWeb.put(
                `/clientes-web/${id}`,
                {
                    cliente
                }
            );

        return response.data;
    },

    cambiarClave: async (
        primeraClave: string,
        segundaClave: string
    ) => {
        const response =
            await apiClientesWeb.post(
                '/clientes-web/cambiar-clave',
                {
                    primeraClave,
                    segundaClave
                }
            );

        return response.data;
    },

    getDirecciones: async () => {
        const response = await apiClientesWeb.get('/clientes-web/direcciones');
        return response.data;
    },

    createDireccion: async (direccion: {
        calle: string;
        depto?: string | null;
        descripcion?: string | null;
        entre_calles?: string | null;
        es_principal?: number;
    }) => {
        const response = await apiClientesWeb.post('/clientes-web/direcciones', direccion);
        return response.data;
    },

    updateDireccion: async (
        id: number,
        direccion: {
            calle?: string;
            depto?: string | null;
            descripcion?: string | null;
            entre_calles?: string | null;
            es_principal?: number;
        }
    ) => {
        const response = await apiClientesWeb.put(`/clientes-web/direcciones/${id}`, direccion);
        return response.data;
    },

    deleteDireccion: async (id: number) => {
        const response = await apiClientesWeb.delete(`/clientes-web/direcciones/${id}`);
        return response.data;
    },

    setDireccionPrincipal: async (id: number) => {
        const response = await apiClientesWeb.put(`/clientes-web/direcciones/${id}/principal`);
        return response.data;
    },
};

export const favoritos = {
    // Obtener la lista completa de favoritos con detalle del producto y alertas de precio
    getAll: async () => {
        const response = await apiClientesWeb.get('/favoritos');
        return response.data;
    },

    // Obtener los IDs de productos en favoritos
    getIds: async () => {
        const response = await apiClientesWeb.get('/favoritos/ids');
        return response.data;
    },

    // Comprobar si un producto está en favoritos
    check: async (productoId: number) => {
        const response = await apiClientesWeb.get(`/favoritos/${productoId}/check`);
        return response.data;
    },

    // Agregar producto a favoritos
    add: async (productoId: number) => {
        const response = await apiClientesWeb.post(`/favoritos/${productoId}`);
        return response.data;
    },

    // Eliminar producto de favoritos
    remove: async (productoId: number) => {
        const response = await apiClientesWeb.delete(`/favoritos/${productoId}`);
        return response.data;
    },

    // Alternar estado de favorito (toggle)
    toggle: async (productoId: number) => {
        const response = await apiClientesWeb.post(`/favoritos/${productoId}/toggle`);
        return response.data;
    },
};

// ==========================================
// NOTIFICACIÓN GLOBAL DE ACTUALIZACIÓN DEL CARRITO
// ==========================================
export const notifyCartUpdated = () => {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-updated'));
    }
};

// ==========================================
// CARRITO DE COMPRAS PERSISTENTE (CLIENTES WEB)
// ==========================================
export const carrito = {
    // Obtener los productos y el resumen de totales del carrito
    getAll: async () => {
        const response = await apiClientesWeb.get('/carrito');
        return response.data;
    },

    // Obtener cantidad total de unidades en el carrito para badges
    getCount: async () => {
        const response = await apiClientesWeb.get('/carrito/count');
        return response.data;
    },

    // Agregar producto o incrementar cantidad
    addItem: async (productoId: number, cantidad: number = 1) => {
        const response = await apiClientesWeb.post('/carrito/items', {
            producto_id: productoId,
            cantidad,
        });
        notifyCartUpdated();
        return response.data;
    },

    // Actualizar cantidad específica de un producto
    updateCantidad: async (productoId: number, cantidad: number) => {
        const response = await apiClientesWeb.put(`/carrito/items/${productoId}`, {
            cantidad,
        });
        notifyCartUpdated();
        return response.data;
    },

    // Eliminar producto del carrito
    removeItem: async (productoId: number) => {
        const response = await apiClientesWeb.delete(`/carrito/items/${productoId}`);
        notifyCartUpdated();
        return response.data;
    },

    // Vaciar el carrito completo
    vaciar: async () => {
        const response = await apiClientesWeb.delete('/carrito/vaciar');
        notifyCartUpdated();
        return response.data;
    },
};

// ==========================================
// MENSAJERÍA INTERNA (CLIENTES WEB)
// ==========================================
export const mensajeria = {
    // Obtener la lista de conversaciones del cliente
    getConversaciones: async () => {
        const response = await apiClientesWeb.get('/mensajeria/conversaciones');
        return response.data;
    },

    // Obtener una conversación con sus mensajes
    getConversacion: async (id: number) => {
        const response = await apiClientesWeb.get(`/mensajeria/conversaciones/${id}`);
        return response.data;
    },

    // Crear una nueva conversación (consulta)
    crearConversacion: async (data: {
        asunto: string;
        mensaje: string;
        producto_id?: number | null;
    }) => {
        const response = await apiClientesWeb.post('/mensajeria/conversaciones', data);
        return response.data;
    },

    // Enviar un mensaje en una conversación existente
    enviarMensaje: async (conversacionId: number, mensaje: string) => {
        const response = await apiClientesWeb.post(`/mensajeria/conversaciones/${conversacionId}/mensajes`, {
            mensaje,
        });
        return response.data;
    },

    // Obtener conteo de conversaciones activas
    getConversacionesActivasCount: async () => {
        const response = await apiClientesWeb.get('/mensajeria/conversaciones/activas/count');
        return response.data;
    },
};

// ==========================================
// NOTIFICACIONES DEL CLIENTE
// ==========================================
export const notificaciones = {
    // Obtener la lista de notificaciones del cliente
    getAll: async () => {
        const response = await apiClientesWeb.get('/notificaciones');
        return response.data;
    },

    // Obtener el conteo de notificaciones no leídas
    getNoLeidasCount: async () => {
        const response = await apiClientesWeb.get('/notificaciones/no-leidas/count');
        return response.data;
    },

    // Marcar una notificación como leída
    marcarComoLeida: async (id: number) => {
        const response = await apiClientesWeb.put(`/notificaciones/${id}/leer`);
        notifyNotificationsUpdated();
        return response.data;
    },

    // Marcar todas las notificaciones como leídas
    marcarTodasComoLeidas: async () => {
        const response = await apiClientesWeb.put('/notificaciones/leer-todas');
        notifyNotificationsUpdated();
        return response.data;
    },
};

// ==========================================
// NOTIFICACIÓN GLOBAL DE ACTUALIZACIÓN DE NOTIFICACIONES
// ==========================================
export const notifyNotificationsUpdated = () => {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('notifications-updated'));
    }
};

// ==========================================
// PEDIDOS Y COMPRAS DEL CLIENTE
// ==========================================
export const pedidos = {
    // Checkout: crear pedido desde el carrito y obtener enlace de WhatsApp
    checkoutWhatsApp: async (direccionEntrega: string, observaciones?: string) => {
        const response = await apiClientesWeb.post('/pedidos-web/checkout-whatsapp', {
            direccion_entrega: direccionEntrega,
            observaciones: observaciones || null,
        });
        // Vaciar el carrito visualmente
        notifyCartUpdated();
        return response.data;
    },

    // Obtener el historial de pedidos del cliente
    getMisPedidos: async () => {
        const response = await apiClientesWeb.get('/pedidos-web/mis-pedidos');
        return response.data;
    },

    // Obtener el detalle completo de un pedido
    getPedidoDetalle: async (id: number) => {
        const response = await apiClientesWeb.get(`/pedidos-web/${id}`);
        return response.data;
    },

    // Obtener los estados disponibles de pedidos
    getEstados: async () => {
        const response = await apiClientesWeb.get('/pedidos-web/estados');
        return response.data;
    },
};

// ==========================================
// PEDIDOS (ADMINISTRADOR)
// ==========================================
export const adminPedidos = {
    getAllPaginado: async (params: {
        pageSize?: number;
        pageNumber?: number;
        orderColumn?: string;
        orderDir?: 'asc' | 'desc';
        filter?: string;
    } = {}) => {
        const response = await api.get('/administrador/pedidos/', { params });
        return response.data;
    },

    getDetalle: async (id: number) => {
        const response = await api.get(`/administrador/pedidos/${id}`);
        return response.data;
    },

    getContadores: async () => {
        const response = await api.get('/administrador/pedidos/contadores');
        return response.data;
    },

    getEstados: async () => {
        const response = await api.get('/administrador/pedidos/estados');
        return response.data;
    },

    cambiarEstado: async (pedidoId: number, estadoId: number) => {
        const response = await api.put(`/administrador/pedidos/cambio-estado/${estadoId}`, {
            pedidos: [pedidoId],
        });
        return response.data;
    },
};

// ==========================================
// MENSAJERÍA INTERNA (ADMINISTRADOR)
// ==========================================
export const adminMensajeria = {
    // Obtener todas las conversaciones con filtros
    getConversaciones: async (estado?: string, busqueda?: string) => {
        const params: Record<string, string> = {};
        if (estado) params.estado = estado;
        if (busqueda) params.busqueda = busqueda;
        const response = await api.get('/mensajeria/conversaciones', { params });
        return response.data;
    },

    // Obtener una conversación con sus mensajes
    getConversacion: async (id: number) => {
        const response = await api.get(`/mensajeria/conversaciones/${id}`);
        return response.data;
    },

    // Responder a una conversación
    responder: async (conversacionId: number, mensaje: string) => {
        const response = await api.post(`/mensajeria/conversaciones/${conversacionId}/responder`, {
            mensaje,
        });
        return response.data;
    },

    enviarMensajePedido: async (pedidoId: number, mensaje: string, codigoEnvio?: string) => {
        const response = await api.post(`/mensajeria/pedidos/${pedidoId}/mensaje`, {
            mensaje,
            codigo_envio: codigoEnvio || '',
        });
        return response.data;
    },

    // Cambiar estado de una conversación
    cambiarEstado: async (conversacionId: number, estado: string) => {
        const response = await api.put(`/mensajeria/conversaciones/${conversacionId}/estado`, {
            estado,
        });
        return response.data;
    },

    // Obtener contadores por estado
    getContadores: async () => {
        const response = await api.get('/mensajeria/conversaciones/contadores');
        return response.data;
    },
};

//===========================================================  PRODUCTOS

export const categorias_products = {
    // Get all categories paginated
    getAllPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await api.get('/producto/categorias/', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });

        return response.data;
    },

    // Get category by ID
    getById: async (id: string) => {
        const response = await api.get(`/producto/categorias/${id}`);
        return response.data;
    },

    // Create new category
    create: async (categoriaData: FormData) => {
        const response = await api.post('/producto/categorias/', categoriaData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    },

    // Update category
    update: async (id: string, categoriaData: FormData) => {
        const response = await api.post(`/producto/categorias/${id}`, categoriaData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    },

    // Delete category
    delete: async (id: string) => {
        const response = await api.delete(`/producto/categorias/${id}`);
        return response.data;
    },
};

export const subcategorias_products = {
    // Get all subcategories paginated
    getAllPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await api.get('/producto/sub-categorias/', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });

        return response.data;
    },

    // Get subcategory by ID
    getById: async (id: string) => {
        const response = await api.get(`/producto/sub-categorias/${id}`);
        return response.data;
    },

    // Get subcategories by category ID
    getByCategoriaId: async (categoriaId: string) => {
        const response = await api.get(`/producto/sub-categorias/categoria/${categoriaId}`);
        return response.data;
    },

    // Create new subcategory
    create: async (subcategoriaData: object) => {
        const response = await api.post('/producto/sub-categorias/', subcategoriaData);
        return response.data;
    },

    // Update subcategory
    update: async (id: string, subcategoriaData: object) => {
        const response = await api.put(`/producto/sub-categorias/${id}`, subcategoriaData);
        return response.data;
    },

    // Delete subcategory
    delete: async (id: string) => {
        const response = await api.delete(`/producto/sub-categorias/${id}`);
        return response.data;
    },
};

export const marcas_products = {
    // Get all brands paginated
    getAllPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await api.get('/producto/marcas/', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });

        return response.data;
    },

    // Get brand by ID
    getById: async (id: string) => {
        const response = await api.get(`/producto/marcas/${id}`);
        return response.data;
    },

    // Create new brand
    create: async (marcaData: FormData) => {
        const response = await api.post('/producto/marcas/', marcaData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    },

    // Update brand
    update: async (id: string, marcaData: FormData) => {
        const response = await api.post(`/producto/marcas/${id}`, marcaData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    },

    // Delete brand
    delete: async (id: string) => {
        const response = await api.delete(`/producto/marcas/${id}`);
        return response.data;
    },
};

export const colores_products = {
    getAllPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await api.get('/producto/colores/', {
            params: { pageSize, pageNumber, orderColumn, orderDir, soloActivos },
        });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get(`/producto/colores/${id}`);
        return response.data;
    },

    create: async (colorData: object) => {
        const response = await api.post('/producto/colores/', colorData);
        return response.data;
    },

    update: async (id: string, colorData: object) => {
        const response = await api.put(`/producto/colores/${id}`, colorData);
        return response.data;
    },

    delete: async (id: string) => {
        const response = await api.delete(`/producto/colores/${id}`);
        return response.data;
    },
};

export const productos = {
    getAllPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 'p.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await api.get('/producto/', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get(`/producto/${id}`);
        return response.data;
    },

    getColores: async (id: string) => {
        const response = await api.get(`/producto/colores/producto/${id}`);
        return response.data;
    },

    create: async (productoData: FormData) => {
        const response = await api.post('/producto/', productoData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    update: async (id: string, productoData: FormData) => {
        const response = await api.post(`/producto/${id}`, productoData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};

export const productos_colores = {
    create: async (data: object) => {
        const response = await api.post('/producto/registro-color', data);
        return response.data;
    },

    quitarRelacion: async (id: string) => {
        const response = await api.delete(`/producto/quito-relacion-color/${id}`);
        return response.data;
    },
};

export const productos_imagenes = {
    getByProducto: async (productoId: string) => {
        const response = await api.get(
            `/producto/imagenes-secundarias/producto/${productoId}`
        );
        return response.data;
    },

    create: async (imagenData: FormData) => {
        const response = await api.post(
            '/producto/imagenes-secundarias/',
            imagenData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return response.data;
    },

    update: async (id: string, imagenData: FormData) => {
        const response = await api.post(
            `/producto/imagenes-secundarias/${id}`,
            imagenData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return response.data;
    },

    delete: async (id: string) => {
        const response = await api.delete(
            `/producto/imagenes-secundarias/${id}`
        );
        return response.data;
    },
};

export interface ProductosResponse {
    registros: ProductosListado[];
    totalRegistros: number;
}
export const productosPublicos = {
    getAllProductos: async (
        filtro = '',
        pageNumber = 0,
        pageSize = 100,
        calibre = '',
        puente = ''
    ): Promise<ProductosResponse> => {
        const params: Record<string, string | number> = {
            orderColumn: 'nombre',
            orderDir: 'asc',
            pageSize,
            pageNumber,
            filter: filtro,
        };

        if (calibre.trim() !== '') params.calibre = calibre.trim();
        if (puente.trim() !== '') params.puente = puente.trim();

        const response = await apiClientesWeb.get('/productos/', { params });

        return response.data;
    },

    getAllProductosDestacados: async (
    ): Promise<ProductosResponse> => {

        const response = await apiClientesWeb.get(
            `/productos/destacados`
        );

        return response.data;
    },

    getAllCategoriasPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await apiClientesWeb.get('/productos/categorias', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });

        return response.data;
    },

    getAllSubCategoriasPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await apiClientesWeb.get('/productos/sub-categorias', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });

        return response.data;
    },

    getAllMarcasPaginado: async (
        pageSize: number = 25,
        pageNumber: number = 0,
        orderColumn: string = 't.id',
        orderDir: string = 'asc',
        soloActivos: number = 1
    ) => {
        const response = await apiClientesWeb.get('/productos/marcas/', {
            params: {
                pageSize,
                pageNumber,
                orderColumn,
                orderDir,
                soloActivos,
            },
        });

        return response.data;
    },

    getProductoById: async (
        id: number | string
    ): Promise<ProductosListado[]> => {
        const response = await apiClientesWeb.get(`/productos/${id}`);

        return response.data;
    },

    getComentariosByProd: async (
        id: number | string
    ): Promise<ProductoComentario[]> => {
        const response = await apiClientesWeb.get(`/productos/${id}/comentarios`);

        return response.data;
    },

    getPuedeComentar: async (
        id: number | string
    ): Promise<{ puede_comentar: boolean }> => {
        const response = await apiClientesWeb.get(`/productos/${id}/comentarios/puede-comentar`);

        return response.data;
    },

    crearComentario: async (
        id: number | string,
        comentario: Pick<ProductoComentario, 'id' | 'cliente_web_id' | 'producto_id' | 'comentario'>
    ) => {
        const response = await apiClientesWeb.post(`/productos/${id}/comentarios`, comentario);

        return response.data;
    },

    actualizarComentario: async (
        productoId: number | string,
        comentarioId: number,
        comentario: Pick<ProductoComentario, 'id' | 'cliente_web_id' | 'producto_id' | 'comentario'>
    ) => {
        const response = await apiClientesWeb.put(
            `/productos/${productoId}/comentarios/${comentarioId}`,
            comentario
        );

        return response.data;
    },
}

export const productoComentariosAdmin = {
    getByProducto: async (id: number | string): Promise<ProductoComentario[]> => {
        const response = await api.get(`/producto/comentarios/producto/${id}`);

        return response.data;
    },
};

export const getImageUrl = (
    filename?: string,
    folder?: 'productos' | 'categorias' | 'marcas',
    subfolder?: 'secundarias'
): string => {
    if (!filename) return '';
    if (filename.startsWith('http')) return filename;

    const basePath = '/imagenes/';
    const finalFolder = folder ? `${folder}/` : '';
    const finalSubfolder = subfolder ? `${subfolder}/` : '';

    return `${BASE_URL}${basePath}${finalFolder}${finalSubfolder}${filename}`;
};

// ==========================================
// ACCESOS (Para los permisos de usuarios)
// ==========================================
export const accesos = {
    getAllAccesos: async () => {
        const response = await api.get('/accesos/');
        return response.data;
    }
}

export default api;