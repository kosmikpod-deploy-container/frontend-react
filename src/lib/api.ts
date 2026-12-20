export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'user'
  balance_idr: number
  created_at: string
}

export interface AdminOverview {
  stats: {
    total_users: number
    admin_count: number
    total_balance_idr: number
    total_orders: number
    paid_orders: number
  }
  users: User[]
  recent_orders: {
    order_id: string
    user_name: string
    user_email: string
    amount_idr: number
    status: string
    created_at: string
  }[]
}

export interface AuthResult {
  token: string
  user: User
}

export interface HealthResponse {
  status: string
  services: {
    postgres: string
    redis: string
    docker: string
  }
}

export interface WalletTransaction {
  id: string
  user_id: string
  type: 'credit' | 'debit'
  source: 'topup' | 'container' | 'ai' | 'refund'
  amount_idr: number
  balance_after: number
  reference_id?: string
  description?: string
  created_at: string
}

export interface TopupOrder {
  id: string
  order_id: string
  amount_idr: number
  status: 'pending' | 'paid' | 'failed' | 'expired'
  payment_link_url?: string
  payment_code?: string
  payment_code_type?: string
  paid_at?: string
  created_at: string
  sandbox_mode: 'sumopod_sandbox' | 'local_mock'
}

export interface WalletSummary {
  balance_idr: number
  sandbox_mode: 'sumopod_sandbox' | 'local_mock'
  webhook_configured: boolean
  transactions: WalletTransaction[]
  orders: TopupOrder[]
}

export interface AIModelInfo {
  id: string
  name: string
  provider: 'groq' | 'gemini' | 'openrouter' | string
  upstream_model: string
  description: string
  context_window: number
  price_per_1k_idr: number
  min_charge_idr: number
  provider_key_set: boolean
  execution_mode: 'live_upstream' | 'local_mock' | 'unavailable'
}

export interface AIAPIKey {
  id: string
  name: string
  key_prefix: string
  is_active: boolean
  created_at: string
}

export interface CreatedAIAPIKey extends AIAPIKey {
  plaintext_key: string
}

export interface AIUsageLog {
  id: string
  api_key_id?: string
  api_key_name?: string
  model: string
  upstream_provider: string
  prompt_tokens: number
  completion_tokens: number
  total_tokens: number
  cost_idr: number
  created_at: string
}

export interface AIOverview {
  balance_idr: number
  models: AIModelInfo[]
  keys: AIAPIKey[]
  usage_logs: AIUsageLog[]
  stats: {
    total_requests: number
    total_tokens: number
    total_spent_idr: number
    active_keys: number
  }
}

export interface ChatMessageItem {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AIChatResponse {
  id: string
  object: string
  created: number
  model: string
  choices: {
    index: number
    message: ChatMessageItem
    finish_reason: string
  }[]
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
  kosmikpod?: {
    upstream_provider: string
    execution_mode: string
    cost_idr: number
    balance_after_idr: number
  }
}

export interface ContainerTemplate {
  id: string
  name: string
  category: string
  image: string
  container_port: string
  protocol: 'http' | 'tcp' | string
  memory_mb: number
  cpu_cores: number
  pids_limit: number
  cost_idr: number
  description: string
}

export interface ContainerInstance {
  id: string
  name: string
  template_id: string
  image: string
  docker_container_id?: string
  host_port: number
  public_url?: string
  status: 'creating' | 'running' | 'exited' | 'failed' | 'removed' | string
  cost_idr: number
  created_at: string
}

export interface ContainersOverview {
  balance_idr: number
  docker_available: boolean
  templates: ContainerTemplate[]
  containers: ContainerInstance[]
  stats: {
    total: number
    running: number
    total_spent_idr: number
  }
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? ''
const TOKEN_STORAGE_KEY = 'kosmikpod_token'

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDateTimeID(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getStoredToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  })

  const text = await res.text()
  let parsed: unknown = null
  if (text) {
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = null
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof parsed === 'object' &&
      parsed !== null &&
      'error' in parsed &&
      typeof (parsed as { error: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : `Permintaan gagal (${res.status})`
    throw new ApiError(res.status, errMsg)
  }

  return parsed as T
}

export const authApi = {
  register(payload: { name: string; email: string; password: string }) {
    return apiRequest<AuthResult>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  login(payload: { email: string; password: string }) {
    return apiRequest<AuthResult>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  logout() {
    return apiRequest<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    })
  },
  me() {
    return apiRequest<{ user: User }>('/api/auth/me')
  },
  health() {
    return apiRequest<HealthResponse>('/health')
  },
}

export const walletApi = {
  summary() {
    return apiRequest<WalletSummary>('/api/wallet')
  },
  createTopup(amount: number) {
    return apiRequest<{ order: TopupOrder }>('/api/topups', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    })
  },
  getOrder(orderId: string) {
    return apiRequest<{ order: TopupOrder }>(`/api/topups/${encodeURIComponent(orderId)}`)
  },
  simulatePaid(orderId: string) {
    return apiRequest<{ order: TopupOrder }>(`/api/topups/${encodeURIComponent(orderId)}/simulate-paid`, {
      method: 'POST',
    })
  },
}

export const adminApi = {
  overview() {
    return apiRequest<AdminOverview>('/api/admin/overview')
  },
}

export const aiApi = {
  overview() {
    return apiRequest<AIOverview>('/api/ai/overview')
  },
  createKey(name: string) {
    return apiRequest<{ key: CreatedAIAPIKey }>('/api/ai/keys', {
      method: 'POST',
      body: JSON.stringify({ name }),
    })
  },
  revokeKey(keyId: string) {
    return apiRequest<{ message: string }>(`/api/ai/keys/${encodeURIComponent(keyId)}`, {
      method: 'DELETE',
    })
  },
  playgroundChat(payload: {
    model: string
    messages: ChatMessageItem[]
    api_key_id?: string
    temperature?: number
    max_tokens?: number
  }) {
    return apiRequest<AIChatResponse>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}

export const containersApi = {
  overview() {
    return apiRequest<ContainersOverview>('/api/containers/overview')
  },
  deploy(template_id: string, name: string) {
    return apiRequest<{ container: ContainerInstance }>('/api/containers', {
      method: 'POST',
      body: JSON.stringify({ template_id, name }),
    })
  },
  start(id: string) {
    return apiRequest<{ container: ContainerInstance }>(`/api/containers/${encodeURIComponent(id)}/start`, {
      method: 'POST',
    })
  },
  stop(id: string) {
    return apiRequest<{ container: ContainerInstance }>(`/api/containers/${encodeURIComponent(id)}/stop`, {
      method: 'POST',
    })
  },
  logs(id: string, tail = 120) {
    return apiRequest<{ id: string; status: string; logs: string }>(
      `/api/containers/${encodeURIComponent(id)}/logs?tail=${tail}`,
    )
  },
  remove(id: string) {
    return apiRequest<{ message: string }>(`/api/containers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
  },
}
