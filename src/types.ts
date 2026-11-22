export type VisaRequirementType = 'visa-free' | 'visa-on-arrival' | 'e-visa' | 'visa-required' | 'e-voa';
export type TenantRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface AuthConfig {
  auth_mode: 'azure' | 'dev' | 'hybrid';
  dev_auth_enabled: boolean;
  azure: {
    enabled: boolean;
    tenant_id: string;
    client_id: string;
    authority: string;
    scopes: string[];
  };
}

export interface AuthUser {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string | null;
  azure_oid?: string | null;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: TenantRole;
  member_count?: number;
  created_at?: string;
}

export interface TenantMember {
  id: string;
  user_id: string;
  email: string;
  display_name: string;
  role: TenantRole;
  status: string;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  user_id: string;
  user_email: string;
  action: string;
  resource_type: string;
  resource_id?: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UserProfile {
  id?: string;
  tenant_id?: string;
  user_id?: string;
  citizenships: string[];
  residencies: string[];
  passport_number?: string | null;
  passport_expiry?: string | null;
  passport_alert_threshold_months: number;
  passport_copy_doc_id?: string | null;
}

export interface ItineraryLeg {
  id: string;
  trip_id?: string;
  position?: number;
  country_code: string;
  country_name: string;
  entry_date: string; // YYYY-MM-DD
  exit_date: string;  // YYYY-MM-DD
  transport_type: 'air' | 'land' | 'sea';
  is_schengen: boolean;
  visa_requirement?: VisaRequirementType | null;
  stay_limit_days?: number | null;
  estimated_cost?: number | null;
  visa_notes?: string | null;
}

export interface Visa {
  id: string;
  country_code: string;
  visa_type: string;
  expiry_date: string;
  document_id?: string | null;
  notes?: string | null;
}

export interface VisaApplication {
  id: string;
  country_code: string;
  visa_type: string;
  application_date: string;
  expected_decision_date?: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn';
  case_number?: string | null;
  notes?: string | null;
}

export interface VaultDocument {
  id: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  category: 'passport' | 'visa' | 'insurance' | 'other';
  sha256: string;
  created_at: string;
}

export interface TimelinePoint {
  date: string;
  iso_date: string;
  days_spent: number;
  limit: number;
}

export interface FullComplianceReport {
  is_compliant: boolean;
  overall_score: number;
  overstay_days: number;
  critical_date?: string | null;
  engine?: 'rust' | 'go-fallback';
  schengen: {
    is_compliant: boolean;
    overstay_days: number;
    max_days_in_window: number;
    effective_limit_days: number;
    buffer_days: number;
    critical_date?: string | null;
    notes: string[];
    suggested_pivots: string[];
  };
  country_stay_alerts: {
    country_code: string;
    country_name: string;
    leg_id: string;
    stay_days: number;
    limit_days: number;
    overstay_days: number;
    message: string;
  }[];
  tax_residency_alerts: {
    country_code: string;
    country_name: string;
    year: number | string;
    days_in_year: number;
    threshold_days: number;
    severity: 'warning' | 'critical';
    message: string;
  }[];
  document_issues: {
    id: string;
    type: 'passport' | 'visa';
    severity: 'critical' | 'warning';
    message: string;
  }[];
  passport_status: {
    is_critical: boolean;
    is_warning: boolean;
    months_remaining: number;
  };
  timeline: TimelinePoint[];
  total_estimated_visa_cost: number;
  notes: string[];
}

export interface VisaRequirementResponse {
  best_citizenship: string;
  destination: string;
  type: VisaRequirementType;
  stay_limit_days: number;
  notes: string;
  estimated_cost: number;
  portal_url?: string | null;
  is_schengen: boolean;
}

export interface ExchangeRate {
  code: string;
  rate: number;
  name: string;
  symbol: string;
}

export interface RegulationChange {
  id: string;
  country_code: string;
  title: string;
  description: string;
  severity: 'critical' | 'informational' | 'warning';
  date_detected: string;
  impacted_citizenships: string[];
}
