'use client';

import { useState, useTransition, useEffect } from 'react';
import { eliminarMovimiento, editarMovimiento } from '@/app/_actions/movimientos';

interface AccionesTablaProps {
  movimiento: any;
  categorias: any[];
}

export default function AccionesTabla({ movimiento, categorias }: AccionesTablaProps) {
  const [isPending, startTransition] = useTransition();
  const [editando, setEditando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Cerrar al presionar la tecla Escape
  useEffect(() => {
    if (!editando) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditando(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editando]);

  const handleEliminar = () => {
    if (confirm(`¿Estás seguro de eliminar "${movimiento.descripcion}"?`)) {
      startTransition(async () => {
        await eliminarMovimiento(movimiento.id);
      });
    }
  };

  const handleEditar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    const formData = new FormData(e.currentTarget);

    const monto = parseFloat(formData.get('monto') as string);
    const fecha = formData.get('fecha') as string;

    if (isNaN(monto) || monto <= 0 || monto > 999999999) {
      setErrorMsg('El monto debe ser mayor a $0 y menor a $999.999.999.');
      return;
    }

    if (!fecha || fecha < '2020-01-01' || fecha > '2035-12-31') {
      setErrorMsg('Ingresá una fecha válida entre 2020 y 2035.');
      return;
    }

    startTransition(async () => {
      await editarMovimiento(movimiento.id, formData);
      setEditando(false);
    });
  };

  const fechaISO = movimiento.fecha
    ? new Date(movimiento.fecha).toISOString().split('T')[0]
    : '';

  return (
    <>
      <div className="d-flex justify-content-end gap-2">
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => setEditando(true)}
          disabled={isPending}
        >
          Editar
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={handleEliminar}
          disabled={isPending}
        >
          {isPending ? (
            <span className="spinner-border spinner-border-sm" role="status" />
          ) : (
            'Borrar'
          )}
        </button>
      </div>

      {/* Modal flotante: hacer clic en el fondo oscuro cierra y cancela */}
      {editando && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 1055 }}
          onClick={() => !isPending && setEditando(false)}
        >
          <div
            className="card bg-body border shadow-lg text-start"
            style={{ maxWidth: '520px', width: '100%' }}
            onClick={(e) => e.stopPropagation()} // Evita cerrar al hacer clic adentro del formulario
          >
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">Editar Movimiento #{movimiento.id}</span>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Cerrar"
                onClick={() => setEditando(false)}
                disabled={isPending}
              />
            </div>

            <form onSubmit={handleEditar} className="card-body">
              {errorMsg && (
                <div className="alert alert-danger py-2 small">{errorMsg}</div>
              )}

              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-bold small">Tipo</label>
                  <select
                    className="form-select"
                    name="tipo"
                    defaultValue={movimiento.tipo?.toLowerCase()}
                  >
                    <option value="ingreso">Ingreso (+)</option>
                    <option value="egreso">Egreso (-)</option>
                  </select>
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label fw-bold small">Categoría</label>
                  <select
                    className="form-select"
                    name="categoria_id"
                    defaultValue={movimiento.categoria_id || ''}
                  >
                    <option value="">Sin categoría</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label fw-bold small">Concepto / Detalle</label>
                  <input
                    type="text"
                    className="form-control"
                    name="descripcion"
                    defaultValue={movimiento.descripcion}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label fw-bold small">Monto ($ ARS)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="999999999"
                    className="form-control"
                    name="monto"
                    defaultValue={movimiento.monto}
                    required
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label fw-bold small">Fecha</label>
                  <input
                    type="date"
                    className="form-control"
                    name="fecha"
                    min="2020-01-01"
                    max="2035-12-31"
                    defaultValue={fechaISO}
                    required
                  />
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditando(false)}
                  disabled={isPending}
                >
                  Cancelar (o clic afuera)
                </button>
                <button
                  type="submit"
                  className="btn btn-success fw-bold"
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Guardando...
                    </>
                  ) : (
                    'Guardar Cambios'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}