import sharp from "sharp";
// Bake the original procedural stone once, outside the rendering thread.
let seed = 491;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const data = { data: new Uint8ClampedArray(1024 * 1024 * 4) };
const table = Float32Array.from({ length: 65536 }, () => rand() - 0.5);
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    k = i + 256 * j + 32768;
  return (
    (table[k & 65535] * (1 - u) + table[(k + 1) & 65535] * u) * (1 - v) +
    (table[(k + 256) & 65535] * (1 - u) + table[(k + 257) & 65535] * u) * v
  );
}
for (let i = 0; i < 1048576; i++) {
  const x = (i % 1024) / 230,
    y = (i >> 10) / 230;
  let n = 0;
  for (let f = 1; f < 512; f *= 2) n += noise(x * f, y * f) / f ** 0.89;
  const a = Math.abs(Math.sin(x * 2.1 + y * 3 + n * 3.1)),
    b = Math.abs(Math.sin(x * 5 - y * 2 + n * 4));
  data.data.fill(
    14 +
      13 * n +
      rand() * 8 +
      (95 * Math.exp(-a * 70) +
        20 * Math.exp(-a * 8) +
        52 * Math.exp(-b * 105)) *
        (0.65 + n),
    4 * i,
    4 * i + 3,
  );
  data.data[i * 4 + 3] = 255;
}
await sharp(Buffer.from(data.data), {
  raw: { width: 1024, height: 1024, channels: 4 },
})
  .webp({ quality: 94 })
  .toFile("public/marble.webp");
