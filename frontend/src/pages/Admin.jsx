import { useState } from "react";
import axios from "axios";

function Admin() {
  const [form, setForm] = useState({
    name: "", phoneNumber: "", location: "",
    rent: "", sharingType: "", roomType: "", genderType: "", amenities: ""
  });
  const [images, setImages] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleImageChange = (e) => setImages(e.target.files);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const token = localStorage.getItem("token");
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    for (let i = 0; i < images.length; i++) data.append("images", images[i]);

    try {
      await axios.post("http://localhost:5000/api/pg", data, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      setStatus("success");
      setForm({ name: "", phoneNumber: "", location: "", rent: "", sharingType: "", roomType: "", genderType: "", amenities: "" });
      setImages([]);
      e.target.reset();
    } catch (err) {
      console.log(err);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        {/* Header stripe */}
        <div style={S.headerStripe}>
          <h2 style={S.title}>Admin Panel</h2>
          <p style={S.subtitle}>Add a new PG listing</p>
        </div>

        <div style={S.formBody}>
          {status === "success" && (
            <div style={S.successBox}>✅ PG listing added successfully!</div>
          )}
          {status === "error" && (
            <div style={S.errorBox}>❌ Failed to add listing. Please try again.</div>
          )}

          <form onSubmit={handleSubmit} style={S.form}>
            {/* Row 1 */}
            <div style={S.row}>
              <Field label="PG Name" name="name" placeholder="e.g. Sunrise PG for Girls" value={form.name} onChange={handleChange} required />
              <Field label="Phone Number" name="phoneNumber" placeholder="e.g. 9876543210" value={form.phoneNumber} onChange={handleChange} required />
            </div>

            {/* Row 2 */}
            <div style={S.row}>
              <Field label="Location" name="location" placeholder="e.g. Koramangala, Bangalore" value={form.location} onChange={handleChange} required />
              <Field label="Monthly Rent (₹)" name="rent" type="number" placeholder="e.g. 8000" value={form.rent} onChange={handleChange} required />
            </div>

            {/* Row 3 — Sharing, Room, Gender */}
            <div style={S.row}>
              <div style={S.fieldWrap}>
                <label style={S.label}>Sharing Type</label>
                <select name="sharingType" value={form.sharingType} onChange={handleChange} required style={S.input}>
                  <option value="">Select</option>
                  <option>Single</option>
                  <option>Double</option>
                  <option>Triple</option>
                </select>
              </div>
              <div style={S.fieldWrap}>
                <label style={S.label}>Room Type</label>
                <select name="roomType" value={form.roomType} onChange={handleChange} required style={S.input}>
                  <option value="">Select</option>
                  <option>AC</option>
                  <option>Non-AC</option>
                </select>
              </div>
              <div style={S.fieldWrap}>
                <label style={S.label}>Gender Type</label>
                <select name="genderType" value={form.genderType} onChange={handleChange} required style={S.input}>
                  <option value="">Select</option>
                  <option value="Male">👨 Male</option>
                  <option value="Female">👩 Female</option>
                  <option value="Unisex">🤝 Unisex</option>
                </select>
              </div>
            </div>

            {/* Amenities */}
            <Field label="Amenities (comma separated)" name="amenities" placeholder="WiFi, Food, Parking, Laundry" value={form.amenities} onChange={handleChange} full />

            {/* Images */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Photos</label>
              <div style={S.fileArea}>
                <input
                  type="file" multiple accept="image/*"
                  onChange={handleImageChange}
                  style={{ fontSize: "13px", color: "#78350f", cursor: "pointer" }}
                />
                {images.length > 0 && (
                  <span style={S.fileCount}>📎 {images.length} file(s) selected</span>
                )}
              </div>
            </div>

            <button type="submit" disabled={loading} style={S.btn}>
              {loading ? "Uploading..." : "Add PG Listing →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", placeholder, value, onChange, required, full }) {
  return (
    <div style={full ? { gridColumn: "1 / -1", width: "100%" } : { flex: 1, minWidth: "140px" }}>
      <label style={{
        display: "block", fontSize: "11px", fontWeight: 700,
        color: "#78350f", marginBottom: "6px",
        textTransform: "uppercase", letterSpacing: "0.5px",
      }}>{label}</label>
      <input
        type={type} name={name} placeholder={placeholder}
        value={value} onChange={onChange} required={required}
        style={{
          width: "100%", padding: "10px 13px",
          borderRadius: "2px", border: "1px solid #fed7aa",
          fontSize: "14px", color: "#1c0a00",
          outline: "none", background: "#fffbf7",
          boxSizing: "border-box",
          transition: "border-color 0.15s",
        }}
      />
    </div>
  );
}

const S = {
  page: {
    minHeight: "calc(100vh - 60px)",
    background: "#fffbf7",
    display: "flex", alignItems: "flex-start",
    justifyContent: "center", padding: "40px 24px",
  },
  card: {
    background: "#fff", width: "100%", maxWidth: "720px",
    border: "1px solid #fed7aa", borderRadius: "2px",
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(234,88,12,0.08)",
  },
  headerStripe: { background: "#ea580c", padding: "24px 32px" },
  title: { fontSize: "20px", fontWeight: 800, color: "#fff", margin: "0 0 4px" },
  subtitle: { fontSize: "13px", color: "rgba(255,255,255,0.8)", margin: 0 },
  formBody: { padding: "28px 32px 32px" },
  successBox: {
    background: "#f0fdf4", color: "#15803d",
    border: "1px solid #bbf7d0", borderRadius: "2px",
    padding: "10px 16px", fontSize: "13px", marginBottom: "20px",
  },
  errorBox: {
    background: "#fef2f2", color: "#dc2626",
    border: "1px solid #fecaca", borderRadius: "2px",
    padding: "10px 16px", fontSize: "13px", marginBottom: "20px",
  },
  form: { display: "flex", flexDirection: "column", gap: "18px" },
  row: { display: "flex", gap: "16px", flexWrap: "wrap" },
  fieldWrap: { flex: 1, minWidth: "140px" },
  label: {
    display: "block", fontSize: "11px", fontWeight: 700,
    color: "#78350f", marginBottom: "6px",
    textTransform: "uppercase", letterSpacing: "0.5px",
  },
  input: {
    width: "100%", padding: "10px 13px",
    borderRadius: "2px", border: "1px solid #fed7aa",
    fontSize: "14px", color: "#1c0a00",
    outline: "none", background: "#fffbf7",
    boxSizing: "border-box",
  },
  fileArea: {
    padding: "14px", border: "1px dashed #fbbf24",
    borderRadius: "2px", background: "#fff7ed",
    display: "flex", flexDirection: "column", gap: "6px",
  },
  fileCount: { fontSize: "12px", color: "#b45309" },
  btn: {
    padding: "13px", background: "#ea580c",
    color: "#fff", border: "none", borderRadius: "2px",
    fontSize: "15px", fontWeight: 700, cursor: "pointer",
    transition: "background 0.15s", marginTop: "4px",
  },
};

export default Admin;