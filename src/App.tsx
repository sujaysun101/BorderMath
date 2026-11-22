import React from 'react';
import { Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './lib/authContext';
import BordermathApp from './components/BordermathApp';
import LandingPage from './components/LandingPage';

function AppShell() {
  const { loading, user, activeTenant } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-[#F5F2ED]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
          className="text-[#141414] opacity-25"
        >
          <Globe size={48} />
        </motion.div>
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] opacity-40">
          Connecting to BorderMath Gateway
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {user && activeTenant ? (
        <motion.div key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <BordermathApp />
        </motion.div>
      ) : (
        <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LandingPage />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
