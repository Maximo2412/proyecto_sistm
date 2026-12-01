import Link from 'next/link';
import { db } from '@/lib/db';
import { getUsuarioActual } from '../_actions/auth';
import { crearMovimiento } from '../_actions/movimientos';
import { tienePermiso } from '@/lib/roles';
import SubmitButton from '@/components/SubmitButton';
import AccionesTabla from '@/components/AccionesTabla';

async function getDatosEconomicos() {
  try {
    const saldos: any = await db`SELECT * FROM vista_saldo_actual`;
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
      movimientos: movimientos || [],
      categorias: categorias || [],
    };
  } catch (error) {
    console.error('Error al obtener datos económicos:', error);
    return {
      balance: { total_ingresos: 0, total_egresos: 0, saldo: 0 },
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
            El módulo de <strong>Tesorería y Gastos</strong> está habilitado únicamente para{' '}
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

  const { balance, movimientos, categorias } = await getDatosEconomicos();

  return (
    <main className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 bg-body-tertiary rounded shadow-sm border">
        <div>
          <h1 className="h3 mb-0 text-primary fw-bold">Tesorería y Movimientos</h1>
          <small className="text-muted">
            Gestión de ingresos y egresos · Sesión: {usuario.nombre}
          </small>
        </div>
        <div className="text-end">
          <span className="text-muted d-block small">Saldo actual</span>
          <span className="fs-4 fw-bold text-success">
            ${Number(balance.saldo).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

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
                  <select className="form-select" id="tipo" name="tipo" defaultValue="ingreso">
                    <option value="ingreso">Ingreso (+)</option>
                    <option value="egreso">Egreso (-)</option>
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
                    placeholder="Ej: Insumos de taller"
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