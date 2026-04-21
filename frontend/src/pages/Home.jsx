import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

if (!document.getElementById("pg-home-styles")) {
  const s = document.createElement("style");
  s.id = "pg-home-styles";
  s.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
    .pg-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    @media (max-width: 900px) { .pg-grid { grid-template-columns: repeat(2, 1fr) !important; } }
    @media (max-width: 560px) { .pg-grid { grid-template-columns: 1fr !important; } }
    .pg-card:hover { box-shadow: 0 6px 20px rgba(234,88,12,0.15); transform: translateY(-2px); }
    .pg-view-btn:hover { background: #c2410c !important; }
    .pg-search-input:focus { outline: none; border-color: #ea580c; box-shadow: 0 0 0 3px rgba(234,88,12,0.12); }
    .pg-filter-btn:hover { background: #c2410c !important; }
    .pg-drawer-pill:hover:not(.active) { background: #fff7ed !important; border-color: #fdba74 !important; }
    .pg-drawer { animation: slideIn 0.22s ease; }
  `;
  document.head.appendChild(s);
}

function DrawerPill({ label, active, onClick }) {
  return (
    <button
      className={`pg-drawer-pill${active ? " active" : ""}`}
      onClick={onClick}
      style={{
        padding: "6px 16px",
        borderRadius: "999px",
        border: active ? "1.5px solid #ea580c" : "1.5px solid #fed7aa",
        background: active ? "#ea580c" : "#fff",
        color: active ? "#fff" : "#9a3412",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
        whiteSpace: "nowrap",
        transition: "background 0.12s, color 0.12s, border-color 0.12s",
      }}
    >
      {label}
    </button>
  );
}

function Home() {
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Draft state lives inside the drawer — only committed on "Apply"
  const [draft, setDraft] = useState({ roomType: "", sharingType: "", genderType: "" });
  // Applied state drives actual filtering
  const [applied, setApplied] = useState({ roomType: "", sharingType: "", genderType: "" });

  useEffect(() => {
    axios.get("http://localhost:5000/api/pg")
      .then(res => { setPgs(res.data); setLoading(false); })
      .catch(err => { console.log(err); setLoading(false); });
  }, []);

  const openDrawer = () => {
    setDraft(applied); // sync draft to currently applied state
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const applyFilters = () => {
    setApplied(draft);
    setDrawerOpen(false);
  };

  const clearDraft = () => setDraft({ roomType: "", sharingType: "", genderType: "" });

  const clearAll = () => {
    const empty = { roomType: "", sharingType: "", genderType: "" };
    setDraft(empty);
    setApplied(empty);
    setSearch("");
  };

  const activeFilterCount = [applied.roomType, applied.sharingType, applied.genderType].filter(Boolean).length;

  const filtered = pgs.filter(pg => {
    const q = search.toLowerCase();
    const matchSearch = !q || pg.name?.toLowerCase().includes(q) || pg.location?.toLowerCase().includes(q);
    const matchRoom = !applied.roomType || pg.roomType === applied.roomType;
    const matchSharing = !applied.sharingType || pg.sharingType === applied.sharingType;
    const matchGender = !applied.genderType || pg.genderType === applied.genderType;
    return matchSearch && matchRoom && matchSharing && matchGender;
  });

  if (loading) {
    return (
      <div style={S.loadingWrapper}>
        <div style={S.spinner} />
        <p style={{ color: "#b45309", marginTop: "12px", fontSize: "14px" }}>Loading listings...</p>
      </div>
    );
  }

  return (
    <div style={S.page}>

      {/* ── Hero ── */}
      <div style={S.hero}>
        <span style={S.heroTag}>🏠 PG Finder</span>
        <h1 style={S.heroTitle}>Find Your Perfect Stay</h1>
        <p style={S.heroSub}>Verified PG accommodations with real tenant reviews</p>
        <div style={S.statsRow}>
          {[
            [pgs.length, "Listings"],
            ["✓", "Verified"],
            ["★", "Rated"],
          ].map(([num, lbl], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={S.statBox}>
                <span style={S.statNum}>{num}</span>
                <span style={S.statLabel}>{lbl}</span>
              </div>
              {i < 2 && <div style={S.statDivider} />}
            </div>
          ))}
        </div>
      </div>

      {/* ── Filter Bar: Search + Filters button ── */}
      <div style={S.filterSurface}>
        <div style={S.filterInner}>
          <div style={S.filterRow}>
            <div style={S.searchWrapper}>
              <svg style={S.searchIcon} viewBox="0 0 20 20" fill="none">
                <circle cx="9" cy="9" r="5.5" stroke="#ea580c" strokeWidth="1.6"/>
                <path d="M13.5 13.5L17 17" stroke="#ea580c" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
              <input
                className="pg-search-input"
                type="text"
                placeholder="Search by name or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={S.searchInput}
              />
              {search && (
                <button onClick={() => setSearch("")} style={S.clearBtn}>✕</button>
              )}
            </div>

            <button className="pg-filter-btn" onClick={openDrawer} style={S.filtersBtn}>
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
                <path d="M3 5h14M6 10h8M9 15h2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <span style={S.filterBadge}>{activeFilterCount}</span>
              )}
            </button>

            {(search || activeFilterCount > 0) && (
              <button onClick={clearAll} style={S.clearAllBtn}>Clear all</button>
            )}
          </div>

          <p style={S.resultCount}>
            {filtered.length} listing{filtered.length !== 1 ? "s" : ""} found
            {(applied.roomType || applied.sharingType || search || applied.genderType) ? " · filtered" : ""}
            {applied.genderType ? ` · ${applied.genderType} PGs` : ""}
          </p>
        </div>
      </div>

      {/* ── Cards ── */}
      <div style={S.content}>
        {filtered.length === 0 ? (
          <div style={S.emptyState}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🏚</div>
            <p style={{ color: "#9a3412", fontWeight: 600 }}>No listings match your filters.</p>
            <button onClick={clearAll} style={S.resetBtn}>Clear filters</button>
          </div>
        ) : (
          <div className="pg-grid">
            {filtered.map(pg => (
              <div key={pg._id} style={S.card} className="pg-card">
                <div style={S.imageWrapper}>
                  {pg.images?.[0]
                    ? <img src={pg.images[0]} alt={pg.name} style={S.image} />
                    : <div style={S.imgPlaceholder}><span style={{ fontSize: "36px" }}>🏠</span></div>
                  }
                  <div style={S.badgeRow}>
                    {pg.genderType && (
                      <span style={{
                        ...S.badge,
                        background: pg.genderType === "Male"
                          ? "rgba(37,99,235,0.88)"
                          : pg.genderType === "Female"
                          ? "rgba(190,24,93,0.88)"
                          : "rgba(120,53,15,0.88)",
                      }}>
                        {pg.genderType === "Male" ? "👨" : pg.genderType === "Female" ? "👩" : "🤝"} {pg.genderType}
                      </span>
                    )}
                    {pg.roomType && <span style={S.badge}>{pg.roomType}</span>}
                    {pg.sharingType && <span style={S.badge}>{pg.sharingType}</span>}
                  </div>
                  <div style={S.rentChip}>
                    ₹{Number(pg.rent).toLocaleString()}
                    <span style={{ fontSize: "11px", fontWeight: 400 }}>/mo</span>
                  </div>
                </div>

                <div style={S.cardBody}>
                  <h3 style={S.pgName}>{pg.name}</h3>
                  <p style={S.location}>📍 {pg.location}</p>

                  {pg.amenities?.length > 0 && (
                    <div style={S.amenityRow}>
                      {pg.amenities.slice(0, 3).map((a, i) => (
                        <span key={i} style={S.amenityTag}>{a}</span>
                      ))}
                      {pg.amenities.length > 3 && (
                        <span style={S.amenityMore}>+{pg.amenities.length - 3}</span>
                      )}
                    </div>
                  )}

                  <div style={S.cardFooter}>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                      <span style={{ color: "#f59e0b", fontSize: "14px" }}>★</span>
                      <span style={{ fontSize: "13px", fontWeight: 700, color: "#1c0a00" }}>
                        {pg.averageRating?.toFixed(1) || "New"}
                      </span>
                      {pg.reviews?.length > 0 && (
                        <span style={{ fontSize: "12px", color: "#9a3412" }}>({pg.reviews.length})</span>
                      )}
                    </div>
                    <Link to={`/pg/${pg._id}`} style={S.viewBtn} className="pg-view-btn">
                      View Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Filter Drawer ── */}
      {drawerOpen && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) closeDrawer(); }}
          style={S.overlay}
        >
          <div className="pg-drawer" style={S.drawer}>
            <div style={S.drawerHeader}>
              <span style={S.drawerTitle}>Filters</span>
              <button onClick={closeDrawer} style={S.drawerClose}>✕</button>
            </div>

            <div style={S.drawerBody}>
              <div style={S.drawerSection}>
                <p style={S.drawerSectionLabel}>For</p>
                <div style={S.drawerPills}>
                  {["", "Male", "Female", "Unisex"].map(val => (
                    <DrawerPill
                      key={val}
                      label={val || "All"}
                      active={draft.genderType === val}
                      onClick={() => setDraft(d => ({ ...d, genderType: val }))}
                    />
                  ))}
                </div>
                <div style={S.drawerPillCounts}>
                  {["Male", "Female", "Unisex"].map(val => (
                    <span key={val} style={S.drawerCount}>
                      {val}: {pgs.filter(p => p.genderType === val).length}
                    </span>
                  ))}
                </div>
              </div>

              <div style={S.drawerDivider} />

              <div style={S.drawerSection}>
                <p style={S.drawerSectionLabel}>Room type</p>
                <div style={S.drawerPills}>
                  {["", "AC", "Non-AC"].map(val => (
                    <DrawerPill
                      key={val}
                      label={val || "All"}
                      active={draft.roomType === val}
                      onClick={() => setDraft(d => ({ ...d, roomType: val }))}
                    />
                  ))}
                </div>
              </div>

              <div style={S.drawerDivider} />

              <div style={S.drawerSection}>
                <p style={S.drawerSectionLabel}>Sharing</p>
                <div style={S.drawerPills}>
                  {["", "Single", "Double", "Triple"].map(val => (
                    <DrawerPill
                      key={val}
                      label={val || "All"}
                      active={draft.sharingType === val}
                      onClick={() => setDraft(d => ({ ...d, sharingType: val }))}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div style={S.drawerFooter}>
              <button onClick={clearDraft} style={S.drawerClearBtn}>Clear all</button>
              <button onClick={applyFilters} style={S.drawerApplyBtn}>Apply Filters</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const S = {
  page: { background: "#fffbf7", minHeight: "100vh", position: "relative" },
  loadingWrapper: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", minHeight: "40vh",
  },
  spinner: {
    width: "32px", height: "32px",
    border: "3px solid #fed7aa", borderTop: "3px solid #ea580c",
    borderRadius: "50%", animation: "spin 0.8s linear infinite",
  },

  hero: { background: "#ea580c", padding: "48px 40px 32px" },
  heroTag: {
    display: "inline-block",
    background: "rgba(255,255,255,0.18)", color: "#fff",
    fontSize: "12px", fontWeight: 700,
    padding: "4px 12px", borderRadius: "2px",
    letterSpacing: "0.6px", marginBottom: "14px",
  },
  heroTitle: {
    fontSize: "34px", fontWeight: 800, color: "#fff",
    margin: "8px 0 10px", letterSpacing: "-0.5px", lineHeight: 1.1,
  },
  heroSub: { fontSize: "15px", color: "rgba(255,255,255,0.82)", margin: "0 0 24px" },
  statsRow: { display: "flex", alignItems: "center" },
  statBox: { display: "flex", flexDirection: "column", paddingRight: "20px" },
  statNum: { fontSize: "20px", fontWeight: 800, color: "#fff" },
  statLabel: { fontSize: "11px", color: "rgba(255,255,255,0.7)", marginTop: "1px" },
  statDivider: { width: "1px", height: "28px", background: "rgba(255,255,255,0.3)", marginRight: "20px" },

  filterSurface: {
    background: "#fff",
    borderBottom: "1px solid #fed7aa",
    position: "sticky", top: 0, zIndex: 10,
  },
  filterInner: { maxWidth: "1140px", margin: "0 auto", padding: "14px 24px 10px" },
  filterRow: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" },

  searchWrapper: { flex: 1, position: "relative" },
  searchIcon: {
    position: "absolute", left: "12px", top: "50%",
    transform: "translateY(-50%)",
    width: "16px", height: "16px", pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "10px 36px 10px 38px",
    border: "1.5px solid #fed7aa",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#1c0a00",
    background: "#fffbf7",
    boxSizing: "border-box",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
  clearBtn: {
    position: "absolute", right: "10px", top: "50%",
    transform: "translateY(-50%)",
    background: "none", border: "none",
    color: "#c2410c", fontSize: "13px",
    cursor: "pointer", padding: "2px 4px", lineHeight: 1,
  },
  filtersBtn: {
    display: "flex", alignItems: "center", gap: "7px",
    padding: "10px 18px",
    background: "#ea580c", color: "#fff",
    border: "none", borderRadius: "8px",
    fontSize: "13px", fontWeight: 700,
    cursor: "pointer", whiteSpace: "nowrap",
    transition: "background 0.15s",
  },
  filterBadge: {
    background: "#fff", color: "#ea580c",
    borderRadius: "999px", fontSize: "11px",
    fontWeight: 800, padding: "1px 7px",
    minWidth: "20px", textAlign: "center",
  },
  clearAllBtn: {
    background: "none",
    border: "1.5px solid #fca5a5",
    borderRadius: "999px",
    color: "#b91c1c",
    fontSize: "12px", fontWeight: 600,
    padding: "5px 12px", cursor: "pointer", whiteSpace: "nowrap",
  },
  resultCount: { fontSize: "12px", color: "#9a3412", margin: 0 },

  content: { padding: "28px 24px 48px", maxWidth: "1140px", margin: "0 auto" },
  emptyState: { textAlign: "center", padding: "80px 20px" },
  resetBtn: {
    marginTop: "12px", padding: "8px 20px",
    background: "#ea580c", color: "#fff",
    border: "none", borderRadius: "6px",
    fontSize: "13px", fontWeight: 700, cursor: "pointer",
  },
  card: {
    background: "#fff", border: "1px solid #fed7aa",
    borderRadius: "2px", overflow: "hidden",
    transition: "box-shadow 0.2s, transform 0.2s",
  },
  imageWrapper: { position: "relative", height: "175px", background: "#fff7ed", overflow: "hidden" },
  image: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  imgPlaceholder: {
    width: "100%", height: "100%",
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "#fff7ed",
  },
  badgeRow: { position: "absolute", top: "8px", left: "8px", display: "flex", gap: "5px", flexWrap: "wrap" },
  badge: {
    background: "rgba(194,65,12,0.88)", color: "#fff",
    fontSize: "10px", fontWeight: 700,
    padding: "3px 7px", borderRadius: "1px", letterSpacing: "0.3px",
  },
  rentChip: {
    position: "absolute", bottom: "8px", right: "8px",
    background: "#ea580c", color: "#fff",
    fontSize: "13px", fontWeight: 700,
    padding: "4px 10px", borderRadius: "2px",
  },
  cardBody: { padding: "14px 16px 16px" },
  pgName: {
    fontSize: "14px", fontWeight: 700, color: "#1c0a00",
    margin: "0 0 3px",
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  },
  location: { fontSize: "12px", color: "#78350f", margin: "0 0 10px" },
  amenityRow: { display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "10px" },
  amenityTag: {
    fontSize: "10px", color: "#c2410c",
    background: "#fff7ed", border: "1px solid #fed7aa",
    padding: "2px 7px", borderRadius: "1px",
  },
  amenityMore: { fontSize: "10px", color: "#9a3412", background: "#ffedd5", padding: "2px 7px", borderRadius: "1px" },
  cardFooter: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between",
    borderTop: "1px solid #ffedd5", paddingTop: "10px",
  },
  viewBtn: {
    padding: "6px 13px",
    background: "#ea580c", color: "#fff",
    textDecoration: "none", fontSize: "12px",
    fontWeight: 700, borderRadius: "2px",
    transition: "background 0.15s",
  },

  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.4)",
    zIndex: 100,
    display: "flex", justifyContent: "flex-end",
  },
  drawer: {
    background: "#fff",
    width: "320px",
    height: "100%",
    display: "flex", flexDirection: "column",
    borderLeft: "1px solid #fed7aa",
    overflowY: "auto",
  },
  drawerHeader: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 22px",
    borderBottom: "1px solid #fed7aa",
    position: "sticky", top: 0,
    background: "#fff", zIndex: 1,
  },
  drawerTitle: { fontSize: "16px", fontWeight: 800, color: "#1c0a00" },
  drawerClose: {
    background: "none", border: "none",
    fontSize: "18px", color: "#9a3412",
    cursor: "pointer", lineHeight: 1, padding: "2px 6px",
  },
  drawerBody: { flex: 1, padding: "22px" },
  drawerSection: { marginBottom: "22px" },
  drawerSectionLabel: {
    fontSize: "11px", fontWeight: 700,
    color: "#78350f", textTransform: "uppercase",
    letterSpacing: "0.5px", marginBottom: "12px",
  },
  drawerPills: { display: "flex", flexWrap: "wrap", gap: "8px" },
  drawerPillCounts: { display: "flex", gap: "12px", marginTop: "10px", flexWrap: "wrap" },
  drawerCount: { fontSize: "11px", color: "#9a3412" },
  drawerDivider: { height: "1px", background: "#ffedd5", margin: "0 0 22px" },
  drawerFooter: {
    display: "flex", gap: "10px",
    padding: "16px 22px",
    borderTop: "1px solid #fed7aa",
    position: "sticky", bottom: 0,
    background: "#fff",
  },
  drawerClearBtn: {
    flex: 1, padding: "10px",
    background: "#fff", color: "#c2410c",
    border: "1.5px solid #fca5a5",
    borderRadius: "6px", fontSize: "13px",
    fontWeight: 600, cursor: "pointer",
  },
  drawerApplyBtn: {
    flex: 1, padding: "10px",
    background: "#ea580c", color: "#fff",
    border: "none", borderRadius: "6px",
    fontSize: "13px", fontWeight: 700, cursor: "pointer",
  },
};

export default Home;