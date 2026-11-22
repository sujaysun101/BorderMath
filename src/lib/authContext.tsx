import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { PublicClientApplication } from '@azure/msal-browser';
import { AuthConfig, AuthUser, Tenant } from '../types';
import { api, getActiveTenantId, getAuthToken, setActiveTenantId, setAuthToken } from './api';

interface AuthContextValue {
  loading: boolean;
  authConfig: AuthConfig | null;
  user: AuthUser | null;
  provider: string | null;
  tenants: Tenant[];
  activeTenant: Tenant | null;
  error: string | null;
  signInWithMicrosoft: () => Promise<void>;
  signInDev: (email: string, displayName: string) => Promise<void>;
  switchTenant: (tenantId: string) => void;
  refreshTenants: () => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authConfig, setAuthConfig] = useState<AuthConfig | null>(null);
  const [msalInstance, setMsalInstance] = useState<PublicClientApplication | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenant, setActiveTenant] = useState<Tenant | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectTenantFromList = useCallback((list: Tenant[]) => {
    const saved = getActiveTenantId();
    const chosen = list.find((t) => t.id === saved) || list[0] || null;
    setActiveTenant(chosen);
    setActiveTenantId(chosen ? chosen.id : null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const cfg = await api.getAuthConfig();
        if (cancelled) return;
        setAuthConfig(cfg);

        // Initialize Microsoft Entra ID (MSAL) if configured on backend or via Vite env
        const clientId = cfg.azure.client_id || import.meta.env.VITE_AZURE_CLIENT_ID || '';
        const tenantId = cfg.azure.tenant_id || import.meta.env.VITE_AZURE_TENANT_ID || '';
        if (clientId && tenantId) {
          const pca = new PublicClientApplication({
            auth: {
              clientId,
              authority: `https://login.microsoftonline.com/${tenantId}`,
              redirectUri: window.location.origin,
            },
            cache: { cacheLocation: 'localStorage' },
          });
          await pca.initialize();
          if (!cancelled) setMsalInstance(pca);
        }

        // Restore existing session if token is present
        if (getAuthToken()) {
          try {
            const session = await api.getSession();
            if (!cancelled) {
              setUser(session.user);
              setProvider(session.provider);
              setTenants(session.tenants);
              selectTenantFromList(session.tenants);
            }
          } catch {
            setAuthToken(null);
            setActiveTenantId(null);
          }
        }
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Unable to connect to BorderMath Middleware Gateway');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [selectTenantFromList]);

  const signInWithMicrosoft = async () => {
    setError(null);
    if (!msalInstance || !authConfig?.azure.enabled) {
      throw new Error(
        'Microsoft Entra ID is ready on the gateway — set AZURE_TENANT_ID and AZURE_CLIENT_ID in BorderMath-middleware/.env to activate Azure SSO.'
      );
    }
    const result = await msalInstance.loginPopup({
      scopes: authConfig.azure.scopes.length ? authConfig.azure.scopes : ['openid', 'profile', 'email'],
    });
    const token = result.idToken || result.accessToken;
    if (!token) throw new Error('No token returned from Microsoft Entra ID');
    setAuthToken(token);
    const session = await api.getSession();
    setUser(session.user);
    setProvider('azure_entra');
    setTenants(session.tenants);
    selectTenantFromList(session.tenants);
  };

  const signInDev = async (email: string, displayName: string) => {
    setError(null);
    const resp = await api.devLogin(email, displayName);
    setAuthToken(resp.access_token);
    setUser(resp.user);
    setProvider(resp.provider);
    setTenants(resp.tenants);
    selectTenantFromList(resp.tenants);
  };

  const switchTenant = (tenantId: string) => {
    const found = tenants.find((t) => t.id === tenantId) || null;
    setActiveTenant(found);
    setActiveTenantId(found ? found.id : null);
  };

  const refreshTenants = async () => {
    const res = await api.listTenants();
    setTenants(res.tenants);
    selectTenantFromList(res.tenants);
  };

  const signOut = () => {
    setAuthToken(null);
    setActiveTenantId(null);
    setUser(null);
    setTenants([]);
    setActiveTenant(null);
    setProvider(null);
    if (msalInstance && msalInstance.getAllAccounts().length > 0) {
      msalInstance.logoutPopup().catch(() => {});
    }
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        authConfig,
        user,
        provider,
        tenants,
        activeTenant,
        error,
        signInWithMicrosoft,
        signInDev,
        switchTenant,
        refreshTenants,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
