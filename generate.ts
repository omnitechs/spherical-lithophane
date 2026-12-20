/**
 * Monochrome spherical lithophane bauble: one photograph on a white PLA ball, lit from inside.
 * Three printed parts per bauble, all printed without the photo needing support inside:
 *
 *   top.stl     upper hemisphere, dome up, with a hanger loop at the pole
 *   bottom.stl  lower hemisphere, dome up (it is turned over when assembled)
 *   ring.stl    joining ring; it slides into the plain socket band of both halves
 *
 * The outer surface is a smooth sphere. The photograph is in the wall thickness: dark is thick
 * (0.8 mm light ... 2.8 mm dark by default), so a light inside shows the picture. A plain band
 * around the equator holds the ring; the photo covers a window of the front of the ball.
 *
 *   npx tsx generate.ts --image <photo> --diameter 80 --out <dir>
 *
 * This is geometry for slicing and production review. It is not a physical test result.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

export interface BaubleOptions {
  /** Outer diameter in millimetres. */
  diameter: number;
  /** Wall thickness under the lightest and darkest pixel, millimetres. */
  thinnest: number;
  thickest: number;
  /** Thickness outside the photo window. */
  plain: number;
  /** Height of the plain socket band above each rim, and its chamfer into the photo wall. */
  socketHeight: number;
  socketChamfer: number;
  /** Wall left between the socket and the outside at the top of the band. */
  socketWall: number;
  /** Radial play between ring and socket. */
  ringClearance: number;
  ringWall: number;
  /** Photo window: half-width in longitude and the latitude it reaches, in degrees. */
  windowLongitude: number;
  windowLatitude: number;
  /** Target edge length on the outer surface, millimetres. */
  cell: number;
}

export const defaultBaubleOptions = (diameter: number): BaubleOptions => ({
  diameter,
  thinnest: 0.8,
  thickest: diameter <= 60 ? 2.4 : 2.8,
  plain: 1.6,
  socketHeight: 5,
  socketChamfer: 2.5,
  socketWall: 1.0,
  ringClearance: 0.2,
  ringWall: 1.4,
  windowLongitude: 100,
  windowLatitude: 62,
  cell: 0.45,
});

/** Luminance 0 (black) ... 1 (white) on a grid; sampled bilinearly. */
export interface Picture {
  width: number;
  height: number;
  luminance: Float32Array;
}

export async function loadPicture(file: string, width: number, height: number): Promise<Picture> {
  const { data, info } = await sharp(file)
    .rotate()
    .resize(width, height, { fit: "cover" })
    .greyscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const luminance = new Float32Array(info.width * info.height);
  for (let index = 0; index < luminance.length; index++)
    luminance[index] = data[index * info.channels]! / 255;
  return { width: info.width, height: info.height, luminance };
}

function sample(picture: Picture, u: number, v: number): number {
  const x = Math.min(picture.width - 1, Math.max(0, u * (picture.width - 1)));
  const y = Math.min(picture.height - 1, Math.max(0, v * (picture.height - 1)));
  const x0 = Math.floor(x),
    y0 = Math.floor(y);
  const x1 = Math.min(picture.width - 1, x0 + 1),
    y1 = Math.min(picture.height - 1, y0 + 1);
  const fx = x - x0,
    fy = y - y0;
  const at = (px: number, py: number) => picture.luminance[py * picture.width + px]!;
  return (
    at(x0, y0) * (1 - fx) * (1 - fy) +
    at(x1, y0) * fx * (1 - fy) +
    at(x0, y1) * (1 - fx) * fy +
    at(x1, y1) * fx * fy
  );
}

type Vec = [number, number, number];
class Mesh {
  readonly triangles: number[] = [];
  add(a: Vec, b: Vec, c: Vec) {
    this.triangles.push(...a, ...b, ...c);
  }
  merge(other: Mesh) {
    for (const value of other.triangles) this.triangles.push(value);
  }
  get count() {
    return this.triangles.length / 9;
  }
  stl(): Buffer {
    const buffer = Buffer.alloc(84 + this.count * 50);
    buffer.write("omnitechs lithophane bauble", 0, "ascii"); 
    buffer.writeUInt32LE(this.count, 80);
    for (let t = 0; t < this.count; t++) {
      const v = this.triangles.slice(t * 9, t * 9 + 9);
      const ux = v[3]! - v[0]!,
        uy = v[4]! - v[1]!,
        uz = v[5]! - v[2]!;
      const wx = v[6]! - v[0]!,
        wy = v[7]! - v[1]!,
        wz = v[8]! - v[2]!;
      let nx = uy * wz - uz * wy,
        ny = uz * wx - ux * wz,
        nz = ux * wy - uy * wx;
      const length = Math.hypot(nx, ny, nz) || 1;
      nx /= length;
      ny /= length;
      nz /= length;
      const offset = 84 + t * 50;
      [nx, ny, nz, ...v].forEach((value, index) =>
        buffer.writeFloatLE(value, offset + index * 4),
      );
    }
    return buffer;
  }
}

