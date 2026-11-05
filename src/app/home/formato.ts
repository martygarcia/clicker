// Abrevia los números grandes (1.5k, 2.3M...) igual en home y en la tienda
export function MostrarGeo(valor: number): string {
  if (valor < 1e3) {
    return valor.toFixed(1);
  } else if (valor >= 1e3 && valor < 1e6) {
    return (Math.floor(valor / 1e2) / 10).toFixed(1) + 'k';
  } else if (valor >= 1e6 && valor < 1e9) {
    return (Math.floor(valor / 1e5) / 10).toFixed(1) + 'M';
  } else if (valor >= 1e9 && valor < 1e12) {
    return (Math.floor(valor / 1e8) / 10).toFixed(1) + 'B';
  } else if (valor >= 1e12 && valor < 1e15) {
    return (Math.floor(valor / 1e11) / 10).toFixed(1) + 'T';
  } else if (valor >= 1e15 && valor < 1e18) {
    return (Math.floor(valor / 1e14) / 10).toFixed(1) + 'Qa';
  } else if (valor >= 1e18 && valor < 1e21) {
    return (Math.floor(valor / 1e17) / 10).toFixed(1) + 'Qi';
  } else if (valor >= 1e21 && valor < 1e24) {
    return (Math.floor(valor / 1e20) / 10).toFixed(1) + 'Sx';
  } else if (valor >= 1e24 && valor < 1e27) {
    return (Math.floor(valor / 1e23) / 10).toFixed(1) + 'Sp';
  } else if (valor >= 1e27 && valor < 1e30) {
    return (Math.floor(valor / 1e26) / 10).toFixed(1) + 'Oc';
  } else if (valor >= 1e30 && valor < 1e33) {
    return (Math.floor(valor / 1e29) / 10).toFixed(1) + 'No';
  } else {
    return (Math.floor(valor / 1e32) / 10).toFixed(1) + 'Dc';
  }
}
