'use client';

import { useState, useTransition } from 'react';
import { eliminarMovimiento, editarMovimiento } from '@/app/_actions/movimientos';

interface AccionesTablaProps {
  movimiento: any;
  categorias: any[];
}

export default function AccionesTabla({ movimiento, categorias }: AccionesTablaProps) {
  const [isPending, startTransition] = useTransition();
  const [editando, setEditando] = useState(false);

  const handleEliminar = () => {
    if (confirm('¿Estás seguro de eliminar este movimiento?')) {
      startTransition(async () => {
        await eliminarMovimiento(movimiento.id);
      });
    }
  };

  const handleEditar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      await editarMovimiento(movimiento.id, formData);
      setEditando(false);
    });
  };

  if (editando) {
    return (
      <div className="p-2 border rounded bg-light">
        <form onSubmit={handleEditar} className="row g-2 align-items-center">
          <div className="col-12 col-md-3">
            <select className="form-select form-select-sm" name="tipo" defaultValue={movimiento.tipo?.toLowerCase()}>
              <option value="ingreso">Ingreso (+)</option>
              <option value="egreso">Egreso (-)</option>
            </select>
          </div>
          <div className="col-12 col-md-3">
            <select className="form-select form-select-sm" name="categoria_id" defaultValue={movimiento.categoria_id || ''}>
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-3">
            <input type="text" className="form-control form-control-sm" name="descripcion" defaultValue={movimiento.descripcion} required />
          </div>
          <div className="col-12 col-md-3">
            <input type="number" step="0.01" min="0.01" className="form-control form-control-sm" name="monto" defaultValue={movimiento.monto} required />
          </div>
          <div className="col-12 col-md-3">
            <input type="date" className="form-control form-control-sm" name="fecha" defaultValue={movimiento.fecha ? new Date(movimiento.fecha).toISOString().split('T')[0] : ''} required />
          </div>
          <div className="col-12 d-flex gap-2 justify-content-end mt-2">
            <button type="submit" className="btn btn-sm btn-success" disabled={isPending}>
              {isPending ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setEditando(false)} disabled={isPending}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-end gap-2">
      <button className="btn btn-sm btn-outline-primary" onClick={() => setEditando(true)} disabled={isPending}>
        Editar
      </button>
      <button className="btn btn-sm btn-outline-danger" onClick={handleEliminar} disabled={isPending}>
        {isPending ? (
          <span className="spinner-border spinner-border-sm" role="status"></span>
        ) : (
          'Borrar'
        )}
      </button>
    </div>
  );
}