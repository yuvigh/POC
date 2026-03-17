import { useState, useRef, useEffect, useCallback } from "react";

/* ─── CONFIG ─────────────────────────────────────────── */
const API_BASE = "http://localhost:8000";

/* ─── ICONS (inline SVG) ─────────────────────────────── */
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    send: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"/>
        <polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg>
    ),
    table: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <line x1="3" y1="9" x2="21" y2="9"/>
        <line x1="3" y1="15" x2="21" y2="15"/>
        <line x1="9" y1="3" x2="9" y2="21"/>
      </svg>
    ),
    chevron: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    ),
    lineage: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3"/>
        <circle cx="6" cy="12" r="3"/>
        <circle cx="18" cy="19" r="3"/>
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
      </svg>
    ),
    freshness: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    docs: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    quality: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ),
    profiling: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
    copy: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
    db: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3"/>
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
      </svg>
    ),
    spark: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
    close: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    ),
    plus: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    ),
  };
  return icons[name] || null;
};

/* ─── SQL SYNTAX HIGHLIGHTER ─────────────────────────── */
function highlightSQL(sql) {
  if (!sql) return "";
  const keywords = /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|ON|GROUP BY|ORDER BY|HAVING|LIMIT|OFFSET|AS|AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|DISTINCT|COUNT|SUM|AVG|MIN|MAX|CASE|WHEN|THEN|ELSE|END|WITH|UNION|ALL|INSERT|UPDATE|DELETE|CREATE|TABLE|VIEW|INDEX|DROP|ALTER|SET|VALUES|INTO|BY|ASC|DESC|COALESCE|CAST|OVER|PARTITION|RANK|ROW_NUMBER|DENSE_RANK|LEAD|LAG|FIRST_VALUE|LAST_VALUE)\b/gi;
  const strings = /'([^']*)'/g;
  const numbers = /\b(\d+(\.\d+)?)\b/g;
  const comments = /--.*/g;

  return sql
    .replace(comments, m => `<span class="sql-comment">${m}</span>`)
    .replace(strings, (m, g) => `<span class="sql-str">'${g}'</span>`)
    .replace(numbers, m => `<span class="sql-num">${m}</span>`)
    .replace(keywords, m => `<span class="sql-kw">${m.toUpperCase()}</span>`);
}

/* ─── TABLE ACTION OPTIONS ───────────────────────────── */
const TABLE_ACTIONS = [
  { key: "lineage",       label: "Data Lineage",       icon: "lineage",   color: "#6ee7b7", desc: "Trace data flow & dependencies" },
  { key: "freshness",     label: "Freshness",          icon: "freshness", color: "#60a5fa", desc: "Check data recency & SLA status" },
  { key: "autodoc",       label: "Auto Documentation", icon: "docs",      color: "#a78bfa", desc: "View AI-generated column docs" },
  { key: "quality",       label: "Quality",            icon: "quality",   color: "#fbbf24", desc: "Inspect quality checks & scores" },
  { key: "profiling",     label: "Data Profiling",     icon: "profiling", color: "#f87171", desc: "Explore distributions & stats" },
];

/* ─── UNIQUE TABLE KEY HELPER ───────────────────────── */
const getTableKey = (t = {}) => {
  const fqn = [t.catalog, t.schema, t.name].filter(Boolean).join(".");
  return t.id || fqn || JSON.stringify(t);
};

