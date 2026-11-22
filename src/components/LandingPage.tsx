import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, MapPin, FileText, Globe, ArrowRight, CheckCircle, Building2, X, Lock } from 'lucide-react';
import { useAuth } from '../lib/authContext';

export default function LandingPage() {
  const { authConfig, signInWithMicrosoft, signInDev, error: ctxError } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [email, setEmail] = useState('sujay@bordermath.io');
  const [displayName, setDisplayName] = useState('Sujay');
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleAzureSignIn = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      await signInWithMicrosoft();
    } catch (e: any) {
      setAuthError(e?.message || 'Microsoft Entra ID sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      await signInDev(email, displayName);
    } catch (err: any) {
      setAuthError(err?.message || 'Sign-in failed. Is BorderMath-middleware running on port 8080?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] text-[#141414] font-sans selection:bg-orange-100">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-40 px-8 py-6 flex justify-between items-center bg-[#F5F2ED]/80 backdrop-blur-md border-b border-black/5">
        <div className="flex items-center gap-2">
          <Globe size={24} className="text-orange-600" />
          <span className="text-xl font-serif italic tracking-tight">BorderMath</span>
          <span className="ml-2 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/5 text-black/60">
            Multi-Tenant v2
          </span>
        </div>
        <button
          onClick={() => setShowAuthModal(true)}
          className="text-[10px] font-bold uppercase tracking-widest bg-[#141414] text-white px-6 py-2.5 rounded-full hover:bg-orange-600 transition-all cursor-pointer"
        >
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center px-8 md:px-24 pt-28 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="w-12 h-[1px] bg-orange-600" />
              <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-orange-600">
                Strategic Global Mobility
              </span>
            </div>
            <h1 className="text-[11vw] md:text-[7vw] font-serif italic leading-[0.88] tracking-tighter mb-8">
              Global <br />
              <span className="relative">
                Mobility.
                <motion.svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 400 20"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.8, delay: 0.3 }}
                >
                  <path d="M0 10 Q100 0 200 10 T400 10" fill="none" stroke="#ea580c" strokeWidth="2.5" opacity="0.4" />
                </motion.svg>
              </span>
            </h1>
            <p className="text-lg md:text-xl font-light leading-relaxed opacity-65 mb-10 max-w-lg">
              Manage presence across 190+ jurisdictions. Powered by a Rust compliance engine, Go multi-tenant gateway, and Microsoft Entra ID enterprise authentication.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <button
                onClick={() => setShowAuthModal(true)}
                className="group relative bg-[#141414] text-white px-10 py-5 rounded-full text-xs font-bold uppercase tracking-widest overflow-hidden transition-all hover:scale-105 cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-3">
                  Launch Workspace <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-orange-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </button>
              <div className="flex items-center gap-3 px-5 py-3.5 bg-white/70 rounded-full border border-black/5">
                <Shield size={16} className="text-orange-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                  Entra ID SSO + Tenant Isolation
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative"
          >
            <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl border border-black/5 space-y-6">
              <div className="flex items-center justify-between border-b border-black/5 pb-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Polyglot Architecture</p>
                  <p className="text-2xl font-serif italic">Zero-Trust Compliance Stack</p>
                </div>
                <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                  <CheckCircle size={24} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: Shield, title: 'Go API Gateway', desc: 'Microsoft Entra ID JWKS, Tenant RBAC & Rate Limiting' },
                  { icon: MapPin, title: 'Rust Math Engine', desc: 'Exact 90/180 Schengen & 183-Day Tax Residency' },
                  { icon: FileText, title: 'Python Vault Service', desc: 'Tenant-Isolated Document Vault, Live FX & Regs' },
                  { icon: Building2, title: 'Multi-Tenant Orgs', desc: 'Switch workspaces, invite teams, audit every change' },
                ].map((item) => (
                  <div key={item.title} className="p-4 rounded-2xl bg-[#F5F2ED]/70 border border-black/5">
                    <item.icon size={18} className="text-orange-600 mb-2" />
                    <p className="text-xs font-bold uppercase tracking-wider mb-1">{item.title}</p>
                    <p className="text-xs opacity-60 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sign In Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#F5F2ED] border border-black/10 rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative"
            >
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <Lock size={16} className="text-orange-600" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                  Enterprise Identity
                </span>
              </div>
              <h2 className="text-3xl font-serif italic mb-2">Sign in to BorderMath</h2>
              <p className="text-xs opacity-60 mb-6">
                Authenticate via Microsoft Entra ID (Azure AD) or use local workspace sign-in for development.
              </p>

              {(authError || ctxError) && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {authError || ctxError}
                </div>
              )}

              {/* Microsoft Entra ID Button */}
              <button
                type="button"
                disabled={submitting}
                onClick={handleAzureSignIn}
                className="w-full flex items-center justify-center gap-3 bg-[#141414] text-white py-3.5 px-5 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-[#2a2a2a] transition-all cursor-pointer disabled:opacity-50"
              >
                <svg width="16" height="16" viewBox="0 0 21 21" fill="none">
                  <rect x="1" y="1" width="9" height="9" fill="#F25022" />
                  <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
                  <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
                  <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
                </svg>
                Continue with Microsoft Entra ID
              </button>

              {!authConfig?.azure.enabled && (
                <p className="text-[10px] opacity-45 mt-2 text-center">
                  Azure SSO activates automatically once <code>AZURE_TENANT_ID</code> &amp; <code>AZURE_CLIENT_ID</code> are set in middleware.
                </p>
              )}

              {/* Local Dev Hybrid Sign-In */}
              {(authConfig?.dev_auth_enabled ?? true) && (
                <>
                  <div className="my-6 flex items-center gap-3">
                    <div className="h-[1px] flex-1 bg-black/10" />
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">
                      Or Local Dev JWT
                    </span>
                    <div className="h-[1px] flex-1 bg-black/10" />
                  </div>

                  <form onSubmit={handleDevSignIn} className="space-y-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase opacity-50 block mb-1">Work Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-600"
                        placeholder="you@company.com"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase opacity-50 block mb-1">Display Name</label>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-600"
                        placeholder="Your Name"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-orange-600 text-white py-3.5 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-orange-700 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? 'Authenticating...' : 'Enter Workspace'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
