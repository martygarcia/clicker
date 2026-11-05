import { MostrarGeo } from './formato';

describe('MostrarGeo', () => {
  it('valores pequeños (< 1000) se muestran con un decimal', () => {
    expect(MostrarGeo(0)).toBe('0.0');
    expect(MostrarGeo(1)).toBe('1.0');
    expect(MostrarGeo(999)).toBe('999.0');
  });

  it('miles se abrevian con k', () => {
    expect(MostrarGeo(1000)).toBe('1.0k');
    expect(MostrarGeo(1500)).toBe('1.5k');
    expect(MostrarGeo(999999)).toBe('999.9k');
  });

  it('millones se abrevian con M', () => {
    expect(MostrarGeo(1_000_000)).toBe('1.0M');
    expect(MostrarGeo(999_247_366.2)).toBe('999.2M');
  });

  it('miles de millones se abrevian con B', () => {
    expect(MostrarGeo(1_000_000_000)).toBe('1.0B');
    expect(MostrarGeo(2_500_000_000)).toBe('2.5B');
  });

  it('billones (T) se abrevian correctamente', () => {
    expect(MostrarGeo(1_000_000_000_000)).toBe('1.0T');
  });

  it('valores muy grandes siguen la escala (Qa, Qi, Sx, Sp, Oc, No, Dc)', () => {
    expect(MostrarGeo(1e15)).toBe('1.0Qa');
    expect(MostrarGeo(1e18)).toBe('1.0Qi');
    expect(MostrarGeo(1e21)).toBe('1.0Sx');
    expect(MostrarGeo(1e24)).toBe('1.0Sp');
    expect(MostrarGeo(1e27)).toBe('1.0Oc');
    expect(MostrarGeo(1e30)).toBe('1.0No');
    expect(MostrarGeo(1e33)).toBe('1.0Dc');
  });

  it('números negativos se muestran como tales (sin abreviar si son pequeños)', () => {
    expect(MostrarGeo(-100)).toBe('-100.0');
  });
});
