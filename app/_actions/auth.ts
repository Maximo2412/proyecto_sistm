'use server';

import { db } from '@/lib/db';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SesionUsuario } from '@/lib/roles';

export async function getUsuarioActual(): Promise<SesionUsuario | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get('almafuerte_user')?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SesionUsuario;
  } catch {
    return null;
  }
}

export async function iniciarSesion(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;

  if (!email || !password) return;

  const users: any = await db`
    SELECT u.id, u.nombre, u.email, u.password_hash, r.codigo AS rol, r.nombre AS rol_nombre
    FROM usuarios u
    INNER JOIN roles r ON u.rol_id = r.id
    WHERE LOWER(u.email) = ${email}
    LIMIT 1
  `;

  if (users.length > 0 && users[0].password_hash === password) {
    const sesion: SesionUsuario = {
      id: users[0].id,
      nombre: users[0].nombre,
      email: users[0].email,
      rol: users[0].rol,
      rolNombre: users[0].rol_nombre,
    };

    const cookieStore = await cookies();
    cookieStore.set('almafuerte_user', JSON.stringify(sesion), {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 8,
    });

    // Redirigir directo al módulo principal según el rol
    if (sesion.rol === 'cooperadora') redirect('/economia');
    if (sesion.rol === 'panolero' || sesion.rol === 'septimo') redirect('/equipos');
    redirect('/');
  }
}

export async function cerrarSesion() {
  const cookieStore = await cookies();
  cookieStore.delete('almafuerte_user');
  redirect('/login');
}