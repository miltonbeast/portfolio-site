import type { Project } from './lib';

/**
 * Build time layout for the exploded layer diagram (src/components/ExplodedDiagram.astro).
 *
 * Every layer is a plate on a shared grid, drawn in true isometric projection
 * (30 degrees). Items sit on grid cells, so an item in column 2 on one layer sits
 * directly above column 2 on the layer below, and a connector between them is a
 * vertical line. All coordinates here are SVG user units.
 */

export type Diagram = NonNullable<Project['data']['diagram']>;

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

export const GEOMETRY = {
  cellW: 124, // grid cell along the x axis (runs down and right on screen)
  cellD: 104, // grid cell along the y axis (runs down and left on screen)
  tile: 62, // item footprint
  tileH: 16, // item height above its plate
  plateT: 10, // plate thickness
  gap: 160, // height between plates when exploded
  stackGap: 26, // height between plates when stacked, before the diagram explodes
  lift: 160, // how far the layers above the selected one lift away
  narrowGap: 118, // tighter spacing for phones, where the diagram is width bound
  narrowLift: 80,
  pad: 28,
} as const;

/** Isometric projection: plan position (x, y) at height z to a screen point. */
function iso(x: number, y: number, z: number): [number, number] {
  return [(x - y) * COS, (x + y) * SIN - z];
}

