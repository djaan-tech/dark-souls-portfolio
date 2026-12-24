// Los golpes normales se sintetizan al activar los efectos. El tercero usa una mezcla PCM de 16 bits.
export const sampleRate = 32000;
const tau = 2 * Math.PI;

export function hammerSamples(random = Math.random) {
  const data = new Float32Array(sampleRate * 1.2);
  // Parciales inarmónicos del yunque, con dos modos cercanos para el batido del metal.
  for (const [hz, strength, decay] of [
    [138, 0.49, 0.024],
    [296, 0.32, 0.031],
    [468, 0.16, 0.038],
    [773, 0.13, 0.06],
    [1303, 0.11, 0.13],
    [1311, 0.07, 0.11],
    [2076, 0.118, 0.105],
    [2779, 0.09, 0.09],
    [3364, 0.078, 0.16],
    [4492, 0.085, 0.087],
    [6290, 0.068, 0.04],
    [7645, 0.04, 0.023],
  ]) {
    const damping = Math.exp(-1 / (decay * sampleRate));
    const step = (tau * hz) / sampleRate;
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
    body += 0.18 * (noise - body);
    const attack =
      noise * 0.86 * Math.exp(-i / (sampleRate * 0.008)) +
      body * 0.8 * Math.exp(-i / (sampleRate * 0.036));
    const reflection =
      0.13 * (data[i - 991] ?? 0) + 0.08 * (data[i - 1617] ?? 0);
    data[i] =
      Math.tanh(data[i] + attack + reflection) *
      Math.min(1, i / 10, (data.length - 1 - i) / 256);
  }
  return data;
}
