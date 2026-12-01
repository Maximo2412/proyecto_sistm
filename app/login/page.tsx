import { iniciarSesion, cerrarSesion } from '@/app/_actions/auth';
import SubmitButton from '@/components/SubmitButton';
import { cookies } from 'next/headers';

export default async function LoginPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('almafuerte_user');
  const usuario = session ? JSON.parse(session.value) : null;

  return (
    <main className="container py-5" style={{ maxWidth: '420px' }}>
      <div className="card bg-body-tertiary border shadow-sm">
        <div className="card-header bg-primary text-white fw-bold text-center">
          Acceso Institucional — Sistema Almafuerte
        </div>
        <div className="card-body p-4">
          {usuario ? (
            <div className="text-center">
              <p className="mb-3">
                Sesión activa como <strong>{usuario.nombre}</strong>
              </p>
              <form action={cerrarSesion}>
                <button type="submit" className="btn btn-outline-danger w-100">
                  Cerrar Sesión
                </button>
              </form>
            </div>
          ) : (
            <form action={iniciarSesion}>
              <div className="mb-3">
                <label className="form-label fw-bold">Correo institucional</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="admin@almafuerte.edu.ar"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-bold">Contraseña</label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="••••••••"
                  required
                />
              </div>
              <SubmitButton label="Iniciar Sesión" loadingLabel="Verificando..." />
            </form>
          )}
        </div>
      </div>
    </main>
  );
}