import React, { useEffect, useState, useCallback } from 'react';
import { Building2, Users, UserPlus, Shield, Trash2, Activity, Plus } from 'lucide-react';
import { AuditLogEntry, TenantMember, TenantRole } from '../types';
import { api } from '../lib/api';
import { useAuth } from '../lib/authContext';

export default function WorkspaceAdmin() {
  const { activeTenant, refreshTenants, switchTenant } = useAuth();
  const [members, setMembers] = useState<TenantMember[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TenantRole>('member');
  const [newOrgName, setNewOrgName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAdmin = activeTenant?.role === 'owner' || activeTenant?.role === 'admin';

  const loadData = useCallback(async () => {
    try {
      const mRes = await api.listMembers();
      setMembers(mRes.members || []);
      if (isAdmin) {
        const lRes = await api.getAuditLogs(40);
        setLogs(lRes.logs || []);
      }
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to load workspace details');
    }
  }, [isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData, activeTenant?.id]);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    setErrorMsg(null);
    try {
      const created = await api.createTenant(newOrgName.trim());
      setNewOrgName('');
      await refreshTenants();
      switchTenant(created.id);
      setStatusMsg(`Created workspace "${created.name}"`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create workspace');
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setErrorMsg(null);
    try {
      await api.inviteMember(inviteEmail.trim(), inviteRole);
      setInviteEmail('');
      setStatusMsg(`Added ${inviteEmail} as ${inviteRole}`);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to invite member');
    }
  };

  const handleRoleChange = async (id: string, role: TenantRole) => {
    try {
      await api.updateMemberRole(id, role);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update role');
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await api.removeMember(id);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to remove member');
    }
  };

  return (
    <div className="space-y-8">
      {(statusMsg || errorMsg) && (
        <div
          className={`p-4 rounded-2xl text-xs font-medium ${
            errorMsg ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-green-50 border border-green-200 text-green-700'
          }`}
        >
          {errorMsg || statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Workspace Overview + Create Organization */}
        <div className="bg-white border border-black/10 rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">Active Tenant</p>
              <h2 className="text-2xl font-serif italic mt-1">{activeTenant?.name}</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-black text-white text-[10px] font-bold uppercase tracking-widest">
              {activeTenant?.role}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#F5F2ED]">
              <p className="opacity-45 uppercase text-[10px] font-bold">Tenant Slug</p>
              <p className="font-mono mt-1">{activeTenant?.slug}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F5F2ED]">
              <p className="opacity-45 uppercase text-[10px] font-bold">Plan Tier</p>
              <p className="uppercase font-bold mt-1">{activeTenant?.plan || 'enterprise'}</p>
            </div>
          </div>

          <form onSubmit={handleCreateOrg} className="pt-4 border-t border-black/5 space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
              <Building2 size={14} /> Create New Organization Tenant
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder="e.g. Acme Global Mobility"
                className="flex-1 bg-gray-50 border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-600"
              />
              <button
                type="submit"
                className="bg-[#141414] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-orange-600 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} /> Create
              </button>
            </div>
          </form>
        </div>

        {/* Team Members & RBAC */}
        <div className="bg-white border border-black/10 rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <Users size={16} className="text-orange-600" /> Workspace Members &amp; RBAC
            </h3>
            <span className="text-xs opacity-40">{members.length} member(s)</span>
          </div>

          {isAdmin && (
            <form onSubmit={handleInvite} className="flex flex-wrap gap-2">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teammate@company.com"
                className="flex-1 min-w-[180px] bg-gray-50 border border-black/10 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-orange-600"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TenantRole)}
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs font-bold"
              >
                <option value="viewer">Viewer</option>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>
              <button
                type="submit"
                className="bg-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-orange-700 flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus size={14} /> Invite
              </button>
            </form>
          )}

          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F5F2ED]/70">
                <div>
                  <p className="text-sm font-semibold">{m.display_name}</p>
                  <p className="text-xs opacity-50">{m.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <select
                      value={m.role}
                      onChange={(e) => handleRoleChange(m.id, e.target.value as TenantRole)}
                      className="bg-white border border-black/10 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase"
                    >
                      <option value="viewer">viewer</option>
                      <option value="member">member</option>
                      <option value="admin">admin</option>
                      <option value="owner">owner</option>
                    </select>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-white text-[10px] font-bold uppercase">
                      {m.role}
                    </span>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => handleRemove(m.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Remove member"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tenant Audit Log */}
      <div className="bg-white border border-black/10 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <Activity size={16} className="text-orange-600" /> Tenant Audit Trail
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-1">
            <Shield size={12} /> Admin / Owner Visible
          </span>
        </div>

        {!isAdmin ? (
          <p className="text-xs opacity-50">Audit logs require Admin or Owner role in this workspace.</p>
        ) : logs.length === 0 ? (
          <p className="text-xs opacity-50">No audit events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/10 text-[10px] uppercase tracking-widest opacity-45">
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Resource</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-b border-black/5">
                    <td className="py-2.5 pr-4 font-mono opacity-60">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4">{l.user_email || l.user_id}</td>
                    <td className="py-2.5 pr-4 font-bold text-orange-700">{l.action}</td>
                    <td className="py-2.5 pr-4 opacity-70">{l.resource_type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
