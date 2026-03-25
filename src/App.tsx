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
  ArrowRight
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

      // Use no-cors to bypass CORS restrictions.
      // The CSV data reaches n8n and the workflow processes it.
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: formData,
      });

      // With no-cors we get an opaque response (can't read status),
      // but if fetch didn't throw, the request was sent successfully.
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
    <div className="min-h-screen bg-[#f9f8f6] text-[#1a1a1a] font-sans selection:bg-[#1a1a1a] selection:text-white pb-20">
      {/* Header */}
      <header className="pt-16 pb-12 text-center px-6">
        <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#1a1a1a] mb-3">
          Makhija Quantum AI
        </h1>
        <div className="flex items-center justify-center gap-4">
          <div className="h-[1px] w-12 bg-[#d1cdc7]"></div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#666666] font-medium">
            Broadcast Engine
          </p>
          <div className="h-[1px] w-12 bg-[#d1cdc7]"></div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-2xl mx-auto px-6">
        <div className="bg-white p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#e5e0d8]">

          {/* Step 1: Webhook Configuration */}
          <section className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-8 h-8 rounded-full border border-[#1a1a1a] text-[#1a1a1a] text-sm font-serif italic">1</span>
              <h2 className="font-serif text-2xl text-[#1a1a1a]">System Connection</h2>
            </div>

            <div className="space-y-4 pl-12">
              <label className="block text-xs text-[#666666] uppercase tracking-wider font-medium">n8n Webhook Endpoint</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <LinkIcon className="h-4 w-4 text-[#999999]" />
                  </div>
                  <input
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => {
                      setWebhookUrl(e.target.value);
                      setConnectionStatus('idle');
                    }}
                    placeholder="https://your-n8n-instance.com/webhook/..."
                    className="w-full pl-11 pr-4 py-3 bg-[#f9f8f6] border border-[#e5e0d8] focus:border-[#1a1a1a] focus:ring-1 focus:ring-[#1a1a1a] outline-none transition-all text-[#1a1a1a] placeholder-[#999999] text-sm"
                  />
                </div>
                <button
                  onClick={testConnection}
                  disabled={isTesting || !webhookUrl}
                  className="px-6 py-3 bg-white border border-[#1a1a1a] text-[#1a1a1a] text-xs uppercase tracking-widest hover:bg-[#1a1a1a] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap flex items-center justify-center min-w-[180px]"
                >
                  {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Test Connection'}
                </button>
              </div>
              {connectionStatus === 'success' && (
                <p className="text-sm text-green-700 flex items-center gap-2 mt-2 animate-in fade-in">
                  <CheckCircle className="w-4 h-4" /> Connection verified and active
                </p>
              )}
            </div>
          </section>

          <div className="h-[1px] w-full bg-[#f0ede8] mb-12"></div>

          {/* Step 2: File Upload */}
          <section className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-8 h-8 rounded-full border border-[#1a1a1a] text-[#1a1a1a] text-sm font-serif italic">2</span>
              <h2 className="font-serif text-2xl text-[#1a1a1a]">Data Source</h2>
            </div>

            <div className="pl-12">
              {!file ? (
                <div
                  className={`relative border border-dashed p-10 text-center transition-all duration-300 cursor-pointer
                    ${dragActive
                      ? 'border-[#1a1a1a] bg-[#f9f8f6]'
                      : 'border-[#d1cdc7] hover:border-[#1a1a1a] hover:bg-[#f9f8f6]'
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
                  <div className="w-12 h-12 bg-white border border-[#e5e0d8] rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <UploadCloud className="w-5 h-5 text-[#1a1a1a]" />
                  </div>
                  <h3 className="font-serif text-lg text-[#1a1a1a] mb-1">Upload Contact List</h3>
                  <p className="text-sm text-[#666666]">Drag and drop your CSV file, or click to browse</p>
                </div>
              ) : (
                <div className="border border-[#e5e0d8] p-6 flex items-center justify-between bg-[#f9f8f6]">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white border border-[#e5e0d8] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-[#1a1a1a]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#1a1a1a]">{file.name}</p>
                      <p className="text-xs text-[#666666] mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    onClick={removeFile}
                    disabled={loading}
                    className="p-2 text-[#999999] hover:text-[#1a1a1a] transition-colors disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Step 3: Action */}
          <section className="pl-12">
            <button
              onClick={submitBroadcast}
              disabled={!file || connectionStatus !== 'success' || loading}
              className={`w-full py-4 px-6 text-xs uppercase tracking-[0.2em] font-medium transition-all flex items-center justify-center gap-3
                ${(!file || connectionStatus !== 'success')
                  ? 'bg-[#f0ede8] text-[#999999] cursor-not-allowed border border-[#e5e0d8]'
                  : 'bg-[#1a1a1a] text-white hover:bg-[#333333] shadow-[0_4px_14px_0_rgb(0,0,0,0.1)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)]'
                }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Transmitting...
                </>
              ) : (
                <>
                  Launch Broadcast
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </section>

        </div>
      </main>

      {/* Popup Modal */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1a1a1a]/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 md:p-10 max-w-sm w-full shadow-2xl border border-[#e5e0d8] relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 text-[#999999] hover:text-[#1a1a1a] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 border ${popupContent.type === 'success' ? 'bg-[#f0fdf4] border-[#bbf7d0]' : 'bg-[#fef2f2] border-[#fecaca]'}`}>
                {popupContent.type === 'success' ? (
                  <CheckCircle className="w-8 h-8 text-green-700" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-red-700" />
                )}
              </div>

              <h3 className="font-serif text-2xl text-[#1a1a1a] mb-3">{popupContent.title}</h3>
              <p className="text-sm text-[#666666] leading-relaxed mb-8">
                {popupContent.desc}
              </p>

              <button
                onClick={() => setShowPopup(false)}
                className="w-full py-3 bg-[#1a1a1a] text-white text-xs uppercase tracking-widest hover:bg-[#333333] transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
