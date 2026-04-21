import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

if (!document.getElementById("pg-register-styles")) {
  const s = document.createElement("style");
  s.id = "pg-register-styles";
  s.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    .pg-register-input:focus { outline: none; border-color: #ea580c !important; box-shadow: 0 0 0 3px rgba(234,88,12,0.12); }
    .pg-register-btn:hover:not(:disabled) { background: #c2410c !important; }
    .pg-register-btn:disabled { opacity: 0.7; cursor: not-allowed; }
    .pg-register-link:hover { text-decoration: underline; }
  `;
  document.head.appendChild(s);
}

function Register() {
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async () => {
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await axios.post("http://localhost:5000/api/auth/register", form);
      navigate("/login");
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      {/* Left accent panel */}
      <div style={S.accent}>
        <span style={S.accentTag}>🏠 PG Finder</span>
        <h2 style={S.accentTitle}>Your home away from home</h2>
        <p style={S.accentSub}>Join thousands of tenants finding verified PG accommodations with ease.</p>
        <div style={S.accentStats}>
          {[["500+", "Listings"], ["✓", "Verified"], ["★", "Rated"]].map(([n, l], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={S.accentStat}>
                <span style={S.accentStatNum}>{n}</span>
                <span style={S.accentStatLabel}>{l}</span>
              </div>
              {i < 2 && <div style={S.accentDivider} />}
            </div>
          ))}
        </div>
      </div>

      {/* Form card */}
      <div style={S.card}>
        <div style={S.logoRow}>
          <div style={S.logoBox}>🏠</div>
          <span style={S.logoText}>PG Finder</span>
        </div>

        <h2 style={S.title}>Create an account</h2>
        <p style={S.subtitle}>Join PG Finder to explore listings</p>

        {error && (
          <div style={S.errorBox}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, marginTop: "1px" }}>
              <circle cx="10" cy="10" r="9" stroke="#dc2626" strokeWidth="1.5"/>
              <path d="M10 6v5M10 14h.01" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            {error}
          </div>
        )}

        <div style={S.form}>
          {/* Email */}
          <div style={S.field}>
            <label style={S.label}>Email address</label>
            <div style={S.inputWrapper}>
              <svg style={S.inputIcon} viewBox="0 0 20 20" fill="none">
                <rect x="2" y="5" width="16" height="12" rx="2" stroke="#ea580c" strokeWidth="1.4"/>
                <path d="M2 8l8 5 8-5" stroke="#ea580c" strokeWidth="1.4"/>
              </svg>
              <input
                className="pg-register-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
                style={S.input}
              />
            </div>
          </div>

          {/* Password */}
          <div style={S.field}>
            <label style={S.label}>Password</label>
            <div style={S.inputWrapper}>
              <svg style={S.inputIcon} viewBox="0 0 20 20" fill="none">
                <rect x="4" y="9" width="12" height="9" rx="2" stroke="#ea580c" strokeWidth="1.4"/>
                <path d="M7 9V6a3 3 0 016 0v3" stroke="#ea580c" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              <input
                className="pg-register-input"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
                required
                style={{ ...S.input, paddingRight: "42px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                style={S.eyeBtn}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <path d="M3 3l14 14M8.5 8.6A2 2 0 0011.4 11.5" stroke="#9a3412" strokeWidth="1.4" strokeLinecap="round"/>
                    <path d="M10 5C5.6 5 2.5 10 2.5 10s1.2 2.1 3.3 3.6M10 15c4.4 0 7.5-5 7.5-5s-1.2-2.1-3.3-3.6" stroke="#9a3412" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <ellipse cx="10" cy="10" rx="7.5" ry="5" stroke="#9a3412" strokeWidth="1.4"/>
                    <circle cx="10" cy="10" r="2" stroke="#9a3412" strokeWidth="1.4"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div style={S.field}>
            <label style={S.label}>Confirm Password</label>
            <div style={S.inputWrapper}>
              <svg style={S.inputIcon} viewBox="0 0 20 20" fill="none">
                <rect x="4" y="9" width="12" height="9" rx="2" stroke="#ea580c" strokeWidth="1.4"/>
                <path d="M7 9V6a3 3 0 016 0v3" stroke="#ea580c" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              <input
                className="pg-register-input"
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                style={{ ...S.input, paddingRight: "42px" }}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(p => !p)}
                style={S.eyeBtn}
                tabIndex={-1}
              >
                {showConfirm ? (
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <path d="M3 3l14 14M8.5 8.6A2 2 0 0011.4 11.5" stroke="#9a3412" strokeWidth="1.4" strokeLinecap="round"/>
                    <path d="M10 5C5.6 5 2.5 10 2.5 10s1.2 2.1 3.3 3.6M10 15c4.4 0 7.5-5 7.5-5s-1.2-2.1-3.3-3.6" stroke="#9a3412" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <ellipse cx="10" cy="10" rx="7.5" ry="5" stroke="#9a3412" strokeWidth="1.4"/>
                    <circle cx="10" cy="10" r="2" stroke="#9a3412" strokeWidth="1.4"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            className="pg-register-btn"
            disabled={loading}
            onClick={handleSubmit}
            style={S.btn}
          >
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                <span style={S.spinner} /> Creating account...
              </span>
            ) : "Create Account →"}
          </button>
        </div>

        <div style={S.divider}>
          <span style={S.dividerLine} />
          <span style={S.dividerText}>already a member?</span>
          <span style={S.dividerLine} />
        </div>

        <p style={S.footer}>
          Already have an account?{" "}
          <Link to="/login" style={S.link} className="pg-register-link">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  );
}

const S = {
  page: {
    minHeight: "calc(100vh - 64px)",
    display: "flex",
    alignItems: "stretch",
    background: "#fffbf7",
  },

  // Left accent
  accent: {
    background: "#ea580c",
    padding: "60px 48px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    width: "340px",
    flexShrink: 0,
  },
  accentTag: {
    display: "inline-block",
    background: "rgba(255,255,255,0.18)",
    color: "#fff",
    fontSize: "12px",
    fontWeight: 700,
    padding: "4px 12px",
    borderRadius: "2px",
    letterSpacing: "0.6px",
    marginBottom: "24px",
    width: "fit-content",
  },
  accentTitle: {
    fontSize: "28px",
    fontWeight: 800,
    color: "#fff",
    margin: "0 0 12px",
    letterSpacing: "-0.5px",
    lineHeight: 1.15,
  },
  accentSub: {
    fontSize: "14px",
    color: "rgba(255,255,255,0.8)",
    lineHeight: 1.6,
    margin: "0 0 36px",
  },
  accentStats: { display: "flex", alignItems: "center" },
  accentStat: { display: "flex", flexDirection: "column", paddingRight: "20px" },
  accentStatNum: { fontSize: "18px", fontWeight: 800, color: "#fff" },
  accentStatLabel: { fontSize: "11px", color: "rgba(255,255,255,0.7)", marginTop: "1px" },
  accentDivider: { width: "1px", height: "26px", background: "rgba(255,255,255,0.3)", marginRight: "20px" },

  // Card
  card: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    padding: "48px",
    maxWidth: "480px",
    margin: "0 auto",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "32px",
  },
  logoBox: {
    fontSize: "22px",
    background: "#fff7ed",
    border: "1.5px solid #fed7aa",
    borderRadius: "8px",
    width: "38px",
    height: "38px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: "15px",
    fontWeight: 800,
    color: "#ea580c",
    letterSpacing: "-0.3px",
  },

  title: {
    fontSize: "26px",
    fontWeight: 800,
    color: "#1c0a00",
    margin: "0 0 6px",
    letterSpacing: "-0.4px",
  },
  subtitle: {
    fontSize: "14px",
    color: "#78350f",
    margin: "0 0 28px",
  },

  errorBox: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    background: "#fef2f2",
    color: "#dc2626",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    padding: "10px 14px",
    fontSize: "13px",
    marginBottom: "20px",
  },

  form: { display: "flex", flexDirection: "column", gap: "18px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#78350f",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  inputWrapper: { position: "relative" },
  inputIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    width: "16px",
    height: "16px",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    padding: "11px 14px 11px 40px",
    border: "1.5px solid #fed7aa",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#1c0a00",
    background: "#fffbf7",
    boxSizing: "border-box",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
  eyeBtn: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
  },

  btn: {
    marginTop: "4px",
    padding: "13px",
    background: "#ea580c",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "background 0.15s",
    letterSpacing: "0.2px",
  },
  spinner: {
    display: "inline-block",
    width: "14px",
    height: "14px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },

  divider: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    margin: "28px 0 0",
  },
  dividerLine: { flex: 1, height: "1px", background: "#fed7aa" },
  dividerText: { fontSize: "12px", color: "#c2693c", fontWeight: 600 },

  footer: {
    marginTop: "16px",
    fontSize: "14px",
    color: "#78350f",
    textAlign: "center",
  },
  link: {
    color: "#ea580c",
    fontWeight: 700,
    textDecoration: "none",
  },
};

export default Register;