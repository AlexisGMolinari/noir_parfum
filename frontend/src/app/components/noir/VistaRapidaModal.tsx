import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { carrito, isClienteAuthenticated, favoritos } from '../../../services/api';
import {
  PerfumeDetalle, dinero, fmtNombre, precioFormato, relacionados,
} from '../../../data/noir';

// Modal de vista rápida del catálogo (boceto: dialog#modal).
interface VistaRapidaModalProps {
  perfume: PerfumeDetalle | null;
  onClose: () => void;
  onVer: (perfume: PerfumeDetalle) => void;
}

export function VistaRapidaModal({ perfume, onClose, onVer }: VistaRapidaModalProps) {
  const [ml, setMl] = useState(100);
  const [cantidad, setCantidad] = useState(1);
  const [esFav, setEsFav] = useState(false);
  const [loadingCart, setLoadingCart] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (perfume) {
      setMl(100);
      setCantidad(1);
      setEsFav(false);
      if (!ref.current?.open) ref.current?.showModal();
      ref.current?.scrollTo(0, 0);
    } else {
      ref.current?.close();
    }
  }, [perfume]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!perfume) return null;

  const p = perfume;
  const precio = precioFormato(p, ml) * cantidad;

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
      onClose();
    } catch (err: any) {
      console.error('Error al agregar al carrito:', err);
      toast.error(err?.response?.data?.message || 'No se pudo agregar al carrito');
    } finally {
      setLoadingCart(false);
    }
  };

  const handleFav = async () => {
    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para guardar favoritos');
      return;
    }
    try {
      const res = await favoritos.toggle(p.id);
      setEsFav(!!res.favorito);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo actualizar favoritos');
    }
  };

  return (
    <dialog
      ref={ref}
      className="noir-modal"
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="modal-grid">
        <div className="m-foto">
          <span className="chip">{p.origen} • {p.familia}</span>
          <b className="num">{String(p.id).padStart(2, '0')}</b>
          <img src={p.imagen} alt={p.nombre} />
        </div>
        <div className="m-info">
          <button className="absolute top-2 right-2 grid h-11 w-11 place-items-center" onClick={onClose} aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
          <p className="mono text-[#8a8a8a]">{p.marca}</p>
          <h2>{p.nombre}</h2>
          <p>{p.conc}. {p.descripcion}</p>
          <hr />
          <p><span className="mono">Perfil olfativo:</span> {[p.salida, p.corazon, p.fondo].join(', ').split(', ').join(' • ')}</p>
          <div className="barras">
            {Object.entries(p.perfil).map(([k, v]) => (
              <div key={k}>
                {k} <b>{v} de 10</b>
                <i style={{ '--v': `${v * 10}%` } as React.CSSProperties} />
              </div>
            ))}
          </div>
          <hr />
          <p className="mono">Elige tu formato</p>
          <div className="formatos">
            {p.formatos.map(f => (
              <button key={f} data-fmt={f} aria-pressed={f === ml} onClick={() => setMl(f)}>
                {fmtNombre(f)}
                <svg viewBox="0 0 40 60" aria-hidden="true">
                  {f === 100
                    ? <path d="M6 14l18-8 12 6v36l-18 8-12-6zM6 14l12 6 18-8M18 20v36" />
                    : f === 101
                      ? <path d="M8 12h24v8H8zM8 20h24v34H8zM12 28h16M12 36h16M12 44h16" />
                      : <path d="M15 6h10v10H15zM17 16v5h6v-5M13 21h14v33H13zM13 38h14" />}
                </svg>
                <b>{dinero(precioFormato(p, f))}</b>
              </button>
            ))}
          </div>
          <div className="m-compra flex gap-2 mt-3">
            <div className="paso-n">
              <button onClick={() => setCantidad(Math.max(1, cantidad - 1))} aria-label="Restar">−</button>
              <span>{cantidad}</span>
              <button onClick={() => setCantidad(Math.min(99, cantidad + 1))} aria-label="Sumar">+</button>
            </div>
            <button className="noir btn primario flex-1" onClick={handleAdd} disabled={loadingCart}>
              {loadingCart ? 'Agregando…' : `Agregar al carrito — ${dinero(precio)}`}
            </button>
            <button
              className={`grid h-11 w-11 place-items-center border border-[#262626] rounded-full ${esFav ? 'text-[#f5f5f5]' : 'text-[#8a8a8a]'}`}
              onClick={handleFav}
              aria-label="Favorito"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill={esFav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                <path d="M12 20S3.5 14.8 3.5 8.9C3.5 6.2 5.6 4.5 7.9 4.5c1.8 0 3.3 1 4.1 2.6.8-1.6 2.3-2.6 4.1-2.6 2.3 0 4.4 1.7 4.4 4.4C20.5 14.8 12 20 12 20z" />
              </svg>
            </button>
          </div>
          <hr />
          <p className="mono">Explora más fragancias</p>
          <div className="mas">
            {relacionados(p).map(x => (
              <button key={x.id} onClick={() => onVer(x)}>
                <img src={x.imagen} alt="" />
                <span>{x.nombre}<br /><small>{dinero(x.precio)}</small></span>
              </button>
            ))}
          </div>
          <button className="noir link mt-3" onClick={() => { onClose(); navigate(`/product/${p.id}`); }}>
            Ver la ficha completa
          </button>
        </div>
      </div>
    </dialog>
  );
}
