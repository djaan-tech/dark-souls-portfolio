// Limita solo la superficie de dibujo. La posición del puntero, los controles
// y la densidad de la trama siguen usando el tamaño CSS del escenario.
export function rasterSize(width, height, dpr = devicePixelRatio) {
  const ratio = Math.min(dpr, 2, Math.sqrt(1280 * 720 / (width * height)));
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}
