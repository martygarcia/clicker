import entrenadores from '../../assets/data/entrenadores.json';
import catalogo from '../../assets/data/items.json';

// Las victorias repetidas dan este porcentaje del bonus de la primera
export const FACTOR_REPETIDA = 0.5;

// Bonus por unidad de un objeto, leído del catálogo para que los cambios valgan también en lo ya comprado
export function bonusDe(item: any): number {
  const ref = (catalogo as any).items.find((c: any) => c.name === item.name);
  return ref?.multiplicador ?? item.multiplicador ?? 0;
}

function tieneMedalla(nombre: string): boolean {
  const medallas: any[] = JSON.parse(localStorage.getItem('medallas') ?? '[]');
  return medallas.some((m: any) => (typeof m === 'string' ? m === nombre : m.nombre === nombre));
}

// Veces que has ganado a ese entrenador. Una medalla conseguida antes de contar victorias vale 1
export function cantidadMedalla(nombre: string): number {
  const victorias = JSON.parse(localStorage.getItem('victorias') ?? '{}');
  return Math.max(victorias[nombre] ?? 0, tieneMedalla(nombre) ? 1 : 0);
}

// Suma una victoria contra el entrenador de esa medalla
export function registrarVictoria(nombreMedalla: string) {
  const victorias = JSON.parse(localStorage.getItem('victorias') ?? '{}');
  victorias[nombreMedalla] = cantidadMedalla(nombreMedalla) + 1;
  localStorage.setItem('victorias', JSON.stringify(victorias));
}

// 1 + bonus de cada medalla: la primera victoria da el bonus completo y las repetidas, la mitad
export function multiplicadorMedallas(): number {
  let total = 1;
  for (const e of (entrenadores as any).entrenadores) {
    const veces = cantidadMedalla(e.medalla_nombre);
    if (veces > 0) {
      total += e.multiplicador * (1 + (veces - 1) * FACTOR_REPETIDA);
    }
  }
  return Math.round(total * 100) / 100;
}

// Cada bola suma su multiplicador por cada unidad que tengas (acumulable, como las medallas)
export function multiplicadorBolas(): number {
  const inventario: any[] = JSON.parse(localStorage.getItem('inventario') ?? '[]');
  let total = 0;
  for (const i of inventario) {
    total += bonusDe(i) * (i.cantidad ?? 0);
  }
  return Math.round(total * 100) / 100;
}

// Total de clicks: 1 + bonus de medallas + bonus de bolas
export function multiplicadorTotal(): number {
  return Math.round((multiplicadorMedallas() + multiplicadorBolas()) * 100) / 100;
}
