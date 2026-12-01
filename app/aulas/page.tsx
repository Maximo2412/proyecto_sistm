import Link from 'next/link';
import { db } from '@/lib/db';
import { getUsuarioActual } from '../_actions/auth';
import { guardarRelevamientoAula, eliminarRelevamientoAula } from '../_actions/aulas';
import { tienePermiso } from '@/lib/roles';
import SubmitButton from '@/components/SubmitButton';

async function getAulas() {
  try {
    const rows: any = await db`
      SELECT id, nombre_aula, mobiliario, iluminacion, instalacion_electrica,
             proyector_conectividad, observaciones, fecha_relevamiento
      FROM aulas_relevamiento
      ORDER BY fecha_relevamiento DESC, id DESC
    `;
    return rows || [];
  } catch (error) {
    console.error('Error al consultar aulas:', error);
    return [];
  }
}

export default async function AulasPage() {
  const usuario = await getUsuarioActual();

  if (!usuario || !tienePermiso(usuario.rol, 'aulas')) {
    return (
      <main className="container py-5 text-center" style={{ maxWidth: '500px' }}>
        <div className="card bg-body-tertiary border shadow-sm p-4">
          <h4 className="text-danger fw-bold mb-2">Acceso exclusivo Directivos</h4>
          <p className="text-muted">
            El módulo de <strong>Relevamiento Edilicio y de Aulas</strong> está reservado para{' '}
            <strong>Directivos</strong>.
          </p>
          <div className="d-flex justify-content-center gap-2 mt-3">
            <Link href="/login" className="btn btn-primary">
              Ingresar como Directivos
            </Link>
            <Link href="/" className="btn btn-outline-secondary">
              Volver al Inicio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const aulas = await getAulas();

  const colorIndicador = (valor: string) => {
    if (['Bueno', 'Disponible'].includes(valor)) return 'text-success fw-semibold';
    if (['Regular', 'Parcial'].includes(valor)) return 'text-warning fw-semibold';
    return 'text-danger fw-bold';
  };

  return (
    <main className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-body-tertiary rounded border shadow-sm">
        <div>
          <h1 className="h3 mb-0 text-primary fw-bold">Relevamiento de Aulas e Infraestructura</h1>
          <small className="text-muted">
            Control edilicio, eléctrico y de conectividad · Sesión: {usuario.nombre}
          </small>
        </div>
        <span className="badge bg-warning text-dark fs-6">{aulas.length} relevamientos</span>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card bg-body-tertiary border shadow-sm">
            <div className="card-header bg-primary text-white fw-bold">
              Nuevo Relevamiento de Aula
            </div>
            <div className="card-body">
              <form action={guardarRelevamientoAula}>
                <div className="mb-3">
                  <label htmlFor="nombre_aula" className="form-label fw-bold">Aula / Espacio</label>
                  <input
                    type="text"
                    className="form-control"
                    id="nombre_aula"
                    name="nombre_aula"
                    placeholder="Ej: Aula 7° 3° / Laboratorio Redes"
                    maxLength={50}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="mobiliario" className="form-label fw-bold">Mobiliario (bancos/pizarrón)</label>
                  <select className="form-select" id="mobiliario" name="mobiliario" defaultValue="Bueno">
                    <option value="Bueno">Bueno</option>
                    <option value="Regular">Regular</option>
                    <option value="Malo">Malo / Requiere reparación</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="iluminacion" className="form-label fw-bold">Iluminación</label>
                  <select className="form-select" id="iluminacion" name="iluminacion" defaultValue="Bueno">
                    <option value="Bueno">Bueno</option>
                    <option value="Regular">Regular (tubos quemados)</option>
                    <option value="Malo">Malo / Sin luz</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="instalacion_electrica" className="form-label fw-bold">Instalación Eléctrica (tomas/térmicas)</label>
                  <select className="form-select" id="instalacion_electrica" name="instalacion_electrica" defaultValue="Bueno">
                    <option value="Bueno">Bueno / Segura</option>
                    <option value="Regular">Regular (tomas insuficientes)</option>
                    <option value="Crítico">Crítico / Riesgo eléctrico</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="proyector_conectividad" className="form-label fw-bold">Proyector y Red / Wi-Fi</label>
                  <select className="form-select" id="proyector_conectividad" name="proyector_conectividad" defaultValue="Disponible">
                    <option value="Disponible">Disponible y operativo</option>
                    <option value="Parcial">Solo red / Sin proyector</option>
                    <option value="No disponible">No disponible / Averiado</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="observaciones" className="form-label fw-bold">Observaciones</label>
                  <textarea
                    className="form-control"
                    id="observaciones"
                    name="observaciones"
                    rows={2}
                    placeholder="Detalle de arreglos necesarios..."
                  />
                </div>

                <SubmitButton label="Guardar Relevamiento" loadingLabel="Guardando..." />
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card bg-body-tertiary border shadow-sm">
            <div className="card-header bg-body-secondary fw-bold">
              Historial de Relevamientos Edilicios
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="border-bottom">
                    <tr>
                      <th className="ps-3">Fecha</th>
                      <th>Aula</th>
                      <th>Mobiliario</th>
                      <th>Iluminación</th>
                      <th>Eléctrica</th>
                      <th>Red / Proy.</th>
                      <th className="text-end pe-3">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aulas.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-4 text-muted">
                          No hay relevamientos de aulas registrados.
                        </td>
                      </tr>
                    ) : (
                      aulas.map((a: any) => {
                        const fechaFmt = a.fecha_relevamiento
                          ? new Date(a.fecha_relevamiento).toLocaleDateString('es-AR', { timeZone: 'UTC' })
                          : '-';

                        return (
                          <tr key={a.id}>
                            <td className="ps-3 text-muted small">{fechaFmt}</td>
                            <td>
                              <div className="fw-bold">{a.nombre_aula}</div>
                              {a.observaciones && (
                                <small className="text-muted d-block">{a.observaciones}</small>
                              )}
                            </td>
                            <td className={colorIndicador(a.mobiliario)}>{a.mobiliario}</td>
                            <td className={colorIndicador(a.iluminacion)}>{a.iluminacion}</td>
                            <td className={colorIndicador(a.instalacion_electrica)}>{a.instalacion_electrica}</td>
                            <td className={colorIndicador(a.proyector_conectividad)}>{a.proyector_conectividad}</td>
                            <td className="text-end pe-3">
                              <form action={eliminarRelevamientoAula.bind(null, a.id)}>
                                <button type="submit" className="btn btn-sm btn-outline-danger">
                                  Borrar
                                </button>
                              </form>
                            </td>
                          </tr>
                        );
                      })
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