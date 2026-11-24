import React, { useState, useEffect } from 'react';

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const [bio, setBio] = useState('');
  const [clientName, setClientName] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [platform, setPlatform] = useState('Upwork Cover Letter');
  const [tone, setTone] = useState('Persuasive & Direct');
  const [proposal, setProposal] = useState('');
  const [loading, setLoading] = useState(false);
  const [savedProposals, setSavedProposals] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_key') || '';
    const savedBio = localStorage.getItem('user_bio') || '';
    const savedList = JSON.parse(localStorage.getItem('proposals') || '[]');
    setApiKey(savedKey);
    setBio(savedBio);
    setSavedProposals(savedList);
  }, []);

  const saveSettings = () => {
    localStorage.setItem('gemini_key', apiKey);
    localStorage.setItem('user_bio', bio);
    setShowSettings(false);
    showToast('Settings & profile saved!', 'success');
  };

  const generateProposal = async () => {
    if (!apiKey) {
      showToast('Please set your Gemini API Key in Settings first.', 'warning');
      setShowSettings(true);
      return;
    }
    if (!jobDesc.trim()) {
      showToast('Please enter a job description first.', 'warning');
      return;
    }

    setLoading(true);
    setProposal('');

    const prompt = `You are an expert freelancer copywriter. Create a high-converting ${platform} in a ${tone} tone.
    
Client Name/Company: ${clientName || 'Hiring Manager'}
User Bio/Experience: ${bio}
Job Description: ${jobDesc}

Requirements:
- Start with a compelling hook addressed to ${clientName || 'the client'}.
- Highlight relevant experience from the bio that solves the job post needs.
- Include a clear Call to Action (CTA).
- Do not use placeholder brackets like [Your Name] or [Insert Link]. Use provided info naturally.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );

      const data = await response.json();
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        setProposal(data.candidates[0].content.parts[0].text);
        showToast('Proposal generated!', 'success');
      } else {
        showToast('Error generating proposal. Check API Key or quota.', 'error');
      }
    } catch (err) {
      showToast('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text, id = 'main') => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const saveToHistory = () => {
    if (!proposal) return;
    const item = {
      id: Date.now(),
      platform,
      client: clientName || 'Client',
      text: proposal,
      date: new Date().toLocaleDateString(),
    };
    const updated = [item, ...savedProposals];
    setSavedProposals(updated);
    localStorage.setItem('proposals', JSON.stringify(updated));
    showToast('Saved to proposal history!', 'success');
  };

  const deleteSaved = (id) => {
    const updated = savedProposals.filter((p) => p.id !== id);
    setSavedProposals(updated);
    localStorage.setItem('proposals', JSON.stringify(updated));
    showToast('Removed from history.', 'info');
  };

  const downloadText = () => {
    if (!proposal) return;
    const element = document.createElement('a');
    const file = new Blob([proposal], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `Proposal_${platform.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showToast('Proposal downloaded (.txt)', 'success');
  };

  return (
    <div className="pc-app">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .pc-app {
          position: relative;
          min-height: 100vh;
          background: radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.08), transparent 40%),
                      radial-gradient(circle at 85% 20%, rgba(99, 102, 241, 0.10), transparent 45%),
                      #070d19;
          color: #f1f5f9;
          font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          padding: 24px;
          overflow-x: hidden;
        }

        /* Ambient Motion Orbs */
        .pc-orb {
          position: fixed;
          border-radius: 9999px;
          filter: blur(80px);
          pointer-events: none;
          z-index: 0;
          opacity: 0.45;
        }

        .pc-orb-1 {
          width: 340px;
          height: 340px;
          background: #0ea5e9;
          top: -90px;
          left: -80px;
          animation: floatOrb1 14s ease-in-out infinite alternate;
        }

        .pc-orb-2 {
          width: 380px;
          height: 380px;
          background: #6366f1;
          bottom: -120px;
          right: -90px;
          animation: floatOrb2 16s ease-in-out infinite alternate;
        }

        .pc-orb-3 {
          width: 220px;
          height: 220px;
          background: #14b8a6;
          top: 45%;
          left: 50%;
          opacity: 0.18;
          animation: floatOrb3 12s ease-in-out infinite alternate;
        }

        @keyframes floatOrb1 {
          0% { transform: translate(0px, 0px) scale(1); }
          100% { transform: translate(65px, 45px) scale(1.12); }
        }

        @keyframes floatOrb2 {
          0% { transform: translate(0px, 0px) scale(1); }
          100% { transform: translate(-55px, -50px) scale(1.1); }
        }

        @keyframes floatOrb3 {
          0% { transform: translate(-50%, -50%) scale(0.95); }
          100% { transform: translate(-35%, -65%) scale(1.15); }
        }

        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.35); }
          50% { box-shadow: 0 0 22px 4px rgba(56, 189, 248, 0.22); }
        }

        @keyframes shimmerBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }

        @keyframes spinSlow {
          to { transform: rotate(360deg); }
        }

        .pc-container {
          position: relative;
          z-index: 1;
          max-width: 1240px;
          margin: 0 auto;
          animation: fadeSlideUp 0.5s ease-out both;
        }

        /* Header */
        .pc-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          padding: 16px 22px;
          margin-bottom: 24px;
          border-radius: 16px;
          background: rgba(15, 23, 42, 0.72);
          backdrop-filter: blur(14px);
          border: 1px solid rgba(148, 163, 184, 0.15);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
        }

        .pc-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pc-logo-badge {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          font-size: 20px;
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          box-shadow: 0 6px 18px rgba(56, 189, 248, 0.3);
          animation: pulseGlow 3.2s infinite ease-in-out;
        }

        .pc-title {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.02em;
          background: linear-gradient(90deg, #f8fafc 0%, #7dd3fc 55%, #a5b4fc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .pc-subtitle {
          margin: 2px 0 0;
          font-size: 12px;
          color: #94a3b8;
        }

        .pc-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .pc-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          padding: 6px 12px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.8);
          border: 1px solid rgba(148, 163, 184, 0.16);
          color: #cbd5e1;
        }

        .pc-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .pc-dot-ready {
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
        }

        .pc-dot-missing {
          background: #f59e0b;
          box-shadow: 0 0 8px #f59e0b;
        }

        /* Buttons */
        .pc-btn {
          position: relative;
          overflow: hidden;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.16s ease, box-shadow 0.2s ease, background 0.2s ease, opacity 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .pc-btn:hover:not(:disabled) {
          transform: translateY(-1.5px);
        }

        .pc-btn:active:not(:disabled) {
          transform: translateY(0px) scale(0.98);
        }

        .pc-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .pc-btn-settings {
          padding: 9px 15px;
          font-size: 13px;
          color: #f8fafc;
          background: rgba(30, 41, 59, 0.9);
          border: 1px solid rgba(148, 163, 184, 0.22);
        }

        .pc-btn-settings:hover {
          border-color: rgba(56, 189, 248, 0.5);
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.5);
        }

        .pc-btn-save {
          padding: 9px 18px;
          font-size: 14px;
          color: #042f2e;
          background: linear-gradient(135deg, #34d399, #10b981);
          box-shadow: 0 8px 20px rgba(16, 185, 129, 0.28);
        }

        .pc-btn-generate {
          width: 100%;
          padding: 14px 20px;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.01em;
          color: #061326;
          background: linear-gradient(135deg, #38bdf8 0%, #60a5fa 50%, #818cf8 100%);
          box-shadow: 0 10px 26px rgba(56, 189, 248, 0.32);
        }

        .pc-btn-generate::after {
          content: '';
          position: absolute;
          top: 0;
          left: -120%;
          width: 60%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
          transform: skewX(-20deg);
          transition: left 0.55s ease;
        }

        .pc-btn-generate:hover:not(:disabled)::after {
          left: 140%;
        }

        /* Cards & Inputs */
        .pc-card {
          background: rgba(15, 23, 42, 0.72);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 18px;
          padding: 22px;
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.28);
          transition: border-color 0.25s ease, transform 0.25s ease;
        }

        .pc-card:hover {
          border-color: rgba(125, 211, 252, 0.26);
        }

        .pc-settings-panel {
          margin-bottom: 24px;
          border-color: rgba(56, 189, 248, 0.35);
          animation: fadeSlideUp 0.28s ease-out both;
        }

        .pc-section-title {
          margin: 0 0 16px;
          font-size: 16px;
          font-weight: 700;
          color: #f8fafc;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pc-label {
          display: block;
          margin-bottom: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #cbd5e1;
        }

        .pc-input,
        .pc-select,
        .pc-textarea {
          width: 100%;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: rgba(2, 6, 23, 0.72);
          color: #f8fafc;
          font-size: 14px;
          font-family: inherit;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }

        .pc-input:focus,
        .pc-select:focus,
        .pc-textarea:focus {
          outline: none;
          border-color: #38bdf8;
          background: rgba(2, 6, 23, 0.9);
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.18);
        }

        .pc-grid-main {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
          margin-bottom: 28px;
        }

        @media (max-width: 900px) {
          .pc-grid-main {
            grid-template-columns: 1fr;
          }
        }

        .pc-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }

        @media (max-width: 540px) {
          .pc-grid-2 {
            grid-template-columns: 1fr;
          }
        }

        .pc-field {
          margin-bottom: 16px;
        }

        .pc-meta-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          color: #64748b;
          margin-top: -10px;
          margin-bottom: 14px;
        }

        /* Output Box */
        .pc-output-card {
          display: flex;
          flex-direction: column;
        }

        .pc-output-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 14px;
        }

        .pc-toolbar {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .pc-mini-btn {
          padding: 6px 11px;
          font-size: 12px;
          border-radius: 8px;
          color: #f8fafc;
          background: rgba(30, 41, 59, 0.95);
          border: 1px solid rgba(148, 163, 184, 0.2);
        }

        .pc-mini-btn:hover {
          border-color: rgba(125, 211, 252, 0.45);
        }

        .pc-mini-btn-save {
          background: rgba(16, 185, 129, 0.18);
          border-color: rgba(16, 185, 129, 0.45);
          color: #6ee7b7;
        }

        .pc-mini-btn-dl {
          background: rgba(99, 102, 241, 0.2);
          border-color: rgba(99, 102, 241, 0.45);
          color: #c7d2fe;
        }

        .pc-output-box {
          position: relative;
          flex: 1;
          min-height: 350px;
          max-height: 520px;
          overflow-y: auto;
          padding: 18px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.16);
          background: rgba(2, 6, 23, 0.78);
          white-space: pre-wrap;
          line-height: 1.65;
          font-size: 14px;
          color: #e2e8f0;
        }

        .pc-proposal-reveal {
          animation: fadeSlideUp 0.35s ease-out both;
        }

        /* Loading Motion State */
        .pc-loading-wrap {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding-top: 6px;
        }

        .pc-loading-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #7dd3fc;
          font-weight: 600;
        }

        .pc-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(56, 189, 248, 0.25);
          border-top-color: #38bdf8;
          border-radius: 50%;
          animation: spinSlow 0.8s linear infinite;
        }

        .pc-skeleton-line {
          position: relative;
          height: 14px;
          border-radius: 999px;
          background: rgba(30, 41, 59, 0.75);
          overflow: hidden;
        }

        .pc-skeleton-line::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(125, 211, 252, 0.16), transparent);
          animation: shimmerBar 1.4s infinite ease-in-out;
        }

        /* History */
        .pc-history-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
          gap: 16px;
        }

        .pc-history-card {
          background: rgba(2, 6, 23, 0.75);
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 14px;
          padding: 16px;
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
          animation: fadeSlideUp 0.35s ease-out both;
        }

        .pc-history-card:hover {
          transform: translateY(-3px);
          border-color: rgba(56, 189, 248, 0.4);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.35);
        }

        .pc-history-meta {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #94a3b8;
          margin-bottom: 8px;
          gap: 8px;
        }

        .pc-history-excerpt {
          font-size: 13px;
          line-height: 1.5;
          height: 60px;
          overflow: hidden;
          color: #cbd5e1;
          margin: 0 0 12px;
        }

        .pc-btn-delete {
          padding: 5px 10px;
          font-size: 12px;
          border-radius: 7px;
          color: #fca5a5;
          background: rgba(239, 68, 68, 0.14);
          border: 1px solid rgba(239, 68, 68, 0.35);
        }

        .pc-btn-delete:hover {
          background: rgba(239, 68, 68, 0.25);
        }

        /* Toast */
        .pc-toast {
          position: fixed;
          bottom: 22px;
          right: 22px;
          z-index: 50;
          padding: 11px 16px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          color: #f8fafc;
          background: rgba(15, 23, 42, 0.94);
          border: 1px solid rgba(56, 189, 248, 0.45);
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
          backdrop-filter: blur(12px);
          animation: fadeSlideUp 0.25s ease-out both;
        }
      `}</style>

      {/* Ambient Floating Motion Graphics */}
      <div className="pc-orb pc-orb-1" />
      <div className="pc-orb pc-orb-2" />
      <div className="pc-orb pc-orb-3" />

      {toast && (
        <div className="pc-toast" role="status">
          {toast.type === 'success' && '✅ '}
          {toast.type === 'warning' && '⚠️ '}
          {toast.type === 'error' && '❌ '}
          {toast.type === 'info' && 'ℹ️ '}
          {toast.message}
        </div>
      )}

      <div className="pc-container">
        {/* Header */}
        <header className="pc-header">
          <div className="pc-brand">
            <div className="pc-logo-badge">✨</div>
            <div>
              <h1 className="pc-title">ProposalCraft AI</h1>
              <p className="pc-subtitle">High-converting client proposals &amp; outreach studio</p>
            </div>
          </div>

          <div className="pc-header-actions">
            <span className="pc-status-pill">
              <span className={`pc-dot ${apiKey ? 'pc-dot-ready' : 'pc-dot-missing'}`} />
              {apiKey ? 'API Key Ready' : 'API Key Needed'}
            </span>
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="pc-btn pc-btn-settings"
            >
              ⚙️ {showSettings ? 'Close Settings' : 'Settings & Bio'}
            </button>
          </div>
        </header>

        {/* Settings Panel */}
        {showSettings && (
          <section className="pc-card pc-settings-panel">
            <h3 className="pc-section-title" style={{ color: '#7dd3fc' }}>
              Settings &amp; Profile
            </h3>
            <div className="pc-field">
              <label className="pc-label">Gemini API Key:</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste AI Studio Key here..."
                className="pc-input"
              />
            </div>
            <div className="pc-field">
              <label className="pc-label">Your Bio / Portfolio Summary (Auto-Saved):</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g. Full Stack Developer with experience in React, Node.js and AI Automation..."
                className="pc-textarea"
              />
            </div>
            <button type="button" onClick={saveSettings} className="pc-btn pc-btn-save">
              💾 Save Settings
            </button>
          </section>
        )}

        {/* Main Grid */}
        <main className="pc-grid-main">
          {/* Left Input Section */}
          <section className="pc-card">
            <h3 className="pc-section-title">📝 Proposal Details</h3>

            <div className="pc-field">
              <label className="pc-label">Client Name / Company (Optional):</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. John / Acme Corp"
                className="pc-input"
              />
            </div>

            <div className="pc-grid-2">
              <div>
                <label className="pc-label">Platform:</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="pc-select"
                >
                  <option>Upwork Cover Letter</option>
                  <option>Fiverr Buyer Request</option>
                  <option>LinkedIn Outreach</option>
                  <option>Cold Email</option>
                </select>
              </div>
              <div>
                <label className="pc-label">Tone:</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="pc-select"
                >
                  <option>Persuasive &amp; Direct</option>
                  <option>Short &amp; High Impact</option>
                  <option>Formal &amp; Corporate</option>
                  <option>Conversational</option>
                </select>
              </div>
            </div>

            <div className="pc-field">
              <label className="pc-label">Job Post / Requirement:</label>
              <textarea
                rows={7}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Paste job description here..."
                className="pc-textarea"
              />
            </div>

            <div className="pc-meta-row">
              <span>{bio ? '✓ Bio profile attached' : 'Tip: Add your bio in Settings for stronger pitches'}</span>
              <span>{jobDesc.length} chars</span>
            </div>

            <button
              type="button"
              onClick={generateProposal}
              disabled={loading}
              className="pc-btn pc-btn-generate"
            >
              {loading ? 'Crafting Your Proposal...' : '⚡ Generate Proposal'}
            </button>
          </section>

          {/* Right Output Section */}
          <section className="pc-card pc-output-card">
            <div className="pc-output-header">
              <h3 className="pc-section-title" style={{ margin: 0 }}>
                🚀 Generated Output
              </h3>
              {proposal && !loading && (
                <div className="pc-toolbar">
                  <button
                    type="button"
                    onClick={() => copyText(proposal, 'main')}
                    className="pc-btn pc-mini-btn"
                  >
                    {copiedId === 'main' ? '✓ Copied' : '📋 Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={downloadText}
                    className="pc-btn pc-mini-btn pc-mini-btn-dl"
                  >
                    📥 Download
                  </button>
                  <button
                    type="button"
                    onClick={saveToHistory}
                    className="pc-btn pc-mini-btn pc-mini-btn-save"
                  >
                    💾 Save
                  </button>
                </div>
              )}
            </div>

            <div className="pc-output-box">
              {loading ? (
                <div className="pc-loading-wrap">
                  <div className="pc-loading-badge">
                    <span className="pc-spinner" />
                    Tailoring hook, proof &amp; call to action...
                  </div>
                  <div className="pc-skeleton-line" style={{ width: '82%' }} />
                  <div className="pc-skeleton-line" style={{ width: '96%' }} />
                  <div className="pc-skeleton-line" style={{ width: '88%' }} />
                  <div className="pc-skeleton-line" style={{ width: '74%' }} />
                  <div className="pc-skeleton-line" style={{ width: '91%' }} />
                  <div className="pc-skeleton-line" style={{ width: '65%' }} />
                </div>
              ) : proposal ? (
                <div key={proposal.slice(0, 24)} className="pc-proposal-reveal">
                  {proposal}
                </div>
              ) : (
                <span style={{ color: '#64748b' }}>
                  Your generated proposal will appear here...
                </span>
              )}
            </div>
          </section>
        </main>

        {/* History Section */}
        {savedProposals.length > 0 && (
          <section className="pc-card" style={{ animation: 'fadeSlideUp 0.4s ease-out both' }}>
            <h3 className="pc-section-title" style={{ color: '#7dd3fc' }}>
              📂 Saved Proposals History ({savedProposals.length})
            </h3>
            <div className="pc-history-grid">
              {savedProposals.map((item) => (
                <div key={item.id} className="pc-history-card">
                  <div className="pc-history-meta">
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {item.platform} · {item.client}
                    </span>
                    <span>{item.date}</span>
                  </div>
                  <p className="pc-history-excerpt">{item.text}</p>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => copyText(item.text, item.id)}
                      className="pc-btn pc-mini-btn"
                    >
                      {copiedId === item.id ? '✓ Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSaved(item.id)}
                      className="pc-btn pc-btn-delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}