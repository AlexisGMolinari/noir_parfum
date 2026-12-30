import { Link } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Search } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-[#2563EB] mb-4">404</h1>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Página no encontrada</h2>
          <p className="text-gray-600">
            Lo sentimos, la página que buscas no existe o ha sido movida.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button className="bg-[#2563EB] hover:bg-[#1D4ED8] w-full sm:w-auto">
              <Home className="h-4 w-4 mr-2" />
              Volver al Inicio
            </Button>
          </Link>
          <Link to="/catalog">
            <Button variant="outline" className="w-full sm:w-auto">
              <Search className="h-4 w-4 mr-2" />
              Ver Productos
            </Button>
          </Link>
        </div>

        <div className="mt-12 text-sm text-gray-500">
          <p>¿Necesitas ayuda?</p>
          <Link to="/" className="text-[#2563EB] hover:underline mt-1 inline-block">
            Contacta con nuestro equipo
          </Link>
        </div>
      </div>
    </div>
  );
}
