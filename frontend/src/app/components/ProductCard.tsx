import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { getImageUrl, favoritos, carrito, isClienteAuthenticated } from '../../services/api';
import type { ProductosListado } from '../../data';

interface ProductCardProps {
  product: ProductosListado;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: number, isFav: boolean) => void;
}

// Tarjeta de producto con la estética NOIR PARFUM (frasco sobre fondo oscuro,
// datos en monoespaciada, sin descuentos ni precios tachados).
export function ProductCard({ product, isFavorite = false, onToggleFavorite }: ProductCardProps) {
  const [isFav, setIsFav] = useState<boolean>(isFavorite);
  const [loadingFav, setLoadingFav] = useState<boolean>(false);
  const [loadingCart, setLoadingCart] = useState<boolean>(false);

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
      const res = await favoritos.toggle(product.id);
      const nuevoEstado = !!res.favorito;
      setIsFav(nuevoEstado);
      if (nuevoEstado) {
        toast.success(`"${product.nombre}" agregado a tus favoritos`);
      } else {
        toast.success(`"${product.nombre}" eliminado de tus favoritos`);
      }
      if (onToggleFavorite) {
        onToggleFavorite(product.id, nuevoEstado);
      }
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

    if (loadingCart || product.activo === 0) return;

    setLoadingCart(true);
    try {
      await carrito.addItem(product.id, 1);
      toast.success(`"${product.nombre}" agregado al carrito`);
    } catch (err: any) {
      console.error('Error al agregar al carrito:', err);
      toast.error(err?.response?.data?.message || 'No se pudo agregar al carrito');
    } finally {
      setLoadingCart(false);
    }
  };

  return (
    <article className="noir card">
      <Link className="foto" to={`/product/${product.id}`}>
        <img
          src={getImageUrl(product.imagen_principal, 'productos')}
          alt={product.nombre}
          loading="lazy"
        />
      </Link>
      <div className="info">
        <span className="chip">{product.marca}</span>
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
          <Link to={`/product/${product.id}`}>{product.nombre}</Link>
        </h3>
        {product.nombre_subcategoria && (
          <small className="jet text-xs text-[#8a8a8a]">{product.nombre_subcategoria}</small>
        )}
        <ul className="detalles">
          <li>
            Precio — <b>{dineroTarjeta(product.precio_oferta > 0 ? product.precio_oferta : product.precio)}</b>
          </li>
        </ul>
        <button
          className="noir btn mt-1"
          disabled={product.activo === 0 || loadingCart}
          onClick={handleAddToCart}
        >
          {product.activo === 0 ? 'Agotado' : loadingCart ? 'Agregando…' : 'Agregar al carrito'}
        </button>
        <Link className="noir link text-center" to={`/product/${product.id}`}>
          Ver ficha
        </Link>
      </div>
    </article>
  );
}

const dineroTarjeta = (n: number): string =>
  '$' + Math.round(n || 0).toLocaleString('es-AR');