/* ─── STYLES ─────────────────────────────────────────── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=Outfit:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #07090f;
    --surface: #0e1118;
    --surface2: #141824;
    --surface3: #1c2130;
    --border: #1f2737;
    --border2: #2a3347;
    --text: #dde3f0;
    --text-sub: #8892aa;
    --text-dim: #3d4a62;
    --accent: #3d7fff;
    --accent-soft: rgba(61,127,255,0.12);
    --accent-glow: rgba(61,127,255,0.25);
    --green: #34d399;
    --green-soft: rgba(52,211,153,0.1);
    --amber: #fbbf24;
    --red: #f87171;
    --purple: #a78bfa;
    --mono: 'DM Mono', monospace;
    --sans: 'Outfit', sans-serif;
    --sidebar: 320px;
    --radius: 10px;
  }

  html, body, #root { height: 100%; }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--sans);
    -webkit-font-smoothing: antialiased;
  }

  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 99px; }

  .app { display: flex; height: 100vh; overflow: hidden; position: relative; }

  .app::before {
    content: '';
    position: fixed; inset: 0;
    background-image: radial-gradient(circle, rgba(61,127,255,0.07) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none; z-index: 0;
  }

  .chat-col {
    flex: 1; display: flex; flex-direction: column; height: 100vh;
    overflow: hidden; position: relative; z-index: 1;
    transition: margin-right 0.4s cubic-bezier(.4,0,.2,1);
    min-width: 0;
  }
  .chat-col.sidebar-open { margin-right: var(--sidebar); }

  .topbar {
    display: flex; align-items: center; gap: 12px;
    padding: 14px 24px;
    border-bottom: 1px solid var(--border);
    background: rgba(7,9,15,0.85);
    backdrop-filter: blur(16px);
    flex-shrink: 0; z-index: 10;
    position: relative;
  }
  .logo {
    width: 34px; height: 34px; border-radius: 9px;
    background: linear-gradient(135deg, #3d7fff 0%, #7c3aed 100%);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 16px rgba(61,127,255,0.4), 0 0 40px rgba(61,127,255,0.15);
    flex-shrink: 0;
  }
  .brand { font-weight: 700; font-size: 16px; letter-spacing: -0.4px; }
  .brand span { color: var(--accent); }
  .topbar-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
  .session-pill {
    font-family: var(--mono); font-size: 10px; color: var(--text-dim);
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 99px; padding: 4px 10px; letter-spacing: 0.5px;
  }
  .new-btn {
    display: flex; align-items: center; gap: 6px;
    background: var(--surface2); border: 1px solid var(--border2);
    color: var(--text-sub); font-family: var(--sans); font-size: 12px; font-weight: 500;
    padding: 7px 14px; border-radius: 8px; cursor: pointer;
    transition: all 0.2s;
  }
  .new-btn:hover { border-color: var(--accent); color: var(--accent); }

  .messages {
    flex: 1; overflow-y: auto; padding: 32px 0 16px;
    display: flex; flex-direction: column; gap: 0;
    scroll-behavior: smooth;
  }

  .welcome {
    flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 24px; padding: 40px;
    animation: fadeUp 0.5s ease;
  }
  .welcome-glow {
    width: 72px; height: 72px; border-radius: 20px;
    background: linear-gradient(135deg, #3d7fff 0%, #7c3aed 100%);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 40px rgba(61,127,255,0.35), 0 0 80px rgba(61,127,255,0.1);
    animation: pulse 3s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 40px rgba(61,127,255,0.35), 0 0 80px rgba(61,127,255,0.1); }
    50% { box-shadow: 0 0 60px rgba(61,127,255,0.55), 0 0 100px rgba(61,127,255,0.2); }
  }
  .welcome h1 { font-size: 28px; font-weight: 700; letter-spacing: -0.7px; text-align: center; }
  .welcome p { color: var(--text-sub); font-size: 15px; text-align: center; max-width: 400px; line-height: 1.6; }
  .suggestion-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; max-width: 560px;
  }
  .suggestion {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 12px 16px;
    font-size: 13px; color: var(--text-sub); cursor: pointer;
    transition: all 0.2s; text-align: left; line-height: 1.4;
  }
  .suggestion:hover { border-color: var(--accent); color: var(--text); background: var(--accent-soft); }

  .msg-group {
    padding: 16px 24px; animation: fadeUp 0.3s ease;
    max-width: 820px; width: 100%; align-self: center;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .msg-meta {
    display: flex; align-items: center; gap: 8px;
    margin-bottom: 8px; font-size: 11px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 1.2px;
    font-family: var(--mono);
  }
  .msg-meta.user { color: var(--text-dim); }
  .msg-meta.ai { color: var(--accent); }
  .meta-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: currentColor; flex-shrink: 0;
  }

  .user-bubble {
    background: var(--surface2); border: 1px solid var(--border2);
    border-radius: var(--radius); padding: 13px 16px;
    font-size: 14px; line-height: 1.65; color: var(--text);
  }

  .sql-card {
    background: #060810; border: 1px solid var(--border);
    border-radius: var(--radius); overflow: hidden; margin-top: 12px;
    border-left: 2px solid var(--accent);
  }
  .sql-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 14px; background: rgba(61,127,255,0.07);
    border-bottom: 1px solid var(--border);
  }
  .sql-label {
    font-family: var(--mono); font-size: 10px; font-weight: 500;
    text-transform: uppercase; letter-spacing: 1.5px; color: var(--accent);
    display: flex; align-items: center; gap: 6px;
  }
  .copy-btn {
    background: none; border: none; cursor: pointer;
    color: var(--text-dim); padding: 3px 6px; border-radius: 5px;
    transition: color 0.2s; display: flex; align-items: center; gap: 4px;
    font-family: var(--mono); font-size: 11px;
  }
  .copy-btn:hover { color: var(--green); }
  .sql-body {
    font-family: var(--mono); font-size: 12.5px; line-height: 1.75;
    padding: 14px 16px; color: #aab4d0;
    white-space: pre-wrap; overflow-x: auto;
  }
  .sql-kw { color: #60a5fa; font-weight: 500; }
  .sql-str { color: #6ee7b7; }
  .sql-num { color: #fca5a5; }
  .sql-comment { color: #3d4a62; font-style: italic; }

  .results-card {
    border: 1px solid var(--border); border-radius: var(--radius);
    overflow: hidden; margin-top: 12px;
    border-left: 2px solid var(--green);
  }
  .results-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 14px; background: var(--green-soft);
    border-bottom: 1px solid var(--border);
  }
  .results-label {
    font-family: var(--mono); font-size: 10px; font-weight: 500;
    text-transform: uppercase; letter-spacing: 1.5px; color: var(--green);
    display: flex; align-items: center; gap: 6px;
  }
  .row-badge {
    background: var(--surface3); border: 1px solid var(--border2);
    border-radius: 99px; padding: 2px 9px;
    font-family: var(--mono); font-size: 10px; color: var(--text-sub);
  }
  .tbl-wrap { overflow-x: auto; max-height: 320px; overflow-y: auto; }
  .data-table { width: 100%; border-collapse: collapse; font-family: var(--mono); font-size: 12px; }
  .data-table th {
    padding: 9px 14px; text-align: left; font-weight: 500; color: var(--text-sub);
    border-bottom: 1px solid var(--border); background: var(--surface); white-space: nowrap;
    position: sticky; top: 0; z-index: 1;
  }
  .data-table td {
    padding: 8px 14px; color: var(--text); border-bottom: 1px solid rgba(31,39,55,0.6);
    white-space: nowrap;
  }
  .data-table tr:last-child td { border-bottom: none; }
  .data-table tbody tr:hover { background: rgba(61,127,255,0.04); }

  .no-rows {
    padding: 20px; text-align: center; color: var(--text-dim);
    font-family: var(--mono); font-size: 12px;
  }
  .error-card {
    background: rgba(248,113,113,0.07); border: 1px solid rgba(248,113,113,0.25);
    border-radius: var(--radius); padding: 12px 16px; margin-top: 10px;
    font-family: var(--mono); font-size: 12px; color: var(--red); line-height: 1.6;
  }

  .typing { display: flex; align-items: center; gap: 5px; padding: 4px 0; }
  .typing-dot {
    width: 7px; height: 7px; background: var(--accent);
    border-radius: 50%; animation: blink 1.2s ease-in-out infinite;
    opacity: 0.4;
  }
  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes blink {
    0%, 80%, 100% { opacity: 0.2; transform: scale(1); }
    40% { opacity: 1; transform: scale(1.25); }
  }

  .input-zone {
    padding: 16px 24px 20px; flex-shrink: 0;
    position: relative; z-index: 5;
  }
  .input-zone::before {
    content: ''; position: absolute;
    top: 0; left: 24px; right: 24px; height: 1px;
    background: linear-gradient(90deg, transparent, var(--border), transparent);
  }
  .input-shell {
    max-width: 820px; margin: 0 auto;
    background: var(--surface); border: 1px solid var(--border2);
    border-radius: 13px; display: flex; align-items: flex-end;
    transition: border-color 0.25s, box-shadow 0.25s;
    overflow: hidden;
  }
  .input-shell:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-glow);
  }
  .question-input {
    flex: 1; background: none; border: none; outline: none;
    color: var(--text); font-family: var(--sans); font-size: 14px;
    padding: 14px 16px; resize: none; max-height: 160px;
    line-height: 1.6; min-height: 52px;
  }
  .question-input::placeholder { color: var(--text-dim); }
  .send-btn {
    width: 42px; height: 42px; margin: 5px;
    border-radius: 9px; border: none; cursor: pointer;
    background: linear-gradient(135deg, var(--accent), #7c3aed);
    display: flex; align-items: center; justify-content: center;
    transition: opacity 0.2s, transform 0.15s;
  }
  .send-btn:hover:not(:disabled) { opacity: 0.85; transform: scale(1.05); }
  .send-btn:disabled { opacity: 0.3; cursor: not-allowed; transform: none; }
  .input-hint {
    max-width: 820px; margin: 8px auto 0;
    font-size: 11px; color: var(--text-dim); text-align: center;
    font-family: var(--mono);
  }

  .sidebar {
    position: fixed; right: 0; top: 0; bottom: 0;
    width: var(--sidebar); z-index: 20;
    background: var(--surface);
    border-left: 1px solid var(--border);
    display: flex; flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.4s cubic-bezier(.4,0,.2,1);
    overflow: hidden;
  }
  .sidebar.open { transform: translateX(0); }

  .sidebar-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 18px; border-bottom: 1px solid var(--border);
  }
  .sidebar-title {
    font-size: 12px; font-weight: 600; text-transform: uppercase;
    letter-spacing: 1.2px; color: var(--text-sub); font-family: var(--mono);
    display: flex; align-items: center; gap: 8px;
  }
  .sidebar-close {
    background: none; border: none; cursor: pointer;
    color: var(--text-dim); padding: 4px; border-radius: 6px;
    transition: color 0.2s; display: flex;
  }
  .sidebar-close:hover { color: var(--text); }

  .sidebar-body { flex: 1; overflow-y: auto; padding: 14px; }

  .table-count {
    font-family: var(--mono); font-size: 10px; color: var(--text-dim);
    margin-bottom: 12px; letter-spacing: 0.5px;
  }

  .table-item { margin-bottom: 8px; }
  .table-header {
    display: flex; align-items: center; gap: 10px;
    padding: 11px 14px; border-radius: 9px;
    background: var(--surface2); border: 1px solid var(--border);
    cursor: pointer; transition: all 0.2s; user-select: none;
  }
  .table-header:hover { border-color: var(--border2); background: var(--surface3); }
  .table-header.open {
    border-color: var(--accent); background: var(--accent-soft);
    border-bottom-left-radius: 0; border-bottom-right-radius: 0;
  }
  .table-icon { color: var(--accent); flex-shrink: 0; }
  .table-info { flex: 1; min-width: 0; }
  .table-name {
    font-family: var(--mono); font-size: 12px; font-weight: 500;
    color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .table-fqn {
    font-family: var(--mono); font-size: 10px; color: var(--text-dim);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;
  }
  .chevron-icon {
    color: var(--text-dim); flex-shrink: 0;
    transition: transform 0.25s; display: flex;
  }
  .chevron-icon.open { transform: rotate(180deg); }

  .actions-panel {
    overflow: hidden;
    border: 1px solid var(--accent);
    border-top: none;
    border-bottom-left-radius: 9px;
    border-bottom-right-radius: 9px;
    background: var(--surface2);
  }
  .action-item {
    display: flex; align-items: center; gap: 11px;
    padding: 10px 14px; cursor: pointer;
    transition: background 0.15s; text-decoration: none;
    border-bottom: 1px solid var(--border);
  }
  .action-item:last-child { border-bottom: none; }
  .action-item:hover { background: rgba(255,255,255,0.03); }
  .action-icon {
    width: 28px; height: 28px; border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .action-text { flex: 1; }
  .action-label { font-size: 12px; font-weight: 600; color: var(--text); }
  .action-desc { font-size: 10px; color: var(--text-dim); margin-top: 1px; font-family: var(--mono); }

  .no-tables {
    text-align: center; padding: 40px 20px;
    color: var(--text-dim); font-size: 12px; font-family: var(--mono);
    line-height: 1.7;
  }

  .sidebar-fab {
    position: fixed; right: 16px; bottom: 90px; z-index: 15;
    width: 42px; height: 42px; border-radius: 11px;
    background: var(--surface2); border: 1px solid var(--border2);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all 0.2s; color: var(--text-sub);
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  }
  .sidebar-fab:hover { border-color: var(--accent); color: var(--accent); }
  .sidebar-fab.has-tables { border-color: var(--accent); color: var(--accent); }
  .fab-badge {
    position: absolute; top: -6px; right: -6px;
    background: var(--accent); color: white;
    font-size: 9px; font-weight: 700; font-family: var(--mono);
    min-width: 18px; height: 18px; border-radius: 99px;
    display: flex; align-items: center; justify-content: center;
    padding: 0 4px; border: 2px solid var(--bg);
  }
`;

/* ─── MOCK RESPONSE (optional demo) ──────────────────── */
/* If you want demo fallback when backend is offline, uncomment below.
function mockResponse(question) {
  return {
    session_id: "demo-session",
    result: {
      sql: "SELECT 1 AS one",
      column: ["one"],     // intentionally uses `column` and `row` like your backend
      row: [[1]],
      metadata: { engine: "demo", duration_ms: 10 },
      intent: "demo_test"
    },
    tables_used: []
  };
}
*/

