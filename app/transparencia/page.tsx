 import { db } from '@/lib/db';
import GraficoTransparencia from '@/components/GraficoTransparencia';

export const dynamic = 'force-dynamic';

async function getDatosTransparencia() {
  try {
    const saldos: any = await db`SELECT * FROM vista_saldo_actual`;
    const presupuestos: any = await db`
      SELECT monto_asignado, ciclo FROM presupuesto_institucional WHERE id = 1
    `;
    const movimientos: any = await db`
      SELECT m.id, m.tipo, m.monto, m.fecha, m.descripcion, c.nombre AS categoria
      FROM movimientos_economicos m
      LEFT JOIN categorias_economicas c ON m.categoria_id = c.id
      ORDER BY m.fecha DESC, m.id DESC
    `;

    return {
      balance: saldos[0] || { total_ingresos: 0, total_egresos: 0, saldo: 0 },
      presupuesto: presupuestos[0] || { monto_asignado: 5000000, ciclo: 'Ciclo Lectivo 2026' },
      movimientos: movimientos || [],
    };
  } catch (error) {
    console.error('Error al cargar transparencia:', error);
    return {
      balance: { total_ingresos: 0, total_egresos: 0, saldo: 0 },
      presupuesto: { monto_asignado: 5000000, ciclo: 'Ciclo Lectivo 2026' },
      movimientos: [],
    };
  }
}

export default async function TransparenciaPage() {
  const { balance, presupuesto, movimientos } = await getDatosTransparencia();

  const montoPresupuesto = Number(presupuesto.monto_asignado) || 5000000;
  const totalIngresos = Number(balance.total_ingresos) || 0;
  const totalEgresos = Number(balance.total_egresos) || 0;
  const saldoReal = montoPresupuesto + totalIngresos - totalEgresos;

  return (
    <main className="container py-4">
      <div className="p-4 mb-4 bg-body-tertiary rounded border shadow-sm">
        <h1 className="h2 fw-bold text-primary mb-1">Transparencia Económica</h1>
        <p className="text-muted mb-0">
          Estado financiero y registro público de movimientos de la E.E.S.T. N.° 8 «Almafuerte» ({presupuesto.ciclo}).
        </p>
      </div>

      {/* Tarjetas resumen (4 columnas) */}
      <div className="row g-3 mb-4 text-center">
        <div className="col-12 col-md-3">
          <div className="card bg-body-tertiary border shadow-sm h-100">
            <div className="card-body">
              <span className="text-muted small d-block mb-1">Presupuesto Asignado</span>
              <span className="fs-4 fw-bold text-info">
                ${montoPresupuesto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-3">
          <div className="card bg-body-tertiary border shadow-sm h-100">
            <div className="card-body">
              <span className="text-muted small d-block mb-1">Total Ingresos</span>
              <span className="fs-4 fw-bold text-success">
                +${totalIngresos.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-3">
          <div className="card bg-body-tertiary border shadow-sm h-100">
            <div className="card-body">
              <span className="text-muted small d-block mb-1">Total Egresos</span>
              <span className="fs-4 fw-bold text-danger">
                -${totalEgresos.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-3">
          <div className="card bg-body-tertiary border shadow-sm h-100">
            <div className="card-body">
              <span className="text-muted small d-block mb-1">Saldo Disponible</span>
              <span className={`fs-4 fw-bold ${saldoReal >= 0 ? 'text-primary' : 'text-danger'}`}>
                ${saldoReal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico circular estadístico */}
      <GraficoTransparencia
        ingresos={totalIngresos}
        egresos={totalEgresos}
        saldo={saldoReal}
      />

      {/* Tabla pública de movimientos */}
      <div className="card bg-body-tertiary border shadow-sm">
        <div className="card-header bg-body-secondary d-flex justify-content-between align-items-center py-3">
          <h5 className="mb-0 fw-bold">Registro Público de Movimientos</h5>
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
                  <th className="text-end pe-3">Monto</th>
                </tr>
              </thead>
              <tbody>
                {movimientos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No hay movimientos públicos registrados.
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
                          className={`text-end pe-3 fw-bold ${
                            esIngreso ? 'text-success' : 'text-danger'
                          }`}
                        >
                          {esIngreso ? '+' : '-'}$
                          {Number(m.monto).toLocaleString('es-AR', {
                            minimumFractionDigits: 2,
                          })}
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
    </main>
  );
}