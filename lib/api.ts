export type ClassProbability = { code: string; name: string; probability: number }

export type AnalysisRecord = {
  id: string
  created_at: string
  prediction: { code: string; name: string; description: string; confidence: number }
  probabilities: ClassProbability[]
  model: { key: string; name: string; backbone: string; input_size: number; runtime: string | null }
  processing_ms: number
  image: { filename: string; format: string; width: number; height: number; size_bytes: number }
  saved: boolean
  thumbnail: string | null
}

export type Health = { status: string; model_ready: boolean; model_status: string; message: string }

export type ModelInfo = {
  key: string
  name: string
  backbone: string
  input_size: number
  uses_metadata: boolean
  num_classes: number
  preprocessing: string[]
  training: { epochs: number; final_val_accuracy: number; final_train_accuracy: number; source: string }
  status: string
  ready: boolean
  message: string
  runtime: string | null
  weights_file: string | null
  expected_weights: string[]
}

export class ApiError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function parseError(res: Response): Promise<ApiError> {
  let message = `Request failed (${res.status})`
  let code: string | undefined
  try {
    const body = await res.json()
    const detail = body?.detail
    if (typeof detail === 'string') message = detail
    else if (detail?.message) {
      message = detail.message
      code = detail.code
    } else if (Array.isArray(detail) && detail[0]?.msg) message = detail[0].msg
  } catch {
    if (res.status >= 500) message = 'The prediction service is unreachable. Make sure the backend is running.'
  }
  return new ApiError(message, res.status, code)
}

export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw await parseError(res)
  return res.json()
}

export async function predictImage(file: File, save: boolean): Promise<AnalysisRecord> {
  const body = new FormData()
  body.append('file', file)
  const res = await fetch(`/api/predict?save=${save}`, { method: 'POST', body })
  if (!res.ok) throw await parseError(res)
  return res.json()
}

export async function deleteAnalysis(id: string) {
  const res = await fetch(`/api/history/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!res.ok) throw await parseError(res)
}

export async function clearHistory() {
  const res = await fetch('/api/history', { method: 'DELETE' })
  if (!res.ok) throw await parseError(res)
}