function points(list: [number, number][]): string {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Rough text width for the viewBox and label backgrounds (14px system font, semibold). */
function textWidth(text: string, size = 14): number {
  return text.length * size * 0.56;
}

export interface LayoutItem {
  id: string;
  label: string;
  detail: string;
  top: string;
  left: string;
  right: string;
  labelX: number;
  labelY: number;
  labelW: number;
  /** Plan position, used to find where a connector meets the plate above. */
  plan: [number, number];
}

export interface LayoutLayer {
  id: string;
  /** 0 is the base layer. Layers are drawn from the base up. */
  index: number;
  /** 1 is the top layer, matching the reading order of the steps. */
  number: number;
  name: string;
  role: string;
  plain: string;
  technical: string;
  top: string;
  left: string;
  right: string;
  badge: [number, number];
  items: LayoutItem[];
}

export interface LayoutLink {
  from: string;
  to: string;
  label: string;
  /** Layer index (from the base) of the lower and upper ends. */
  lower: number;
  upper: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Layout {
  viewBox: string;
  /** For narrow screens, which use narrowGap and narrowLift. */
  viewBoxNarrow: string;
  /** Layers from the base up, in drawing order. */
  layers: LayoutLayer[];
  /** Links grouped by the layer index they start from, so each is drawn just above it. */
  linksByLayer: LayoutLink[][];
  links: LayoutLink[];
}

export function layoutDiagram(diagram: Diagram): Layout {
  const g = GEOMETRY;
  const topFirst = diagram.layers;
  const count = topFirst.length;

  // Grid size: at least three columns, more if an author asks for them.
  const explicitRows = topFirst.flatMap((l) => l.items.map((i) => i.row ?? 1));
  const rows = Math.max(1, ...explicitRows);
  const cols = Math.max(
    3,
    ...topFirst.flatMap((l) => l.items.map((i) => i.col ?? 1)),
    ...topFirst.map((l) => Math.ceil(l.items.length / rows)),
  );
  const W = cols * g.cellW;
  const D = rows * g.cellD;

  const itemIndex = new Map<string, { layer: number; plan: [number, number]; start: [number, number] }>();
  // Screen points each layer can reach, by layer index from the base.
  const extentsByLayer: [number, number][][] = topFirst.map(() => []);

  const layers: LayoutLayer[] = topFirst
    .map((layer, i) => ({ layer, index: count - 1 - i, number: i + 1 }))
    .reverse()
    .map(({ layer, index, number }) => {
      const z = index * g.gap;
      const extents = extentsByLayer[index];

      // Place items: explicit cells first, then fill the free cells row by row.
      const taken = new Set(layer.items.filter((it) => it.col && it.row).map((it) => `${it.col},${it.row}`));
      const free: [number, number][] = [];
      for (let r = 1; r <= rows; r++) for (let c = 1; c <= cols; c++) if (!taken.has(`${c},${r}`)) free.push([c, r]);
      const placed = layer.items.map((item) => {
        if (item.col && item.row) return { item, col: item.col, row: item.row };
        const wantRow = item.row;
        const slot = free.findIndex(([c, r]) => (item.col ? c === item.col : true) && (wantRow ? r === wantRow : true));
        const [col, row] = free.splice(slot === -1 ? 0 : slot, 1)[0] ?? [1, 1];
        return { item, col, row };
      });

      const items: LayoutItem[] = placed.map(({ item, col, row }) => {
        const cx = (col - 0.5) * g.cellW;
        const cy = (row - 0.5) * g.cellD;
        const h = g.tile / 2;
        const zt = z + g.tileH;
        const [ax, ay] = iso(cx, cy, zt);
        // The label sits on the item like a sticker, which keeps it clear of the plate above.
        const labelW = textWidth(item.label) + 16;
        const labelY = ay + 5;
        itemIndex.set(item.id, { layer: index, plan: [cx, cy], start: [ax, labelY - 15] });
        extents.push([ax - labelW / 2, labelY - 15]);
        extents.push([ax + labelW / 2, labelY + 7]);
        return {
          id: item.id,
          label: item.label,
          detail: item.detail,
          top: points([iso(cx - h, cy - h, zt), iso(cx + h, cy - h, zt), iso(cx + h, cy + h, zt), iso(cx - h, cy + h, zt)]),
          right: points([iso(cx + h, cy - h, zt), iso(cx + h, cy + h, zt), iso(cx + h, cy + h, z), iso(cx + h, cy - h, z)]),
          left: points([iso(cx - h, cy + h, zt), iso(cx + h, cy + h, zt), iso(cx + h, cy + h, z), iso(cx - h, cy + h, z)]),
          labelX: ax,
          labelY,
          labelW,
          plan: [cx, cy],
        };
      });

      const corners = [iso(0, 0, z), iso(W, 0, z), iso(W, D, z), iso(0, D, z)];
      extents.push(...corners, iso(W, D, z - g.plateT), iso(0, D, z - g.plateT));
      const [bx, by] = iso(0, D, z);
      return {
        id: layer.id,
        index,
        number,
        name: layer.name,
        role: layer.role,
        plain: layer.plain,
        technical: layer.technical,
        top: points(corners),
        right: points([iso(W, 0, z), iso(W, D, z), iso(W, D, z - g.plateT), iso(W, 0, z - g.plateT)]),
        left: points([iso(0, D, z), iso(W, D, z), iso(W, D, z - g.plateT), iso(0, D, z - g.plateT)]),
        badge: [bx - 20, by] as [number, number],
        items,
      };
    });

  // Connectors run from the top of the lower item's label to the underside of the
  // plate above it, at the upper item's plan position.
  const links: LayoutLink[] = diagram.links.map((link) => {
    let a = itemIndex.get(link.from)!;
    let b = itemIndex.get(link.to)!;
    let from = link.from;
    let to = link.to;
    if (a.layer > b.layer) {
      [a, b] = [b, a];
      [from, to] = [to, from];
    }
    const [x1, y1] = a.start;
    const [x2, y2] = iso(b.plan[0], b.plan[1], b.layer * g.gap - g.plateT);
    return { from, to, label: link.label, lower: a.layer, upper: b.layer, x1, y1, x2, y2 };
  });
  const linksByLayer: LayoutLink[][] = layers.map(() => []);
  for (const link of links) linksByLayer[link.lower].push(link);

  // A viewBox that covers every state: stacked, exploded and any layer lifted.
  // `spacing` is the height between plates and `lift` how far layers move apart.
  function box(spacing: number, lift: number): string {
    const pts = extentsByLayer.flatMap((list, i) => list.map(([x, y]) => [x, y + i * (g.gap - spacing)]));
    const xs = pts.map(([x]) => x);
    const ys = pts.map(([, y]) => y);
    const minX = Math.min(...xs, iso(0, D, 0)[0] - 34) - g.pad;
    const maxX = Math.max(...xs) + g.pad;
    const minY = Math.min(...ys) - lift / 2 - g.pad;
    const maxY = Math.max(...ys) + lift / 2 + g.pad;
    return [minX, minY, maxX - minX, maxY - minY].map((n) => n.toFixed(1)).join(' ');
  }

  return {
    viewBox: box(g.gap, g.lift),
    viewBoxNarrow: box(g.narrowGap, g.narrowLift),
    layers,
    linksByLayer,
    links,
  };
}
