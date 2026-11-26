import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { getJob, type Job } from '../api';
import { CounterDrawing } from '../components/CounterDrawing';
import { areaSqIn, outline } from '../quote/geometry';
import { defaultDesign, type Design } from '../quote/types';

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({ queryKey: ['jobs', id], queryFn: () => getJob(id) });

  if (error) return <p className="errors">{error.message}</p>;
  if (!job) return <p>Loading…</p>;
  return <JobEditor job={job} />;
}

function JobEditor({ job }: { job: Job }) {
  const [design, setDesign] = useState<Design>(() => defaultDesign(job.material));

  const points = outline(design);
  const sqft = areaSqIn(points) / 144;

  return (
    <>
      <h1>{job.customerName}</h1>
      <section className="card">
        <CounterDrawing points={points} />
      </section>

      <section className="card form">
        <label>
          Length (in)
          <input
            type="number"
            min={12}
            value={design.lengths[0]}
            onChange={(e) => setDesign({ ...design, lengths: [Number(e.target.value)] })}
          />
        </label>
        <label>
          Depth (in)
          <input
            type="number"
            min={12}
            step={0.5}
            value={design.depth}
            onChange={(e) => setDesign({ ...design, depth: Number(e.target.value) })}
          />
        </label>
        <p><strong>{sqft.toFixed(1)} sq ft</strong></p>
      </section>
    </>
  );
}