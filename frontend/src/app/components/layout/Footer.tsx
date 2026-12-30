import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

export function Footer() {
  const [correo, setCorreo] = useState('');

  const handleSuscripcion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo.trim()) return;
    setCorreo('');
    toast.info('Gracias. Te avisaremos sobre las novedades de la casa.');
  };

  return (
    <footer className="noir-pie">
      <div className="pie-grid">
        <div className="col">
          <img src="/logo-noir.webp" alt="Noir Parfum" className="marca-img" />
          <p className="mt-3">Perfumería de autor. Presencia que permanece.</p>
        </div>
        <div className="col">
          <h3>Explorar</h3>
          <Link to="/catalog">Catálogo</Link>
          <Link to="/nosotros">La casa</Link>
          <Link to="/contacto">Contacto</Link>
        </div>
        <div className="col">
          <h3>Atención</h3>
          <a href="mailto:hola@noirparfum.example">hola@noirparfum.example</a>
          <span>Lunes a viernes, 9 a 18 h</span>
          <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook</a>
        </div>
        <div className="col">
          <h3>Recibe las novedades</h3>
          <form onSubmit={handleSuscripcion}>
            <input
              type="email"
              required
              placeholder="Tu correo"
              aria-label="Tu correo"
              value={correo}
              onChange={e => setCorreo(e.target.value)}
            />
            <button type="submit" className="btn">Suscribirme</button>
          </form>
        </div>
      </div>
      <div className="legal">
        <Link to="/legal">Privacidad y condiciones</Link>
        <span>© 2026 NOIR PARFUM. Productos y precios de demostración.</span>
      </div>
    </footer>
  );
}
