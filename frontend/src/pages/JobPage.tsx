import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { getJob, getPriceList, type Job, type PriceList } from '../api';
import { CounterDrawing } from '../components/CounterDrawing';
import { outline } from '../quote/geometry';
import { priceDesign } from '../quote/pricing';
import { defaultDesign, type Design } from '../quote/types';

const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({ queryKey: ['jobs', id], queryFn: () => getJob(id) });
  const { data: prices, error: pricesError } = useQuery({ queryKey: ['price-list'], queryFn: getPriceList });

  if (error || pricesError) return <p className="errors">{(error ?? pricesError)!.message}</p>;
  if (!job || !prices) return <p>Loading…</p>;
  return <JobEditor job={job} prices={prices} />;
}

function JobEditor({ job, prices }: { job: Job; prices: PriceList }) {
  const [design, setDesign] = useState<Design>(() =>
    defaultDesign(job.material || prices.materials[0]?.name, prices.edges[0]?.name ?? ''),
  );
  const update = (patch: Partial<Design>) => setDesign({ ...design, ...patch });

  const points = outline(design);
  const quote = priceDesign(design, prices);

  return (
    <>
      <h1>{job.customerName}</h1>

      <section className="card">
        <CounterDrawing points={points} />
      </section>

      <section className="card form">
        <label>
          Length (in)
          <input type="number" min={12} value={design.lengths[0]}
            onChange={(e) => update({ lengths: [Number(e.target.value)] })} />
        </label>
        <label>
          Depth (in)
          <input type="number" min={12} step={0.5} value={design.depth}
            onChange={(e) => update({ depth: Number(e.target.value) })} />
        </label>
        <label>
          Material
          <select value={design.material} onChange={(e) => update({ material: e.target.value })}>
            {prices.materials.map((m) => (
              <option key={m.name} value={m.name}>{m.name} ({money(m.rate)}/sq ft)</option>
            ))}
          </select>
        </label>
        <label>
          Edge
          <select value={design.edge} onChange={(e) => update({ edge: e.target.value })}>
            {prices.edges.map((e) => (
              <option key={e.name} value={e.name}>{e.name} {e.rate ? `(+${money(e.rate)}/ft)` : '(included)'}</option>
            ))}
          </select>
        </label>
        <label>
          Sinks
          <input type="number" min={0} max={3} value={design.sinks}
            onChange={(e) => update({ sinks: Number(e.target.value) })} />
        </label>
        <label>
          Rounded corners
          <input type="number" min={0} max={2} value={design.roundedCorners}
            onChange={(e) => update({ roundedCorners: Number(e.target.value) })} />
        </label>
      </section>

      <section className="card">
        <h2>Quote</h2>
        <table>
          <thead>
            <tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {quote.lines.map((l) => (
              <tr key={l.label}>
                <td>{l.label}</td>
                <td>{l.qty} {l.unit}</td>
                <td>{l.rate ? money(l.rate) : 'included'}</td>
                <td>{money(l.amount)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3}><strong>Total</strong></td>
              <td><strong>{money(quote.total)}</strong></td>
            </tr>
          </tbody>
        </table>
      </section>
    </>
  );
}