import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { favoritos, carrito, isClienteAuthenticated } from '../../../services/api';
import { PerfumeDetalle, dinero, fmtNombre, MULTIPLICADORES_ML } from '../../../data/noir';

// Tarjeta de perfume para los datos temporales (ver src/data/noir.ts).
// Cuando Symfony exponga el catálogo de la perfumería, reemplazar por
// ProductCard alimentado con productosPublicos.
interface PerfumeCardProps {
  perfume: PerfumeDetalle;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number, isFav: boolean) => void;
  onVerRapida?: (perfume: PerfumeDetalle) => void;
}

export function PerfumeCard({ perfume, isFavorite = false, onToggleFavorite, onVerRapida }: PerfumeCardProps) {
  const [isFav, setIsFav] = useState(isFavorite);
  const [loadingFav, setLoadingFav] = useState(false);
  const [loadingCart, setLoadingCart] = useState(false);

  useEffect(() => {
    setIsFav(isFavorite);
  }, [isFavorite]);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para guardar este perfume en tus favoritos');
      return;
    }
    if (loadingFav) return;
    setLoadingFav(true);
    try {
      const res = await favoritos.toggle(perfume.id);
      const nuevoEstado = !!res.favorito;
      setIsFav(nuevoEstado);
      toast.success(nuevoEstado
        ? `"${perfume.nombre}" agregado a tus favoritos`
        : `"${perfume.nombre}" eliminado de tus favoritos`);
      onToggleFavorite?.(perfume.id, nuevoEstado);
    } catch (err: any) {
      console.error('Error al alternar favorito:', err);
      toast.error(err?.response?.data?.message || 'No se pudo actualizar favoritos');
    } finally {
      setLoadingFav(false);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para agregar perfumes al carrito');
      return;
    }
    if (loadingCart) return;
    setLoadingCart(true);
    try {
      await carrito.addItem(perfume.id, 1);
      toast.success(`"${perfume.nombre}" agregado al carrito`);
    } catch (err: any) {
      console.error('Error al agregar al carrito:', err);
      toast.error(err?.response?.data?.message || 'No se pudo agregar al carrito');
    } finally {
      setLoadingCart(false);
    }
  };

  return (
    <article className="noir card">
      <Link className="foto" to={`/product/${perfume.id}`}>
        <img src={perfume.imagen} alt={perfume.nombre} loading="lazy" />
      </Link>
      <div className="info">
        <span className="chip">{perfume.origen} • {perfume.conc}</span>
        <button
          className={`favorito ${isFav ? 'activo' : ''}`}
          onClick={handleFavoriteClick}
          disabled={loadingFav}
          aria-label={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <path d="M12 20S3.5 14.8 3.5 8.9C3.5 6.2 5.6 4.5 7.9 4.5c1.8 0 3.3 1 4.1 2.6.8-1.6 2.3-2.6 4.1-2.6 2.3 0 4.4 1.7 4.4 4.4C20.5 14.8 12 20 12 20z" />
          </svg>
        </button>
        <h3>
          <Link to={`/product/${perfume.id}`}>{perfume.nombre}</Link>
        </h3>
        <small className="jet text-xs text-[#8a8a8a]">
          {[perfume.salida.split(', ')[0], ...perfume.fondo.split(', ')].join(' • ')}
        </small>
        <ul className="detalles">
          <li>100 ml — <b>{dinero(perfume.precio)}</b></li>
          {perfume.formatos.includes(5) && (
            <li>Decant 5 ml — <b>{dinero(perfume.precio * MULTIPLICADORES_ML[5])}</b></li>
          )}
        </ul>
        <button className="noir btn mt-1" onClick={handleAddToCart} disabled={loadingCart}>
          {loadingCart ? 'Agregando…' : 'Agregar al carrito'}
        </button>
        {onVerRapida ? (
          <button className="noir link text-center" onClick={() => onVerRapida(perfume)}>
            Vista rápida
          </button>
        ) : (
          <Link className="noir link text-center" to={`/product/${perfume.id}`}>
            Ver ficha
          </Link>
        )}
      </div>
    </article>
  );
}

export { fmtNombre };
