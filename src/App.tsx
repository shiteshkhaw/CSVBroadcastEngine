/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  Link as LinkIcon,
  ArrowRight,
  MessageCircle
} from 'lucide-react';

export default function App() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState({ title: '', desc: '', type: 'success' });

  const inputRef = useRef<HTMLInputElement>(null);

  const triggerPopup = (title: string, desc: string, type: 'success' | 'error') => {
    setPopupContent({ title, desc, type });
    setShowPopup(true);
  };

  const testConnection = async () => {
    if (!webhookUrl) {
      triggerPopup('Missing URL', 'Please enter your n8n webhook URL before testing.', 'error');
      return;
    }

    try {
      const url = new URL(webhookUrl);
      if (!url.protocol.startsWith('http')) {
        throw new Error('Invalid protocol');
      }
    } catch (e) {
      triggerPopup('Invalid URL', 'The provided URL is not valid. Please include http:// or https://', 'error');
      setConnectionStatus('error');
      return;
    }

    setIsTesting(true);
    try {
      // Use no-cors to bypass CORS restrictions.
      // The request reaches n8n (visible in executions).
      // Fake/unreachable URLs throw a network error.
      await fetch(webhookUrl, { method: 'POST', mode: 'no-cors' });
      setConnectionStatus('success');
      triggerPopup(
        'Connection Established',
        'Successfully connected to the n8n webhook. You may now upload your CSV and launch the broadcast.',
        'success'
      );
    } catch (err) {
      setConnectionStatus('error');
      triggerPopup(
        'Connection Failed',
        'Could not reach the webhook. Please verify the URL and ensure your n8n instance is running.',
        'error'
      );
    } finally {
      setIsTesting(false);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    if (selectedFile.name.toLowerCase().endsWith('.csv') || selectedFile.type === 'text/csv') {
      setFile(selectedFile);
    } else {
      triggerPopup('Invalid File', 'Please upload a valid CSV file containing your contacts.', 'error');
      setFile(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const submitBroadcast = async () => {
    if (!webhookUrl) {
      triggerPopup('Configuration Required', 'Please configure and test your webhook URL first.', 'error');
      return;
    }
    if (!file) {
      triggerPopup('File Required', 'Please upload a CSV file to broadcast.', 'error');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("data", file, file.name);

      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: formData,
      });

      triggerPopup(
        'Broadcast Initiated',
        'Your contact list has been successfully transmitted to the automation engine.',
        'success'
      );
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      console.error("Broadcast error:", err);
      triggerPopup(
        'Transmission Failed',
        'An error occurred while sending the broadcast. Please check your connection and try again.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200 relative overflow-hidden flex flex-col">
      {/* Background Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 z-10 w-full max-w-4xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/10 shadow-2xl backdrop-blur-xl mb-4">
            <MessageCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-zinc-200 to-zinc-500 pb-2">
            CSV WhatsApp Broadcast Engine
          </h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Upload your contacts, connect to your automation webhook, and launch high-volume WhatsApp campaigns instantly.
          </p>
        </header>

        {/* Console Container */}
        <div className="w-full grid gap-8 md:grid-cols-2 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
          
          {/* Step 1: Webhook */}
          <section className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl hover:bg-white/[0.03] transition-colors duration-500 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <LinkIcon className="w-24 h-24 text-zinc-500 rotate-12" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 text-white font-medium text-sm shadow-inner ring-1 ring-white/20">
                  1
                </div>
                <h2 className="text-xl font-semibold text-white">System Connection</h2>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest pl-1">n8n Webhook Endpoint</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <LinkIcon className="h-4 w-4 text-zinc-500" />
                    </div>
                    <input
                      type="url"
                      value={webhookUrl}
                      onChange={(e) => {
                        setWebhookUrl(e.target.value);
                        setConnectionStatus('idle');
                      }}
                      placeholder="https://your-n8n-instance.com/..."
                      className="w-full pl-11 pr-4 py-3.5 bg-zinc-900/50 border border-white/10 rounded-xl focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all text-white placeholder-zinc-600 text-sm shadow-inner"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={testConnection}
                    disabled={isTesting || !webhookUrl}
                    className="px-6 py-3 rounded-xl font-medium text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2
                      bg-white text-zinc-950 hover:bg-zinc-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]"
                  >
                    {isTesting ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</>
                    ) : (
                      'Test Connection'
                    )}
                  </button>
                  
                  {connectionStatus === 'success' && (
                    <div className="flex items-center gap-2 text-sm text-emerald-400 font-medium animate-in slide-in-from-left-4 fade-in">
                      <CheckCircle className="w-4 h-4" /> Configured
                    </div>
                  )}
                  {connectionStatus === 'error' && (
                    <div className="flex items-center gap-2 text-sm text-red-400 font-medium animate-in slide-in-from-left-4 fade-in">
                      <AlertCircle className="w-4 h-4" /> Error
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Step 2: Data Source */}
          <section className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl hover:bg-white/[0.03] transition-colors duration-500 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <FileText className="w-24 h-24 text-zinc-500 -rotate-12" />
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 text-white font-medium text-sm shadow-inner ring-1 ring-white/20">
                  2
                </div>
                <h2 className="text-xl font-semibold text-white">Data Source</h2>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                {!file ? (
                  <div
                    className={`relative border border-dashed rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer flex flex-col items-center justify-center
                      ${dragActive
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                      }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                  >
                    <input
                      ref={inputRef}
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-zinc-400 shadow-inner group-hover:text-white group-hover:scale-110 transition-all">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-medium text-white mb-1">Select Contact List</h3>
                    <p className="text-xs text-zinc-500">Drag & drop your CSV file</p>
                  </div>
                ) : (
                  <div className="border border-emerald-500/30 rounded-2xl p-6 bg-emerald-500/5 flex items-center justify-between group/file">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500/30 rounded-xl flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-medium text-white truncate max-w-[150px] sm:max-w-xs">{file.name}</p>
                        <p className="text-xs text-emerald-400/70 mt-1">{(file.size / 1024).toFixed(1)} KB • CSV Format</p>
                      </div>
                    </div>
                    <button
                      onClick={removeFile}
                      disabled={loading}
                      className="p-2.5 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all disabled:opacity-50 shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Step 3: Action */}
          <section className="md:col-span-2 mt-4">
            <button
              onClick={submitBroadcast}
              disabled={!file || connectionStatus !== 'success' || loading}
              className={`w-full py-5 px-6 rounded-2xl font-bold tracking-wide transition-all duration-500 flex items-center justify-center gap-3 text-sm
                ${(!file || connectionStatus !== 'success')
                  ? 'bg-white/5 text-zinc-500 cursor-not-allowed border border-white/5'
                  : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] scale-100 hover:scale-[1.01]'
                }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Transmitting Payload...
                </>
              ) : (
                <>
                  Engage Broadcast Sequence
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center pb-8 z-10 animate-in fade-in duration-1000 delay-500">
        <p className="text-zinc-600 text-xs font-medium uppercase tracking-[0.2em]">
          by shitesh khaw
        </p>
      </footer>

      {/* Modal Overlay Component */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-xl animate-in fade-in duration-200 ease-out">
          <div className="bg-zinc-900 border border-white/10 p-8 sm:p-10 max-w-sm w-full rounded-3xl shadow-2xl relative animate-in zoom-in-95 duration-300 ease-out">
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-5 right-5 text-zinc-500 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center mt-2">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-8 border relative ${
                popupContent.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {/* Glow ring */}
                <div className={`absolute inset-0 rounded-2xl blur-xl opacity-50 ${
                  popupContent.type === 'success' ? 'bg-emerald-500/30' : 'bg-red-500/30'
                }`} />
                {popupContent.type === 'success' ? (
                  <CheckCircle className="w-10 h-10 relative z-10" />
                ) : (
                  <AlertCircle className="w-10 h-10 relative z-10" />
                )}
              </div>

              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">{popupContent.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-8 px-4">
                {popupContent.desc}
              </p>

              <button
                onClick={() => setShowPopup(false)}
                className="w-full py-3.5 bg-white text-zinc-950 font-semibold rounded-xl hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
