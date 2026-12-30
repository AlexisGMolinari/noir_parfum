import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { favoritos } from '../services/api';
import { isClienteAuthenticated } from '../services/api';
import { PerfumeCard } from '../components/noir/PerfumeCard';
import { VistaRapidaModal } from '../components/noir/VistaRapidaModal';
import {
  PerfumeDetalle, destacados, porId, FAMILIAS, FAMILIA_IMAGENES, FAMILIA_SUBTITULOS,
  COLECCIONES, COLECCIONES_IMAGENES,
} from '../data/noir';

const CONCENTRACIONES = [
  { n: 30, titulo: 'Extrait de parfum', texto: 'La más densa. Unas gotas duran todo el día.' },
  { n: 20, titulo: 'Eau de parfum', texto: 'Presencia firme durante muchas horas.' },
  { n: 12, titulo: 'Eau de toilette', texto: 'Ligera y luminosa, para el día.' },
  { n: 4, titulo: 'Eau de cologne', texto: 'Un golpe fresco y breve.' },
];

const PASOS = [
  { c: '#242424', n: 'I', t: 'Notas de salida', d: 'Bergamota, limón y pimienta rosa. El primer destello, durante unos quince minutos.' },
  { c: '#242424', n: 'II', t: 'Notas de corazón', d: 'Rosa, jazmín e iris. El carácter de la fragancia, que acompaña varias horas.' },
  { c: '#242424', n: 'III', t: 'Notas de fondo', d: 'Oud, ámbar y vainilla. La estela que permanece en la piel.' },
];

const ERAS = [
  { b: 'Antigüedad', h: 'Humo sagrado', p: 'En Egipto, resinas y mezclas como el kyphi se quemaban como ofrenda.' },
  { b: 'Siglo XIV', h: 'Agua de Hungría', p: 'Una de las primeras fragancias alcohólicas célebres, a base de romero.' },
  { b: 'Siglo XVIII', h: 'Agua de Colonia', p: 'Los cítricos en alcohol conquistan las cortes europeas.' },
  { b: 'Siglo XIX', h: 'La química', p: 'Moléculas como la cumarina abren acordes que la naturaleza no daba.' },
  { b: 'Hoy', h: 'Autoría', p: 'Las casas de nicho vuelven a las series pequeñas.' },
];

const TIRAS = [8, 7, 9, 5];

