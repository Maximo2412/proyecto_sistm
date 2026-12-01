'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BotonModoOscuro from './ahoraesnegro';
import { SesionUsuario, tienePermiso } from '@/lib/roles';

export default function Navbar({ usuario }: { usuario: SesionUsuario | null }) {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Inicio', visible: true },
    { href: '/economia', label: 'Tesorería', visible: tienePermiso(usuario?.rol, 'economia') },
    { href: '/transparencia', label: 'Transparencia', visible: true },
    { href: '/equipos', label: 'PCs y Componentes', visible: tienePermiso(usuario?.rol, 'equipos') },
    { href: '/aulas', label: 'Aulas', visible: tienePermiso(usuario?.rol, 'aulas') },
  ];

  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary border-bottom shadow-sm sticky-top">
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold text-primary">
          Sistema Almafuerte
        </Link>

        <div className="d-flex align-items-center gap-2 order-lg-3">
          <BotonModoOscuro />
          {usuario ? (
            <Link href="/login" className="btn btn-sm btn-outline-success d-flex align-items-center gap-2">
              <span>{usuario.nombre}</span>
              <span className="badge bg-success">{usuario.rolNombre}</span>
            </Link>
          ) : (
            <Link href="/login" className="btn btn-sm btn-primary">
              Ingresar
            </Link>
          )}
        </div>

        <div className="collapse navbar-collapse show mt-2 mt-lg-0 order-lg-2">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-1">
            {links
              .filter((item) => item.visible)
              .map((item) => (
                <li key={item.href} className="nav-item">
                  <Link
                    href={item.href}
                    className={`nav-link px-3 rounded ${
                      pathname === item.href ? 'active fw-bold bg-primary text-white' : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}