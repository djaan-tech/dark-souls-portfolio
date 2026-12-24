// Los golpes normales se sintetizan al activar los efectos. El tercero usa una mezcla PCM de 16 bits.
export const sampleRate = 32000;
const tau = 2 * Math.PI;

export function hammerSamples(random = Math.random) {
  const data = new Float32Array(sampleRate * 1.2);
  // Parciales inarmónicos del yunque, con dos modos cercanos para el batido del metal.
  for (const [hz, strength, decay] of [
    [138, .49, .024], [296, .32, .031], [468, .16, .038], [773, .13, .06],
    [1303, .11, .13], [1311, .07, .11], [2076, .118, .105], [2779, .09, .09],
    [3364, .078, .16], [4492, .085, .087], [6290, .068, .04], [7645, .04, .023],
  ]) {
    const damping = Math.exp(-1 / (decay * sampleRate));
    const step = tau * hz / sampleRate;
    let amplitude = strength;
    for (let i = 0; i < data.length; i++) {
      data[i] += amplitude * Math.sin(step * i);
      amplitude *= damping;
    }
  }
  // Ataque seco y primeras reflexiones de las paredes de piedra.
  let body = 0;
  for (let i = 0; i < data.length; i++) {
    const noise = random() * 2 - 1;
    body += .18 * (noise - body);
    const attack = noise * .86 * Math.exp(-i / (sampleRate * .008))
      + body * .8 * Math.exp(-i / (sampleRate * .036));
    const reflection = .13 * (data[i - 991] ?? 0) + .08 * (data[i - 1617] ?? 0);
    data[i] = Math.tanh(data[i] + attack + reflection) * Math.min(1, i / 10, (data.length - 1 - i) / 256);
  }
  return data;
}
