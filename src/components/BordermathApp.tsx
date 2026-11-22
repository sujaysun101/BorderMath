import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Plane,
  LogOut,
  Shield,
  FileText,
  Bell,
  Activity,
  Globe,
  Building2,
  GripVertical,
  Cpu,
  DollarSign,
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { FullComplianceReport, ItineraryLeg, RegulationChange, UserProfile } from '../types';
import { api } from '../lib/api';
import { useAuth } from '../lib/authContext';
import DocumentVault from './DocumentVault';
import CurrencyConverter from './CurrencyConverter';
import ComplianceHistoryChart from './ComplianceHistoryChart';
import WorkspaceAdmin from './WorkspaceAdmin';

const COUNTRIES = [
  { code: 'FR', name: 'France', schengen: true },
  { code: 'ES', name: 'Spain', schengen: true },
  { code: 'IT', name: 'Italy', schengen: true },
  { code: 'DE', name: 'Germany', schengen: true },
  { code: 'PT', name: 'Portugal', schengen: true },
  { code: 'NL', name: 'Netherlands', schengen: true },
  { code: 'GR', name: 'Greece', schengen: true },
  { code: 'CH', name: 'Switzerland', schengen: true },
  { code: 'HR', name: 'Croatia', schengen: true },
  { code: 'GB', name: 'United Kingdom', schengen: false },
  { code: 'IE', name: 'Ireland', schengen: false },
  { code: 'AL', name: 'Albania', schengen: false },
  { code: 'TR', name: 'Turkey', schengen: false },
  { code: 'GE', name: 'Georgia', schengen: false },
  { code: 'CY', name: 'Cyprus', schengen: false },
  { code: 'TH', name: 'Thailand', schengen: false },
  { code: 'VN', name: 'Vietnam', schengen: false },
  { code: 'ID', name: 'Indonesia', schengen: false },
  { code: 'MY', name: 'Malaysia', schengen: false },
  { code: 'JP', name: 'Japan', schengen: false },
  { code: 'SG', name: 'Singapore', schengen: false },
  { code: 'AE', name: 'United Arab Emirates', schengen: false },
  { code: 'US', name: 'United States', schengen: false },
  { code: 'IN', name: 'India', schengen: false },
  { code: 'CN', name: 'China', schengen: false },
];

