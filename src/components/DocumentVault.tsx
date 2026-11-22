import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Shield,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import { UserProfile, VaultDocument, Visa, VisaApplication } from '../types';
import { api } from '../lib/api';

interface Props {
  profile: UserProfile | null;
  onProfileUpdated: (p: UserProfile) => void;
  onDataChanged: () => void;
  canEdit: boolean;
}

const CITIZENSHIP_OPTIONS = [
  { code: 'US', label: 'United States' },
  { code: 'IN', label: 'India' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'CA', label: 'Canada' },
  { code: 'AU', label: 'Australia' },
  { code: 'DE', label: 'Germany' },
  { code: 'FR', label: 'France' },
  { code: 'SG', label: 'Singapore' },
  { code: 'JP', label: 'Japan' },
];

export default function DocumentVault({ profile, onProfileUpdated, onDataChanged, canEdit }: Props) {
  const [visas, setVisas] = useState<Visa[]>([]);
  const [applications, setApplications] = useState<VisaApplication[]>([]);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);

  // Profile form state
  const [citizenships, setCitizenships] = useState<string[]>(profile?.citizenships || ['US']);
  const [passportNumber, setPassportNumber] = useState(profile?.passport_number || '');
  const [passportExpiry, setPassportExpiry] = useState(profile?.passport_expiry || '');
  const [alertMonths, setAlertMonths] = useState(profile?.passport_alert_threshold_months || 9);

  // Visa form state
  const [visaCountry, setVisaCountry] = useState('FR');
  const [visaType, setVisaType] = useState('Schengen Multi-Entry');
  const [visaExpiry, setVisaExpiry] = useState('2027-06-30');

  // Application form state
  const [appCountry, setAppCountry] = useState('JP');
  const [appType, setAppType] = useState('Digital Nomad Visa');
  const [appDate, setAppDate] = useState(new Date().toISOString().slice(0, 10));
  const [appCase, setAppCase] = useState('');

  // Upload state
  const [uploadCategory, setUploadCategory] = useState<'passport' | 'visa' | 'insurance' | 'other'>('passport');
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setCitizenships(profile.citizenships || ['US']);
      setPassportNumber(profile.passport_number || '');
      setPassportExpiry(profile.passport_expiry || '');
      setAlertMonths(profile.passport_alert_threshold_months || 9);
    }
  }, [profile]);

  const loadVault = useCallback(async () => {
    try {
      const [vRes, aRes, dRes] = await Promise.all([
        api.listVisas(),
        api.listVisaApplications(),
        api.listDocuments(),
      ]);
      setVisas(vRes.visas || []);
      setApplications(aRes.applications || []);
      setDocuments(dRes.documents || []);
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    loadVault();
  }, [loadVault]);

  const toggleCitizenship = (code: string) => {
    if (!canEdit) return;
    setCitizenships((prev) =>
      prev.includes(code) ? (prev.length > 1 ? prev.filter((c) => c !== code) : prev) : [...prev, code]
    );
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await api.updateProfile({
      citizenships,
      passport_number: passportNumber || null,
      passport_expiry: passportExpiry || null,
      passport_alert_threshold_months: Number(alertMonths) || 9,
    });
    onProfileUpdated(updated);
    onDataChanged();
    setFeedback('Passport profile saved and compliance recalculated.');
  };

  const handleAddVisa = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createVisa({
      country_code: visaCountry.toUpperCase(),
      visa_type: visaType,
      expiry_date: visaExpiry,
    });
    await loadVault();
    onDataChanged();
    setFeedback('Visa added to tenant vault.');
  };

  const handleAddApp = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createVisaApplication({
      country_code: appCountry.toUpperCase(),
      visa_type: appType,
      application_date: appDate,
      status: 'pending',
      case_number: appCase || undefined,
    });
    setAppCase('');
    await loadVault();
    setFeedback('Visa application recorded.');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await api.uploadDocument(file, uploadCategory);
      await loadVault();
      setFeedback(`Uploaded "${file.name}" to tenant-isolated vault.`);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">Tenant-Isolated Vault</p>
          <h2 className="text-3xl font-serif italic">Passports, Visas &amp; Encrypted Records</h2>
        </div>
        <button
          onClick={() => api.exportVaultCsv()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-bold uppercase tracking-widest hover:bg-orange-600 transition-colors cursor-pointer"
        >
          <FileSpreadsheet size={15} /> Export Vault CSV
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs font-medium">
          {feedback}
        </div>
      )}

      {/* Passport & Citizenships */}
      <form onSubmit={saveProfile} className="bg-white border border-black/10 rounded-3xl p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <Shield size={16} className="text-orange-600" /> Passport &amp; Citizenships
          </h3>
          {canEdit && (
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-orange-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-orange-700 cursor-pointer"
            >
              Save Profile
            </button>
          )}
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase opacity-45 block mb-2">
            Active Passports / Citizenships (used for optimal visa resolution)
          </label>
          <div className="flex flex-wrap gap-2">
            {CITIZENSHIP_OPTIONS.map((c) => {
              const active = citizenships.includes(c.code);
              return (
                <button
                  type="button"
                  key={c.code}
                  onClick={() => toggleCitizenship(c.code)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#141414] text-white' : 'bg-[#F5F2ED] text-[#141414]/70 hover:bg-black/10'
                  }`}
                >
                  {c.code} · {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase opacity-45 block mb-1">Passport Number</label>
            <input
              type="text"
              disabled={!canEdit}
              value={passportNumber}
              onChange={(e) => setPassportNumber(e.target.value)}
              placeholder="e.g. X12345678"
              className="w-full bg-gray-50 border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase opacity-45 block mb-1">Passport Expiry</label>
            <input
              type="date"
              disabled={!canEdit}
              value={passportExpiry}
              onChange={(e) => setPassportExpiry(e.target.value)}
              className="w-full bg-gray-50 border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase opacity-45 block mb-1">Alert Threshold (Months)</label>
            <input
              type="number"
              min={6}
              max={24}
              disabled={!canEdit}
              value={alertMonths}
              onChange={(e) => setAlertMonths(Number(e.target.value))}
              className="w-full bg-gray-50 border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          </div>
        </div>
      </form>

      {/* Document Storage Upload */}
      <div className="bg-white border border-black/10 rounded-3xl p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <FileText size={16} className="text-orange-600" /> Stored Vault Files (SHA-256 Verified)
          </h3>
          {canEdit && (
            <div className="flex items-center gap-2">
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as any)}
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs font-bold"
              >
                <option value="passport">Passport</option>
                <option value="visa">Visa</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </select>
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141414] text-white text-xs font-bold uppercase tracking-wider hover:bg-orange-600 cursor-pointer">
                <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload File'}
                <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
              </label>
            </div>
          )}
        </div>

        {documents.length === 0 ? (
          <p className="text-xs opacity-45">No documents uploaded to this tenant vault yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F2ED]/80">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{doc.filename}</p>
                  <p className="text-[10px] uppercase opacity-50">
                    {doc.category} · {(doc.size_bytes / 1024).toFixed(1)} KB · sha256:{doc.sha256.slice(0, 10)}…
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => api.downloadDocument(doc.id, doc.filename)}
                    className="p-2 rounded-xl hover:bg-black/5 cursor-pointer"
                    title="Download"
                  >
                    <Download size={15} />
                  </button>
                  {canEdit && (
                    <button
                      onClick={async () => {
                        await api.deleteDocument(doc.id);
                        await loadVault();
                      }}
                      className="p-2 rounded-xl text-red-500 hover:bg-red-50 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Visas & Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-black/10 rounded-3xl p-8 space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-widest">Active Visas</h3>
          {canEdit && (
            <form onSubmit={handleAddVisa} className="grid grid-cols-3 gap-2">
              <input
                value={visaCountry}
                onChange={(e) => setVisaCountry(e.target.value)}
                maxLength={2}
                placeholder="FR"
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs font-bold uppercase"
              />
              <input
                value={visaType}
                onChange={(e) => setVisaType(e.target.value)}
                placeholder="Visa type"
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs"
              />
              <div className="flex gap-1">
                <input
                  type="date"
                  value={visaExpiry}
                  onChange={(e) => setVisaExpiry(e.target.value)}
                  className="flex-1 bg-gray-50 border border-black/10 rounded-xl px-2 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="px-3 rounded-xl bg-orange-600 text-white hover:bg-orange-700 cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
            </form>
          )}
          <div className="space-y-2.5">
            {visas.map((v) => (
              <div key={v.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F5F2ED]/70">
                <div>
                  <p className="text-sm font-bold">
                    {v.country_code} — {v.visa_type}
                  </p>
                  <p className="text-xs opacity-50">Expires {v.expiry_date}</p>
                </div>
                {canEdit && (
                  <button
                    onClick={async () => {
                      await api.deleteVisa(v.id);
                      await loadVault();
                      onDataChanged();
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
            {visas.length === 0 && <p className="text-xs opacity-40">No visas stored yet.</p>}
          </div>
        </div>

        <div className="bg-white border border-black/10 rounded-3xl p-8 space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-widest">Visa Applications Tracker</h3>
          {canEdit && (
            <form onSubmit={handleAddApp} className="grid grid-cols-2 gap-2">
              <input
                value={appCountry}
                onChange={(e) => setAppCountry(e.target.value)}
                maxLength={2}
                placeholder="Country (e.g. JP)"
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs font-bold uppercase"
              />
              <input
                value={appType}
                onChange={(e) => setAppType(e.target.value)}
                placeholder="Visa type"
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={appDate}
                onChange={(e) => setAppDate(e.target.value)}
                className="bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs"
              />
              <div className="flex gap-1">
                <input
                  value={appCase}
                  onChange={(e) => setAppCase(e.target.value)}
                  placeholder="Case #"
                  className="flex-1 bg-gray-50 border border-black/10 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="px-3 rounded-xl bg-[#141414] text-white hover:bg-orange-600 cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
            </form>
          )}
          <div className="space-y-2.5">
            {applications.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F5F2ED]/70">
                <div>
                  <p className="text-sm font-bold">
                    {a.country_code} — {a.visa_type}
                  </p>
                  <p className="text-xs opacity-50">
                    Applied {a.application_date} {a.case_number ? `· #${a.case_number}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    disabled={!canEdit}
                    value={a.status}
                    onChange={async (e) => {
                      await api.updateVisaApplication(a.id, { status: e.target.value as any });
                      await loadVault();
                    }}
                    className="bg-white border border-black/10 rounded-lg px-2 py-1 text-[10px] font-bold uppercase"
                  >
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                    <option value="withdrawn">withdrawn</option>
                  </select>
                  {a.status === 'approved' ? (
                    <CheckCircle2 size={15} className="text-green-600" />
                  ) : a.status === 'rejected' ? (
                    <AlertTriangle size={15} className="text-red-500" />
                  ) : (
                    <Clock size={15} className="text-orange-500" />
                  )}
                </div>
              </div>
            ))}
            {applications.length === 0 && <p className="text-xs opacity-40">No applications tracked yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