export function Home() {
  const [escenarioIdx, setEscenarioIdx] = useState(0);
  const [favoritosIds, setFavoritosIds] = useState<number[]>([]);
  const [verRapida, setVerRapida] = useState<PerfumeDetalle | null>(null);

  const escena = porId([11, 1, 5][escenarioIdx])!;

  useEffect(() => {
    document.title = 'Inicio | Noir Parfum';
  }, []);

  useEffect(() => {
    if (!isClienteAuthenticated()) return;
    favoritos.getIds()
      .then((res: number[] | { ids: number[] }) => {
        const ids = Array.isArray(res) ? res : res?.ids || [];
        setFavoritosIds(ids.map(Number));
      })
      .catch(() => {});
  }, []);

  const toggleFavorito = (id: number, isFav: boolean) => {
    setFavoritosIds(prev => isFav ? [...prev, id] : prev.filter(x => x !== id));
  };

  return (
    <div className="noir">
      {/* Escenario */}
      <section className="escenario">
        <p className="gigante" aria-hidden="true">NOIR</p>
        <div className="lienzo">
          <img src={escena.imagen} alt={escena.nombre} />
        </div>
        <div className="intro">
          <h1>El arte de dejar huella</h1>
          <Link className="pill mt-6" to="/catalog">Descubrir la colección</Link>
          <div className="ficha-e">
            <small>{escena.marca}</small>
            <h2>{escena.nombre}</h2>
            <p>{escena.descripcion}</p>
            <div className="acciones">
              <button className="btn" onClick={() => setVerRapida(escena)}>Agregar</button>
              <Link className="link" to={`/product/${escena.id}`}>Ver la fragancia</Link>
            </div>
          </div>
        </div>
        <dl className="notas-e">
          <dt>Salida</dt><dd>{escena.salida}</dd>
          <dt>Corazón</dt><dd>{escena.corazon}</dd>
          <dt>Fondo</dt><dd>{escena.fondo}</dd>
        </dl>
        <div className="minis-e">
          {[11, 1, 5].map((id, i) => {
            const p = porId(id)!;
            return (
              <button key={id} aria-pressed={i === escenarioIdx} aria-label={p.nombre} onClick={() => setEscenarioIdx(i)}>
                <img src={p.imagen} alt="" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Manifiesto */}
      <section className="sec manifiesto">
        <figure>
          <img src="/perfumes/p11b.webp" alt="Frasco Oud Héritage" />
        </figure>
        <div>
          <h2>Pocas fragancias. Ninguna por azar.</h2>
          <p>NOIR PARFUM compone perfumes para quienes prefieren ser recordados antes que anunciados.</p>
          <p>Series pequeñas, maceración lenta y frascos pensados para quedarse a la vista.</p>
          <Link className="pill mt-6" to="/nosotros">Conocer la casa</Link>
        </div>
      </section>

      {/* Concentraciones */}
      <section className="sec">
        <header className="cab">
          <h2>La concentración cambia todo</h2>
          <p>Cuánta esencia hay en cada frasco decide cómo se comporta en la piel. Valores orientativos.</p>
        </header>
        <div className="concs">
          {CONCENTRACIONES.map(c => (
            <article className="conc" key={c.titulo}>
              <div className="vial"><i style={{ '--n': c.n } as React.CSSProperties} /></div>
              <b>{c.n}%</b>
              <h3>{c.titulo}</h3>
              <p>{c.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="frases">
        <p>Lo que el aire roza</p>
        <p>la piel lo recuerda</p>
      </section>

      {/* Olfato */}
      <section className="olfato">
        {PASOS.map(paso => (
          <div className="paso" key={paso.n}>
            <b className="orbe">{paso.n}</b>
            <h2 className="text-2xl">{paso.t}</h2>
            <p>{paso.d}</p>
          </div>
        ))}
      </section>

      {/* Familias */}
      <section className="sec">
        <header className="cab">
          <h2>Siete familias</h2>
          <p>Elige un territorio y entra al catálogo.</p>
        </header>
        <div className="familias">
          {FAMILIAS.map(f => (
            <Link key={f} to={`/catalog?familia=${encodeURIComponent(f)}`}>
              <img src={FAMILIA_IMAGENES[f]} alt="" />
              <span>{f}<small>{FAMILIA_SUBTITULOS[f]}</small></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Destacados */}
      <section className="sec">
        <header className="cab">
          <h2>Los más buscados</h2>
          <p>Cuatro frascos que siempre vuelven.</p>
        </header>
        <div className="grilla">
          {destacados().map(p => (
            <PerfumeCard key={p.id} perfume={p} isFavorite={favoritosIds.includes(p.id)} onToggleFavorite={toggleFavorito} onVerRapida={setVerRapida} />
          ))}
        </div>
      </section>

      {/* Historia */}
      <section className="marcas">
        <div id="cinta" style={{ animation: 'none' }}>
          {ERAS.map(era => (
            <div key={era.h} className="flex items-baseline gap-6 px-6">
              <b className="text-[#8a8a8a] jet text-xs uppercase">{era.b}</b>
              <h3 className="text-lg">{era.h}</h3>
              <p className="text-sm text-[#8a8a8a] max-w-[36ch]">{era.p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Colecciones */}
      <section className="sec" id="coleccion">
        <h2>Nuestras colecciones</h2>
        <div className="cols">
          {COLECCIONES.map(c => (
            <Link key={c} to={`/catalog?marca=${encodeURIComponent(c)}`}>
              <img src={COLECCIONES_IMAGENES[c]} alt={`Colección ${c}`} />
              <h3>{c.replace('Noir ', '')}</h3>
              <p>{c === 'Noir Privé' && 'Para la noche.'}
                 {c === 'Noir Atelier' && 'Flores de autor.'}
                 {c === 'Noir Botanique' && 'Verde, agua y luz.'}
                 {c === 'Noir Héritage' && 'Maderas y cueros.'}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="marcas">
        <div id="cinta">
          {[...COLECCIONES, ...COLECCIONES].map((c, i) => (
            <Link key={i} to={`/catalog?marca=${encodeURIComponent(c)}`}>{c.replace('Noir ', '')}</Link>
          ))}
        </div>
      </section>

      {/* Colecciones especiales */}
      <section className="sec">
        <header className="cab">
          <h2>Colecciones especiales</h2>
          <p>Pocas unidades, carácter propio.</p>
        </header>
        <div className="tiras">
          {TIRAS.map(id => {
            const p = porId(id)!;
            return (
              <Link key={id} to={`/product/${id}`}>
                <img src={p.imagen} alt="" />
                <span>{p.nombre}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <VistaRapidaModal perfume={verRapida} onClose={() => setVerRapida(null)} onVer={setVerRapida} />
    </div>
  );
}
