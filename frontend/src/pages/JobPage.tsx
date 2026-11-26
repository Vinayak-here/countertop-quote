import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  getJob,
  getPriceList,
  updateJob,
  type Job,
  type PriceList,
} from "../api";
import { CounterDrawing } from "../components/CounterDrawing";
import { outline, problems } from "../quote/geometry";
import { priceDesign } from "../quote/pricing";
import {
  DEFAULT_LENGTHS,
  defaultDesign,
  LEG_NAMES,
  loadDesign,
  type Design,
  type ShapeKind,
} from "../quote/types";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const SHAPES: { kind: ShapeKind; label: string }[] = [
  { kind: "rect", label: "Straight" },
  { kind: "L", label: "L-shape" },
  { kind: "U", label: "U-shape" },
];

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({
    queryKey: ["jobs", id],
    queryFn: () => getJob(id),
  });
  const { data: prices, error: pricesError } = useQuery({
    queryKey: ["price-list"],
    queryFn: getPriceList,
  });

  if (error || pricesError)
    return <p className="errors">{(error ?? pricesError)!.message}</p>;
  if (!job || !prices) return <p>Loading…</p>;
  return <JobEditor job={job} prices={prices} />;
}

function JobEditor({ job, prices }: { job: Job; prices: PriceList }) {
  const queryClient = useQueryClient();
  const [design, setDesign] = useState<Design>(() =>
    loadDesign(
      job.design,
      defaultDesign(
        job.material || prices.materials[0]?.name,
        prices.edges[0]?.name ?? "",
      ),
    ),
  );
  const [savedJson, setSavedJson] = useState(job.design);
  const update = (patch: Partial<Design>) => setDesign({ ...design, ...patch });

  const setShape = (shape: ShapeKind) =>
    update({ shape, lengths: [...DEFAULT_LENGTHS[shape]] });
  const setLength = (index: number, value: number) => {
    const lengths = [...design.lengths];
    lengths[index] = value;
    update({ lengths });
  };

  const points = outline(design);
  const quote = priceDesign(design, prices);
  const warnings = problems(design);
  const dirty = JSON.stringify(design) !== savedJson;

  const save = useMutation({
    mutationFn: () =>
      updateJob({
        ...job,
        material: design.material,
        design: JSON.stringify(design),
        quoteTotal: quote.total,
      }),
    onSuccess: (saved) => {
      setSavedJson(saved.design);
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>{job.customerName}</h1>
        <div>
          <span className="muted">
            {save.isPending ? "Saving…" : dirty ? "Unsaved changes" : "Saved"}
          </span>{" "}
          <button
            className="button"
            disabled={!dirty || save.isPending}
            onClick={() => save.mutate()}
          >
            Save
          </button>
        </div>
      </div>
      {save.error && <p className="errors">{save.error.message}</p>}

      <section className="card">
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          {SHAPES.map((s) => (
            <button
              key={s.kind}
              type="button"
              className="button"
              style={
                design.shape === s.kind
                  ? undefined
                  : {
                      background: "#fff",
                      color: "#1d5fa8",
                      border: "1px solid #1d5fa8",
                    }
              }
              onClick={() => setShape(s.kind)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <CounterDrawing points={points} />
        {warnings.length > 0 && <p className="errors">{warnings.join(" ")}</p>}
      </section>

      <section className="card form">
        {LEG_NAMES[design.shape].map((name, i) => (
          <label key={name}>
            {name} (in)
            <input
              type="number"
              min={12}
              value={design.lengths[i]}
              onChange={(e) => setLength(i, Number(e.target.value))}
            />
          </label>
        ))}
        <label>
          Depth (in)
          <input
            type="number"
            min={12}
            step={0.5}
            value={design.depth}
            onChange={(e) => update({ depth: Number(e.target.value) })}
          />
        </label>
        <label>
          Material
          <select
            value={design.material}
            onChange={(e) => update({ material: e.target.value })}
          >
            {prices.materials.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name} ({money(m.rate)}/sq ft)
              </option>
            ))}
          </select>
        </label>
        <label>
          Edge
          <select
            value={design.edge}
            onChange={(e) => update({ edge: e.target.value })}
          >
            {prices.edges.map((e) => (
              <option key={e.name} value={e.name}>
                {e.name} {e.rate ? `(+${money(e.rate)}/ft)` : "(included)"}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sinks
          <input
            type="number"
            min={0}
            max={3}
            value={design.sinks}
            onChange={(e) => update({ sinks: Number(e.target.value) })}
          />
        </label>
        <label>
          Rounded corners
          <input
            type="number"
            min={0}
            max={2}
            value={design.roundedCorners}
            onChange={(e) => update({ roundedCorners: Number(e.target.value) })}
          />
        </label>
      </section>

      <section className="card">
        <h2>Quote</h2>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {quote.lines.map((l) => (
              <tr key={l.label}>
                <td>{l.label}</td>
                <td>
                  {l.qty} {l.unit}
                </td>
                <td>{l.rate ? money(l.rate) : "included"}</td>
                <td>{money(l.amount)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3}>
                <strong>Total</strong>
              </td>
              <td>
                <strong>{money(quote.total)}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </>
  );
}
