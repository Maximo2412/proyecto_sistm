import Link from 'next/link';
import { db } from '@/lib/db';
import { getUsuarioActual } from '../_actions/auth';
import { crearMovimiento } from '../_actions/movimientos';
import { actualizarPresupuesto } from '../_actions/presupuesto';
import { tienePermiso } from '@/lib/roles';
import SubmitButton from '@/components/SubmitButton';
import AccionesTabla from '@/components/AccionesTabla';

async function getDatosEconomicos() {
  try {
    const saldos: any = await db`SELECT * FROM vista_saldo_actual`;
    const presupuestos: any = await db`
      SELECT monto_asignado, ciclo, ultima_actualizacion
      FROM presupuesto_institucional
      WHERE id = 1
    `;
    const movimientos: any = await db`
      SELECT m.id, m.tipo, m.monto, m.fecha, m.descripcion, m.categoria_id, c.nombre AS categoria 
      FROM movimientos_economicos m 
      LEFT JOIN categorias_economicas c ON m.categoria_id = c.id
      ORDER BY m.fecha DESC, m.id DESC
    `;
    const categorias: any = await db`
      SELECT id, nombre FROM categorias_economicas ORDER BY nombre ASC
    `;

    return {
      balance: saldos[0] || { total_ingresos: 0, total_egresos: 0, saldo: 0 },
      presupuesto: presupuestos[0] || { monto_asignado: 5000000, ciclo: 'Ciclo Lectivo 2026' },
      movimientos: movimientos || [],
      categorias: categorias || [],
    };
  } catch (error) {
    console.error('Error al obtener datos económicos:', error);
    return {
      balance: { total_ingresos: 0, total_egresos: 0, saldo: 0 },
      presupuesto: { monto_asignado: 5000000, ciclo: 'Ciclo Lectivo 2026' },
      movimientos: [],
      categorias: [],
    };
  }
}

