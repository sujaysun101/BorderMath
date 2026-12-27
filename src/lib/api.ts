import {
  AuditLogEntry,
  AuthConfig,
  AuthUser,
  ExchangeRate,
  FullComplianceReport,
  ItineraryLeg,
  RegulationChange,
  Tenant,
  TenantMember,
  TenantRole,
  UserProfile,
  VaultDocument,
  Visa,
  VisaApplication,
  VisaRequirementResponse,
} from '../types';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

let _token: string | null = localStorage.getItem('bm_access_token');
let _tenantId: string | null = localStorage.getItem('bm_tenant_id');

export function setAuthToken(token: string | null) {
  _token = token;
  if (token) localStorage.setItem('bm_access_token', token);
  else localStorage.removeItem('bm_access_token');
}

export function getAuthToken(): string | null {
  return _token;
}

export function setActiveTenantId(tenantId: string | null) {
  _tenantId = tenantId;
  if (tenantId) localStorage.setItem('bm_tenant_id', tenantId);
  else localStorage.removeItem('bm_tenant_id');
}

export function getActiveTenantId(): string | null {
  return _tenantId;
}

async function request<T>(path: string, init: RequestInit = {}, includeTenant = true): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (_token) {
    headers.set('Authorization', `Bearer ${_token}`);
  }
  if (includeTenant && _tenantId) {
    headers.set('X-Tenant-ID', _tenantId);
  }
  if (!(init.body instanceof FormData) && init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      msg = errData.error || errData.detail || msg;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // Auth
  getAuthConfig: () => request<AuthConfig>('/auth/config', {}, false),
  devLogin: (email: string, display_name: string) =>
    request<{ access_token: string; provider: string; user: AuthUser; tenants: Tenant[] }>(
      '/auth/dev/login',
      { method: 'POST', body: JSON.stringify({ email, display_name }) },
      false
    ),
  getSession: () => request<{ user: AuthUser; tenants: Tenant[]; provider: string }>('/auth/session', {}, false),

  // Multi-Tenant & RBAC
  listTenants: () => request<{ tenants: Tenant[] }>('/api/v1/tenants', {}, false),
  createTenant: (name: string, plan = 'enterprise') =>
    request<Tenant>('/api/v1/tenants', { method: 'POST', body: JSON.stringify({ name, plan }) }, false),
  listMembers: () => request<{ members: TenantMember[] }>('/api/v1/tenants/current/members'),
  inviteMember: (email: string, role: TenantRole, display_name?: string) =>
    request<TenantMember>('/api/v1/tenants/current/members', {
      method: 'POST',
      body: JSON.stringify({ email, role, display_name }),
    }),
  updateMemberRole: (membershipId: string, role: TenantRole) =>
    request<{ id: string; role: TenantRole }>(`/api/v1/tenants/current/members/${membershipId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  removeMember: (membershipId: string) =>
    request<{ deleted: boolean }>(`/api/v1/tenants/current/members/${membershipId}`, { method: 'DELETE' }),
  getAuditLogs: (limit = 50) => request<{ logs: AuditLogEntry[] }>(`/api/v1/audit-logs?limit=${limit}`),

  // Profile
  getProfile: () => request<UserProfile>('/api/v1/profile'),
  updateProfile: (patch: Partial<UserProfile>) =>
    request<UserProfile>('/api/v1/profile', { method: 'PUT', body: JSON.stringify(patch) }),

  // Itinerary
  getItinerary: () => request<{ trip_id: string; trip_name: string; legs: ItineraryLeg[] }>('/api/v1/itinerary'),
  addLeg: (leg: Omit<ItineraryLeg, 'id'>) =>
    request<ItineraryLeg>('/api/v1/itinerary', { method: 'POST', body: JSON.stringify(leg) }),
  updateLeg: (id: string, patch: Partial<ItineraryLeg>) =>
    request<ItineraryLeg>(`/api/v1/itinerary/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteLeg: (id: string) => request<{ deleted: boolean }>(`/api/v1/itinerary/${id}`, { method: 'DELETE' }),
  reorderLegs: (leg_ids: string[]) =>
    request<{ reordered: boolean }>('/api/v1/itinerary/reorder', {
      method: 'PUT',
      body: JSON.stringify({ leg_ids }),
    }),

  // Compliance & Visa Resolution (Rust Engine via Go Middleware)
  evaluateCompliance: () => request<FullComplianceReport>('/api/v1/compliance/evaluate'),
  resolveVisa: (citizenships: string[], destination: string) =>
    request<VisaRequirementResponse>('/api/v1/visa/resolve', {
      method: 'POST',
      body: JSON.stringify({ citizenships, destination }),
    }),

  // Visas & Applications
  listVisas: () => request<{ visas: Visa[] }>('/api/v1/visas'),
  createVisa: (visa: Omit<Visa, 'id'>) =>
    request<Visa>('/api/v1/visas', { method: 'POST', body: JSON.stringify(visa) }),
  deleteVisa: (id: string) => request<{ deleted: boolean }>(`/api/v1/visas/${id}`, { method: 'DELETE' }),

  listVisaApplications: () => request<{ applications: VisaApplication[] }>('/api/v1/visa-applications'),
  createVisaApplication: (app: Omit<VisaApplication, 'id'>) =>
    request<VisaApplication>('/api/v1/visa-applications', { method: 'POST', body: JSON.stringify(app) }),
  updateVisaApplication: (id: string, patch: Partial<VisaApplication>) =>
    request<VisaApplication>(`/api/v1/visa-applications/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteVisaApplication: (id: string) =>
    request<{ deleted: boolean }>(`/api/v1/visa-applications/${id}`, { method: 'DELETE' }),

  // Document Vault
  listDocuments: () => request<{ documents: VaultDocument[] }>('/api/v1/vault/documents'),
  uploadDocument: (file: File, category: string) => {
    const form = new FormData();
    form.append('file', file);
    form.append('category', category);
    return request<VaultDocument>('/api/v1/vault/documents', { method: 'POST', body: form });
  },
  deleteDocument: (id: string) =>
    request<{ deleted: boolean }>(`/api/v1/vault/documents/${id}`, { method: 'DELETE' }),
  downloadDocument: async (id: string, filename: string) => {
    const headers = new Headers();
    if (_token) headers.set('Authorization', `Bearer ${_token}`);
    if (_tenantId) headers.set('X-Tenant-ID', _tenantId);
    const res = await fetch(`${API_BASE_URL}/api/v1/vault/documents/${id}/download`, { headers });
    if (!res.ok) throw new Error('Download failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  exportVaultCsv: async () => {
    const headers = new Headers();
    if (_token) headers.set('Authorization', `Bearer ${_token}`);
    if (_tenantId) headers.set('X-Tenant-ID', _tenantId);
    const res = await fetch(`${API_BASE_URL}/api/v1/vault/export.csv`, { headers });
    if (!res.ok) throw new Error('CSV export failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bordermath-vault-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  },

  // Intelligence
  getFxRates: () => request<{ rates: ExchangeRate[]; source: string; updated_at?: number; stale?: boolean }>('/api/v1/fx/rates'),
  getRegulations: (citizenships?: string[]) => {
    const q = citizenships && citizenships.length ? `?citizenships=${encodeURIComponent(citizenships.join(','))}` : '';
    return request<{ regulations: RegulationChange[] }>(`/api/v1/regulations${q}`);
  },
};
