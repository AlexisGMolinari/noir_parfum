import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {loginClienteWeb, registerClienteWeb, localidadesPublic } from '../../services/api';
import {Localidad} from "../../data";
export function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    telefono: '',
    nombre: '',
    apellidos: '',
    email: '',
    password: '',
    documento: '',
    localidad_id: '',
    dia: '',
    mes: '',
    anio: '',
  });

  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [localidades, setLocalidades] = useState<Localidad[]>([]);
  const [loadingLocalidades, setLoadingLocalidades] = useState(false);

  useEffect(() => {
    const cargarLocalidades = async () => {
      try {
        setLoadingLocalidades(true);

        const response = await localidadesPublic.getAllLocalidades();

        setLocalidades(response.registros);

      } catch (error) {
        console.error('Error al cargar localidades:', error);
      } finally {
        setLoadingLocalidades(false);
      }
    };

    cargarLocalidades();
  }, []);
  const handleChange = (
      e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (
      e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (form.password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const clienteData = {
        id: 0,
        ...form,
        telefono: Number(form.telefono),
        recibe_novedades: 1,
        activo: 1,
      };

      // REGISTRAR CLIENTE
      await registerClienteWeb(clienteData);

      // LOGIN AUTOMÁTICO
      await loginClienteWeb(
          form.email,
          form.password
      );

      navigate('/');

    } catch (error: unknown) {

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Error al registrarse.');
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
            <div className="text-3xl">👓</div>
            <div>
              <h1 className="font-bold text-2xl text-[#1F3A5F]">ÓPTICA</h1>
              <p className="text-xs text-gray-600">Antúnez</p>
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900 mt-6">Crear Cuenta</h2>
          <p className="text-gray-600 mt-2">Completa tus datos para registrarte</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                  {error}
                </div>
            )}
            <div>
              <Label htmlFor="nombre">
                Nombre
              </Label>

              <Input
                  id="nombre"
                  type="text"
                  placeholder="Juan"
                  value={form.nombre}
                  onChange={handleChange}
                  required
                  className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="apellidos">
                Apellido
              </Label>

              <Input
                  id="apellidos"
                  type="text"
                  placeholder="Pérez"
                  value={form.apellidos}
                  onChange={handleChange}
                  required
                  className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="email">
                Correo Electrónico
              </Label>

              <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="telefono">
                Teléfono
              </Label>

              <Input
                  id="telefono"
                  type="tel"
                  placeholder="3534123456"
                  value={form.telefono}
                  onChange={handleChange}
                  required
                  className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="documento">
                Documento
              </Label>

              <Input
                  id="documento"
                  type="text"
                  placeholder="Número de documento"
                  value={form.documento}
                  onChange={handleChange}
                  required
                  className="mt-1"
              />
            </div>

            <div>
              <Label className="mb-2 block">
                Fecha de nacimiento
              </Label>

              <div className="grid grid-cols-3 gap-3">

                <div>
                  <Label
                      htmlFor="dia"
                      className="text-xs text-gray-500"
                  >
                    Día
                  </Label>

                  <Input
                      id="dia"
                      type="number"
                      placeholder="D"
                      min={1}
                      max={31}
                      value={form.dia}
                      onChange={handleChange}
                      required
                      className="mt-1"
                  />
                </div>

                <div>
                  <Label
                      htmlFor="mes"
                      className="text-xs text-gray-500"
                  >
                    Mes
                  </Label>

                  <Input
                      id="mes"
                      type="number"
                      placeholder="M"
                      min={1}
                      max={12}
                      value={form.mes}
                      onChange={handleChange}
                      required
                      className="mt-1"
                  />
                </div>

                <div>
                  <Label
                      htmlFor="anio"
                      className="text-xs text-gray-500"
                  >
                    Año
                  </Label>

                  <Input
                      id="anio"
                      type="number"
                      placeholder="AAAA"
                      min={1900}
                      max={new Date().getFullYear()}
                      value={form.anio}
                      onChange={handleChange}
                      required
                      className="mt-1"
                  />
                </div>

              </div>
            </div>

            <div>
              <Label htmlFor="localidad_id">
                Localidad
              </Label>

              <select
                  id="localidad_id"
                  value={form.localidad_id}
                  onChange={(e) =>
                      setForm({
                        ...form,
                        localidad_id: e.target.value,
                      })
                  }
                  required
                  disabled={loadingLocalidades}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">
                  {loadingLocalidades
                      ? 'Cargando localidades...'
                      : 'Seleccioná una localidad'}
                </option>

                {localidades.map((localidad) => (
                    <option
                        key={localidad.id}
                        value={localidad.id}
                    >
                      {localidad.nombre} - {localidad.provincia} - {localidad.codigo_postal}
                    </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="password">
                Contraseña
              </Label>

              <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="confirmPassword">
                Confirmar Contraseña
              </Label>

              <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Repite tu contraseña"
                  value={confirmPassword}
                  onChange={(e) =>
                      setConfirmPassword(e.target.value)
                  }
                  required
                  minLength={8}
                  className="mt-1"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] h-11"
            >
              Crear Cuenta
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-[#2563EB] font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
