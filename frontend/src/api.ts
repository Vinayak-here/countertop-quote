export interface Job {
  id: number;
  customerName: string;
  material: string;
  createdDate: string;
}

export type NewJob = Pick<Job, 'customerName' | 'material'>;

export interface PriceItem {
  name: string;
  rate: number;
}

export interface Job {
  id: number;
  customerName: string;
  material: string;
  design: string;
  quoteTotal: number;
  createdDate: string;
}

export interface PriceList {
  materials: PriceItem[];
  edges: PriceItem[];
  sinkCutout: number;
  roundedCorner: number;
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const reasons = problem?.errors ? Object.values(problem.errors).flat().join(' ') : '';
    throw new Error(reasons || `Request failed (${response.status})`);
  }
  return response.json();
}

export const getJobs = () => request<Job[]>('/api/jobs');
export const getJob = (id: number) => request<Job>(`/api/jobs/${id}`);
export const createJob = (job: NewJob) => request<Job>('/api/jobs', 'POST', job);
export const updateJob = (job: Job) => request<Job>(`/api/jobs/${job.id}`, 'PUT', job);
export const getPriceList = () => request<PriceList>('/api/price-list');