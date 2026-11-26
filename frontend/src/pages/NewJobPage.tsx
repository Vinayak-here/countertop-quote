import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob, getPriceList } from '../api';

export function NewJobPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: prices } = useQuery({ queryKey: ['price-list'], queryFn: getPriceList });
  const [customerName, setCustomerName] = useState('');
  const [material, setMaterial] = useState('');
  const selected = material || prices?.materials[0]?.name || '';

  const save = useMutation({
    mutationFn: createJob,
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      navigate(`/jobs/${job.id}`);
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate({ customerName, material: selected });
  };

  return (
    <>
      <h1>New job</h1>
      {save.error && <p className="errors">{save.error.message}</p>}
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Customer
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
        </label>
        <label>
          Material
          <select value={selected} onChange={(e) => setMaterial(e.target.value)}>
            {prices?.materials.map((m) => <option key={m.name}>{m.name}</option>)}
          </select>
        </label>
        <button type="submit" className="button" disabled={save.isPending || !prices}>Save job</button>
      </form>
    </>
  );
}