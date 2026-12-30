import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {  loginGeneral } from '../../services/api';
import { ForgotPasswordModal } from './ForgotPasswordModal';


export function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);


  const handleSubmit = async (
      e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      const result = await loginGeneral(
          email,
          password
      );

      if (
          result.rol === 'ROLE_ADMIN' ||
          result.rol === 'ROLE_USER'
      ) {
        navigate('/admin');
        return;
      }

      if (result.rol === 'ROLE_CLIENTE') {
        navigate('/catalog');
        return;
      }

      setError('El usuario no tiene permisos para acceder.');

    } catch (error: unknown) {

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Credenciales no válidas.');
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            {/* Logo */}
              <img
                  src="/logo/Logo_optica_antunez_png.png"
                  alt="Óptica Antúnez"
                  className="h-12 w-auto object-contain"
              />
          </Link>
          <h2 className="text-3xl font-bold text-gray-900 mt-6">Bienvenido</h2>
          <p className="text-gray-600 mt-2">Ingresa a tu cuenta</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                  {error}
                </div>
            )}
            <div>
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <button
                type="button"
                onClick={() => setForgotPasswordOpen(true)}
                className="text-sm text-[#2563EB] hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>

            <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] h-11"
            >
              {loading
                  ? 'Iniciando sesión...'
                  : 'Iniciar Sesión'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-[#2563EB] font-medium hover:underline">
              Regístrate aquí
            </Link>
          </p>
        </div>

        {/*<p className="mt-6 text-center text-xs text-gray-500">*/}
        {/*  Al continuar, aceptas nuestros{' '}*/}
        {/*  <Link to="/terms" className="underline">*/}
        {/*    Términos de Servicio*/}
        {/*  </Link>{' '}*/}
        {/*  y{' '}*/}
        {/*  <Link to="/privacy" className="underline">*/}
        {/*    Política de Privacidad*/}
        {/*  </Link>*/}
        {/*</p>*/}
      </div>
      <ForgotPasswordModal
          open={forgotPasswordOpen}
          onOpenChange={setForgotPasswordOpen}
      />
    </div>
  );

}
