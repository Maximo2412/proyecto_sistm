export type RolCodigo = 'directivos' | 'cooperadora' | 'panolero' | 'septimo';

export interface SesionUsuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolCodigo;
  rolNombre: string;
}

const PERMISOS_POR_ROL: Record<RolCodigo, string[]> = {
  directivos: ['economia', 'aulas', 'equipos'], // Control total institucional
  cooperadora: ['economia'],                    // Gastos, ingresos y precios
  panolero: ['equipos'],                        // Nets, PCs y componentes electrónicos
  septimo: ['equipos'],                         // Nombrado, QR y guardado de componentes
};

export function tienePermiso(rol: RolCodigo | undefined, modulo: 'economia' | 'equipos' | 'aulas'): boolean {
  if (!rol) return false;
  return PERMISOS_POR_ROL[rol]?.includes(modulo) ?? false;
}