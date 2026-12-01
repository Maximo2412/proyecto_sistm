'use client';

interface Props {
  ingresos: number;
  egresos: number;
  saldo: number;
}

export default function GraficoTransparencia({ ingresos, egresos, saldo }: Props) {
  const disponible = Math.max(saldo, 0);
  const totalFondos = disponible + egresos;

  const pctDisponible = totalFondos > 0 ? (disponible / totalFondos) * 100 : 100;
  const pctEgresos = totalFondos > 0 ? (egresos / totalFondos) * 100 : 0;

  const radio = 54;
  const circunferencia = 2 * Math.PI * radio;
  const arcoDisponible = (pctDisponible / 100) * circunferencia;
  const arcoEgresos = (pctEgresos / 100) * circunferencia;

  return (
    <div className="card bg-body-tertiary border shadow-sm mb-4">
      <div className="card-header bg-body-secondary py-3">
        <h5 className="mb-0 fw-bold">Distribución Estadística de Fondos</h5>
      </div>
      <div className="card-body">
        <div className="row align-items-center g-4">
          <div className="col-12 col-md-4 d-flex justify-content-center">
            <div className="position-relative" style={{ width: '160px', height: '160px' }}>
              <svg viewBox="0 0 140 140" className="w-100 h-100" style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx="70"
                  cy="70"
                  r={radio}
                  fill="transparent"
                  stroke="#343a40"
                  strokeWidth="16"
                />
                {totalFondos > 0 && (
                  <>
                    <circle
                      cx="70"
                      cy="70"
                      r={radio}
                      fill="transparent"
                      stroke="#198754"
                      strokeWidth="16"
                      strokeDasharray={`${arcoDisponible} ${circunferencia}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radio}
                      fill="transparent"
                      stroke="#dc3545"
                      strokeWidth="16"
                      strokeDasharray={`${arcoEgresos} ${circunferencia}`}
                      strokeDashoffset={-arcoDisponible}
                    />
                  </>
                )}
              </svg>
              <div className="position-absolute top-50 start-50 translate-middle text-center">
                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>
                  Disponible
                </small>
                <span className={`fw-bold small ${saldo >= 0 ? 'text-success' : 'text-danger'}`}>
                  ${saldo.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-8">
            <div className="d-flex flex-column gap-3">
              <div className="p-3 rounded border bg-body">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-semibold d-flex align-items-center gap-2">
                    <span className="rounded-circle d-inline-block" style={{ width: '12px', height: '12px', backgroundColor: '#198754' }} />
                    Fondos Disponibles (Presupuesto + Ingresos − Egresos)
                  </span>
                  <span className="badge bg-success">{pctDisponible.toFixed(1)}%</span>
                </div>
                <div className="fs-5 fw-bold text-success">
                  ${disponible.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="p-3 rounded border bg-body">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-semibold d-flex align-items-center gap-2">
                    <span className="rounded-circle d-inline-block" style={{ width: '12px', height: '12px', backgroundColor: '#dc3545' }} />
                    Total Ejecutado / Egresos
                  </span>
                  <span className="badge bg-danger">{pctEgresos.toFixed(1)}%</span>
                </div>
                <div className="fs-5 fw-bold text-danger">
                  -${egresos.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}