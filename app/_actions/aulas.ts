'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getUsuarioActual } from './auth';
import { tienePermiso } from '@/lib/roles';

export async function guardarRelevamientoAula(formData: FormData) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'aulas')) {
    throw new Error('Solo el equipo directivo puede cargar relevamientos de aulas.');
  }

  const nombreAula = (formData.get('nombre_aula') as string)?.trim();
  const mobiliario = (formData.get('mobiliario') as string)?.trim() || 'Bueno';
  const iluminacion = (formData.get('iluminacion') as string)?.trim() || 'Bueno';
  const instalacionElectrica = (formData.get('instalacion_electrica') as string)?.trim() || 'Bueno';
  const proyectorConectividad = (formData.get('proyector_conectividad') as string)?.trim() || 'Disponible';
  const observaciones = (formData.get('observaciones') as string)?.trim() || '';

  if (!nombreAula) return;

  await db`
    INSERT INTO aulas_relevamiento (
      nombre_aula, mobiliario, iluminacion, instalacion_electrica,
      proyector_conectividad, observaciones, fecha_relevamiento
    )
    VALUES (
      ${nombreAula}, ${mobiliario}, ${iluminacion}, ${instalacionElectrica},
      ${proyectorConectividad}, ${observaciones}, CURRENT_DATE
    )
  `;

  revalidatePath('/aulas');
  revalidatePath('/');
}

export async function eliminarRelevamientoAula(id: number) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'aulas')) {
    throw new Error('No tenés permisos para eliminar relevamientos.');
  }

  if (!id) return;

  await db`
    DELETE FROM aulas_relevamiento
    WHERE id = ${id}
  `;

  revalidatePath('/aulas');
}