/**
 * Thickness at a point of the hung ball: latitude and longitude in degrees, longitude 0 facing
 * the viewer. Inside the window the photo sets it; a 6-degree margin fades to the plain wall.
 */
function thickness(options: BaubleOptions, picture: Picture, latitude: number, longitude: number) {
  const u = (longitude + options.windowLongitude) / (2 * options.windowLongitude);
  const v = (options.windowLatitude - latitude) / (2 * options.windowLatitude);
  const fade = 6;
  const inside = Math.min(
    (options.windowLongitude - Math.abs(longitude)) / fade,
    (options.windowLatitude - Math.abs(latitude)) / fade,
  );
  if (inside <= 0) return options.plain;
  const light = Math.pow(sample(picture, u, v), 0.9);
  const photo = options.thinnest + (1 - light) * (options.thickest - options.thinnest);
  const weight = Math.min(1, inside);
  return photo * weight + options.plain * (1 - weight);
}

/** Inner radius of the socket band, constant over its height. */
export function socketRadius(options: BaubleOptions) {
  const radius = options.diameter / 2;
  return Math.sqrt(radius * radius - options.socketHeight ** 2) - options.socketWall;
}

/**
 * One hemisphere, rim on the bed (z = 0), dome up. `upper` is the half that hangs on top;
 * the lower half is printed the same way up and shows the mirrored lower part of the photo.
 */
export function hemisphere(options: BaubleOptions, picture: Picture, upper: boolean): Mesh {
  const radius = options.diameter / 2;
  const columns = Math.ceil((2 * Math.PI * radius) / options.cell / 4) * 4;
  const rows = Math.ceil((Math.PI / 2) * radius / options.cell);
  const socket = socketRadius(options);
  const outer: Vec[][] = [];
  const inner: Vec[][] = [];
  for (let row = 0; row < rows; row++) {
    const theta = (row / rows) * (Math.PI / 2);
    const z = radius * Math.sin(theta);
    const outerRow: Vec[] = [];
    const innerRow: Vec[] = [];
    for (let column = 0; column < columns; column++) {
      const phi = (column / columns) * 2 * Math.PI;
      const cosPhi = Math.cos(phi),
        sinPhi = Math.sin(phi);
      outerRow.push([
        radius * Math.cos(theta) * cosPhi,
        radius * Math.cos(theta) * sinPhi,
        z,
      ]);
      // Hung orientation: longitude 0 faces the viewer at phi = 0; the lower half is turned
      // over about the x axis, so its latitude and longitude change sign.
      let longitude = (phi * 180) / Math.PI;
      if (longitude > 180) longitude -= 360;
      const latitude = ((upper ? 1 : -1) * theta * 180) / Math.PI;
      const wall = thickness(options, picture, latitude, upper ? longitude : -longitude);
      const photoPoint: Vec = [
        (radius - wall) * Math.cos(theta) * cosPhi,
        (radius - wall) * Math.cos(theta) * sinPhi,
        (radius - wall) * Math.sin(theta),
      ];
      const bandPoint: Vec = [socket * cosPhi, socket * sinPhi, z];
      if (z <= options.socketHeight) innerRow.push(bandPoint);
      else if (z < options.socketHeight + options.socketChamfer) {
        const w = (z - options.socketHeight) / options.socketChamfer;
        innerRow.push([
          bandPoint[0] * (1 - w) + photoPoint[0] * w,
          bandPoint[1] * (1 - w) + photoPoint[1] * w,
          bandPoint[2] * (1 - w) + photoPoint[2] * w,
        ]);
      } else innerRow.push(photoPoint);
    }
    outer.push(outerRow);
    inner.push(innerRow);
  }
  const poleWall = thickness(options, picture, upper ? 90 : -90, 0);
  const outerPole: Vec = [0, 0, radius];
  const innerPole: Vec = [0, 0, radius - poleWall];
  const mesh = new Mesh();
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const next = (column + 1) % columns;
      if (row < rows - 1) {
        const [a, b, c, d] = [
          outer[row]![column]!,
          outer[row]![next]!,
          outer[row + 1]![next]!,
          outer[row + 1]![column]!,
        ];
        mesh.add(a, b, c);
        mesh.add(a, c, d);
        const [p, q, r, s] = [
          inner[row]![column]!,
          inner[row]![next]!,
          inner[row + 1]![next]!,
          inner[row + 1]![column]!,
        ];
        mesh.add(p, r, q);
        mesh.add(p, s, r);
      } else {
        mesh.add(outer[row]![column]!, outer[row]![next]!, outerPole);
        mesh.add(inner[row]![column]!, innerPole, inner[row]![next]!);
      }
    }
  // The rim on the bed closes outer to inner.
  for (let column = 0; column < columns; column++) {
    const next = (column + 1) % columns;
    mesh.add(outer[0]![column]!, inner[0]![column]!, inner[0]![next]!);
    mesh.add(outer[0]![column]!, inner[0]![next]!, outer[0]![next]!);
  }
  if (upper) mesh.merge(hangerLoop(radius));
  return mesh;
}

