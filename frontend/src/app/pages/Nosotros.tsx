import { useEffect } from 'react';
import { Link } from 'react-router';

export function Nosotros() {
  useEffect(() => { document.title = 'Nosotros | Noir Parfum'; }, []);
  return (
    <div className="noir">
      <section className="sec marca text-center" style={{ minHeight: '60vh' }}>
        <h1 className="text-4xl md:text-6xl mx-auto max-w-[20ch]">La casa Noir Parfum</h1>
        <p className="mx-auto mt-6 text-[#8a8a8a] max-w-[62ch]">
          Somos una perfumería de autor. Nuestra historia imagina un taller donde tres
          generaciones aprendieron a escuchar las materias primas.
        </p>
        <Link className="pill mt-10 mx-auto" to="/catalog">Descubrir la colección</Link>
      </section>

      <section className="sec tres grid md:grid-cols-3 grid-cols-1 gap-12">
        <article className="border-t border-[#262626] pt-8">
          <h2 className="text-3xl">Origen</h2>
          <p className="mt-4 text-[#8a8a8a]">Cítricos mediterráneos, rosa de Damasco y maderas seleccionadas en origen.</p>
        </article>
        <article className="border-t border-[#262626] pt-8">
          <h2 className="text-3xl">Oficio</h2>
          <p className="mt-4 text-[#8a8a8a]">Lotes pequeños, maceración lenta y envasado revisado a mano.</p>
        </article>
        <article className="border-t border-[#262626] pt-8">
          <h2 className="text-3xl">Filosofía</h2>
          <p className="mt-4 text-[#8a8a8a]">Menos lanzamientos y más fragancias a las que querer volver.</p>
        </article>
      </section>
    </div>
  );
}
