import { getUsuarioActual } from '../_actions/auth';
import { tienePermiso } from '@/lib/roles';
import Link from 'next/link';
// ... resto de imports

export default async function EconomiaPage() {
  const usuario = await getUsuarioActual();

  if (!usuario || !tienePermiso(usuario.rol, 'economia')) {
    return (
      <main className="container py-5 text-center" style={{ maxWidth: '500px' }}>
        <div className="card bg-body-tertiary border shadow-sm p-4">
          <h4 className="text-danger fw-bold mb-2">Acceso restringido</h4>
          <p className="text-muted">
            El módulo de <strong>Tesorería y Gastos</strong> está habilitado únicamente para{' '}
            <strong>Cooperadora</strong> y <strong>Directivos</strong>.
          </p>
          <div className="d-flex justify-content-center gap-2 mt-3">
            <Link href="/login" className="btn btn-primary">
              Iniciar sesión con otro rol
            </Link>
            <Link href="/transparencia" className="btn btn-outline-secondary">
              Ver Transparencia Pública
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ... acá sigue tu código normal de Tesorería