import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";

// Inject styles once
if (!document.getElementById("pg-detail-styles")) {
  const s = document.createElement("style");
  s.id = "pg-detail-styles";
  s.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .img-thumb { cursor: pointer; transition: opacity 0.15s, border-color 0.15s; }
    .img-thumb:hover { opacity: 0.85; }
    .review-popup-overlay { position: fixed; inset: 0; background: rgba(28,10,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s ease; }
    .review-popup-card { background: #fff; border-radius: 2px; padding: 32px; width: 100%; max-width: 480px; box-shadow: 0 20px 60px rgba(234,88,12,0.2); animation: slideUp 0.25s ease; border-top: 4px solid #ea580c; }
    .star-btn { font-size: 32px; cursor: pointer; transition: color 0.1s, transform 0.1s; background: none; border: none; padding: 0 2px; line-height: 1; }
    .star-btn:hover { transform: scale(1.15); }
    .submit-btn:hover { background: #c2410c !important; }
    .back-link:hover { color: #ea580c !important; }
  `;
  document.head.appendChild(s);
}

function PGDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pg, setPg] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState(null);

  const fetchPG = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/pg/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPg(res.data);
    } catch (err) {
      console.log(err);
      navigate("/login");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    fetchPG();
  }, [id, navigate]);

  const submitReview = async () => {
    if (!rating || !comment.trim()) { setReviewStatus("empty"); return; }
    setSubmitting(true);
    setReviewStatus(null);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/pg/${id}/review`,
        { rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReviewStatus("success");
      setRating(0);
      setComment("");
      fetchPG();
      setTimeout(() => {
        setShowPopup(false);
        setReviewStatus(null);
      }, 1800);
    } catch (err) {
      console.log(err);
      setReviewStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    setReviewStatus(null);
    setRating(0);
    setComment("");
  };

  if (!pg) {
    return (
      <div style={S.loadingWrapper}>
        <div style={S.spinner} />
        <p style={{ color: "#b45309", marginTop: "12px", fontSize: "14px" }}>Loading details...</p>
      </div>
    );
  }

  const images = pg.images || [];

  return (
    <div style={S.page}>
      <div style={S.container}>

        {/* Back */}
        <Link to="/" style={S.backLink} className="back-link">← Back to listings</Link>

        {/* ── Image Gallery (chart layout) ── */}
        {images.length > 0 && (
          <div style={S.gallery}>
            {/* Main image */}
            <div style={S.mainImgWrap}>
              <img src={images[activeImg]} alt="main" style={S.mainImg} />
              <div style={S.imgCounter}>{activeImg + 1} / {images.length}</div>
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div style={S.thumbRow}>
                {images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`thumb-${i}`}
                    className="img-thumb"
                    style={{
                      ...S.thumb,
                      border: i === activeImg ? "2px solid #ea580c" : "2px solid transparent",
                      opacity: i === activeImg ? 1 : 0.65,
                    }}
                    onClick={() => setActiveImg(i)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Info Card ── */}
        <div style={S.infoCard}>
          <div style={S.infoTop}>
            <div style={{ flex: 1 }}>
              <h1 style={S.pgName}>{pg.name}</h1>
              <p style={S.location}>📍 {pg.location}</p>
            </div>
            <div style={S.rentBox}>
              <span style={S.rentAmt}>₹{Number(pg.rent).toLocaleString()}</span>
              <span style={S.rentPer}>/month</span>
            </div>
          </div>

          <div style={S.metaGrid}>
            {pg.roomType && <MetaChip icon="🛏" label="Room" value={pg.roomType} />}
            {pg.sharingType && <MetaChip icon="👥" label="Sharing" value={pg.sharingType} />}
            {pg.phoneNumber && <MetaChip icon="📞" label="Contact" value={pg.phoneNumber} />}
            <MetaChip icon="⭐" label="Rating" value={`${pg.averageRating?.toFixed(1) || "0"} (${pg.reviews?.length || 0} reviews)`} />
          </div>

          {pg.amenities?.length > 0 && (
            <div style={S.amenitiesSection}>
              <p style={S.amenitiesTitle}>Amenities</p>
              <div style={S.amenityRow}>
                {pg.amenities.map((a, i) => (
                  <span key={i} style={S.amenityTag}>{a}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Reviews Section ── */}
        <div style={S.section}>
          <div style={S.reviewsHeader}>
            <h3 style={S.sectionTitle}>
              Reviews
              {pg.reviews?.length > 0 && (
                <span style={S.reviewCountBadge}>{pg.reviews.length}</span>
              )}
            </h3>
            <button style={S.writeReviewBtn} onClick={() => setShowPopup(true)}>
              + Write a Review
            </button>
          </div>

          {pg.reviews?.length === 0 ? (
            <div style={S.emptyReviews}>
              <p style={{ fontSize: "28px", margin: "0 0 8px" }}>💬</p>
              <p style={{ color: "#9a3412", fontSize: "14px" }}>No reviews yet. Be the first!</p>
            </div>
          ) : (
            <div style={S.reviewsList}>
              {pg.reviews.map((rev, i) => (
                <div key={i} style={S.reviewCard}>
                  <div style={S.reviewTop}>
                    <div style={S.reviewAvatar}>
                      {rev.user?.email?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={S.reviewerName}>{rev.user?.email?.split("@")[0] || "Tenant"}</span>
                        <div style={S.reviewStarsRow}>
                          {[1,2,3,4,5].map(j => (
                            <span key={j} style={{ color: j <= rev.rating ? "#f59e0b" : "#d1d5db", fontSize: "13px" }}>★</span>
                          ))}
                        </div>
                        <span style={S.reviewRatingNum}>{rev.rating}/5</span>
                      </div>
                    </div>
                  </div>
                  <p style={S.reviewComment}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ── Popup Review Card ── */}
      {showPopup && (
        <div className="review-popup-overlay" onClick={(e) => e.target === e.currentTarget && closePopup()}>
          <div className="review-popup-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#1c0a00", margin: "0 0 4px" }}>Write a Review</h3>
                <p style={{ fontSize: "13px", color: "#78350f", margin: 0 }}>{pg.name}</p>
              </div>
              <button onClick={closePopup} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#9a3412", padding: "0 0 0 12px" }}>✕</button>
            </div>

            {/* Star picker */}
            <div style={{ marginBottom: "16px" }}>
              <p style={{ fontSize: "12px", fontWeight: 700, color: "#78350f", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Your Rating</p>
              <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
                {[1,2,3,4,5].map(star => (
                  <button
                    key={star}
                    className="star-btn"
                    style={{ color: star <= (hover || rating) ? "#f59e0b" : "#d1d5db" }}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                  >★</button>
                ))}
                {rating > 0 && (
                  <span style={{ marginLeft: "10px", fontSize: "13px", fontWeight: 700, color: "#ea580c" }}>
                    {["","Poor","Fair","Good","Great","Excellent"][rating]}
                  </span>
                )}
              </div>
            </div>

            {/* Comment */}
            <div style={{ marginBottom: "16px" }}>
              <p style={{ fontSize: "12px", fontWeight: 700, color: "#78350f", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Your Review</p>
              <textarea
                placeholder="Share your experience — cleanliness, food, management..."
                value={comment}
                onChange={e => setComment(e.target.value)}
                style={{
                  width: "100%", height: "110px",
                  padding: "12px", borderRadius: "2px",
                  border: "1px solid #fed7aa",
                  fontSize: "14px", color: "#1c0a00",
                  resize: "vertical", fontFamily: "inherit",
                  outline: "none", boxSizing: "border-box",
                  background: "#fffbf7",
                }}
              />
            </div>

            {/* Status messages */}
            {reviewStatus === "empty" && (
              <p style={{ color: "#dc2626", fontSize: "13px", margin: "0 0 12px" }}>⚠ Please select a rating and write a comment.</p>
            )}
            {reviewStatus === "success" && (
              <p style={{ color: "#16a34a", fontSize: "13px", margin: "0 0 12px" }}>✅ Review submitted successfully!</p>
            )}
            {reviewStatus === "error" && (
              <p style={{ color: "#dc2626", fontSize: "13px", margin: "0 0 12px" }}>❌ Failed to submit. Please try again.</p>
            )}

            {/* Actions */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={closePopup} style={{
                flex: 1, padding: "11px",
                background: "#fff7ed", color: "#9a3412",
                border: "1px solid #fed7aa", borderRadius: "2px",
                fontSize: "14px", fontWeight: 600, cursor: "pointer",
              }}>
                Cancel
              </button>
              <button onClick={submitReview} disabled={submitting} className="submit-btn" style={{
                flex: 2, padding: "11px",
                background: "#ea580c", color: "#fff",
                border: "none", borderRadius: "2px",
                fontSize: "14px", fontWeight: 700, cursor: "pointer",
                transition: "background 0.15s",
              }}>
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetaChip({ icon, label, value }) {
  return (
    <div style={{
      background: "#fff7ed", border: "1px solid #fed7aa",
      borderRadius: "2px", padding: "10px 14px",
    }}>
      <span style={{ fontSize: "11px", color: "#78350f", fontWeight: 600, display: "block", marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.4px" }}>
        {icon} {label}
      </span>
      <span style={{ fontSize: "14px", fontWeight: 700, color: "#1c0a00" }}>{value}</span>
    </div>
  );
}

const S = {
  page: { background: "#fffbf7", minHeight: "100vh", paddingBottom: "48px" },
  container: { maxWidth: "820px", margin: "0 auto", padding: "28px 20px" },
  loadingWrapper: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", minHeight: "40vh",
  },
  spinner: {
    width: "32px", height: "32px",
    border: "3px solid #fed7aa", borderTop: "3px solid #ea580c",
    borderRadius: "50%", animation: "spin 0.8s linear infinite",
  },
  backLink: {
    display: "inline-block", marginBottom: "20px",
    color: "#78350f", textDecoration: "none",
    fontSize: "13px", fontWeight: 600,
    transition: "color 0.15s",
  },
  // Gallery
  gallery: { marginBottom: "24px" },
  mainImgWrap: {
    position: "relative", width: "100%",
    height: "380px", background: "#ffedd5",
    borderRadius: "2px", overflow: "hidden", marginBottom: "10px",
  },
  mainImg: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  imgCounter: {
    position: "absolute", bottom: "12px", right: "14px",
    background: "rgba(28,10,0,0.6)", color: "#fff",
    fontSize: "12px", fontWeight: 600,
    padding: "3px 10px", borderRadius: "2px",
  },
  thumbRow: {
    display: "flex", gap: "8px", flexWrap: "wrap",
  },
  thumb: {
    width: "80px", height: "60px", objectFit: "cover",
    borderRadius: "2px", flexShrink: 0,
    transition: "border-color 0.15s",
  },
  // Info card
  infoCard: {
    background: "#fff", border: "1px solid #fed7aa",
    borderRadius: "2px", padding: "24px",
    marginBottom: "20px",
    borderTop: "4px solid #ea580c",
  },
  infoTop: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-start", gap: "16px", marginBottom: "20px",
  },
  pgName: {
    fontSize: "22px", fontWeight: 800, color: "#1c0a00", margin: "0 0 5px",
    letterSpacing: "-0.3px",
  },
  location: { fontSize: "14px", color: "#78350f", margin: 0 },
  rentBox: {
    background: "#ea580c", color: "#fff",
    padding: "10px 18px", borderRadius: "2px",
    textAlign: "center", flexShrink: 0,
  },
  rentAmt: { display: "block", fontSize: "20px", fontWeight: 800 },
  rentPer: { fontSize: "11px", opacity: 0.85 },
  metaGrid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "10px", marginBottom: "20px",
  },
  amenitiesSection: { borderTop: "1px solid #ffedd5", paddingTop: "16px" },
  amenitiesTitle: { fontSize: "11px", fontWeight: 700, color: "#78350f", margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" },
  amenityRow: { display: "flex", flexWrap: "wrap", gap: "6px" },
  amenityTag: {
    fontSize: "12px", color: "#c2410c",
    background: "#fff7ed", border: "1px solid #fed7aa",
    padding: "4px 10px", borderRadius: "2px",
  },
  // Reviews
  section: {
    background: "#fff", border: "1px solid #fed7aa",
    borderRadius: "2px", padding: "24px",
  },
  reviewsHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: "20px",
  },
  sectionTitle: {
    fontSize: "16px", fontWeight: 800, color: "#1c0a00",
    margin: 0, display: "flex", alignItems: "center", gap: "8px",
  },
  reviewCountBadge: {
    background: "#ffedd5", color: "#c2410c",
    fontSize: "12px", fontWeight: 700,
    padding: "2px 8px", borderRadius: "2px",
  },
  writeReviewBtn: {
    padding: "8px 16px",
    background: "#ea580c", color: "#fff",
    border: "none", borderRadius: "2px",
    fontSize: "13px", fontWeight: 700, cursor: "pointer",
    transition: "background 0.15s",
  },
  emptyReviews: {
    textAlign: "center", padding: "32px",
    background: "#fff7ed", borderRadius: "2px",
  },
  reviewsList: { display: "flex", flexDirection: "column", gap: "12px" },
  reviewCard: {
    padding: "16px",
    background: "#fffbf7", border: "1px solid #ffedd5",
    borderRadius: "2px",
  },
  reviewTop: { display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "10px" },
  reviewAvatar: {
    width: "36px", height: "36px", borderRadius: "2px",
    background: "#ea580c", color: "#fff",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "14px", fontWeight: 800, flexShrink: 0,
  },
  reviewerName: { fontSize: "13px", fontWeight: 700, color: "#1c0a00" },
  reviewStarsRow: { display: "flex", gap: "1px" },
  reviewRatingNum: { fontSize: "12px", color: "#9a3412" },
  reviewComment: {
    fontSize: "14px", color: "#44260d", margin: 0,
    lineHeight: "1.6", paddingLeft: "48px",
  },
};

export default PGDetails;