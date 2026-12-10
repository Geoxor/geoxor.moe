import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";

const dir = "public/covers"; // folder containing the originals
const out = path.join(dir, "thumbs");

await mkdir(out, { recursive: true });

for (const file of await readdir(dir)) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue;
  const name = path.parse(file).name;
  await sharp(path.join(dir, file))
    .resize(400, 400, { fit: "cover" })
    .webp({ quality: 80 })
    .toFile(path.join(out, `${name}.webp`));
  console.log("done", name);
}