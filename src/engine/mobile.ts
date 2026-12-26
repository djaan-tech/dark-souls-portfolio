// El lado corto identifica el teléfono también al girarlo. Una ventana
// estrecha con ratón conserva el reloj y los controles de escritorio.
export const phoneQuery =
  "(pointer: coarse) and (hover: none) and (max-width: 64rem) and ((max-width: 37.5rem) or (max-height: 37.5rem))";

export function mobileFrames() {
  const interval = 1000 / 30;
  let deadline = 0;
  let cost = 0;
  let samples = 0;
  let target = 0.75;
  let density = target;

  function ready(now: number, busy: boolean) {
    if (busy) {
      deadline = 0;
      return true;
    }
    if (now + 1 < deadline) return false;
    // Acumular desde la fecha prevista evita caer a 20 fps por redondeo.
    deadline =
      now - deadline >= interval ? now + interval : deadline + interval;
    return true;
  }

  function record(ms: number) {
    // Solo se adapta la cantidad de motas decorativas. Ignorar picos
    // aislados y dejar margen para componer el lienzo y los controles.
    cost += Math.min(ms, 50);
    if (++samples === 45) {
      const mean = cost / samples;
      if (mean > 18) target = 0.5;
      else if (mean < 11) target = 0.75;
      cost = samples = 0;
    }
    density +=
      Math.sign(target - density) * Math.min(0.005, Math.abs(target - density));
  }

  return {
    ready,
    record,
    get density() {
      return density;
    },
  };
}
