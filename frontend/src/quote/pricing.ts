import type { PriceList } from '../api';
import { areaSqIn, finishedEdgeInches, outline } from './geometry';
import type { Design } from './types';

export interface QuoteLine {
  label: string;
  qty: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface Quote {
  sqft: number;
  edgeFeet: number;
  lines: QuoteLine[];
  total: number;
}

/** Turns a design into an itemized quote, using the shop's price list from the API. */
export function priceDesign(d: Design, prices: PriceList): Quote {
  const points = outline(d);
  const sqft = Math.ceil(areaSqIn(points) / 144); // shops bill whole sq ft
  const edgeFeet = Math.ceil(finishedEdgeInches(d, points) / 12);

  const materialRate = prices.materials.find((m) => m.name === d.material)?.rate ?? prices.materials[0]?.rate ?? 0;
  const edgeRate = prices.edges.find((e) => e.name === d.edge)?.rate ?? 0;

  const lines: QuoteLine[] = [
    { label: `${d.material}, installed`, qty: sqft, unit: 'sq ft', rate: materialRate, amount: sqft * materialRate },
    { label: `${d.edge} edge (exposed edges only)`, qty: edgeFeet, unit: 'lin ft', rate: edgeRate, amount: edgeFeet * edgeRate },
  ];
  if (d.sinks > 0) {
    lines.push({ label: 'Sink cutout', qty: d.sinks, unit: 'ea', rate: prices.sinkCutout, amount: d.sinks * prices.sinkCutout });
  }
  if (d.roundedCorners > 0) {
    lines.push({ label: 'Rounded corner', qty: d.roundedCorners, unit: 'ea', rate: prices.roundedCorner, amount: d.roundedCorners * prices.roundedCorner });
  }

  return { sqft, edgeFeet, lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}