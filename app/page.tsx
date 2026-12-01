import Link from 'next/link';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function getResumenGeneral() {
  try {
    const saldos: any = await db`SELECT * FROM vista_saldo_actual`;
    const presupuestos: any = await db`
      SELECT monto_asignado FROM presupuesto_institucional WHERE id = 1
    `;
    const totalMovs: any = await db`
      SELECT COUNT(*)::int AS total FROM movimientos_economicos
    `;

    const balance = saldos[0] || { total_ingresos: 0, total_egresos: 0, saldo: 0 };
    const montoPresupuesto = Number(presupuestos[0]?.monto_asignado) || 5000000;
    const saldoDisponibleReal =
      montoPresupuesto + Number(balance.total_ingresos || 0) - Number(balance.total_egresos || 0);

    return {
      saldo: saldoDisponibleReal,
      ingresos: Number(balance.total_ingresos || 0),
      egresos: Number(balance.total_egresos || 0),
      cantidadMovimientos: totalMovs[0]?.total || 0,
    };
  } catch (error) {
    console.error('Error al cargar resumen general:', error);
    return { saldo: 5000000, ingresos: 0, egresos: 0, cantidadMovimientos: 0 };
  }
}

export default async function PortalPrincipal() {
  const resumen = await getResumenGeneral();

  const modulos = [
    {
      titulo: 'Tesorería y Gastos',
      descripcion: 'Registrar ingresos, egresos, editar movimientos y auditar el saldo de cooperadora.',
      ruta: '/economia',
      badge: `${resumen.cantidadMovimientos} movimientos`,
      color: 'primary',
    },
    {
      titulo: 'Transparencia Pública',
      descripcion: 'Consulta abierta del estado financiero, ingresos totales y gastos del establecimiento.',
      ruta: '/transparencia',
      badge: 'Acceso público',
      color: 'success',
    },
    {
      titulo: 'Computadoras y Netbooks',
      descripcion: 'Estado funcional de netbooks, PCs de laboratorio, hardware e historial de mantenimiento.',
      ruta: '/equipos',
      badge: 'Inventario técnico',
      color: 'info',
    },
    {
      titulo: 'Relevamiento de Aulas',
      descripcion: 'Control de mobiliario, iluminación, instalación eléctrica, proyectores y conectividad.',
      ruta: '/aulas',
      badge: 'Infraestructura',
      color: 'warning',
    },
  ];

  return (
    <main className="container py-4">
      <div className="p-4 mb-4 bg-body-tertiary rounded-3 border shadow-sm">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <h1 className="h2 fw-bold text-primary mb-1">
              Sistema de Gestión — E.E.S.T. N.° 8 «Almafuerte»
            </h1>
            <p className="text-muted mb-0">
              Seleccioná un módulo para consultar o cargar información institucional en la base de datos en la nube.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
            <span className="text-muted d-block small">Saldo Disponible en Tesorería</span>
            <span className={`fs-3 fw-bold ${resumen.saldo >= 0 ? 'text-success' : 'text-danger'}`}>
              ${resumen.saldo.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {modulos.map((mod) => (
          <div key={mod.ruta} className="col-12 col-md-6">
            <div className="card h-100 bg-body-tertiary border shadow-sm">
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="card-title fw-bold mb-0">{mod.titulo}</h5>
                    <span className={`badge bg-${mod.color}`}>{mod.badge}</span>
                  </div>
                  <p className="card-text text-muted small">{mod.descripcion}</p>
                </div>
                <div className="mt-3">
                  <Link href={mod.ruta} className={`btn btn-outline-${mod.color} w-100 fw-semibold`}>
                    Ingresar al módulo →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}