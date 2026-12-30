import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Toaster } from 'sonner';
import { Layout } from './app/components/layout/Layout';
import { Home } from './app/pages/Home';
import { Catalog } from './app/pages/Catalog';
import { ProductDetail } from './app/pages/ProductDetail';
import { Login } from './app/pages/Login';
import { Register } from './app/pages/Register';
import { NotFound } from './app/pages/NotFound';
import { Nosotros } from './app/pages/Nosotros';
import { Contacto } from './app/pages/Contacto';
import { Legal } from './app/pages/Legal';
import { AdminDashboard } from './app/pages/admin/AdminDashboard';
import { AdminPedidos } from './app/pages/admin/AdminPedidos';
import ProductManagement from './app/pages/admin/ProductManagement';
import { WhatsAppCRM } from './app/pages/admin/WhatsAppCRM';
import { PerfilCliente } from "./app/pages/clientesweb/PerfilCliente";
import ABMCategorias from "./app/pages/admin/productos/ABMCategorias";
import ABMSubCategorias from "./app/pages/admin/productos/ABMSubCategorias";
import ABMMarcas from "./app/pages/admin/productos/ABMMarcas";
import ABMProductos from "./app/pages/admin/productos/ABMProductos";
import ABMColores from "./app/pages/admin/productos/ABMColores";
import ProductoForm from "./app/pages/admin/productos/ProductoForm";

// Pantallas del panel de Administración
import { PerfilUsuario } from './app/pages/admin/PerfilUsuario';
import { ConfiguracionUsuarios } from './app/pages/admin/configuracion/ConfiguracionUsuarios';
import { ConfiguracionUsuarioEdit } from './app/pages/admin/configuracion/ConfiguracionUsuarioEdit';

// Importamos los protectores de rutas
import { ProtectedAdminRoute } from './app/components/ProtectedAdminRoute';
import { ProtectedClienteRoute } from './app/components/ProtectedClienteRoute';

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          {/* Rutas Públicas (Home, Catálogo, Detalle) */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="nosotros" element={<Nosotros />} />
            <Route path="contacto" element={<Contacto />} />
            <Route path="legal" element={<Legal />} />

            {/* Ruta protegida exclusiva para Clientes logueados */}
            <Route element={<ProtectedClienteRoute />}>
              <Route path="perfil" element={<PerfilCliente />} />
              <Route path="cart" element={<Navigate to="/perfil?tab=carrito" replace />} />
              <Route path="favoritos" element={<Navigate to="/perfil?tab=favoritos" replace />} />
            </Route>
          </Route>

          {/* Rutas de Autenticación */}
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />

          {/* Rutas protegidas exclusivamente para Administradores */}
          <Route element={<ProtectedAdminRoute />}>
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/pedidos" element={<AdminPedidos />} />
            <Route path="admin/productos" element={<ProductManagement />} />
            <Route path="/admin/productos/categorias" element={<ABMCategorias />} />
            <Route path="/admin/productos/subcategorias" element={<ABMSubCategorias />} />
            <Route path="/admin/productos/marcas" element={<ABMMarcas />} />
            <Route path="/admin/productos/productos" element={<ABMProductos />} />
            <Route path="/admin/productos/productos/nuevo" element={<ProductoForm />} />
            <Route path="/admin/productos/productos/:id/editar" element={<ProductoForm />} />

            <Route path="/admin/productos/colores" element={<ABMColores />} />

            <Route path="admin/whatsapp" element={<WhatsAppCRM />} />

            {/* Rutas del menú de Configuración del Administrador */}
            <Route path="admin/perfil" element={<PerfilUsuario />} />
            <Route path="admin/usuarios" element={<ConfiguracionUsuarios />} />
            <Route path="/admin/configuracion/usuarios/nuevo" element={<ConfiguracionUsuarioEdit />}/>
            <Route path="admin/configuracion/usuarios/editar/:id" element={<ConfiguracionUsuarioEdit />} />
          </Route>

          {/* Ruta 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
  );
}