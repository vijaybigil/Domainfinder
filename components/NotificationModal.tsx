import React, { useState } from 'react';
import { X, Bell } from 'lucide-react';
import { registerNotification } from '../services/domainService';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  domain: string;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose, domain }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    await registerNotification(email, domain);
    setStatus('success');
    setTimeout(() => {
      onClose();
      setStatus('idle');
      setEmail('');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-scale-in">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2 text-sky-600">
            <Bell className="w-5 h-5" />
            <h3 className="font-bold text-lg">Get Notified</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {status === 'success' ? (
          <div className="py-8 text-center text-emerald-600">
            <p className="font-semibold text-lg">All set!</p>
            <p className="text-sm text-slate-500">We'll email you if {domain} becomes available.</p>
          </div>
        ) : (
          <>
            <p className="text-slate-600 mb-6">
              The domain <strong className="text-slate-900">{domain}</strong> is currently taken. 
              Enter your email to receive an alert if it becomes available.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                  placeholder="you@example.com"
                />
              </div>
              <button 
                type="submit"
                disabled={status === 'submitting'}
                className="w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-70"
              >
                {status === 'submitting' ? 'Setting up...' : 'Notify Me'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};