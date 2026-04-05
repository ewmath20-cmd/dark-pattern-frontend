import { useState } from "react";

function App() {
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("No file chosen");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const chosen = e.target.files[0];
    if (chosen) {
      setFile(chosen);
      setFileName(chosen.name);
      setUrl("");
    }
  };

  const handleAnalyze = async () => {
    if (!url && !file) {
      setError("Please enter a URL or upload a screenshot.");
      return;
    }
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const response = await fetch("https://dark-pattern-backend.onrender.com/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url || fileName }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error || "Something went wrong.");
      else setResult(data);
    } catch {
      setError("Cannot reach backend. Is Flask running?");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setUrl("");
    setFile(null);
    setFileName("No file chosen");
    setError("");
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <nav style={styles.nav}>
        <span style={styles.logo}>🛡️ Dark Pattern Detector</span>
        {result && (
          <button style={styles.resetBtn} onClick={handleReset}>
            ← New Scan
          </button>
        )}
      </nav>

      {!result ? (
        /* ── INPUT CARD ── */
        <div style={styles.card}>
          <h1 style={styles.heading}>Detect Dark Patterns</h1>
          <p style={styles.subtext}>
            Enter a website URL or upload a screenshot to analyze manipulative UI patterns.
          </p>

          <label style={styles.label}>Enter Website URL</label>
          <input
            style={styles.input}
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setFile(null);
              setFileName("No file chosen");
            }}
          />

          <div style={styles.dividerRow}>
            <div style={styles.dividerLine} />
            <span style={styles.dividerText}>OR</span>
            <div style={styles.dividerLine} />
          </div>

          <label style={styles.label}>Upload a Screenshot</label>
          <div style={styles.uploadRow}>
            <label style={styles.uploadBtn}>
              📁 Choose File
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
            </label>
            <span style={styles.fileName}>{fileName}</span>
          </div>

          {error && <p style={styles.errorText}>⚠️ {error}</p>}

          <button
            style={{ ...styles.analyzeBtn, opacity: loading ? 0.7 : 1 }}
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? "⏳ Analyzing..." : "🔍 Analyze"}
          </button>
        </div>

      ) : (
        /* ── RESULTS DASHBOARD ── */
        <div style={styles.dashboard}>

          {/* Score Hero */}
          <div style={styles.scoreCard}>
            <div style={styles.scoreLeft}>
              <p style={styles.scoreLabel}>Dark Pattern Score</p>
              <div style={styles.scoreBig}>
                <span style={{
                  ...styles.scoreNumber,
                  color: getScoreColor(result.score)
                }}>
                  {result.score}
                </span>
                <span style={styles.scoreMax}>/100</span>
              </div>
              <ScoreBar score={result.score} />
            </div>
            <div style={styles.scoreRight}>
              <div style={{
                ...styles.riskBadge,
                background: getRiskBg(result.score),
                border: `1px solid ${getScoreColor(result.score)}`,
              }}>
                {result.risk}
              </div>
              <p style={styles.urlText}>🌐 {result.url}</p>
              <p style={styles.issueCount}>
                {result.total_issues === 0
                  ? "✅ No dark patterns found"
                  : `⚠️ ${result.total_issues} issue${result.total_issues > 1 ? "s" : ""} detected`}
              </p>
            </div>
          </div>

          {/* Pattern Cards */}
          {result.total_issues > 0 && (
            <div>
              <h2 style={styles.sectionTitle}>Detected Patterns</h2>
              <div style={styles.patternGrid}>
                {result.patterns.map((p, i) => (
                  <div key={i} style={styles.patternCard}>
                    <div style={styles.patternHeader}>
                      <span style={styles.patternIcon}>
                        {getPatternIcon(p.pattern)}
                      </span>
                      <span style={styles.patternName}>{p.pattern}</span>
                    </div>
                    <p style={styles.patternDetail}>{p.detail}</p>
                    <div style={styles.suggestionBox}>
                      <p style={styles.suggestionLabel}>💡 Suggestion</p>
                      <p style={styles.suggestionText}>{p.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clean Result */}
          {result.total_issues === 0 && (
            <div style={styles.cleanCard}>
              <p style={styles.cleanIcon}>🎉</p>
              <h2 style={styles.cleanTitle}>This site looks clean!</h2>
              <p style={styles.cleanText}>
                No dark patterns were detected based on our rule-based analysis.
              </p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}

/* ── Helper Components ───────────────────────── */

function ScoreBar({ score }) {
  return (
    <div style={barStyles.track}>
      <div style={{
        ...barStyles.fill,
        width: `${score}%`,
        background: `linear-gradient(90deg, #22c55e, ${getScoreColor(score)})`,
      }} />
    </div>
  );
}

const barStyles = {
  track: {
    width: "100%",
    height: "8px",
    background: "rgba(255,255,255,0.1)",
    borderRadius: "99px",
    marginTop: "16px",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: "99px",
    transition: "width 0.8s ease",
  },
};

/* ── Helper Functions ────────────────────────── */

function getScoreColor(score) {
  if (score === 0) return "#22c55e";
  if (score <= 30) return "#eab308";
  if (score <= 60) return "#f97316";
  return "#ef4444";
}

function getRiskBg(score) {
  if (score === 0) return "rgba(34,197,94,0.1)";
  if (score <= 30) return "rgba(234,179,8,0.1)";
  if (score <= 60) return "rgba(249,115,22,0.1)";
  return "rgba(239,68,68,0.1)";
}

function getPatternIcon(pattern) {
  const icons = {
    "Forced Consent": "☑️",
    "Urgency / Scarcity Trick": "⏰",
    "Hidden Unsubscribe": "🔒",
    "Trick Question": "🤔",
    "Privacy Zuckering": "👁️",
  };
  return icons[pattern] || "⚠️";
}

/* ── Styles ──────────────────────────────────── */

const styles = {
  page: {
    background: "#000000",
    minHeight: "100vh",
    fontFamily: "Inter, sans-serif",
    color: "#FFFFFF",
  },
  nav: {
    padding: "20px 40px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(12px)",
    position: "sticky",
    top: 0,
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 10,
  },
  logo: {
    fontSize: "1.2rem",
    fontWeight: "700",
    color: "#3B82F6",
    letterSpacing: "-0.02em",
  },
  resetBtn: {
    padding: "8px 18px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.06)",
    color: "#FFFFFF",
    fontSize: "0.85rem",
    cursor: "pointer",
  },
  card: {
    maxWidth: "560px",
    margin: "80px auto",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: "20px",
    padding: "48px",
    backdropFilter: "blur(12px)",
  },
  heading: {
    fontSize: "2rem",
    fontWeight: "700",
    letterSpacing: "-0.02em",
    marginBottom: "12px",
  },
  subtext: {
    color: "#A1A1A1",
    fontSize: "0.95rem",
    lineHeight: "1.6",
    marginBottom: "32px",
  },
  label: {
    display: "block",
    fontSize: "0.85rem",
    color: "#A1A1A1",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(255,255,255,0.06)",
    color: "#FFFFFF",
    fontSize: "0.95rem",
    outline: "none",
    boxSizing: "border-box",
  },
  dividerRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    margin: "24px 0",
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    background: "rgba(255,255,255,0.10)",
  },
  dividerText: {
    color: "#A1A1A1",
    fontSize: "0.8rem",
  },
  uploadRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginBottom: "32px",
  },
  uploadBtn: {
    padding: "12px 20px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.06)",
    color: "#FFFFFF",
    fontSize: "0.9rem",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  fileName: {
    color: "#A1A1A1",
    fontSize: "0.85rem",
  },
  errorText: {
    color: "#F87171",
    fontSize: "0.85rem",
    marginBottom: "16px",
  },
  analyzeBtn: {
    width: "100%",
    padding: "16px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #3B82F6, #8B5CF6)",
    color: "#FFFFFF",
    fontSize: "1rem",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 24px rgba(59,130,246,0.3)",
  },
  dashboard: {
    maxWidth: "800px",
    margin: "48px auto",
    padding: "0 24px",
  },
  scoreCard: {
    display: "flex",
    gap: "32px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: "20px",
    padding: "36px",
    marginBottom: "32px",
    flexWrap: "wrap",
  },
  scoreLeft: {
    flex: 1,
    minWidth: "200px",
  },
  scoreLabel: {
    color: "#A1A1A1",
    fontSize: "0.85rem",
    marginBottom: "8px",
  },
  scoreBig: {
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
  },
  scoreNumber: {
    fontSize: "4rem",
    fontWeight: "700",
    lineHeight: 1,
  },
  scoreMax: {
    fontSize: "1.5rem",
    color: "#A1A1A1",
  },
  scoreRight: {
    flex: 1,
    minWidth: "200px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: "12px",
  },
  riskBadge: {
    display: "inline-block",
    padding: "8px 16px",
    borderRadius: "99px",
    fontSize: "1rem",
    fontWeight: "700",
    width: "fit-content",
  },
  urlText: {
    color: "#A1A1A1",
    fontSize: "0.85rem",
    wordBreak: "break-all",
  },
  issueCount: {
    fontSize: "0.95rem",
    color: "#FFFFFF",
  },
  sectionTitle: {
    fontSize: "1.2rem",
    fontWeight: "700",
    marginBottom: "16px",
    color: "#FFFFFF",
  },
  patternGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  patternCard: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: "16px",
    padding: "24px",
  },
  patternHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "10px",
  },
  patternIcon: {
    fontSize: "1.2rem",
  },
  patternName: {
    fontWeight: "700",
    fontSize: "1rem",
    color: "#FFFFFF",
  },
  patternDetail: {
    color: "#A1A1A1",
    fontSize: "0.9rem",
    lineHeight: "1.6",
    marginBottom: "16px",
  },
  suggestionBox: {
    background: "rgba(59,130,246,0.08)",
    border: "1px solid rgba(59,130,246,0.2)",
    borderRadius: "10px",
    padding: "14px",
  },
  suggestionLabel: {
    color: "#3B82F6",
    fontSize: "0.8rem",
    fontWeight: "700",
    marginBottom: "4px",
  },
  suggestionText: {
    color: "#A1A1A1",
    fontSize: "0.85rem",
    lineHeight: "1.6",
  },
  cleanCard: {
    textAlign: "center",
    padding: "60px 24px",
    background: "rgba(34,197,94,0.05)",
    border: "1px solid rgba(34,197,94,0.2)",
    borderRadius: "20px",
  },
  cleanIcon: {
    fontSize: "3rem",
    marginBottom: "16px",
  },
  cleanTitle: {
    fontSize: "1.5rem",
    fontWeight: "700",
    color: "#22c55e",
    marginBottom: "8px",
  },
  cleanText: {
    color: "#A1A1A1",
    fontSize: "0.95rem",
  },
};

export default App;
