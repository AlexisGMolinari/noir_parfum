import type { NotificacionCliente } from '../../data';

/**
 * Parsea los parámetros de consulta de un enlace de notificación
 * Ejemplo: "/perfil?tab=mensajeria&conversacion=5" -> { tab: "mensajeria", conversacion: "5" }
 */
function parseEnlaceParams(enlace: string): Record<string, string> {
    try {
        const url = new URL(enlace, window.location.origin);
        const params: Record<string, string> = {};
        url.searchParams.forEach((value, key) => {
            params[key] = value;
        });
        return params;
    } catch {
        return {};
    }
}

/**
 * Obtiene la ruta base de un enlace (sin parámetros adicionales)
 * Ejemplo: "/perfil?tab=mensajeria&conversacion=5" -> "/perfil?tab=mensajeria"
 */
function getBasePath(enlace: string): string {
    try {
        const url = new URL(enlace, window.location.origin);
        // Mantener el parámetro 'tab' si existe, ya que es necesario para la navegación del perfil
        const params = new URLSearchParams();
        if (url.searchParams.has('tab')) {
            params.set('tab', url.searchParams.get('tab')!);
        }
        const basePath = url.pathname + (params.toString() ? '?' + params.toString() : '');
        return basePath;
    } catch {
        return enlace;
    }
}

/**
 * Navega a la sección correspondiente según el tipo de notificación y su enlace.
 * Esta función centraliza toda la lógica de navegación de notificaciones para
 * garantizar que cada tipo llegue al recurso específico correcto.
 */
export function navigateFromNotification(
    notificacion: NotificacionCliente,
    navigate: (path: string) => void
): void {
    const enlace = notificacion.enlace;
    const tipo = notificacion.tipo;

    // Si no hay enlace, intentar navegar según el tipo
    if (!enlace) {
        handleDefaultNavigationByType(tipo, navigate);
        return;
    }

    const params = parseEnlaceParams(enlace);

    switch (tipo) {
        case 'respuesta_consulta': {
            // Si el enlace contiene el ID de la conversación, navegar directamente a ella
            const conversacionId = params['conversacion'];
            if (conversacionId) {
                navigate(`${enlace}`);
                return;
            }
            // Fallback: navegar a la sección de consultas general
            navigate(getBasePath(enlace) || '/perfil?tab=consultas');
            break;
        }

        case 'estado_pedido': {
            // Si el enlace contiene el ID del pedido, navegar al detalle
            const pedidoId = params['pedido'];
            if (pedidoId) {
                navigate(`${enlace}`);
                return;
            }
            // Fallback: navegar a la sección de compras general
            navigate(getBasePath(enlace) || '/perfil?tab=compras');
            break;
        }

        case 'descuento_favorito': {
            // Si el enlace contiene el ID del producto, navegar al detalle del producto
            const productoId = params['producto'];
            if (productoId) {
                navigate(`/product/${productoId}`);
                return;
            }
            // Si el enlace apunta directamente a un producto, usarlo
            if (enlace.startsWith('/product/')) {
                navigate(enlace);
                return;
            }
            // Fallback: navegar al catálogo de ofertas
            navigate(enlace || '/catalog');
            break;
        }

        case 'promocion': {
            // Si hay un enlace válido, usarlo directamente
            if (enlace) {
                navigate(enlace);
                return;
            }
            // Fallback: navegar al catálogo
            navigate('/catalog');
            break;
        }

        default: {
            // Para tipos desconocidos, usar el enlace si existe
            if (enlace) {
                navigate(enlace);
            } else {
                navigate('/perfil?tab=notificaciones');
            }
            break;
        }
    }
}

/**
 * Navegación por defecto cuando no hay enlace, basada únicamente en el tipo
 */
function handleDefaultNavigationByType(tipo: string, navigate: (path: string) => void): void {
    switch (tipo) {
        case 'respuesta_consulta':
            navigate('/perfil?tab=consultas');
            break;
        case 'estado_pedido':
            navigate('/perfil?tab=compras');
            break;
        case 'descuento_favorito':
            navigate('/catalog');
            break;
        case 'promocion':
            navigate('/catalog');
            break;
        default:
            navigate('/perfil?tab=notificaciones');
            break;
    }
}
