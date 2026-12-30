import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { ShoppingCart, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import type { ProductosListado } from '../../data'; 
import { getImageUrl, favoritos, carrito, isClienteAuthenticated } from '../../services/api'; 

interface ProductCardProps {
  product: ProductosListado;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: number, isFav: boolean) => void;
}

export function ProductCard({ product, isFavorite = false, onToggleFavorite }: ProductCardProps) {
  const [isFav, setIsFav] = useState<boolean>(isFavorite);
  const [loadingFav, setLoadingFav] = useState<boolean>(false);
  const [loadingCart, setLoadingCart] = useState<boolean>(false);

  useEffect(() => {
    setIsFav(isFavorite);
  }, [isFavorite]);

  // Verificamos si hay oferta y si el precio de oferta es menor al normal
  const hasDiscount = product.precio_oferta > 0 && product.precio_oferta < product.precio;
  
  // Calculamos el porcentaje de descuento a mano (blindado contra nulos y división por cero)
  const discountPercentage = hasDiscount 
    ? Math.round((((product.precio || 0) - (product.precio_oferta || 0)) / (product.precio || 1)) * 100) 
    : 0;
  const measurements = [
    { label: 'Calibre', value: product.calibre },
    { label: 'Puente', value: product.puente },
  ].filter(({ value }) => value !== null && value !== undefined && String(value).trim() !== '');

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para guardar este producto en tus favoritos');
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
      toast.info('Iniciá sesión como cliente para agregar productos al carrito');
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
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 border-gray-200">
      {/* Usamos el ID en lugar del slug */}
      <Link to={`/product/${product.id}`}>
        <div className="relative overflow-hidden bg-gray-50">
          
          {/* 👇 ACÁ APLICAMOS LA FUNCIÓN getImageUrl 👇 */}
          <img
            src={getImageUrl(product.imagen_principal, 'productos')}
            alt={product.nombre}
            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {hasDiscount && (
            <Badge className="absolute top-3 left-3 bg-red-600 hover:bg-red-700">
              -{discountPercentage}%
            </Badge>
          )}
          {/* Usamos la propiedad activo para el stock */}
          {product.activo === 0 && (
            <Badge className="absolute top-3 right-12 bg-gray-500">
              Sin stock
            </Badge>
          )}
          {product.destacado === 1 && (
             <Badge className="absolute top-3 right-12 bg-amber-500">
               Destacado
             </Badge>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={`absolute top-3 right-3 bg-white/90 hover:bg-white rounded-full shadow-sm transition-all duration-200 ${
              isFav ? 'opacity-100 text-red-500' : 'opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-500'
            }`}
            onClick={handleFavoriteClick}
            disabled={loadingFav}
            title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          >
            <Heart className={`h-5 w-5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
        </div>
      </Link>

      <CardContent className="p-4">
        <Link to={`/product/${product.id}`}>
          {/* ¡Ahora tenemos la marca real del backend! */}
          <p className="text-sm text-gray-600 mb-1">{product.marca}</p>
          <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 hover:text-[#2563EB] transition-colors">
            {product.nombre}
          </h3>

          {measurements.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {measurements.map(({ label, value }) => (
                <span
                  key={label}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {label}: {value}
                </span>
              ))}
            </div>
          )}

          {/* Price */}
          <div className="mb-3 mt-4">
            {hasDiscount ? (
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-gray-900">
                  {/* Le ponemos ( || 0 ) por si viene nulo o undefined */}
                  ${(product.precio_oferta || 0).toLocaleString('es-AR')}
                </span>
                <span className="text-sm text-gray-500 line-through">
                  ${(product.precio || 0).toLocaleString('es-AR')}
                </span>
              </div>
            ) : (
              <span className="text-xl font-bold text-gray-900">
                ${(product.precio || 0).toLocaleString('es-AR')}
              </span>
            )}
            <p className="text-xs text-green-600 mt-1">12 cuotas sin interés</p>
          </div>
        </Link>

        {/* Add to Cart Button */}
        <Button
          className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium"
          disabled={product.activo === 0 || loadingCart}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {product.activo === 0 ? 'Agotado' : loadingCart ? 'Agregando...' : 'Agregar al carrito'}
        </Button>
      </CardContent>
    </Card>
  );
}