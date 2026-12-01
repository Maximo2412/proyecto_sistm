'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getUsuarioActual } from './auth';
import { tienePermiso } from '@/lib/roles';

export async function crearEquipo(formData: FormData) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'equipos')) {
    throw new Error('No tenés permisos para registrar equipos o componentes.');
  }

  const codigoQr = (formData.get('codigo_qr') as string)?.trim().toUpperCase();
  const tipo = (formData.get('tipo') as string)?.trim();
  const marcaModelo = (formData.get('marca_modelo') as string)?.trim();
  const ubicacion = (formData.get('ubicacion') as string)?.trim();
  const estado = (formData.get('estado') as string)?.trim() || 'Operativa';
  const observaciones = (formData.get('observaciones') as string)?.trim() || '';

  if (!codigoQr || !tipo || !marcaModelo || !ubicacion) return;

  await db`
    INSERT INTO equipos_computacion (
      codigo_qr, tipo, marca_modelo, ubicacion, estado, observaciones, fecha_actualizacion
    )
    VALUES (
      ${codigoQr}, ${tipo}, ${marcaModelo}, ${ubicacion}, ${estado}, ${observaciones}, CURRENT_DATE
    )
    ON CONFLICT (codigo_qr) DO UPDATE SET
      tipo = EXCLUDED.tipo,
      marca_modelo = EXCLUDED.marca_modelo,
      ubicacion = EXCLUDED.ubicacion,
      estado = EXCLUDED.estado,
      observaciones = EXCLUDED.observaciones,
      fecha_actualizacion = CURRENT_DATE
  `;

  revalidatePath('/equipos');
  revalidatePath('/');
}

export async function cambiarEstadoEquipo(id: number, nuevoEstado: string) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'equipos')) {
    throw new Error('No tenés permisos para modificar el estado de equipos.');
  }

  if (!id || !['Operativa', 'En reparación', 'Baja'].includes(nuevoEstado)) return;

  await db`
    UPDATE equipos_computacion
    SET estado = ${nuevoEstado},
        fecha_actualizacion = CURRENT_DATE
    WHERE id = ${id}
  `;

  revalidatePath('/equipos');
}

export async function eliminarEquipo(id: number) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'equipos')) {
    throw new Error('No tenés permisos para eliminar equipos.');
  }

  if (!id) return;

  await db`
    DELETE FROM equipos_computacion
    WHERE id = ${id}
  `;

  revalidatePath('/equipos');
  revalidatePath('/');
}