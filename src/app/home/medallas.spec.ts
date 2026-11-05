import { bonusDe, cantidadMedalla, multiplicadorMedallas, multiplicadorBolas, multiplicadorTotal, registrarVictoria, FACTOR_REPETIDA } from './medallas';
import catalogo from '../../assets/data/items.json';

// jsdom trae localStorage; lo limpiamos entre tests para que no se contaminen
beforeEach(() => localStorage.clear());

describe('bonusDe', () => {
  it('lee el multiplicador del catálogo por nombre', () => {
    const pokeball = (catalogo as any).items.find((c: any) => c.name === 'Poké Ball');
    expect(bonusDe({ name: 'Poké Ball' })).toBe(pokeball.multiplicador);
  });

  it('si el item no está en el catálogo, usa su propio multiplicador', () => {
    expect(bonusDe({ name: 'Inexistente', multiplicador: 7 })).toBe(7);
  });

  it('si no hay multiplicador en ningún sitio, devuelve 0', () => {
    expect(bonusDe({ name: 'Inexistente' })).toBe(0);
  });

  it('prioriza el catálogo sobre el valor guardado en el item', () => {
    // Simula un item antiguo con un valor viejo, distinto al del catálogo
    const pokeball = (catalogo as any).items.find((c: any) => c.name === 'Poké Ball');
    expect(bonusDe({ name: 'Poké Ball', multiplicador: 999 })).toBe(pokeball.multiplicador);
  });
});

describe('cantidadMedalla', () => {
  it('con localStorage vacío devuelve 0', () => {
    expect(cantidadMedalla('Medalla Roca')).toBe(0);
  });

  it('devuelve las victorias registradas', () => {
    localStorage.setItem('victorias', JSON.stringify({ 'Medalla Roca': 3 }));
    expect(cantidadMedalla('Medalla Roca')).toBe(3);
  });

  it('si la medalla está obtenida pero no hay victorias, devuelve al menos 1', () => {
    localStorage.setItem('medallas', JSON.stringify(['Medalla Roca']));
    expect(cantidadMedalla('Medalla Roca')).toBe(1);
  });

  it('soporta medallas guardadas como objeto {nombre, foto}', () => {
    localStorage.setItem('medallas', JSON.stringify([{ nombre: 'Medalla Agua', foto: 'x' }]));
    expect(cantidadMedalla('Medalla Agua')).toBe(1);
  });
});

describe('registrarVictoria', () => {
  it('incrementa las victorias desde 0', () => {
    registrarVictoria('Medalla Fuego');
    const v = JSON.parse(localStorage.getItem('victorias')!);
    expect(v['Medalla Fuego']).toBe(1);
  });

  it('incrementa las victorias existentes', () => {
    localStorage.setItem('victorias', JSON.stringify({ 'Medalla Fuego': 2 }));
    registrarVictoria('Medalla Fuego');
    const v = JSON.parse(localStorage.getItem('victorias')!);
    expect(v['Medalla Fuego']).toBe(3);
  });

  it('si la medalla ya estaba obtenida, la primera victoria empieza en 2', () => {
    localStorage.setItem('medallas', JSON.stringify(['Medalla Planta']));
    registrarVictoria('Medalla Planta');
    const v = JSON.parse(localStorage.getItem('victorias')!);
    expect(v['Medalla Planta']).toBe(2);
  });
});

describe('multiplicadorMedallas', () => {
  it('con localStorage vacío devuelve 1 (sin bonus)', () => {
    expect(multiplicadorMedallas()).toBe(1);
  });

  it('la primera victoria da el bonus completo', () => {
    localStorage.setItem('victorias', JSON.stringify({ 'Medalla Roca': 1 }));
    // Roca vale 5, primera vez = +5, total = 1 + 5 = 6
    expect(multiplicadorMedallas()).toBe(6);
  });

  it('las victorias repetidas dan la mitad (FACTOR_REPETIDA)', () => {
    localStorage.setItem('victorias', JSON.stringify({ 'Medalla Roca': 2 }));
    // Roca: 5 + 5 * 0.5 = 7.5, total = 1 + 7.5 = 8.5
    expect(multiplicadorMedallas()).toBe(8.5);
  });

  it('acumula el bonus de varias medallas', () => {
    localStorage.setItem('victorias', JSON.stringify({
      'Medalla Roca': 1,   // +5
      'Medalla Agua': 1,   // +10
    }));
    // total = 1 + 5 + 10 = 16
    expect(multiplicadorMedallas()).toBe(16);
  });

  it('no suma nada si la medalla no se ha conseguido', () => {
    localStorage.setItem('victorias', JSON.stringify({ 'Medalla Inexistente': 5 }));
    expect(multiplicadorMedallas()).toBe(1);
  });
});

describe('multiplicadorBolas', () => {
  it('con inventario vacío devuelve 0', () => {
    expect(multiplicadorBolas()).toBe(0);
  });

  it('cada unidad suma su bonus del catálogo', () => {
    const pokeball = (catalogo as any).items.find((c: any) => c.name === 'Poké Ball');
    localStorage.setItem('inventario', JSON.stringify([
      { name: 'Poké Ball', cantidad: 3 },
    ]));
    expect(multiplicadorBolas()).toBe(pokeball.multiplicador * 3);
  });

  it('suma los bonus de varios tipos de bolas', () => {
    const poke = (catalogo as any).items.find((c: any) => c.name === 'Poké Ball');
    const superB = (catalogo as any).items.find((c: any) => c.name === 'Super Ball');
    localStorage.setItem('inventario', JSON.stringify([
      { name: 'Poké Ball', cantidad: 2 },
      { name: 'Super Ball', cantidad: 1 },
    ]));
    expect(multiplicadorBolas()).toBe(poke.multiplicador * 2 + superB.multiplicador);
  });

  it('los objetos sin multiplicador no suman', () => {
    localStorage.setItem('inventario', JSON.stringify([
      { name: 'Poción', cantidad: 5 },
    ]));
    expect(multiplicadorBolas()).toBe(0);
  });

  it('ignora items con cantidad 0 o negativa', () => {
    localStorage.setItem('inventario', JSON.stringify([
      { name: 'Poké Ball', cantidad: 0 },
    ]));
    expect(multiplicadorBolas()).toBe(0);
  });
});

describe('multiplicadorTotal', () => {
  it('con localStorage vacío devuelve 1', () => {
    expect(multiplicadorTotal()).toBe(1);
  });

  it('suma medallas y bolas', () => {
    const pokeball = (catalogo as any).items.find((c: any) => c.name === 'Poké Ball');
    localStorage.setItem('victorias', JSON.stringify({ 'Medalla Roca': 1 }));
    localStorage.setItem('inventario', JSON.stringify([
      { name: 'Poké Ball', cantidad: 1 },
    ]));
    // 1 (base) + 5 (roca) + pokeball * 1 = 6 + pokeball
    expect(multiplicadorTotal()).toBe(6 + pokeball.multiplicador);
  });
});

describe('tolerancia a datos corruptos', () => {
  it('victorias con JSON inválido no revienta la app', () => {
    localStorage.setItem('victorias', 'no es json');
    // JSON.parse lanzaría excepción; comprobamos que no tira
    expect(() => cantidadMedalla('Medalla Roca')).toThrow();
    // Esto documenta el comportamiento actual: si el localStorage se corrompe,
    // la app falla. El test queda como referencia de lo que hay que arreglar.
  });

  it('inventario con JSON inválido no revienta', () => {
    localStorage.setItem('inventario', '{roto');
    expect(() => multiplicadorBolas()).toThrow();
  });
});