/* ─── TABLE ACTION ITEM ──────────────────────────────── */
function ActionItem({ action, table }) {
  const link = table.links?.find(l => l.rel === action.key) || {};
  const fallbackId = encodeURIComponent(getTableKey(table));
  const href = link.href || `/${action.key}?table=${fallbackId}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="action-item"
      title={action.desc}
    >
      <div className="action-icon" style={{ background: action.color + "18" }}>
        <Icon name={action.icon} size={14} color={action.color} />
      </div>
      <div className="action-text">
        <div className="action-label">{action.label}</div>
        <div className="action-desc">{action.desc}</div>
      </div>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/>
        <line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
    </a>
  );
}

/* ─── TABLE ACCORDION ITEM ───────────────────────────── */
function TableAccordion({ table }) {
  const [open, setOpen] = useState(false);
  const fqn = table._fqn || [table.catalog, table.schema, table.name].filter(Boolean).join(".");
  return (
    <div className="table-item">
      <div
        className={`table-header ${open ? "open" : ""}`}
        onClick={() => setOpen(v => !v)}
        role="button"
        aria-expanded={open}
      >
        <div className="table-icon">
          <Icon name="table" size={14} color="var(--accent)" />
        </div>
        <div className="table-info">
          <div className="table-name">{table.display_name || table.name || fqn || "Unknown table"}</div>
          {fqn && <div className="table-fqn">{fqn}</div>}
        </div>
        <div className={`chevron-icon ${open ? "open" : ""}`}>
          <Icon name="chevron" size={14} />
        </div>
      </div>
      {open && (
        <div className="actions-panel">
          {TABLE_ACTIONS.map(action => (
            <ActionItem key={action.key} action={action} table={table} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── SIDEBAR ────────────────────────────────────────── */
function Sidebar({ open, onClose, tables }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Tables used">
      <div className="sidebar-head">
        <div className="sidebar-title">
          <Icon name="db" size={13} color="var(--accent)" />
          Tables Used
        </div>
        <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <Icon name="close" size={16} />
        </button>
      </div>
      <div className="sidebar-body">
        {tables.length > 0 ? (
          <>
            <div className="table-count">{tables.length} table{tables.length !== 1 ? "s" : ""} referenced</div>
            {tables.map(t => (
              <TableAccordion key={t._key || getTableKey(t)} table={t} />
            ))}
          </>
        ) : (
          <div className="no-tables">
            No tables yet.<br/>Ask a question to see<br/>referenced tables here.
          </div>
        )}
      </div>
    </aside>
  );
}

/* ─── SQL BLOCK ──────────────────────────────────────── */
function SQLBlock({ sql }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (!sql) return;
    navigator.clipboard.writeText(sql).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div className="sql-card">
      <div className="sql-topbar">
        <div className="sql-label">
          <Icon name="db" size={11} color="var(--accent)" />
          SQL Generated
        </div>
        <button className="copy-btn" onClick={copy}>
          {copied ? <Icon name="check" size={12} color="var(--green)" /> : <Icon name="copy" size={12} />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <div
        className="sql-body"
        dangerouslySetInnerHTML={{ __html: highlightSQL(sql) }}
      />
    </div>
  );
}

/* ─── RESULTS TABLE ──────────────────────────────────── */
function ResultsTable({ columns = [], rows = [] }) {
  return (
    <div className="results-card">
      <div className="results-topbar">
        <div className="results-label">
          <Icon name="spark" size={11} color="var(--green)" />
          Query Results
        </div>
        <span className="row-badge">{rows.length} row{rows.length !== 1 ? "s" : ""}</span>
      </div>
      <div className="tbl-wrap">
        {rows.length === 0 ? (
          <div className="no-rows">— No rows returned —</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>{columns.map((c, i) => <th key={i}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{cell === null || cell === undefined ? <span style={{color:"var(--text-dim)"}}>NULL</span> : String(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ─── METADATA PANEL (NEW) ───────────────────────────── */
function MetadataPanel({ metadata }) {
  if (!metadata) return null;

  const toEntries = (item) => {
    if (item == null) return [];
    if (Array.isArray(item)) return item.map((v, i) => ({ key: i, value: v }));
    if (typeof item === "object") return Object.entries(item).map(([k, v]) => ({ key: k, value: v }));
    return [{ key: "value", value: item }];
  };

  const items = Array.isArray(metadata) ? metadata : [metadata];

  return (
    <div className="results-card" style={{ borderLeftColor: "var(--purple)" }}>
      <div className="results-topbar" style={{ background: "rgba(167,139,250,0.10)" }}>
        <div className="results-label" style={{ color: "var(--purple)" }}>
          <Icon name="docs" size={11} color="var(--purple)" />
          Metadata
        </div>
        <span className="row-badge">{items.length} item{items.length !== 1 ? "s" : ""}</span>
      </div>
      <div className="tbl-wrap" style={{ padding: 8 }}>
        {items.map((block, bi) => (
          <div key={bi} style={{ border: "1px solid var(--border)", borderRadius: 8, padding: 10, marginBottom: 8, background: "var(--surface)" }}>
            {toEntries(block).map(({ key, value }) => (
              <div key={String(key)} style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 12, padding: "6px 2px", borderBottom: "1px dashed var(--border2)" }}>
                <div style={{ color: "var(--text-sub)", fontFamily: "var(--mono)", fontSize: 12 }}>{String(key)}</div>
                <div style={{ color: "var(--text)" }}>
                  <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "var(--mono)", fontSize: 12 }}>
                    {typeof value === "object" ? JSON.stringify(value, null, 2) : String(value)}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── MESSAGE ────────────────────────────────────────── */
function Message({ msg }) {
  if (msg.role === "user") {
    return (
      <div className="msg-group">
        <div className="msg-meta user"><div className="meta-dot" />You</div>
        <div className="user-bubble">{msg.content}</div>
      </div>
    );
  }
  return (
    <div className="msg-group">
      <div className="msg-meta ai"><div className="meta-dot" />DataQuery AI</div>
      {msg.loading ? (
        <div className="typing">
          <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
        </div>
      ) : msg.error ? (
        <div className="error-card">⚠ {msg.error}</div>
      ) : (
        <>
          {msg.sql && <SQLBlock sql={msg.sql} />}
          {msg.columns?.length > 0 && (
            <ResultsTable columns={msg.columns} rows={msg.rows || []} />
          )}
          {msg.metadata && <MetadataPanel metadata={msg.metadata} />}
          {!msg.sql && !msg.error && (
            <div style={{color:"var(--text-sub)", fontSize:13, marginTop:4}}>No SQL was generated for this query.</div>
          )}
        </>
      )}
    </div>
  );
}

/* ─── SUGGESTIONS ────────────────────────────────────── */
const SUGGESTIONS = [
  "Top 10 customers by revenue last month",
  "Show daily order counts for the past 30 days",
  "Which products have below 5% margin?",
  "List tables with freshness older than 2 days",
];

/* ─── APP ────────────────────────────────────────────── */
export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [allTables, setAllTables] = useState([]);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  /* ─── DEDUPE FOR TABLES ────────────────────────────── */
  const mergeTablesUnique = (existing, incoming) => {
    const seen = new Set(existing.map(t => t._key || getTableKey(t)));
    const next = [...existing];
    for (const t of Array.isArray(incoming) ? incoming : []) {
      const k = getTableKey(t);
      if (!seen.has(k)) {
        seen.add(k);
        next.push({
          ...t,
          _key: k,
          _fqn: [t.catalog, t.schema, t.name].filter(Boolean).join("."),
        });
      }
    }
    return next;
  };

  const submit = useCallback(async (q) => {
    const question = (q || input).trim();
    if (!question || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userMsg = { role: "user", content: question };
    const aiMsg = { role: "ai", loading: true, id: Date.now() };
    setMessages(prev => [...prev, userMsg, aiMsg]);
    setLoading(true);

    try {
      let data;
      try {
        const res = await fetch(`${API_BASE}/query`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, session_id: sessionId }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
        data = await res.json();
      } catch (fetchErr) {
        // fallback demo mode only if mockResponse is defined & uncommented
        if (typeof mockResponse === "function") {
          await new Promise(r => setTimeout(r, 500));
          data = mockResponse(question);
        } else {
          throw fetchErr;
        }
      }

      // console.log("API payload", data); // uncomment to inspect backend response

      if (data.session_id) setSessionId(data.session_id);

      // Merge tables for sidebar
      const tablesRaw = Array.isArray(data.tables_used) ? data.tables_used : [];
      setAllTables(prev => mergeTablesUnique(prev, tablesRaw));
      if (tablesRaw.length > 0) setSidebarOpen(true);

      // --- Normalize response keys (specifically: column/row → columns/rows)
      const result = data?.result ?? data ?? {};

      const sql =
        result.sql ??
        result.generated_sql ??
        result.query ??
        result.statement ??
        "";

      let columns = result.columns ?? result.column ?? [];
      let rows = result.rows ?? result.row ?? [];

      // Normalize if rows are array-of-objects and columns are missing
      if (Array.isArray(rows) && rows.length > 0 && columns.length === 0) {
        if (typeof rows[0] === "object" && !Array.isArray(rows[0])) {
          const keys = Object.keys(rows[0]);
          columns = keys;
          rows = rows.map(r => keys.map(k => r[k]));
        } else if (!Array.isArray(rows[0]) && typeof rows[0] !== "object") {
          // rows like [1,2,3] → single column "value"
          columns = ["value"];
          rows = rows.map(v => [v]);
        }
      }

      const metadata = result.metadata ?? result.meta ?? null;

      setMessages(prev => prev.map(m =>
        m.id === aiMsg.id
          ? {
              ...m,
              loading: false,
              sql,
              columns: Array.isArray(columns) ? columns : [],
              rows: Array.isArray(rows) ? rows : [],
              metadata,
              intent: result.intent ?? undefined,
            }
          : m
      ));
    } catch (err) {
      setMessages(prev => prev.map(m =>
        m.id === aiMsg.id
          ? { ...m, loading: false, error: err.message || "Unknown error" }
          : m
      ));
    } finally {
      setLoading(false);
    }
  }, [input, loading, sessionId]);

  const newChat = () => {
    setMessages([]);
    setSessionId(null);
    setAllTables([]);
    setSidebarOpen(false);
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* Main Chat */}
        <div className={`chat-col ${sidebarOpen ? "sidebar-open" : ""}`}>
          {/* Topbar */}
          <header className="topbar">
            <div className="logo">
              <Icon name="db" size={18} color="white" />
            </div>
            <div className="brand">Data<span>Query</span> AI</div>
            <div className="topbar-right">
              {sessionId && (
                <div className="session-pill">
                  {String(sessionId).slice(0, 8)}…
                </div>
              )}
              <button className="new-btn" onClick={newChat}>
                <Icon name="plus" size={12} />
                New Chat
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="messages">
            {messages.length === 0 ? (
              <div className="welcome">
                <div className="welcome-glow">
                  <Icon name="spark" size={32} color="white" />
                </div>
                <h1>Ask anything about your data</h1>
                <p>Query your data warehouse in plain English. I'll generate SQL, run it, and show you the results.</p>
                <div className="suggestion-grid">
                  {SUGGESTIONS.map((s, i) => (
                    <button key={i} className="suggestion" onClick={() => submit(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => <Message key={i} msg={msg} />)
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="input-zone">
            <div className="input-shell">
              <textarea
                ref={textareaRef}
                className="question-input"
                placeholder="Ask a question about your data…"
                value={input}
                onChange={e => { setInput(e.target.value); autoResize(); }}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={loading}
              />
              <button
                className="send-btn"
                onClick={() => submit()}
                disabled={!input.trim() || loading}
                aria-label="Send"
              >
                <Icon name="send" size={16} color="white" />
              </button>
            </div>
            <div className="input-hint">Enter to send · Shift+Enter for new line</div>
          </div>
        </div>

        {/* Sidebar FAB */}
        <button
          className={`sidebar-fab ${allTables.length > 0 ? "has-tables" : ""}`}
          onClick={() => setSidebarOpen(v => !v)}
          title="Toggle tables sidebar"
          style={{ right: sidebarOpen ? `calc(var(--sidebar) + 16px)` : "16px" }}
        >
          <Icon name="table" size={18} />
          {allTables.length > 0 && !sidebarOpen && (
            <div className="fab-badge">{allTables.length}</div>
          )}
        </button>

        {/* Sidebar */}
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          tables={allTables}
        />
      </div>
    </>
  );
}