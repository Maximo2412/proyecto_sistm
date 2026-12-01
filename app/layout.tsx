import type { Metadata } from 'next';
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import Navbar from '@/components/Navbar';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Sistema Almafuerte - E.E.S.T. N° 8',
  description: 'Gestión integral económica, inventario de equipos y aulas',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('almafuerte_user');
  const usuario = sessionCookie ? JSON.parse(sessionCookie.value) : null;

  return (
    <html lang="es">
      <body>
        <Navbar usuario={usuario} />
        {children}
      </body>
    </html>
  );
}