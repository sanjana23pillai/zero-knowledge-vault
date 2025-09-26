/**
 * API client for Zero-Knowledge Password Vault
 * Handles all HTTP communication with the backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"

interface RegisterRequest {
  email: string
  auth_password: string
  kdf_salt: string
  kdf_params: {
    memory: number
    iterations: number
    parallelism: number
  }
  wrap_iv: string
  wrapped_data_key: string
}

interface LoginResponse {
  access_token: string
  token_type: string
  expires_in: number
}

interface User {
  id: number
  email: string
  created_at: string
  last_login: string | null
  status: string
}

interface VaultMetadata {
  kdf_salt: string
  kdf_params: {
    memory: number
    iterations: number
    parallelism: number
  }
  wrap_iv: string
  wrapped_data_key: string
}

interface VaultEntry {
  id: number
  iv: string
  ciphertext: string
  auth_tag: string
  metadata: any
  created_at: string
  updated_at: string
}

interface VaultResponse {
  metadata: VaultMetadata
  entries: VaultEntry[]
}

interface VaultEntryCreate {
  iv: string
  ciphertext: string
  auth_tag: string
  metadata: any
}

interface VaultRewrap {
  new_kdf_salt: string
  new_kdf_params: {
    memory: number
    iterations: number
    parallelism: number
  }
  new_wrap_iv: string
  new_wrapped_data_key: string
}

export class ApiClient {
  private token: string | null = null

  setToken(token: string | null) {
    this.token = token
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
    }

    return response.json()
  }

  // Authentication endpoints
  async register(data: RegisterRequest): Promise<User> {
    return this.request<User>("/register", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    return this.request<LoginResponse>("/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        auth_password: password,
      }),
    })
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>("/me")
  }

  // Vault endpoints
  async getVault(): Promise<VaultResponse> {
    return this.request<VaultResponse>("/vault")
  }

  async addVaultEntry(entry: VaultEntryCreate): Promise<VaultEntry> {
    return this.request<VaultEntry>("/vault", {
      method: "POST",
      body: JSON.stringify(entry),
    })
  }

  async updateVaultEntry(id: number, entry: VaultEntryCreate): Promise<VaultEntry> {
    return this.request<VaultEntry>(`/vault/${id}`, {
      method: "PUT",
      body: JSON.stringify(entry),
    })
  }

  async deleteVaultEntry(id: number): Promise<void> {
    return this.request<void>(`/vault/${id}`, {
      method: "DELETE",
    })
  }

  async rewrapVault(data: VaultRewrap): Promise<{ message: string }> {
    return this.request<{ message: string }>("/vault/rewrap", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Health check
  async healthCheck(): Promise<{ status: string; database: boolean; timestamp: string }> {
    return this.request<{ status: string; database: boolean; timestamp: string }>("/health")
  }
}
