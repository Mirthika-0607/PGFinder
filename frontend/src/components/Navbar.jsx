import { Link, useNavigate, useLocation } from "react-router-dom";

if (!document.getElementById("pg-navbar-styles")) {
  const s = document.createElement("style");
  s.id = "pg-navbar-styles";
  s.textContent = `
    .nav-link:hover { background: #fff7ed !important; color: #ea580c !important; }
    .nav-logout:hover { background: #fef2f2 !important; }
    .nav-register:hover { background: #c2410c !important; }
  `;
  document.head.appendChild(s);
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={S.nav}>
      <Link to="/" style={S.brand}>
        <span style={S.brandIcon}>🏠</span>
        <span>PG <span style={{ color: "#ea580c" }}>Finder</span></span>
      </Link>

      <div style={S.links}>
        <Link
          to="/"
          className="nav-link"
          style={{ ...S.link, ...(isActive("/") ? S.activeLink : {}) }}
        >
          Home
        </Link>

        {user?.role === "admin" && (
          <Link
            to="/admin"
            className="nav-link"
            style={{ ...S.link, ...(isActive("/admin") ? S.activeLink : {}) }}
          >
            Admin
          </Link>
        )}

        {user ? (
          <>
            <div style={S.userChip}>
              <div style={S.userAvatar}>{user.email[0].toUpperCase()}</div>
              <span style={S.userEmail}>{user.email.split("@")[0]}</span>
            </div>
            <button onClick={handleLogout} className="nav-logout" style={S.logoutBtn}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="nav-link"
              style={{ ...S.link, ...(isActive("/login") ? S.activeLink : {}) }}
            >
              Login
            </Link>
            <Link to="/register" className="nav-register" style={S.registerBtn}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

const S = {
  nav: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px", height: "60px",
    background: "#1c0a00",
    position: "sticky", top: 0, zIndex: 200,
    boxShadow: "0 2px 8px rgba(28,10,0,0.3)",
  },
  brand: {
    display: "flex", alignItems: "center", gap: "8px",
    fontSize: "18px", fontWeight: 800,
    color: "#fff", textDecoration: "none",
    letterSpacing: "-0.3px",
  },
  brandIcon: { fontSize: "18px" },
  links: { display: "flex", alignItems: "center", gap: "4px" },
  link: {
    padding: "6px 13px", borderRadius: "2px",
    color: "rgba(255,255,255,0.75)", textDecoration: "none",
    fontSize: "13px", fontWeight: 600,
    transition: "background 0.15s, color 0.15s",
    letterSpacing: "0.2px",
  },
  activeLink: {
    background: "#ea580c", color: "#fff",
  },
  userChip: {
    display: "flex", alignItems: "center", gap: "7px",
    padding: "5px 12px",
    background: "rgba(255,255,255,0.08)",
    borderRadius: "2px",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  userAvatar: {
    width: "22px", height: "22px", borderRadius: "1px",
    background: "#ea580c", color: "#fff",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "11px", fontWeight: 800,
  },
  userEmail: { fontSize: "12px", color: "rgba(255,255,255,0.8)", fontWeight: 600 },
  logoutBtn: {
    padding: "6px 13px",
    background: "transparent", color: "#fca5a5",
    border: "1px solid rgba(252,165,165,0.3)",
    borderRadius: "2px",
    cursor: "pointer", fontSize: "13px", fontWeight: 600,
    transition: "background 0.15s",
  },
  registerBtn: {
    padding: "7px 16px",
    background: "#ea580c", color: "#fff",
    textDecoration: "none", fontSize: "13px",
    fontWeight: 700, borderRadius: "2px",
    transition: "background 0.15s",
  },
};

export default Navbar;