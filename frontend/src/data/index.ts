export interface Usuarios {
    id: number;
    nombre: string;
    email: string;
    password: string;
    activo: number;
    roles: string;
}

export interface Categoria {
    id: number;
    nombre: string;
    descripcion: string | null;
    imagen: string | null;
    activo: number; // 1 = activa, 0 = inactiva
    orden: number | null;
    fecha_creacion: string;
}

export interface Subcategoria {
    id: number;
    categoria_id: number;
    nombre: string;
    descripcion: string | null;
    activo: number; // 1 = activa, 0 = inactiva
    orden: number | null;
    categoria?: string; // nombre de la categoría; solo viene en el listado paginado
}

export interface Marca {
    id: number;
    nombre: string;
    logo: string | null;
    descripcion: string | null;
    sitio_web: string | null;
    activo: number; // 1 = activa, 0 = inactiva
}

export interface Color {
    id: number;
    nombre: string;
    codigo_hax: string; // código hexadecimal, ej. "#1E3A8A"
    activo: number; // 1 = activo, 0 = inactivo
}

export interface Producto {
    id: number;
    sku: string;
    nombre: string;
    descripcion: string | null;
    marca_id: number;
    subcategoria_id: number;
    precio: number;
    precio_oferta: number | null;
    precio_lista: number;
    calibre?: number | string | null;
    puente?: number | string | null;
    imagen_principal: string;
    destacado: number | null;
    activo: number | null;
    fecha_creacion: string;
    fecha_actualizacion: string | null;
    // Vienen en el listado paginado (nombres de las relaciones)
    marca?: string;
    subcategoria?: string;
    categoria?: string;
}

export interface ProductoImagen {
    id: number;
    producto_id: number;
    imagen: string;
    orden: number;
}


export interface ClienteListado {
    id: number;
    nombre: string;
    apellidos: string;
    direccion?: string;
    telefono?: number;
    email: string;
    activo: number;
}

export interface LocalidadListado {
    id: number;
    nombre: string;
    provincia: string;
    codigo_postal: string;
    activo: number;
}


export interface ProductosListado {
    id: number;
    sku: string;
    nombre: string;
    descripcion: string;
    marca_id: number;
    subcategoria_id: number;
    precio: number;
    precio_oferta: number;
    precio_lista: number;
    calibre?: number | string | null;
    puente?: number | string | null;
    imagen_principal: string;
    destacado: number;
    activo: number;
    fecha_creacion: Date;
    fecha_actualizacion: Date;
    nombre_subcategoria: string;
    marca: string;
}

export interface ProductoComentario {
    id: number;
    cliente_web_id: number;
    producto_id: number;
    fecha_mensaje: string;
    comentario: string;
    nombre_cliente: string;
}

export interface Localidad {
    id: number;
    nombre: string;
    provincia: string;
    codigo_postal: string;
}

export interface DireccionEnvio {
    id: number;
    cliente_web_id: number;
    es_principal: number;
    calle: string;
    depto: string | null;
    descripcion: string | null;
    entre_calles: string | null;
    activo: number;
}

export interface ClienteActual {
    id: number;
    nombre: string;
    apellidos: string;
    email: string;
    telefono: number | string;
    documento: number | string;
    localidad?: string;
    localidad_id?: number;
    recibe_novedades: number;
    roles?: string[];
    dia?: number | string;
    mes?: number | string;
    anio?: number | string;
}

export interface FavoritoItem {
    favorito_id: number;
    cliente_web_id: number;
    producto_id: number;
    precio_al_guardar: number;
    fecha_agregado: string;
    sku: string;
    nombre: string;
    descripcion: string | null;
    marca_id: number;
    subcategoria_id: number;
    precio: number;
    precio_oferta: number | null;
    precio_lista: number;
    imagen_principal: string;
    destacado: number | null;
    activo: number | null;
    nombre_subcategoria: string;
    marca: string;
    precio_actual: number;
    tiene_descuento_respecto_guardado: boolean;
    ahorro: number;
    porcentaje_descuento: number;
}

