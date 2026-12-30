import { useEffect } from 'react';

export function Legal() {
  useEffect(() => { document.title = 'Privacidad y condiciones | Noir Parfum'; }, []);
  return (
    <div className="noir">
      <section className="sec max-w-[62ch]">
        <h1 className="text-4xl md:text-5xl">Privacidad y condiciones</h1>

        <h2 className="mt-10 text-2xl">Privacidad</h2>
        <p className="mt-3 text-[#8a8a8a]">
          Tu sesión, carrito y favoritos se gestionan en el servidor de la tienda.
          No compartimos tus datos con terceros. Podés ejercer tus derechos de acceso,
          rectificación y borrado escribiendo a hola@noirparfum.example.
        </p>

        <h2 className="mt-10 text-2xl">Condiciones</h2>
        <p className="mt-3 text-[#8a8a8a]">
          Productos, precios y disponibilidad son de demostración hasta que la tienda
          se conecte al catálogo definitivo. No se procesan pagos en línea: la compra
          se coordina con el equipo de atención. Antes de publicar, este texto debe
          reemplazarse por uno revisado por un profesional.
        </p>
      </section>
    </div>
  );
}
