import { MessageCircle } from 'lucide-react';
import { Button } from './ui/button';

const WHATSAPP_PHONE = '5491112345678';

export function WhatsAppButton() {
    const handleWhatsAppClick = () => {
        const message = '¡Hola! Quisiera consultar sobre sus productos.';
        const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank', 'noopener,noreferrer');
};

return (
    <Button
        type="button"
        onClick={handleWhatsAppClick}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-green-500 p-0 shadow-lg hover:bg-green-600"
        aria-label="Contactar por WhatsApp"
        title="Contactar por WhatsApp"
    >
      <MessageCircle className="h-7 w-7 text-white" />
    </Button>
);
}
