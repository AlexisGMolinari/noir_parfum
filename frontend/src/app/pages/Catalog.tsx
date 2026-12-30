import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { favoritos } from '../services/api';
import { isClienteAuthenticated } from '../services/api';
import { PerfumeCard } from '../components/noir/PerfumeCard';
import { VistaRapidaModal } from '../components/noir/VistaRapidaModal';
import {
  PerfumeDetalle, PERFUMES, dinero, norm, fmtTipo,
  ORIGENES, GENEROS, FAMILIAS, COLECCIONES,
} from '../data/noir';

const PRECIO_MAX = 320000;
const POR_PAGINA = 6;

// Filtros del boceto: origen, formato, familia, concentración, precio,
// colección y género, más búsqueda por texto y "solo favoritos".
export function Catalog() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [origen, setOrigen] = useState<string[]>(searchParams.get('origen') ? [searchParams.get('origen')!] : []);
  const [formato, setFormato] = useState<string[]>(searchParams.get('formato') ? [searchParams.get('formato')!] : []);
  const [familia, setFamilia] = useState<string[]>(searchParams.get('familia') ? [searchParams.get('familia')!] : []);
  const [conc, setConc] = useState<string[]>([]);
  const [marca, setMarca] = useState<string[]>(searchParams.get('marca') ? [searchParams.get('marca')!] : []);
  const [genero, setGenero] = useState<string[]>(searchParams.get('genero') ? [searchParams.get('genero')!] : []);
  const [precioMax, setPrecioMax] = useState(PRECIO_MAX);
  const [soloFav, setSoloFav] = useState(searchParams.has('fav'));
  const [orden, setOrden] = useState('');
  const [pagina, setPagina] = useState(1);
  const [filtrosVer, setFiltrosVer] = useState(false);
  const [favoritosIds, setFavoritosIds] = useState<number[]>([]);
  const [verRapida, setVerRapida] = useState<PerfumeDetalle | null>(null);

  const concValores = useMemo(
    () => [...new Set(PERFUMES.map(p => p.conc))],
    []
  );
  const formatosValores = useMemo(
    () => [...new Set(PERFUMES.flatMap(p => p.formatos).map(fmtTipo))].sort((a, b) => a.localeCompare(b)),
    []
  );

  useEffect(() => {
    document.title = 'Catálogo | Noir Parfum';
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

  const toggleValor = (lista: string[], setLista: (v: string[]) => void, valor: string) => {
    setPagina(1);
    setLista(lista.includes(valor) ? lista.filter(x => x !== valor) : [...lista, valor]);
  };

  const lista = useMemo(() => {
    const qn = norm(q);
    let out = PERFUMES.filter(p =>
      (q === '' || norm([p.nombre, p.marca, p.salida, p.corazon, p.fondo].join(' ')).includes(qn))
      && (!origen.length || origen.includes(p.origen))
      && (!formato.length || formato.some(f => p.formatos.some(x => fmtTipo(x) === f)))
      && (!familia.length || familia.includes(p.familia))
      && (!conc.length || conc.includes(p.conc))
      && (!marca.length || marca.includes(p.marca))
      && (!genero.length || genero.includes(p.genero))
      && p.precio <= precioMax
      && (!soloFav || favoritosIds.includes(p.id))
    );
    if (orden === 'az') out = [...out].sort((a, b) => a.nombre.localeCompare(b.nombre));
    if (orden === 'asc') out = [...out].sort((a, b) => a.precio - b.precio);
    if (orden === 'desc') out = [...out].sort((a, b) => b.precio - a.precio);
    return out;
  }, [q, origen, formato, familia, conc, marca, genero, precioMax, soloFav, orden, favoritosIds]);

  const totalPaginas = Math.ceil(lista.length / POR_PAGINA) || 1;
  const paginaSegura = Math.min(pagina, totalPaginas);
  const visibles = lista.slice((paginaSegura - 1) * POR_PAGINA, paginaSegura * POR_PAGINA);

  const limpiar = () => {
    setQ(''); setOrigen([]); setFormato([]); setFamilia([]); setConc([]);
    setMarca([]); setGenero([]); setPrecioMax(PRECIO_MAX); setSoloFav(false); setOrden('');
    setPagina(1);
  };

  const toggleFavorito = (id: number, isFav: boolean) => {
    setFavoritosIds(prev => isFav ? [...prev, id] : prev.filter(x => x !== id));
  };

  const FILTROS: { titulo: string; valores: string[]; sel: string[]; set: (v: string[]) => void }[] = [
    { titulo: 'Origen', valores: ORIGENES, sel: origen, set: setOrigen },
    { titulo: 'Formato', valores: formatosValores, sel: formato, set: setFormato },
    { titulo: 'Familia olfativa', valores: FAMILIAS, sel: familia, set: setFamilia },
    { titulo: 'Intensidad', valores: concValores, sel: conc, set: setConc },
    { titulo: 'Colección', valores: COLECCIONES, sel: marca, set: setMarca },
    { titulo: 'Género', valores: GENEROS, sel: genero, set: setGenero },
  ];

  return (
    <div className="noir">
      <div className="barra">
        <div>
          <p className="migas">
            <Link to="/">Inicio</Link> • Catálogo • <b className="text-[#f5f5f5]">Todas las fragancias</b>
          </p>
          <h1 className="chip mt-1" aria-live="polite">
            {lista.length
              ? `Mostrando ${lista.length} ${lista.length === 1 ? 'producto' : 'productos'}`
              : 'Sin resultados. Prueba limpiar los filtros.'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="noir btn lg:hidden" onClick={() => setFiltrosVer(!filtrosVer)} aria-expanded={filtrosVer}>
            Filtros
          </button>
          <select
            aria-label="Ordenar"
            value={orden}
            onChange={e => setOrden(e.target.value)}
            className="hidden md:block"
          >
            <option value="">Ordenar por: Relevancia</option>
            <option value="asc">Precio: menor a mayor</option>
            <option value="desc">Precio: mayor a menor</option>
            <option value="az">Nombre: A a Z</option>
          </select>
        </div>
      </div>

      <div className="tienda">
        <aside className={`filtros ${filtrosVer ? 'block' : 'hidden md:block'}`}>
          <div className="f-tit">
            <b>Filtros</b>
            <button className="noir link" onClick={limpiar}>Limpiar filtros</button>
          </div>

          {FILTROS.map(f => (
            <details key={f.titulo} open>
              <summary>{f.titulo}</summary>
              {f.valores.map(v => (
                <label key={v}>
                  <input
                    type="checkbox"
                    checked={f.sel.includes(v)}
                    onChange={() => toggleValor(f.sel, f.set, v)}
                  />
                  {v.replace('Noir ', '')}
                </label>
              ))}
            </details>
          ))}

          <details open>
            <summary>Precio</summary>
            <label>
              Hasta <output>{dinero(precioMax)}</output>
            </label>
            <input
              type="range"
              min={90000}
              max={PRECIO_MAX}
              step={10000}
              value={precioMax}
              aria-label="Precio máximo"
              onChange={e => { setPrecioMax(Number(e.target.value)); setPagina(1); }}
            />
          </details>

          <label className="solofav">
            <input
              type="checkbox"
              checked={soloFav}
              onChange={e => { setSoloFav(e.target.checked); setPagina(1); }}
            />
            Solo favoritos
          </label>
        </aside>

        <section className="p-6">
          {visibles.length === 0 ? (
            <p className="text-[#8a8a8a] py-16 text-center">Sin resultados. Prueba limpiar los filtros.</p>
          ) : (
            <div className="grilla">
              {visibles.map(p => (
                <PerfumeCard
                  key={p.id}
                  perfume={p}
                  isFavorite={favoritosIds.includes(p.id)}
                  onToggleFavorite={toggleFavorito}
                  onVerRapida={setVerRapida}
                />
              ))}
            </div>
          )}

          {totalPaginas > 1 && (
            <div className="paginas" role="navigation" aria-label="Páginas">
              <button disabled={paginaSegura === 1} onClick={() => { setPagina(paginaSegura - 1); window.scrollTo(0, 0); }}>
                ‹ Anterior
              </button>
              {Array.from({ length: totalPaginas }, (_, i) => (
                <button
                  key={i}
                  aria-current={i + 1 === paginaSegura ? 'page' : undefined}
                  onClick={() => { setPagina(i + 1); window.scrollTo(0, 0); }}
                >
                  {i + 1}
                </button>
              ))}
              <button disabled={paginaSegura === totalPaginas} onClick={() => { setPagina(paginaSegura + 1); window.scrollTo(0, 0); }}>
                Siguiente ›
              </button>
            </div>
          )}
        </section>
      </div>

      <VistaRapidaModal perfume={verRapida} onClose={() => setVerRapida(null)} onVer={setVerRapida} />
    </div>
  );
}
