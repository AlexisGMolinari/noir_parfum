import { useState, useEffect, type FormEvent } from 'react';
import { useParams, Link } from 'react-router';
import { ShoppingCart, Heart, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '../components/ui/dialog';

// Importamos el servicio y la interfaz
import { productosPublicos, productoComentariosAdmin, getImageUrl, favoritos, carrito, getClienteActual, isAdminAuthenticated, isClienteAuthenticated, mensajeria } from '../../services/api';
import type { ProductoComentario, ProductosListado } from '../../data';

const tieneRolAdministrador = (): boolean => {
  if (!isAdminAuthenticated()) return false;

  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const roles = Array.isArray(user.roles) ? user.roles : [user.roles];
    return roles.includes('ROLE_ADMIN');
  } catch {
    return false;
  }
};

const formatCommentDate = (value: string): string => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const date = new Date(year, month - 1, day);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export function ProductDetail() {
  const { id } = useParams(); // Ahora usamos el ID de la ruta /product/:id
  
  // Estados para manejar la petición y la vista
  const [product, setProduct] = useState<ProductosListado | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingFavorite, setLoadingFavorite] = useState(false);
  const [loadingCart, setLoadingCart] = useState(false);
  const [comentarios, setComentarios] = useState<ProductoComentario[]>([]);
  const [loadingComentarios, setLoadingComentarios] = useState(false);
  const [errorComentarios, setErrorComentarios] = useState(false);
  const [clienteWebId, setClienteWebId] = useState<number | null>(null);
  const [puedeComentar, setPuedeComentar] = useState(false);
  const [loadingPermisoComentario, setLoadingPermisoComentario] = useState(false);
  const [errorPermisoComentario, setErrorPermisoComentario] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [comentarioEnEdicion, setComentarioEnEdicion] = useState<number | null>(null);
  const [textoComentarioEditado, setTextoComentarioEditado] = useState('');
  const [guardandoEdicionComentario, setGuardandoEdicionComentario] = useState(false);

  // Estados para el modal de consulta
  const [consultaOpen, setConsultaOpen] = useState(false);
  const [consultaMensaje, setConsultaMensaje] = useState('');
  const [loadingConsulta, setLoadingConsulta] = useState(false);

  // Hook para cargar el producto desde la API
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await productosPublicos.getProductoById(id);
        
        // Asumimos que el backend devuelve un array con el producto adentro
        if (response && response.length > 0) {
          setProduct(response[0]);
        }
      } catch (error) {
        console.error("Error cargando el producto:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Hook para verificar si el producto está en favoritos
  useEffect(() => {
    const checkFavoriteStatus = async () => {
      if (!id || !isClienteAuthenticated()) {
        setIsFavorite(false);
        return;
      }

      try {
        const res = await favoritos.check(Number(id));
        setIsFavorite(!!res.favorito);
      } catch (error) {
        console.error('Error al verificar favorito:', error);
      }
    };

    checkFavoriteStatus();
  }, [id]);

  useEffect(() => {
    let mounted = true;
    setComentarios([]);
    setLoadingComentarios(true);
    setErrorComentarios(false);
    setLoadingPermisoComentario(true);
    setErrorPermisoComentario(false);
    setNuevoComentario('');
    setComentarioEnEdicion(null);
    setTextoComentarioEditado('');
    setClienteWebId(null);
    setPuedeComentar(false);

    const adminAutenticado = tieneRolAdministrador();
    const clienteAutenticado = !adminAutenticado && isClienteAuthenticated();

    if (!id || (!adminAutenticado && !clienteAutenticado)) {
      setComentarios([]);
      setLoadingComentarios(false);
      setErrorComentarios(false);
      setClienteWebId(null);
      setPuedeComentar(false);
      setLoadingPermisoComentario(false);
      setErrorPermisoComentario(false);
      return () => {
        mounted = false;
      };
    }

    const fetchComentarios = async () => {
      setLoadingComentarios(true);
      setErrorComentarios(false);

      try {
        const response = adminAutenticado
          ? await productoComentariosAdmin.getByProducto(id)
          : await productosPublicos.getComentariosByProd(id);
        if (mounted) setComentarios(Array.isArray(response) ? response : []);
      } catch (error) {
        console.error('Error al cargar comentarios del producto:', error);
        if (mounted) {
          setComentarios([]);
          setErrorComentarios(true);
        }
      } finally {
        if (mounted) setLoadingComentarios(false);
      }
    };

    void fetchComentarios();

    if (adminAutenticado) {
      setLoadingPermisoComentario(false);
      return () => {
        mounted = false;
      };
    }

    const fetchPermisoComentario = async () => {
      setLoadingPermisoComentario(true);
      setErrorPermisoComentario(false);

      try {
        const [cliente, permiso] = await Promise.all([
          getClienteActual(),
          productosPublicos.getPuedeComentar(id),
        ]);
        if (mounted) {
          setClienteWebId(Number(cliente.id) || null);
          setPuedeComentar(permiso.puede_comentar === true);
        }
      } catch (error) {
        console.error('Error al verificar si el cliente puede comentar:', error);
        if (mounted) {
          setClienteWebId(null);
          setPuedeComentar(false);
          setErrorPermisoComentario(true);
        }
      } finally {
        if (mounted) setLoadingPermisoComentario(false);
      }
    };

    void fetchPermisoComentario();

    return () => {
      mounted = false;
    };
  }, [id]);

  const recargarComentarios = async () => {
    if (!id) return;

    try {
      const response = tieneRolAdministrador()
        ? await productoComentariosAdmin.getByProducto(id)
        : await productosPublicos.getComentariosByProd(id);
      setComentarios(Array.isArray(response) ? response : []);
      setErrorComentarios(false);
    } catch (error) {
      console.error('Error al actualizar los comentarios del producto:', error);
      setErrorComentarios(true);
    }
  };

  const handleCrearComentario = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id || !clienteWebId || !puedeComentar || nuevoComentario.trim().length < 3) return;

    setEnviandoComentario(true);
    try {
      await productosPublicos.crearComentario(id, {
        id: 0,
        cliente_web_id: clienteWebId,
        producto_id: Number(id),
        comentario: nuevoComentario.trim(),
      });
      toast.success('Tu comentario fue publicado.');
      setNuevoComentario('');
      await recargarComentarios();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'No se pudo publicar el comentario.');
    } finally {
      setEnviandoComentario(false);
    }
  };

  const handleEditarComentario = async (
    event: FormEvent<HTMLFormElement>,
    comentario: ProductoComentario
  ) => {
    event.preventDefault();
    if (!id || !clienteWebId || textoComentarioEditado.trim().length < 3) return;

    setGuardandoEdicionComentario(true);
    try {
      await productosPublicos.actualizarComentario(id, comentario.id, {
        id: comentario.id,
        cliente_web_id: clienteWebId,
        producto_id: Number(id),
        comentario: textoComentarioEditado.trim(),
      });
      setComentarios((actuales) => actuales.map((item) => (
        item.id === comentario.id
          ? { ...item, comentario: textoComentarioEditado.trim() }
          : item
      )));
      setComentarioEnEdicion(null);
      setTextoComentarioEditado('');
      toast.success('Tu comentario fue actualizado.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'No se pudo actualizar el comentario.');
    } finally {
      setGuardandoEdicionComentario(false);
    }
  };

  // Pantalla de carga
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Cargando detalles del producto...</p>
      </div>
    );
  }

  // Si no encontró nada después de cargar
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Producto no encontrado</h1>
          <Link to="/catalog">
            <Button>Volver al catálogo</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Cálculos de precio y descuento
  const currentPrice = product.precio_oferta > 0 ? product.precio_oferta : product.precio;
  const hasDiscount = product.precio_oferta > 0 && product.precio_oferta < product.precio;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.precio - product.precio_oferta) / product.precio) * 100) 
    : 0;
  const administradorAutenticado = tieneRolAdministrador();
  const clienteAutenticado = isClienteAuthenticated();
  const puedeVerComentarios = administradorAutenticado || clienteAutenticado;
  const specifications = [
    { label: 'Marca', value: product.marca },
    { label: 'Subcategoría', value: product.nombre_subcategoria },
    { label: 'SKU', value: product.sku },
    { label: 'Calibre', value: product.calibre },
    { label: 'Puente', value: product.puente },
    {
      label: 'Precio de oferta',
      value: product.precio_oferta > 0
        ? `$${product.precio_oferta.toLocaleString('es-AR')}`
        : null,
    },
    { label: 'Disponibilidad', value: product.activo === 1 ? 'En stock' : 'Agotado' },
  ].filter(({ value }) => value !== null && value !== undefined && String(value).trim() !== '');

  const handleAddToCart = async () => {
    if (!product) return;

    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para agregar productos al carrito');
      return;
    }

    if (loadingCart || product.activo === 0) return;

    setLoadingCart(true);
    try {
      await carrito.addItem(product.id, quantity);
      toast.success(`${quantity} ${quantity === 1 ? 'unidad agregada' : 'unidades agregadas'} al carrito`);
    } catch (err: any) {
      console.error('Error al agregar al carrito:', err);
      toast.error(err?.response?.data?.message || 'No se pudo agregar al carrito');
    } finally {
      setLoadingCart(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!product) return;

    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión como cliente para guardar este producto en tus favoritos');
      return;
    }

    if (loadingFavorite) return;

    setLoadingFavorite(true);
    try {
      const res = await favoritos.toggle(product.id);
      const nuevoEstado = !!res.favorito;
      setIsFavorite(nuevoEstado);
      if (nuevoEstado) {
        toast.success(`"${product.nombre}" agregado a tus favoritos`);
      } else {
        toast.success(`"${product.nombre}" eliminado de tus favoritos`);
      }
    } catch (err: any) {
      console.error('Error al alternar favorito:', err);
      toast.error(err?.response?.data?.message || 'No se pudo actualizar favoritos');
    } finally {
      setLoadingFavorite(false);
    }
  };

  const handleOpenConsulta = () => {
    if (!product) return;

    if (!isClienteAuthenticated()) {
      toast.info('Iniciá sesión para consultar sobre este producto');
      return;
    }

    const mensajePredeterminado = `Hola, me gustaría consultar sobre el producto "${product.nombre}" (SKU: ${product.sku}). ¿Podrían darme más información?`;
    setConsultaMensaje(mensajePredeterminado);
    setConsultaOpen(true);
  };

  const handleSendConsulta = async () => {
    if (!product) return;

    const mensajeTrim = consultaMensaje.trim();
    if (!mensajeTrim) {
      toast.info('Escribí un mensaje antes de enviar');
      return;
    }

    if (loadingConsulta) return;

    setLoadingConsulta(true);
    try {
      await mensajeria.crearConversacion({
        asunto: `Consulta sobre ${product.nombre}`,
        mensaje: mensajeTrim,
        producto_id: product.id,
      });
      toast.success('Consulta enviada. Podés seguirla en "Mis Consultas"');
      setConsultaOpen(false);
      setConsultaMensaje('');
    } catch (err: any) {
      console.error('Error al crear consulta:', err);
      toast.error(err?.response?.data?.message || 'No se pudo enviar la consulta');
    } finally {
      setLoadingConsulta(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-[#2563EB]">Inicio</Link>
            <span>/</span>
            <Link to="/catalog" className="hover:text-[#2563EB]">Catálogo</Link>
            <span>/</span>
            <span className="text-gray-900">{product.nombre}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          
          {/* Lado izquierdo: Imagen Principal */}
          <div>
            <div className="bg-white rounded-lg overflow-hidden mb-4 border border-gray-200">
              {/* Usamos tu función para armar la URL completa */}
              <img
                src={getImageUrl(product.imagen_principal, 'productos')}
                alt={product.nombre}
                className="w-full h-[500px] object-cover"
              />
            </div>
          </div>

          {/* Lado derecho: Info, precio y botones */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">{product.marca}</p>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.nombre}</h1>

              <div className="flex items-center gap-4 mb-4">
                {hasDiscount && (
                  <Badge className="bg-red-600">-{discountPercentage}% OFF</Badge>
                )}
                {product.destacado === 1 && (
                  <Badge className="bg-amber-500">Destacado</Badge>
                )}
              </div>

              <div className="flex items-center gap-2 mb-6">
                <Badge variant="outline">{product.nombre_subcategoria}</Badge>
                <Badge variant="outline">SKU: {product.sku}</Badge>
              </div>
            </div>

            <div className="border-t border-b py-6">
              {hasDiscount && (
                <p className="text-lg text-gray-500 line-through mb-2">
                  ${product.precio.toLocaleString('es-AR')}
                </p>
              )}
              <p className="text-4xl font-bold text-gray-900 mb-2">
                ${currentPrice.toLocaleString('es-AR')}
              </p>
              <p className="text-green-600 font-medium">
                12 cuotas sin interés de ${Math.round(currentPrice / 12).toLocaleString('es-AR')}
              </p>
            </div>

            {/* Selector de cantidad */}
            <div>
              <h3 className="font-semibold mb-3">Cantidad</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={product.activo === 0}
                >
                  -
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={product.activo === 0}
                >
                  +
                </Button>
                <span className="text-sm text-gray-600 ml-4">
                  {product.activo === 1 ? 'Disponible' : 'Sin stock'}
                </span>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="space-y-3">
              <Button
                className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white h-12 text-lg font-semibold"
                disabled={product.activo === 0 || loadingCart}
                onClick={handleAddToCart}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                {product.activo === 0 ? 'Agotado' : loadingCart ? 'Agregando...' : 'Agregar al carrito'}
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className={`h-12 transition-colors ${
                    isFavorite ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700' : ''
                  }`}
                  onClick={handleToggleFavorite}
                  disabled={loadingFavorite}
                >
                  <Heart className={`h-5 w-5 mr-2 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                  {isFavorite ? 'En favoritos' : 'Favoritos'}
                </Button>
                <Button
                  variant="outline"
                  className="h-12"
                  onClick={handleOpenConsulta}
                >
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Consultar
                </Button>
              </div>
            </div>

            {/* Beneficios de compra */}
            <div className="bg-blue-50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-xl">↩️</span>
                <span>Devolución gratis hasta 30 días</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl">✅</span>
                <span>Garantía de 1 año</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs de información extra */}
        <Tabs defaultValue="description" className="mb-16">
          <TabsList className="grid w-full grid-cols-2 max-w-xl">
            <TabsTrigger value="description">Descripción</TabsTrigger>
            <TabsTrigger value="specs">Especificaciones</TabsTrigger>
          </TabsList>
          
          <TabsContent value="description" className="bg-white rounded-lg p-6 mt-6">
            <h3 className="font-semibold text-lg mb-4">Descripción del Producto</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {product.descripcion || 'Este producto no tiene descripción detallada.'}
            </p>
          </TabsContent>
          
          <TabsContent value="specs" className="bg-white rounded-lg p-6 mt-6">
            <h3 className="font-semibold text-lg mb-4">Especificaciones Técnicas</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {specifications.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 border-b py-3">
                  <span className="text-gray-600">{label}</span>
                  <span className="text-right font-medium text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <section className="mb-16 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-[#315477]">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Comentarios del producto</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Opiniones compartidas por clientes registrados.
                </p>
              </div>
            </div>
            {puedeVerComentarios && !loadingComentarios && !errorComentarios && (
              <Badge variant="outline">
                {comentarios.length} {comentarios.length === 1 ? 'comentario' : 'comentarios'}
              </Badge>
            )}
          </div>

          {!puedeVerComentarios ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <p className="font-medium text-slate-800">Iniciá sesión para ver los comentarios</p>
              <p className="mt-1 text-sm text-slate-500">
                Esta sección está disponible para clientes registrados.
              </p>
              <Link to="/login" className="mt-4 inline-flex">
                <Button className="rounded-full bg-[#315477] text-white hover:bg-[#243e59]">
                  Iniciar sesión
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {loadingComentarios ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {[1, 2].map((item) => (
                    <div key={item} className="h-28 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : errorComentarios ? (
                <div className="rounded-xl bg-amber-50 p-5 text-sm text-amber-800">
                  No se pudieron cargar los comentarios. Intentá nuevamente más tarde.
                </div>
              ) : comentarios.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-600">
                  Todavía no hay comentarios para este producto.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {comentarios.map((comentario) => {
                    const esComentarioPropio = clienteWebId !== null
                      && Number(comentario.cliente_web_id) === clienteWebId;

                    return (
                      <article
                        key={comentario.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-5"
                      >
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#315477] text-sm font-semibold text-white">
                              {comentario.nombre_cliente?.trim().charAt(0).toUpperCase() || 'C'}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {comentario.nombre_cliente || 'Cliente'}
                              </p>
                              <p className="text-xs text-slate-500">
                                {formatCommentDate(comentario.fecha_mensaje)}
                              </p>
                            </div>
                          </div>
                          {esComentarioPropio && puedeComentar && comentarioEnEdicion !== comentario.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setComentarioEnEdicion(comentario.id);
                                setTextoComentarioEditado(comentario.comentario);
                              }}
                              className="shrink-0 text-sm font-medium text-[#315477] hover:underline"
                            >
                              Editar
                            </button>
                          )}
                        </div>
                        {comentarioEnEdicion === comentario.id ? (
                          <form onSubmit={(event) => void handleEditarComentario(event, comentario)} className="space-y-3">
                            <textarea
                              value={textoComentarioEditado}
                              onChange={(event) => setTextoComentarioEditado(event.target.value)}
                              minLength={3}
                              required
                              rows={4}
                              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#315477] focus:outline-none focus:ring-2 focus:ring-[#315477]/10"
                              aria-label="Editar comentario"
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                disabled={guardandoEdicionComentario}
                                onClick={() => {
                                  setComentarioEnEdicion(null);
                                  setTextoComentarioEditado('');
                                }}
                              >
                                Cancelar
                              </Button>
                              <Button
                                type="submit"
                                disabled={guardandoEdicionComentario || textoComentarioEditado.trim().length < 3}
                                className="bg-[#315477] text-white hover:bg-[#243e59]"
                              >
                                {guardandoEdicionComentario ? 'Guardando...' : 'Guardar cambios'}
                              </Button>
                            </div>
                          </form>
                        ) : (
                          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                            {comentario.comentario}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {!administradorAutenticado && (loadingPermisoComentario ? (
                <p className="text-sm text-slate-500">Verificando si ya recibiste este producto...</p>
              ) : errorPermisoComentario ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No se pudo verificar tu historial de compras. Intentá nuevamente más tarde.
                </div>
              ) : puedeComentar ? (
                <form onSubmit={(event) => void handleCrearComentario(event)} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <div>
                    <label htmlFor="nuevo-comentario" className="block text-sm font-semibold text-slate-900">
                      Compartí tu experiencia con este producto
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      Solo pueden comentar los clientes que recibieron el producto.
                    </p>
                  </div>
                  <textarea
                    id="nuevo-comentario"
                    value={nuevoComentario}
                    onChange={(event) => setNuevoComentario(event.target.value)}
                    minLength={3}
                    required
                    rows={4}
                    placeholder="¿Qué te pareció este producto?"
                    className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#315477] focus:outline-none focus:ring-2 focus:ring-[#315477]/10"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={enviandoComentario || nuevoComentario.trim().length < 3}
                      className="bg-[#315477] text-white hover:bg-[#243e59]"
                    >
                      {enviandoComentario ? 'Publicando...' : 'Publicar comentario'}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                  Solo podés comentar este producto si has adquirido el mismo!
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal de Consulta sobre el Producto */}
      <Dialog open={consultaOpen} onOpenChange={(open) => {
        setConsultaOpen(open);
        if (!open) setConsultaMensaje('');
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Consultar sobre "{product?.nombre}"
            </DialogTitle>
            <DialogDescription>
              Escribí tu consulta sobre este producto. Podrás seguirla en "Mis Consultas".
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mensaje
              </label>
              <textarea
                className="w-full min-h-[150px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-y text-sm"
                value={consultaMensaje}
                onChange={(e) => setConsultaMensaje(e.target.value)}
                placeholder="Escribí tu consulta aquí..."
                autoFocus
              />
              <p className="text-xs text-gray-500 mt-1">
                {consultaMensaje.length} caracteres
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setConsultaOpen(false);
                setConsultaMensaje('');
              }}
            >
              Cancelar
            </Button>
            <Button
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleSendConsulta}
              disabled={loadingConsulta || !consultaMensaje.trim()}
            >
              {loadingConsulta ? 'Enviando...' : 'Enviar Consulta'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}