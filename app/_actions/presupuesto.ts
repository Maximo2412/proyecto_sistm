'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getUsuarioActual } from './auth';
import { tienePermiso } from '@/lib/roles';

export async function actualizarPresupuesto(formData: FormData) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'economia')) {
    throw new Error('No tenés permisos para modificar el presupuesto institucional.');
  }

  const montoRaw = parseFloat(formData.get('monto_asignado') as string);
  const ciclo = (formData.get('ciclo') as string)?.trim() || 'Ciclo Lectivo 2026';

  if (isNaN(montoRaw) || montoRaw < 0 || montoRaw > 999999999) return;

  const monto = Number(montoRaw.toFixed(2));

  await db`
    INSERT INTO presupuesto_institucional (id, monto_asignado, ciclo, ultima_actualizacion)
    VALUES (1, ${monto}, ${ciclo}, CURRENT_DATE)
    ON CONFLICT (id) DO UPDATE SET
      monto_asignado = EXCLUDED.monto_asignado,
      ciclo = EXCLUDED.ciclo,
      ultima_actualizacion = CURRENT_DATE
  `;

  revalidatePath('/economia');
  revalidatePath('/transparencia');
  revalidatePath('/');
}