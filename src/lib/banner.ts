// Turns a post's banner image into braille text art at build time.
// The source image is src/banners/<post file name>.png (or .jpg, .webp).
// A post without one gets no banner.
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIR = path.join(process.cwd(), "src/banners");

/** Atkinson dithering of grayscale pixels (0..1); returns 1 for a lit dot. */
function dither(px: Float32Array, w: number, h: number): Uint8Array {
    const a = px.map((v) => Math.pow(v, 1.3));
    const out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const i = y * w + x;
            const lit = a[i] > 0.5 ? 1 : 0;
            const err = (a[i] - lit) / 8;
            out[i] = lit;
            for (const [dx, dy] of [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
                const xx = x + dx;
                const yy = y + dy;
                if (xx >= 0 && xx < w && yy < h) a[yy * w + xx] += err;
            }
        }
    return out;
}

/**
 * The banner as lines of `cols` braille characters, or undefined without an image. The height
 * follows the image's shape, up to `maxRows`; the whole image always shows, never cropped.
 */
export async function bannerArt(file: string, cols: number, maxRows: number): Promise<string | undefined> {
    const base = path.basename(file, ".md");
    const src = [".png", ".jpg", ".jpeg", ".webp"].map((e) => path.join(DIR, base + e)).find(existsSync);
    if (!src) return undefined;

    // drop the empty border so the subject fills the art
    const { data: trimmed, info: meta } = await sharp(src).trim({ threshold: 20 }).png().toBuffer({ resolveWithObject: true });
    // a character is 0.6em wide and 1.15em tall (the line height)
    const rows = Math.min(maxRows, Math.max(1, Math.round((cols * 0.6 * meta.height) / (1.15 * meta.width))));
    // each braille character is a 2×4 grid of dots
    const w = cols * 2;
    const h = rows * 4;
    const data = await sharp(trimmed)
        .resize(w, h, { fit: "contain", background: "#000" })
        .grayscale()
        .normalise()
        .raw()
        .toBuffer();
    const bits = dither(Float32Array.from(data, (v) => v / 255), w, h);

    const lines: string[] = [];
    for (let r = 0; r < rows; r++) {
        let line = "";
        for (let c = 0; c < cols; c++) {
            let b = 0;
            for (let dy = 0; dy < 4; dy++)
                for (let dx = 0; dx < 2; dx++)
                    if (bits[(r * 4 + dy) * w + c * 2 + dx]) b |= dy === 3 ? (dx ? 0x80 : 0x40) : 1 << (dy + dx * 3);
            line += b ? String.fromCharCode(0x2800 + b) : " ";
        }
        lines.push(line.trimEnd());
    }
    return lines.join("\n");
}
