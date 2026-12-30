import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

export function Contacto() {
  const [form, setForm] = useState({ nombre: '', correo: '', mensaje: '' });
  const [enviado, setEnviado] = useState(false);
  const [searchParams] = useSearchParams();

  useEffect(() => { document.title = 'Contacto | Noir Parfum'; }, []);

  // El boceto rellena el mensaje con el contenido del pedido (?pedido=1).
  // La coordinación del pedido se hace por WhatsApp; el backend de
  // mensajería existente se usará cuando esté definido el flujo.
  useEffect(() => {
    if (searchParams.has('pedido')) {
      setForm(f => ({
        ...f,
        mensaje: 'Quiero consultar este pedido: (completar con los productos del carrito).',
      }));
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Pendiente: endpoint Symfony para consultas de contacto.
    // Mientras tanto mostramos el estado sin simular un envío guardado.
    setEnviado(true);
  };

  const handleChange = (campo: string, valor: string) => {
    setForm(f => ({ ...f, [campo]: valor }));
    setEnviado(false);
  };

  return (
    <div className="noir">
      <section className="sec">
        <h1 className="text-4xl md:text-5xl">Contacto</h1>
        <p className="mt-4 text-[#8a8a8a]">Cuéntanos qué buscas y te orientamos.</p>

        <div className="grid md:grid-cols-2 grid-cols-1 gap-12 mt-10">
          <form className="noir-form" onSubmit={handleSubmit}>
            <label>
              Nombre
              <input
                name="nombre"
                required
                value={form.nombre}
                onChange={e => handleChange('nombre', e.target.value)}
              />
            </label>
            <label>
              Correo
              <input
                name="correo"
                type="email"
                required
                value={form.correo}
                onChange={e => handleChange('correo', e.target.value)}
              />
            </label>
            <label>
              Mensaje
              <textarea
                name="mensaje"
                rows={5}
                required
                value={form.mensaje}
                onChange={e => handleChange('mensaje', e.target.value)}
              />
            </label>
            <button type="submit" className="noir btn primario justify-self-start px-8">
              Enviar mensaje
            </button>
            {enviado && (
              <p role="status" className="jet text-xs text-[#f5f5f5]">
                Gracias. Tu consulta no se ha enviado todavía: el formulario quedará
                conectado al servidor en la próxima etapa.
              </p>
            )}
          </form>

          <div className="jet text-sm text-[#8a8a8a] flex flex-col gap-4">
            <h2 className="text-2xl font-syne text-[#f5f5f5]">Atención</h2>
            <p>
              <a href="mailto:hola@noirparfum.example" className="underline">hola@noirparfum.example</a>
            </p>
            <p>Lunes a viernes, 9 a 18 h.</p>
            <p>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="underline">Instagram</a>
              {' • '}
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="underline">Facebook</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