export default async function EconomiaPage() {
  const usuario = await getUsuarioActual();

  if (!usuario || !tienePermiso(usuario.rol, 'economia')) {
    return (
      <main className="container py-5 text-center" style={{ maxWidth: '500px' }}>
        <div className="card bg-body-tertiary border shadow-sm p-4">
          <h4 className="text-danger fw-bold mb-2">Acceso restringido</h4>
          <p className="text-muted">
            El módulo de <strong>Tesorería y Presupuesto</strong> está habilitado únicamente para{' '}
            <strong>Cooperadora</strong> y <strong>Directivos</strong>.
          </p>
          <div className="d-flex justify-content-center gap-2 mt-3">
            <Link href="/login" className="btn btn-primary">
              Iniciar sesión con otro rol
            </Link>
            <Link href="/transparencia" className="btn btn-outline-secondary">
              Ver Transparencia Pública
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { balance, presupuesto, movimientos, categorias } = await getDatosEconomicos();

  const montoPresupuesto = Number(presupuesto.monto_asignado) || 5000000;
  const totalIngresos = Number(balance.total_ingresos) || 0;
  const totalGastado = Number(balance.total_egresos) || 0;
  const fondosTotales = montoPresupuesto + totalIngresos;
  const saldoDisponible = fondosTotales - totalGastado;

  const porcentajeUsado =
    fondosTotales > 0 ? Math.min((totalGastado / fondosTotales) * 100, 100) : 0;

  const colorBarra =
    porcentajeUsado >= 90 ? 'bg-danger' : porcentajeUsado >= 70 ? 'bg-warning' : 'bg-success';

  return (
    <main className="container py-4">
      {/* Encabezado principal */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 p-3 bg-body-tertiary rounded shadow-sm border gap-3">
        <div>
          <h1 className="h3 mb-0 text-primary fw-bold">Tesorería y Presupuesto</h1>
          <small className="text-muted">
            {presupuesto.ciclo} · Sesión: {usuario.nombre}
          </small>
        </div>

        <div className="d-flex gap-4 text-end">
          <div>
            <span className="text-muted d-block small">Presupuesto Asignado</span>
            <span className="fs-4 fw-bold text-info">
              ${montoPresupuesto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="border-start ps-4">
            <span className="text-muted d-block small">Saldo Disponible Total</span>
            <span
              className={`fs-4 fw-bold ${
                saldoDisponible >= 0 ? 'text-success' : 'text-danger'
              }`}
            >
              ${saldoDisponible.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Tarjeta de Control de Presupuesto */}
      <div className="card bg-body-tertiary border shadow-sm mb-4">
        <div className="card-body">
          <div className="row align-items-center g-3">
            <div className="col-12 col-lg-7">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="fw-bold">
                  Ejecución de Fondos ({porcentajeUsado.toFixed(1)}%)
                </span>
                <span className="small text-muted">
                  Gastado:{' '}
                  <strong>
                    ${totalGastado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </strong>{' '}
                  de{' '}
                  <strong>
                    ${fondosTotales.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </strong>
                </span>
              </div>

              <div className="progress mb-2" style={{ height: '14px' }}>
                <div
                  className={`progress-bar ${colorBarra}`}
                  role="progressbar"
                  style={{ width: `${porcentajeUsado}%` }}
                />
              </div>

              <div className="d-flex justify-content-between small">
                <span className="text-muted">
                  Ingresos extras recaudados: +$
                  {totalIngresos.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </span>
                <span
                  className={
                    saldoDisponible >= 0 ? 'text-success fw-bold' : 'text-danger fw-bold'
                  }
                >
                  {saldoDisponible >= 0 ? 'Disponible real: ' : 'Déficit actual: '}$
                  {Math.abs(saldoDisponible).toLocaleString('es-AR', {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>

            {/* Formulario rápido para fijar o actualizar el presupuesto */}
            <div className="col-12 col-lg-5 border-lg-start">
              <form action={actualizarPresupuesto} className="row g-2 align-items-end">
                <div className="col-7">
                  <label htmlFor="monto_asignado" className="form-label fw-bold small mb-1">
                    Definir Presupuesto ($ ARS)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="999999999"
                    id="monto_asignado"
                    name="monto_asignado"
                    defaultValue={montoPresupuesto}
                    className="form-control form-control-sm"
                    required
                  />
                </div>
                <div className="col-5">
                  <input type="hidden" name="ciclo" value={presupuesto.ciclo} />
                  <button
                    type="submit"
                    className="btn btn-sm btn-outline-primary w-100 fw-semibold"
                  >
                    Fijar Monto
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario de movimientos + Historial */}
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card bg-body-tertiary border shadow-sm">
            <div className="card-header bg-primary text-white fw-bold">
              Registrar Movimiento
            </div>
            <div className="card-body">
              <form action={crearMovimiento}>
                <div className="mb-3">
                  <label htmlFor="tipo" className="form-label fw-bold">
                    Tipo de movimiento
                  </label>
                  <select className="form-select" id="tipo" name="tipo" defaultValue="egreso">
                    <option value="egreso">Egreso / Gasto (-)</option>
                    <option value="ingreso">Ingreso (+)</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="categoria_id" className="form-label fw-bold">
                    Categoría
                  </label>
                  <select className="form-select" id="categoria_id" name="categoria_id">
                    <option value="">Seleccionar categoría...</option>
                    {categorias.map((cat: any) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="descripcion" className="form-label fw-bold">
                    Concepto / Detalle
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="descripcion"
                    name="descripcion"
                    placeholder="Ej: Compra de cables UTP Cat 6"
                    maxLength={150}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="monto" className="form-label fw-bold">
                    Monto ($ ARS)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="999999999"
                    inputMode="decimal"
                    className="form-control"
                    id="monto"
                    name="monto"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="fecha" className="form-label fw-bold">
                    Fecha
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="fecha"
                    name="fecha"
                    min="2020-01-01"
                    max="2035-12-31"
                    required
                  />
                </div>

                <SubmitButton label="Guardar Movimiento" loadingLabel="Guardando..." />
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card bg-body-tertiary border shadow-sm">
            <div className="card-header bg-body-secondary d-flex justify-content-between align-items-center py-3">
              <h5 className="mb-0 fw-bold">Historial de Movimientos</h5>
              <span className="badge bg-secondary">{movimientos.length} registros</span>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="border-bottom">
                    <tr>
                      <th className="ps-3">Fecha</th>
                      <th>Concepto</th>
                      <th>Categoría</th>
                      <th>Tipo</th>
                      <th className="text-end">Monto</th>
                      <th className="text-end pe-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movimientos.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 text-muted">
                          No hay movimientos registrados.
                        </td>
                      </tr>
                    ) : (
                      movimientos.map((m: any) => {
                        const esIngreso = m.tipo?.toUpperCase() === 'INGRESO';
                        const fechaFormatted = m.fecha
                          ? new Date(m.fecha).toLocaleDateString('es-AR', { timeZone: 'UTC' })
                          : '-';

                        return (
                          <tr key={m.id}>
                            <td className="ps-3 text-muted">{fechaFormatted}</td>
                            <td className="fw-semibold">{m.descripcion || '-'}</td>
                            <td>
                              <span className="badge bg-body-secondary text-body border">
                                {m.categoria || 'Sin categoría'}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  esIngreso
                                    ? 'bg-success-subtle text-success border border-success-subtle'
                                    : 'bg-danger-subtle text-danger border border-danger-subtle'
                                }`}
                              >
                                {m.tipo}
                              </span>
                            </td>
                            <td
                              className={`text-end fw-bold ${
                                esIngreso ? 'text-success' : 'text-danger'
                              }`}
                            >
                              {esIngreso ? '+' : '-'}$
                              {Number(m.monto).toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                              })}
                            </td>
                            <td className="text-end pe-3">
                              <AccionesTabla movimiento={m} categorias={categorias} />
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