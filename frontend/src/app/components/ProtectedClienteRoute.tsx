import { Navigate, Outlet } from 'react-router';
import { isClienteAuthenticated, isAdminAuthenticated } from '../../services/api';

export function ProtectedClienteRoute() {
    const isClient = isClienteAuthenticated();
    const isAdmin = isAdminAuthenticated();

    // Si no es cliente Y TAMPOCO es administrador, lo mandamos al login
    if (!isClient && !isAdmin) {
        return <Navigate to="/login" replace />;
    }

    // Si pasa alguna de las dos comprobaciones, renderiza la ruta del perfil
    return <Outlet />;
}