export default function BordermathApp() {
  const { user, provider, tenants, activeTenant, switchTenant, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'itinerary' | 'vault' | 'tools' | 'workspace'>('itinerary');

  const [legs, setLegs] = useState<ItineraryLeg[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [report, setReport] = useState<FullComplianceReport | null>(null);
  const [regulations, setRegulations] = useState<RegulationChange[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Add leg form
  const [selectedCountry, setSelectedCountry] = useState('FR');
  const [entryDate, setEntryDate] = useState('2026-06-01');
  const [exitDate, setExitDate] = useState('2026-07-15');
  const [transport, setTransport] = useState<'air' | 'land' | 'sea'>('air');
  const [addingLeg, setAddingLeg] = useState(false);

  const canEdit = activeTenant?.role !== 'viewer';

  const loadWorkspaceData = useCallback(async () => {
    if (!activeTenant) return;
    setLoadingData(true);
    try {
      const [itinRes, profRes, compRes] = await Promise.all([
        api.getItinerary(),
        api.getProfile(),
        api.evaluateCompliance(),
      ]);
      setLegs(itinRes.legs || []);
      setProfile(profRes);
      setReport(compRes);
      const regRes = await api.getRegulations(profRes.citizenships);
      setRegulations(regRes.regulations || []);
    } finally {
      setLoadingData(false);
    }
  }, [activeTenant]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleAddLeg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const country = COUNTRIES.find((c) => c.code === selectedCountry);
    if (!country) return;
    setAddingLeg(true);
    try {
      const visaInfo = await api.resolveVisa(profile?.citizenships || ['US'], country.code);
      await api.addLeg({
        country_code: country.code,
        country_name: country.name,
        entry_date: entryDate,
        exit_date: exitDate,
        transport_type: transport,
        is_schengen: visaInfo.is_schengen,
        visa_requirement: visaInfo.type,
        stay_limit_days: visaInfo.stay_limit_days,
        estimated_cost: visaInfo.estimated_cost,
        visa_notes: visaInfo.notes,
      });
      await loadWorkspaceData();
    } finally {
      setAddingLeg(false);
    }
  };

  const handleDeleteLeg = async (id: string) => {
    if (!canEdit) return;
    await api.deleteLeg(id);
    await loadWorkspaceData();
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination || !canEdit) return;
    const reordered = Array.from(legs);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setLegs(reordered);
    await api.reorderLegs(reordered.map((l) => l.id));
  };

  const schengenUsed = report?.schengen.max_days_in_window || 0;
  const schengenLimit = report?.schengen.effective_limit_days || 88;
  const schengenPct = Math.min(100, Math.round((schengenUsed / schengenLimit) * 100));

  return (
    <div className="min-h-screen bg-[#F5F2ED] text-[#141414] font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F5F2ED]/90 backdrop-blur-md border-b border-black/10 px-6 md:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Globe size={22} className="text-orange-600" />
            <span className="text-xl font-serif italic tracking-tight">BorderMath</span>
          </div>

          {/* Multi-Tenant Workspace Switcher */}
          <div className="flex items-center gap-2 bg-white border border-black/10 rounded-full px-3.5 py-1.5">
            <Building2 size={14} className="text-orange-600" />
            <select
              value={activeTenant?.id || ''}
              onChange={(e) => switchTenant(e.target.value)}
              className="text-xs font-bold bg-transparent outline-none cursor-pointer pr-1"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-white border border-black/10 rounded-full p-1">
          {[
            { id: 'itinerary', label: 'Explorer', icon: Plane },
            { id: 'vault', label: 'Vault', icon: FileText },
            { id: 'tools', label: 'Tools', icon: Activity },
            { id: 'workspace', label: 'Workspace & RBAC', icon: Shield },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === tab.id ? 'bg-[#141414] text-white' : 'text-[#141414]/60 hover:text-[#141414]'
              }`}
            >
              <tab.icon size={13} />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* User & Sign Out */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold">{user?.display_name}</p>
            <p className="text-[10px] opacity-45 uppercase">
              {provider === 'azure_entra' ? 'Entra ID SSO' : 'Dev JWT'} · {activeTenant?.role}
            </p>
          </div>
          <button
            onClick={signOut}
            className="p-2.5 rounded-full bg-white border border-black/10 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8">
        {activeTab === 'itinerary' && (
          <div className="space-y-8">
            {/* Compliance Summary Banner */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div
                className={`p-6 rounded-3xl border ${
                  report?.is_compliant !== false
                    ? 'bg-white border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Legality Score</span>
                  {report?.is_compliant !== false ? (
                    <CheckCircle size={18} className="text-green-600" />
                  ) : (
                    <AlertTriangle size={18} className="text-red-600" />
                  )}
                </div>
                <p className="text-4xl font-serif italic">{report?.overall_score ?? 100}%</p>
                <p className="text-xs opacity-60 mt-1">
                  {report?.is_compliant !== false ? 'Itinerary Compliant' : `Overstay Risk (${report?.overstay_days}d)`}
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-black/10">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">
                  Schengen 90/180 (88d Safe)
                </span>
                <p className="text-4xl font-serif italic mt-2">
                  {schengenUsed} <span className="text-lg opacity-40">/ {schengenLimit}d</span>
                </p>
                <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden mt-3">
                  <div
                    className={`h-full rounded-full transition-all ${
                      schengenUsed > schengenLimit ? 'bg-red-600' : 'bg-orange-600'
                    }`}
                    style={{ width: `${schengenPct}%` }}
                  />
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-black/10">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Estimated Visa Fees</span>
                <p className="text-4xl font-serif italic mt-2">
                  ${(report?.total_estimated_visa_cost || 0).toFixed(0)}
                </p>
                <p className="text-xs opacity-50 mt-1">{legs.length} planned destination leg(s)</p>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-black/10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Compliance Engine</span>
                  <Cpu size={16} className="text-orange-600" />
                </div>
                <p className="text-2xl font-serif italic mt-2 capitalize">
                  {report?.engine === 'rust' ? 'Rust Native' : 'Go Engine'}
                </p>
                <p className="text-[11px] opacity-50 mt-1">
                  {loadingData ? 'Recalculating...' : 'Zero-trust HMAC verified'}
                </p>
              </div>
            </div>

            {/* Alerts & Non-Schengen Pivots */}
            {report && (report.notes.length > 0 || report.tax_residency_alerts.length > 0 || report.document_issues.length > 0) && (
              <div className="bg-white border border-black/10 rounded-3xl p-6 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest opacity-60">Compliance &amp; Tax Residency Notes</h3>
                <div className="space-y-2">
                  {report.notes.map((n, i) => (
                    <div key={i} className="text-xs px-4 py-2.5 rounded-xl bg-[#F5F2ED]">
                      {n}
                    </div>
                  ))}
                  {report.document_issues.map((d, i) => (
                    <div
                      key={`doc-${i}`}
                      className={`text-xs px-4 py-2.5 rounded-xl ${
                        d.severity === 'critical' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {d.message}
                    </div>
                  ))}
                </div>
                {report.schengen.suggested_pivots?.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600 mb-2">
                      Recommended Non-Schengen Pivots
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {report.schengen.suggested_pivots.map((p) => (
                        <span key={p} className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Itinerary Builder */}
              <div className="lg:col-span-2 space-y-6">
                {canEdit && (
                  <form onSubmit={handleAddLeg} className="bg-white border border-black/10 rounded-3xl p-6 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest">Add Destination Leg</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <select
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2.5 text-xs font-bold"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name} {c.schengen ? '(Schengen)' : ''}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={entryDate}
                        onChange={(e) => setEntryDate(e.target.value)}
                        className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2.5 text-xs"
                      />
                      <input
                        type="date"
                        value={exitDate}
                        onChange={(e) => setExitDate(e.target.value)}
                        className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <select
                          value={transport}
                          onChange={(e) => setTransport(e.target.value as any)}
                          className="bg-gray-50 border border-black/10 rounded-xl px-2.5 py-2.5 text-xs font-bold"
                        >
                          <option value="air">Air</option>
                          <option value="land">Land</option>
                          <option value="sea">Sea</option>
                        </select>
                        <button
                          type="submit"
                          disabled={addingLeg}
                          className="flex-1 bg-[#141414] text-white rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-orange-600 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="bg-white border border-black/10 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest">Active Itinerary</h3>
                    <span className="text-[10px] uppercase tracking-widest opacity-40">Drag to reorder</span>
                  </div>
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="itinerary-legs">
                      {(provided) => (
                        <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3">
                          {legs.map((leg, index) => (
                            <Draggable key={leg.id} draggableId={leg.id} index={index} isDragDisabled={!canEdit}>
                              {(dragProvided) => (
                                <div
                                  ref={dragProvided.innerRef}
                                  {...dragProvided.draggableProps}
                                  className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#F5F2ED]/80 border border-black/5"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div {...dragProvided.dragHandleProps} className="opacity-30 hover:opacity-70 cursor-grab">
                                      <GripVertical size={16} />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-serif italic text-lg">{leg.country_name}</p>
                                        {leg.is_schengen && (
                                          <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold uppercase">
                                            Schengen
                                          </span>
                                        )}
                                        {leg.visa_requirement && (
                                          <span className="px-2 py-0.5 rounded-full bg-black/5 text-[10px] font-bold uppercase">
                                            {leg.visa_requirement}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs opacity-60 mt-0.5">
                                        {leg.entry_date} → {leg.exit_date} · {leg.transport_type.toUpperCase()}
                                        {leg.estimated_cost ? ` · Est. $${leg.estimated_cost}` : ' · $0 fee'}
                                      </p>
                                      {leg.visa_notes && (
                                        <p className="text-[11px] opacity-50 mt-1">{leg.visa_notes}</p>
                                      )}
                                    </div>
                                  </div>
                                  {canEdit && (
                                    <button
                                      onClick={() => handleDeleteLeg(leg.id)}
                                      className="p-2 rounded-xl text-red-500 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  )}
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                  {legs.length === 0 && (
                    <p className="text-xs opacity-45 text-center py-8">
                      No legs planned yet. Add your first destination above to run real-time compliance checks.
                    </p>
                  )}
                </div>
              </div>

              {/* Regulation Alerts Sidebar */}
              <div className="bg-white border border-black/10 rounded-3xl p-6 space-y-4 h-fit">
                <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                  <Bell size={15} className="text-orange-600" /> 2026 Regulation Feed
                </h3>
                <div className="space-y-3">
                  {regulations.map((reg) => (
                    <div key={reg.id} className="p-4 rounded-2xl bg-[#F5F2ED]/70 border border-black/5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                          {reg.country_code}
                        </span>
                        <span
                          className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            reg.severity === 'critical'
                              ? 'bg-red-100 text-red-700'
                              : reg.severity === 'warning'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {reg.severity}
                        </span>
                      </div>
                      <p className="text-xs font-bold">{reg.title}</p>
                      <p className="text-[11px] opacity-60 leading-relaxed">{reg.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vault' && (
          <DocumentVault
            profile={profile}
            onProfileUpdated={setProfile}
            onDataChanged={loadWorkspaceData}
            canEdit={canEdit}
          />
        )}

        {activeTab === 'tools' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <CurrencyConverter />
              <div className="bg-white border border-black/10 rounded-3xl p-8 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                  <DollarSign size={16} className="text-orange-600" /> Per-Leg Visa Cost Breakdown
                </h3>
                <div className="space-y-2.5">
                  {legs.map((l) => (
                    <div key={l.id} className="flex justify-between text-xs p-3 rounded-xl bg-[#F5F2ED]/70">
                      <span className="font-bold">
                        {l.country_name} ({l.visa_requirement || 'check'})
                      </span>
                      <span className="font-mono">${(l.estimated_cost || 0).toFixed(2)}</span>
                    </div>
                  ))}
                  {legs.length === 0 && <p className="text-xs opacity-45">Add legs in Explorer to estimate costs.</p>}
                </div>
                <div className="pt-4 border-t border-black/10 flex justify-between items-center">
                  <span className="text-xs font-bold uppercase opacity-50">Total Estimated Visa Spend</span>
                  <span className="text-2xl font-serif italic">
                    ${(report?.total_estimated_visa_cost || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <ComplianceHistoryChart timeline={report?.timeline || []} />
          </div>
        )}

        {activeTab === 'workspace' && <WorkspaceAdmin />}
      </main>
    </div>
  );
}
