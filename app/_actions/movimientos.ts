'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getUsuarioActual } from './auth';
import { tienePermiso } from '@/lib/roles';

function validarDatos(tipo: string, descripcion: string, monto: number, fecha: string) {
  if (!['INGRESO', 'EGRESO'].includes(tipo)) return false;
  if (!descripcion || descripcion.trim().length < 2 || descripcion.length > 150) return false;
  if (isNaN(monto) || monto <= 0 || monto > 999999999) return false;
  if (!fecha || fecha < '2020-01-01' || fecha > '2035-12-31') return false;
  return true;
}

export async function crearMovimiento(formData: FormData) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'economia')) {
    throw new Error('No tenés permisos para registrar movimientos económicos.');
  }

  const tipo = (formData.get('tipo') as string)?.toUpperCase();
  const descripcion = (formData.get('descripcion') as string)?.trim();
  const monto = Number(parseFloat(formData.get('monto') as string).toFixed(2));
  const fecha = formData.get('fecha') as string;
  const categoriaRaw = formData.get('categoria_id');

  if (!validarDatos(tipo, descripcion, monto, fecha)) return;

  const categoriaId = categoriaRaw ? parseInt(categoriaRaw as string, 10) : null;

  await db`
    INSERT INTO movimientos_economicos (tipo, descripcion, monto, fecha, categoria_id, responsable_id)
    VALUES (${tipo}, ${descripcion}, ${monto}, ${fecha}, ${categoriaId}, ${usuario.id})
  `;

  revalidatePath('/');
  revalidatePath('/economia');
  revalidatePath('/transparencia');
}

export async function editarMovimiento(id: number, formData: FormData) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'economia')) {
    throw new Error('No tenés permisos para editar movimientos económicos.');
  }

  const tipo = (formData.get('tipo') as string)?.toUpperCase();
  const descripcion = (formData.get('descripcion') as string)?.trim();
  const monto = Number(parseFloat(formData.get('monto') as string).toFixed(2));
  const fecha = formData.get('fecha') as string;
  const categoriaRaw = formData.get('categoria_id');

  if (!id || !validarDatos(tipo, descripcion, monto, fecha)) return;

  const categoriaId = categoriaRaw ? parseInt(categoriaRaw as string, 10) : null;

  await db`
    UPDATE movimientos_economicos 
    SET tipo = ${tipo}, 
        descripcion = ${descripcion}, 
        monto = ${monto}, 
        fecha = ${fecha}, 
        categoria_id = ${categoriaId},
        responsable_id = ${usuario.id}
    WHERE id = ${id}
  `;

  revalidatePath('/');
  revalidatePath('/economia');
  revalidatePath('/transparencia');
}

export async function eliminarMovimiento(id: number) {
  const usuario = await getUsuarioActual();
  if (!usuario || !tienePermiso(usuario.rol, 'economia')) {
    throw new Error('No tenés permisos para eliminar movimientos.');
  }

  if (!id) return;

  await db`
    DELETE FROM movimientos_economicos 
    WHERE id = ${id}
  `;

  revalidatePath('/');
  revalidatePath('/economia');
  revalidatePath('/transparencia');
}