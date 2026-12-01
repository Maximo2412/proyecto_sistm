interface GraficoProps {
  ingresos: number;
  egresos: number;
  saldo: number;
}

export default function GraficoTransparencia({ ingresos, egresos, saldo }: GraficoProps) {
  const totalMovido = ingresos + egresos;
  const pctIngresos = totalMovido > 0 ? (ingresos / totalMovido) * 100 : 50;
  const pctEgresos = totalMovido > 0 ? (egresos / totalMovido) * 100 : 50;

  // Cálculos para el anillo SVG (radio = 54, circunferencia ≈ 339.29)
  const radio = 54;
  const circunferencia = 2 * Math.PI * radio;
  const arcoIngresos = (pctIngresos / 100) * circunferencia;
  const arcoEgresos = (pctEgresos / 100) * circunferencia;

  return (
    <div className="card bg-body-tertiary border shadow-sm mb-4">
      <div className="card-header bg-body-secondary fw-bold">
        Distribución Estadística de Fondos
      </div>
      <div className="card-body">
        <div className="row align-items-center g-4">
          {/* Gráfico Circular (Dona) */}
          <div className="col-12 col-md-5 d-flex justify-content-center">
            <div className="position-relative" style={{ width: '180px', height: '180px' }}>
              <svg viewBox="0 0 140 140" className="w-100 h-100" style={{ transform: 'rotate(-90deg)' }}>
                {/* Fondo base */}
                <circle
                  cx="70"
                  cy="70"
                  r={radio}
                  fill="transparent"
                  stroke="var(--bs-secondary-bg)"
                  strokeWidth="18"
                />
                {totalMovido > 0 && (
                  <>
                    {/* Arco Verde: Ingresos */}
                    <circle
                      cx="70"
                      cy="70"
                      r={radio}
                      fill="transparent"
                      stroke="#198754"
                      strokeWidth="18"
                      strokeDasharray={`${arcoIngresos} ${circunferencia}`}
                      strokeDashoffset="0"
                    />
                    {/* Arco Rojo: Egresos */}
                    <circle
                      cx="70"
                      cy="70"
                      r={radio}
                      fill="transparent"
                      stroke="#dc3545"
                      strokeWidth="18"
                      strokeDasharray={`${arcoEgresos} ${circunferencia}`}
                      strokeDashoffset={-arcoIngresos}
                    />
                  </>
                )}
              </svg>

              {/* Texto central */}
              <div className="position-absolute top-50 start-50 translate-middle text-center">
                <span className="d-block text-muted" style={{ fontSize: '0.72rem' }}>
                  Balance
                </span>
                <span
                  className={`fw-bold small ${
                    saldo >= 0 ? 'text-success' : 'text-primary'
                  }`}
                >
                  ${Number(saldo).toLocaleString('es-AR', { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>

          {/* Referencias por color y porcentaje */}
          <div className="col-12 col-md-7">
            <div className="d-flex flex-column gap-3">
              <div className="p-3 rounded border bg-body">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="d-flex align-items-center gap-2 fw-semibold">
                    <span
                      className="rounded-circle d-inline-block"
                      style={{ width: '12px', height: '12px', backgroundColor: '#198754' }}
                    />
                    Total Ingresos
                  </span>
                  <span className="badge bg-success">{pctIngresos.toFixed(1)}%</span>
                </div>
                <div className="fs-5 fw-bold text-success">
                  +${Number(ingresos).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="p-3 rounded border bg-body">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="d-flex align-items-center gap-2 fw-semibold">
                    <span
                      className="rounded-circle d-inline-block"
                      style={{ width: '12px', height: '12px', backgroundColor: '#dc3545' }}
                    />
                    Total Egresos
                  </span>
                  <span className="badge bg-danger">{pctEgresos.toFixed(1)}%</span>
                </div>
                <div className="fs-5 fw-bold text-danger">
                  -${Number(egresos).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}