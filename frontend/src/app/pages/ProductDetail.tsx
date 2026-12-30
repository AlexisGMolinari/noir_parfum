import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { favoritos, carrito, isClienteAuthenticated } from '../services/api';
import { PerfumeCard } from '../components/noir/PerfumeCard';
import {
  PerfumeDetalle, porId, relacionados, dinero, fmtNombre,
  MULTIPLICADORES_ML, precioFormato,
} from '../data/noir';

const VISTAS = ['Frente', 'Perfil', 'Detalle'];

// Ficha de perfume con datos temporales (ver src/data/noir.ts).
// Cuando Symfony exponga la ficha del producto, alimentar esta pantalla con
// productosPublicos.getProductoById y los comentarios existentes.
export function ProductDetail() {
  const { id } = useParams();
  const perfume = porId(id);

  const [vista, setVista] = useState(0);
  const [ml, setMl] = useState(100);
  const [cantidad, setCantidad] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const [loadingFav, setLoadingFav] = useState(false);
  const [loadingCart, setLoadingCart] = useState(false);
  const [favoritosIds, setFavoritosIds] = useState<number[]>([]);

  useEffect(() => {
    setVista(0);
    setMl(100);
    setCantidad(1);
    window.scrollTo(0, 0);
    if (perfume) document.title = `${perfume.nombre} | Noir Parfum`;
  }, [perfume]);

  useEffect(() => {
    if (!isClienteAuthenticated() || !perfume) return;
    let activo = true;
    Promise.all([
      favoritos.check(perfume.id).catch(() => null),
      favoritos.getIds().catch(() => null),
    ]).then(([chk, idsRes]) => {
      if (!activo) return;
      if (chk) setIsFav(!!chk.favorito);
      if (idsRes) {
        const ids = Array.isArray(idsRes) ? idsRes : idsRes?.ids || [];
        setFavoritosIds(ids.map(Number));
      }
    });
    return () => { activo = false; };
  }, [perfume]);

  const listaRelacionados = useMemo(
    () => (perfume ? relacionados(perfume) : []),
    [perfume]
  );

  if (!perfume) {
    return (
      <div className="noir sec text-center">
        <h1 className="text-3xl mb-6">No encontramos ese perfume</h1>
        <Link className="noir btn" to="/catalog">Volver al catálogo</Link>
      </div>
    );
  }

  const p = perfume;

  const imagenVista = () => {
    if (vista === 1) return p.imagen.replace('.webp', 'b.webp');
    return p.imagen;
  };

  const handleFav = async () => {
    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para guardar favoritos');
      return;
    }
    if (loadingFav) return;
    setLoadingFav(true);
    try {
      const res = await favoritos.toggle(p.id);
      const nuevo = !!res.favorito;
      setIsFav(nuevo);
      toast.success(nuevo
        ? `"${p.nombre}" agregado a tus favoritos`
        : `"${p.nombre}" eliminado de tus favoritos`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo actualizar favoritos');
    } finally {
      setLoadingFav(false);
    }
  };

  const handleAdd = async () => {
    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para agregar perfumes al carrito');
      return;
    }
    if (loadingCart) return;
    setLoadingCart(true);
    try {
      await carrito.addItem(p.id, cantidad);
      toast.success(`"${p.nombre}" agregado al carrito`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo agregar al carrito');
    } finally {
      setLoadingCart(false);
    }
  };

  const toggleFavoritoHijo = (pid: number, isFav: boolean) => {
    setFavoritosIds(prev => isFav ? [...prev, pid] : prev.filter(x => x !== pid));
  };

  return (
    <div className="noir">
      <section className="sec">
        <p className="migas mb-6">
          <Link to="/">Inicio</Link> • <Link to="/catalog">Catálogo</Link> • <b className="text-[#f5f5f5]">{p.nombre}</b>
        </p>

        <div className="ficha grid gap-12 lg:grid-cols-[55%_45%] md:grid-cols-2 grid-cols-1 items-start">
          <div>
            <div className="visor rounded-lg overflow-hidden border border-[#262626] bg-black">
              <img src={imagenVista()} alt={`${p.nombre} — ${VISTAS[vista]}`} className="h-full w-full object-cover" style={{ maxHeight: 560 }} />
            </div>
            <div className="minis flex gap-2 mt-4 flex-wrap">
              {VISTAS.map((t, i) => (
                <button
                  key={t}
                  className={`noir btn px-4 py-2 text-xs jet ${i === vista ? 'primario' : ''}`}
                  onClick={() => setVista(i)}
                >
                  <img
                    src={i === 1 ? p.imagen.replace('.webp', 'b.webp') : p.imagen}
                    alt=""
                    className="h-10 w-8 object-cover mr-2 rounded"
                  />
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="mono text-[#8a8a8a]">{p.marca}. {p.genero}. Familia {p.familia.toLowerCase()}.</p>
                <h1 className="mt-2 text-3xl md:text-4xl">{p.nombre}</h1>
              </div>
              <button
                className={`grid h-11 w-11 place-items-center border border-[#262626] rounded-full flex-none ${isFav ? 'text-[#f5f5f5]' : 'text-[#8a8a8a]'}`}
                onClick={handleFav}
                aria-label="Favorito"
                disabled={loadingFav}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                  <path d="M12 20S3.5 14.8 3.5 8.9C3.5 6.2 5.6 4.5 7.9 4.5c1.8 0 3.3 1 4.1 2.6.8-1.6 2.3-2.6 4.1-2.6 2.3 0 4.4 1.7 4.4 4.4C20.5 14.8 12 20 12 20z" />
                </svg>
              </button>
            </div>

            <p className="mt-4 text-[#c6c6c6]">{p.descripcion}</p>
            <p className="mt-2 text-[#8a8a8a] text-sm">Concentración: {p.conc}. Disponible en frasco y decant.</p>

            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 my-6 jet text-sm">
              <dt className="text-[#8a8a8a] uppercase text-xs tracking-widest">Salida</dt>
              <dd>{p.salida}</dd>
              <dt className="text-[#8a8a8a] uppercase text-xs tracking-widest">Corazón</dt>
              <dd>{p.corazon}</dd>
              <dt className="text-[#8a8a8a] uppercase text-xs tracking-widest">Fondo</dt>
              <dd>{p.fondo}</dd>
            </dl>

            <h2 className="jet text-2xl text-[#f5f5f5]">{dinero(precioFormato(p, ml))}</h2>

            <p className="mono mt-5 mb-2 text-xs uppercase tracking-widest text-[#8a8a8a]">Elige tu formato</p>
            <div className="flex flex-wrap gap-2">
              {p.formatos.map(f => (
                <button
                  key={f}
                  className={`noir btn px-4 text-xs ${f === ml ? 'primario' : ''}`}
                  onClick={() => setMl(f)}
                >
                  {fmtNombre(f)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 mt-6 flex-wrap">
              <div className="noir cant">
                <button onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Restar">−</button>
                <span>{cantidad}</span>
                <button onClick={() => setCantidad(Math.min(99, cantidad + 1))} aria-label="Sumar">+</button>
              </div>
              <button className="noir btn primario flex-1 min-w-[200px]" onClick={handleAdd} disabled={loadingCart}>
                {loadingCart ? 'Agregando…' : `Agregar al carrito — ${dinero(precioFormato(p, ml) * cantidad)}`}
              </button>
            </div>
            <p className="jet text-xs text-[#8a8a8a] mt-3">
              Precio de referencia del frasco sellado: {dinero(p.precio)}.
            </p>
          </div>
        </div>
      </section>

      <section className="sec pt-0">
        <h2 className="mb-8">También te puede gustar</h2>
        <div className="grilla">
          {listaRelacionados.map(x => (
            <PerfumeCard key={x.id} perfume={x} isFavorite={favoritosIds.includes(x.id)} onToggleFavorite={toggleFavoritoHijo} />
          ))}
        </div>
      </section>
    </div>
  );
}
