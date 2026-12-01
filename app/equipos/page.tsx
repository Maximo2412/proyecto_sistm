import Link from 'next/link';
import { db } from '@/lib/db';
import { getUsuarioActual } from '../_actions/auth';
import { crearEquipo, cambiarEstadoEquipo, eliminarEquipo } from '../_actions/equipos';
import { tienePermiso } from '@/lib/roles';
import SubmitButton from '@/components/SubmitButton';

async function getEquipos() {
  try {
    const rows: any = await db`
      SELECT id, codigo_qr, tipo, marca_modelo, ubicacion, estado, observaciones, fecha_actualizacion
      FROM equipos_computacion
      ORDER BY fecha_actualizacion DESC, id DESC
    `;
    return rows || [];
  } catch (error) {
    console.error('Error al consultar equipos:', error);
    return [];
  }
}

export default async function EquiposPage() {
  const usuario = await getUsuarioActual();

  if (!usuario || !tienePermiso(usuario.rol, 'equipos')) {
    return (
      <main className="container py-5 text-center" style={{ maxWidth: '500px' }}>
        <div className="card bg-body-tertiary border shadow-sm p-4">
          <h4 className="text-danger fw-bold mb-2">Acceso restringido</h4>
          <p className="text-muted">
            El inventario de <strong>PCs, Netbooks y Componentes</strong> está habilitado para{' '}
            <strong>Pañolero</strong>, <strong>Séptimo Año</strong> y <strong>Directivos</strong>.
          </p>
          <div className="d-flex justify-content-center gap-2 mt-3">
            <Link href="/login" className="btn btn-primary">
              Ingresar con otro rol
            </Link>
            <Link href="/" className="btn btn-outline-secondary">
              Volver al Inicio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const equipos = await getEquipos();

  const badgeEstado = (estado: string) => {
    if (estado === 'Operativa') return 'bg-success-subtle text-success border border-success-subtle';
    if (estado === 'En reparación') return 'bg-warning-subtle text-warning border border-warning-subtle';
    return 'bg-danger-subtle text-danger border border-danger-subtle';
  };

  return (
    <main className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-body-tertiary rounded border shadow-sm">
        <div>
          <h1 className="h3 mb-0 text-primary fw-bold">PCs, Netbooks y Componentes</h1>
          <small className="text-muted">
            Control de inventario, etiquetado QR y estado técnico · Sesión: {usuario.nombre}
          </small>
        </div>
        <span className="badge bg-info text-dark fs-6">{equipos.length} registrados</span>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card bg-body-tertiary border shadow-sm">
            <div className="card-header bg-primary text-white fw-bold">
              Registrar / Actualizar Equipo
            </div>
            <div className="card-body">
              <form action={crearEquipo}>
                <div className="mb-3">
                  <label htmlFor="codigo_qr" className="form-label fw-bold">Código QR / Etiqueta</label>
                  <input
                    type="text"
                    className="form-control"
                    id="codigo_qr"
                    name="codigo_qr"
                    placeholder="Ej: NET-703-014"
                    maxLength={50}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="tipo" className="form-label fw-bold">Tipo de elemento</label>
                  <select className="form-select" id="tipo" name="tipo" defaultValue="Netbook">
                    <option value="Netbook">Netbook</option>
                    <option value="PC Escritorio">PC de Escritorio</option>
                    <option value="Componente Electrónico">Componente Electrónico</option>
                    <option value="Switch / Router">Switch / Router</option>
                    <option value="Proyector">Proyector</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="marca_modelo" className="form-label fw-bold">Nombre / Marca y Modelo</label>
                  <input
                    type="text"
                    className="form-control"
                    id="marca_modelo"
                    name="marca_modelo"
                    placeholder="Ej: Juana Manso G10 / Fuente ATX 500W"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="ubicacion" className="form-label fw-bold">Ubicación / Pañol</label>
                  <input
                    type="text"
                    className="form-control"
                    id="ubicacion"
                    name="ubicacion"
                    placeholder="Ej: Pañol / Laboratorio 2 / Carro 1"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="estado" className="form-label fw-bold">Estado funcional</label>
                  <select className="form-select" id="estado" name="estado" defaultValue="Operativa">
                    <option value="Operativa">Operativa</option>
                    <option value="En reparación">En reparación</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="observaciones" className="form-label fw-bold">Observaciones / Fallas</label>
                  <textarea
                    className="form-control"
                    id="observaciones"
                    name="observaciones"
                    rows={2}
                    placeholder="Ej: Batería agotada, falta cargador..."
                  />
                </div>

                <SubmitButton label="Guardar Equipo" loadingLabel="Guardando..." />
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card bg-body-tertiary border shadow-sm">
            <div className="card-header bg-body-secondary fw-bold">
              Inventario Registrado en la Nube
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="border-bottom">
                    <tr>
                      <th className="ps-3">Código QR</th>
                      <th>Equipo / Componente</th>
                      <th>Ubicación</th>
                      <th>Estado</th>
                      <th className="text-end pe-3">Acciones rápidas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipos.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-4 text-muted">
                          No hay equipos ni componentes cargados todavía.
                        </td>
                      </tr>
                    ) : (
                      equipos.map((eq: any) => (
                        <tr key={eq.id}>
                          <td className="ps-3 fw-bold font-monospace">{eq.codigo_qr}</td>
                          <td>
                            <div className="fw-semibold">{eq.marca_modelo}</div>
                            <small className="text-muted">
                              {eq.tipo} {eq.observaciones ? `· ${eq.observaciones}` : ''}
                            </small>
                          </td>
                          <td>{eq.ubicacion}</td>
                          <td>
                            <span className={`badge ${badgeEstado(eq.estado)}`}>
                              {eq.estado}
                            </span>
                          </td>
                          <td className="text-end pe-3">
                            <div className="d-flex justify-content-end gap-1 flex-wrap">
                              {eq.estado !== 'Operativa' && (
                                <form action={cambiarEstadoEquipo.bind(null, eq.id, 'Operativa')}>
                                  <button type="submit" className="btn btn-sm btn-outline-success" title="Marcar operativa">
                                    ✓ Operativa
                                  </button>
                                </form>
                              )}
                              {eq.estado !== 'En reparación' && (
                                <form action={cambiarEstadoEquipo.bind(null, eq.id, 'En reparación')}>
                                  <button type="submit" className="btn btn-sm btn-outline-warning" title="Enviar a reparación">
                                    🛠 Taller
                                  </button>
                                </form>
                              )}
                              <form action={eliminarEquipo.bind(null, eq.id)}>
                                <button type="submit" className="btn btn-sm btn-outline-danger" title="Eliminar registro">
                                  Borrar
                                </button>
                              </form>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}