export interface CarritoItem {
    carrito_item_id: number;
    cliente_web_id: number;
    producto_id: number;
    cantidad: number;
    fecha_actualizacion: string;
    sku: string;
    nombre: string;
    descripcion: string | null;
    marca_id: number;
    subcategoria_id: number;
    precio: number;
    precio_oferta: number | null;
    precio_lista: number;
    imagen_principal: string;
    destacado: number | null;
    activo: number | null;
    nombre_subcategoria: string;
    marca: string;
    precio_unitario: number;
    subtotal: number;
    subtotal_base: number;
    descuento_unitario: number;
    descuento_total: number;
    disponible: boolean;
}

export interface CarritoResumen {
    cantidad_items: number;
    cantidad_total: number;
    subtotal: number;
    descuento_total: number;
    total: number;
    items_disponibles_count: number;
    todos_disponibles: boolean;
}

export interface CarritoData {
    items: CarritoItem[];
    resumen: CarritoResumen;
}

export interface CuotaDetalle {
    cuotas: number;
    montoCuota: number;
    totalConInteres: number;
    recargoPorcentaje: number;
    descripcion: string;
    sinInteres: boolean;
}

// ==========================================
// MENSAJERÍA INTERNA
// ==========================================

export interface MensajeRespuesta {
    id: number;
    emisor_tipo: 'cliente' | 'admin';
    emisor_id: number;
    mensaje: string;
    leido: number;
    fecha_envio: string;
}

export interface Conversacion {
    id: number;
    cliente_web_id: number;
    producto_id: number | null;
    asunto: string;
    estado: 'abierta' | 'respondida' | 'cerrada';
    fecha_creacion: string;
    fecha_actualizacion: string;
    total_mensajes: number;
    no_leidos: number;
    ultimo_mensaje: string | null;
    ultimo_mensaje_fecha: string | null;
    producto_nombre: string | null;
    producto_sku: string | null;
    producto_imagen?: string | null;
    cliente_nombre?: string | null;
    cliente_apellidos?: string | null;
    cliente_email?: string | null;
    cliente_telefono?: string | null;
    mensajes?: MensajeRespuesta[];
}

// ==========================================
// NOTIFICACIONES DEL CLIENTE
// ==========================================

export interface NotificacionCliente {
    id: number;
    cliente_web_id: number;
    tipo: 'descuento_favorito' | 'respuesta_consulta' | 'estado_pedido' | 'promocion';
    titulo: string;
    mensaje: string;
    enlace: string | null;
    leida: number;
    fecha_creacion: string;
}

// ==========================================
// PEDIDOS Y COMPRAS
// ==========================================

export interface PedidoItem {
    id: number;
    producto_id: number;
    sku: string;
    nombre_producto: string;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
}

export interface PedidoEstadoTimeline {
    id: number;
    nombre: string;
    color_hex: string;
}

export interface Pedido {
    id: number;
    tracking_code: string;
    pedido_estado_id: number;
    subtotal: number;
    costo_envio: number;
    descuento: number;
    total: number;
    metodo_pago: string;
    pagado: number;
    direccion_entrega: string;
    observaciones: string | null;
    fecha_creacion: string;
    estado_nombre: string;
    estado_color: string;
    items?: PedidoItem[];
    estados_timeline?: PedidoEstadoTimeline[];
}

export interface PedidoAdmin extends Pedido {
    cliente_web_id: number;
    cliente_nombre: string;
    cliente_apellidos: string;
    cliente_email: string;
    cliente_telefono: string;
}

export interface PedidoEstadoAdmin {
    id: number;
    nombre: string;
    descripcion?: string | null;
    color_hex: string;
}

export interface CheckoutResponse {
    status: string;
    pedido_id: number;
    tracking_code: string;
    total: number;
    whatsapp_url: string;
    message: string;
}