/** A closed ring standing on the pole, sunk into the dome so it prints as one with it. */
function hangerLoop(radius: number): Mesh {
  const major = 4.5,
    minor = 1.6,
    centreZ = radius + major - 1.4;
  const around = 48,
    tube = 16;
  const point = (i: number, j: number): Vec => {
    const a = ((i % around) / around) * 2 * Math.PI,
      b = ((j % tube) / tube) * 2 * Math.PI;
    const r = major + minor * Math.cos(b);
    return [r * Math.cos(a), minor * Math.sin(b), centreZ + r * Math.sin(a)];
  };
  const mesh = new Mesh();
  for (let i = 0; i < around; i++)
    for (let j = 0; j < tube; j++) {
      const a = point(i, j),
        b = point(i + 1, j),
        c = point(i + 1, j + 1),
        d = point(i, j + 1);
      mesh.add(a, c, b);
      mesh.add(a, d, c);
    }
  return mesh;
}

/** The joining ring: a plain tube that fits both sockets. */
export function joiningRing(options: BaubleOptions): Mesh {
  const outerRadius = socketRadius(options) - options.ringClearance;
  const innerRadius = outerRadius - options.ringWall;
  const height = 2 * options.socketHeight - 0.6;
  const segments = 180;
  const ring = (r: number, z: number, k: number): Vec => [
    r * Math.cos(((k % segments) / segments) * 2 * Math.PI),
    r * Math.sin(((k % segments) / segments) * 2 * Math.PI),
    z,
  ];
  const mesh = new Mesh();
  for (let k = 0; k < segments; k++) {
    const n = k + 1;
    mesh.add(ring(outerRadius, 0, k), ring(outerRadius, 0, n), ring(outerRadius, height, n));
    mesh.add(ring(outerRadius, 0, k), ring(outerRadius, height, n), ring(outerRadius, height, k));
    mesh.add(ring(innerRadius, 0, k), ring(innerRadius, height, n), ring(innerRadius, 0, n));
    mesh.add(ring(innerRadius, 0, k), ring(innerRadius, height, k), ring(innerRadius, height, n));
    mesh.add(ring(outerRadius, height, k), ring(outerRadius, height, n), ring(innerRadius, height, n));
    mesh.add(ring(outerRadius, height, k), ring(innerRadius, height, n), ring(innerRadius, height, k));
    mesh.add(ring(outerRadius, 0, k), ring(innerRadius, 0, n), ring(outerRadius, 0, n));
    mesh.add(ring(outerRadius, 0, k), ring(innerRadius, 0, k), ring(innerRadius, 0, n));
  }
  return mesh;
}

/** Geometry facts per size, for the production review. */
export function geometryFacts(options: BaubleOptions) {
  const socket = socketRadius(options);
  const innerDiameterAtRing = 2 * (socket - options.ringClearance - options.ringWall);
  return {
    diameterMm: options.diameter,
    wallMm: { thinnest: options.thinnest, thickest: options.thickest, plain: options.plain },
    photoWindowDegrees: {
      longitude: 2 * options.windowLongitude,
      latitude: 2 * options.windowLatitude,
    },
    ringInnerDiameterMm: Number(innerDiameterAtRing.toFixed(1)),
    hangerLoop: { innerDiameterMm: 2 * (4.5 - 1.6), barMm: 3.2 },
  };
}

if (process.argv[1] && path.basename(process.argv[1]).startsWith("generate")) {
  const argument = (name: string) => {
    const index = process.argv.indexOf(name);
    return index === -1 ? undefined : process.argv[index + 1];
  };
  const image = argument("--image");
  const out = argument("--out");
  const diameter = Number(argument("--diameter") ?? "80");
  if (!image || !out || !(diameter >= 50 && diameter <= 120))
    throw new Error("Use --image <photo> --diameter <50-120> --out <dir>");
  const options = defaultBaubleOptions(diameter);
  const picture = await loadPicture(image, 1200, 900);
  mkdirSync(out, { recursive: true });
  const parts = {
    "top.stl": hemisphere(options, picture, true),
    "bottom.stl": hemisphere(options, picture, false),
    "ring.stl": joiningRing(options),
  };
  for (const [name, mesh] of Object.entries(parts)) writeFileSync(path.join(out, name), mesh.stl());
  writeFileSync(
    path.join(out, "geometry.json"),
    JSON.stringify(
      {
        ...geometryFacts(options),
        triangles: Object.fromEntries(Object.entries(parts).map(([n, m]) => [n, m.count])),
      },
      null,
      2,
    ) + "\n",
  );
  console.log(out, Object.entries(parts).map(([n, m]) => `${n}:${m.count}`).join(" "));
}
