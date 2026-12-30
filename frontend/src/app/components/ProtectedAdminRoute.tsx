import { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router';
import { isAdminAuthenticated } from '../../services/api';

export function ProtectedAdminRoute() {
    const [verificando, setVerificando] = useState(true);
    const [autorizado, setAutorizado] = useState(false);

    useEffect(() => {
        const esAdmin = isAdminAuthenticated();
        setAutorizado(esAdmin);
        setVerificando(false);
    }, []);

    // Mientras verifica (es instantáneo), no mostramos nada
    if (verificando) {
        return null;
    }

    // Si está autorizado lo dejamos pasar a la ruta admin.
    // Si no, lo redirigimos a "/login"
    return autorizado ? <Outlet /> : <Navigate to="/login" replace />;
}