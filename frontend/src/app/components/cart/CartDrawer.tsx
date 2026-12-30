import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { X, Minus, Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { isClienteAuthenticated, carrito, notifyCartUpdated, getImageUrl } from '../../../services/api';
import { CarritoData, CarritoItem } from '../../../data';
import { dinero } from '../../../data/noir';

export function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [cartData, setCartData] = useState<CarritoData | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const navigate = useNavigate();
  const isCliente = isClienteAuthenticated();

  const loadCart = useCallback(async () => {
    if (!isClienteAuthenticated()) {
      setCartData(null);
      return;
    }
    setLoading(true);
    try {
      const data = await carrito.getAll();
      setCartData(data);
    } catch (error) {
      console.error('Error al cargar el carrito:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadCart();
      window.addEventListener('cart-updated', loadCart);
      return () => window.removeEventListener('cart-updated', loadCart);
    }
  }, [isOpen, loadCart]);

  const cambiarCantidad = async (item: CarritoItem, delta: number) => {
    const nueva = item.cantidad + delta;
    if (nueva < 1) {
      await eliminar(item);
      return;
    }
    setUpdating(item.producto_id);
    try {
      await carrito.updateCantidad(item.producto_id, nueva);
      notifyCartUpdated();
    } catch (error) {
      console.error('Error al actualizar la cantidad:', error);
    } finally {
      setUpdating(null);
    }
  };

  const eliminar = async (item: CarritoItem) => {
    setUpdating(item.producto_id);
    try {
      await carrito.removeItem(item.producto_id);
      notifyCartUpdated();
    } catch (error) {
      console.error('Error al eliminar el ítem:', error);
    } finally {
      setUpdating(null);
    }
  };

  const items = cartData?.items || [];
  const resumen = cartData?.resumen;
  const vacio = !loading && (!isCliente || items.length === 0);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent
        side="right"
        className="noir noir-cajon w-full sm:max-w-[440px] p-6 flex flex-col border-[#262626]"
      >
        <SheetHeader className="p-0">
          <SheetTitle className="flex items-center justify-between">
            <span>Tu carrito {resumen ? `(${resumen.cantidad_total})` : ''}</span>
            <button onClick={onClose} aria-label="Cerrar carrito" className="noir link">
              <X className="h-5 w-5" />
            </button>
          </SheetTitle>
        </SheetHeader>

        {isCliente && !isClienteAuthenticated() && null}

        {vacio ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <p className="text-[#8a8a8a]">
              {isCliente ? 'Tu carrito está vacío.' : 'Iniciá sesión para ver tu carrito.'}
            </p>
            <button
              className="noir btn"
              onClick={() => { onClose(); navigate(isCliente ? '/catalog' : '/login'); }}
            >
              {isCliente ? 'Ver el catálogo' : 'Iniciar sesión'}
            </button>
          </div>
        ) : loading && !cartData ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="jet text-xs uppercase tracking-widest text-[#8a8a8a]">Cargando…</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto min-h-0">
              {items.map(item => (
                <div key={item.carrito_item_id} className="noir fila" style={{ opacity: updating === item.producto_id ? 0.5 : 1 }}>
                  <img src={getImageUrl(item.imagen_principal, 'productos')} alt={item.nombre} />
                  <div className="min-w-0">
                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); onClose(); navigate(`/product/${item.producto_id}`); }}
                      className="text-sm text-[#f5f5f5] hover:underline block truncate"
                    >
                      {item.nombre}
                    </a>
                    <small className="block truncate">
                      {item.marca} • {dinero(item.precio_unitario)} cada uno
                    </small>
                    <div className="noir cant mt-2" style={{ width: 'fit-content' }}>
                      <button onClick={() => cambiarCantidad(item, -1)} aria-label="Restar"><Minus className="h-3 w-3" /></button>
                      <span>{item.cantidad}</span>
                      <button onClick={() => cambiarCantidad(item, 1)} aria-label="Sumar"><Plus className="h-3 w-3" /></button>
                    </div>
                  </div>
                  <strong>{dinero(item.subtotal)}</strong>
                  <button className="noir link" onClick={() => eliminar(item)}>Eliminar</button>
                </div>
              ))}
            </div>

            {resumen && (
              <div className="noir resumen border-t border-[#262626] pt-4 mt-4">
                <p className="text-xs text-[#8a8a8a] mb-1">Unidades: {resumen.cantidad_total}</p>
                <h2 className="text-xl text-[#f5f5f5]">Subtotal: {dinero(resumen.subtotal)}</h2>
                <button
                  className="noir btn primario w-full mt-4"
                  onClick={() => { onClose(); navigate('/perfil?tab=carrito'); }}
                >
                  Ver resumen
                </button>
                <button className="noir link w-full mt-2" onClick={onClose}>Seguir explorando</button>
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
