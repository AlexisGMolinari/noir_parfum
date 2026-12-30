import type { CarritoItem, CarritoResumen, CuotaDetalle } from '../../data';

export const CUOTAS_DISCLAIMER =
    'Valores estimativos y orientativos. Las condiciones comerciales y planes de financiación finales deben confirmarse directamente con la óptica al coordinar tu pedido por WhatsApp.';

export const WHATSAPP_STORE_PHONE = '5491112345678';

/**
 * Formatea un número como importe en pesos argentinos
 */
export function formatCurrency(amount: number | null | undefined): string {
    const val = amount || 0;
    return `$${val.toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

/**
 * Calcula los planes de cuotas orientativos para un monto total dado
 */
export function calcularPlanesCuotas(montoTotal: number): CuotaDetalle[] {
    const total = Math.max(0, montoTotal || 0);

    return [
        {
            cuotas: 1,
            montoCuota: total,
            totalConInteres: total,
            recargoPorcentaje: 0,
            descripcion: '1 pago contado / débito / transferencia',
            sinInteres: true,
        },
        {
            cuotas: 3,
            montoCuota: total > 0 ? Math.round((total / 3) * 100) / 100 : 0,
            totalConInteres: total,
            recargoPorcentaje: 0,
            descripcion: '3 cuotas sin interés',
            sinInteres: true,
        },
        {
            cuotas: 6,
            montoCuota: total > 0 ? Math.round((total / 6) * 100) / 100 : 0,
            totalConInteres: total,
            recargoPorcentaje: 0,
            descripcion: '6 cuotas sin interés',
            sinInteres: true,
        },
        {
            cuotas: 12,
            montoCuota: total > 0 ? Math.round((total / 12) * 100) / 100 : 0,
            totalConInteres: total,
            recargoPorcentaje: 0,
            descripcion: '12 cuotas fijas',
            sinInteres: false,
        },
    ];
}

/**
 * Genera el mensaje estructurado de WhatsApp para coordinar el pedido del carrito
 */
export function generarMensajeWhatsAppCarrito(
    items: CarritoItem[],
    resumen: CarritoResumen,
    clienteNombre?: string,
    direccion?: string,
    cuotasElegidas?: number
): string {
    const lineasItems = items
        .filter((item) => item.disponible)
        .map(
            (item) =>
                `• ${item.cantidad}x ${item.nombre} (SKU: ${item.sku}) - ${formatCurrency(
                    item.subtotal
                )}`
        )
        .join('\n');

    let mensaje = `¡Hola! Quiero coordinar mi pedido desde la tienda web:\n\n`;

    if (clienteNombre) {
        mensaje += `👤 *Cliente:* ${clienteNombre}\n`;
    }
    if (direccion) {
        mensaje += `📍 *Dirección de Entrega:* ${direccion}\n`;
    }

    mensaje += `\n🛒 *Detalle de Productos:*\n${lineasItems}\n\n`;

    if (resumen.descuento_total > 0) {
        mensaje += `💰 *Subtotal:* ${formatCurrency(resumen.subtotal)}\n`;
        mensaje += `🏷️ *Ahorro / Descuento:* -${formatCurrency(resumen.descuento_total)}\n`;
    }

    mensaje += `💵 *Total:* ${formatCurrency(resumen.total)}\n`;

    if (cuotasElegidas && cuotasElegidas > 1) {
        const plan = calcularPlanesCuotas(resumen.total).find((p) => p.cuotas === cuotasElegidas);
        if (plan) {
            mensaje += `💳 *Financiación consultada:* ${plan.cuotas} cuotas orientativas de ${formatCurrency(
                plan.montoCuota
            )}\n`;
        }
    }

    mensaje += `\nQuedo a la espera de su confirmación para coordinar el método de pago y la entrega. ¡Muchas gracias!`;

    return mensaje;
}

/**
 * Abre la ventana de WhatsApp con el mensaje estructurado del pedido
 */
export function abrirWhatsAppCarrito(
    items: CarritoItem[],
    resumen: CarritoResumen,
    clienteNombre?: string,
    direccion?: string,
    cuotasElegidas?: number
): void {
    const texto = generarMensajeWhatsAppCarrito(
        items,
        resumen,
        clienteNombre,
        direccion,
        cuotasElegidas
    );
    const url = `https://wa.me/${WHATSAPP_STORE_PHONE}?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
}
