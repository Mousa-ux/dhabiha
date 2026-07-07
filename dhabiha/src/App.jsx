import { useState, useMemo, useEffect } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Tajawal:wght@400;500;700;900&display=swap');`;

// ─── SUPABASE ────────────────────────────────────────────────────────────────

const SB_URL = "https://tijaatwiifywjjaeyxdx.supabase.co";
const SB_KEY = "sb_publishable_UKs93d8Z1i6fv6Hlp3O9Bw__6LFO8_t";

const H = () => ({
  "apikey": SB_KEY,
  "Authorization": `Bearer ${SB_KEY}`,
  "Content-Type": "application/json",
  "Prefer": "return=representation",
});

const db = {
  // ── مخزون الذبائح ──
  async getSheep() {
    const r = await fetch(`${SB_URL}/rest/v1/sheep_inventory?select=*&order=id`, { headers: H() });
    if (!r.ok) throw new Error("sheep fetch failed");
    return r.json();
  },
  async addSheep(d) {
    const r = await fetch(`${SB_URL}/rest/v1/sheep_inventory`, { method: "POST", headers: H(), body: JSON.stringify(d) });
    const data = await r.json();
    return Array.isArray(data) ? data[0] : data;
  },
  async patchSheep(id, d) {
    await fetch(`${SB_URL}/rest/v1/sheep_inventory?id=eq.${id}`, { method: "PATCH", headers: H(), body: JSON.stringify(d) });
  },
  async delSheep(id) {
    await fetch(`${SB_URL}/rest/v1/sheep_inventory?id=eq.${id}`, { method: "DELETE", headers: H() });
  },

  // ── الطلبات ──
  async getOrders() {
    const r = await fetch(`${SB_URL}/rest/v1/orders?select=*&order=created_at.desc`, { headers: H() });
    if (!r.ok) throw new Error("orders fetch failed");
    return r.json();
  },
  async addOrder(d) {
    await fetch(`${SB_URL}/rest/v1/orders`, { method: "POST", headers: H(), body: JSON.stringify(d) });
  },
  async patchOrder(id, d) {
    await fetch(`${SB_URL}/rest/v1/orders?id=eq.${id}`, { method: "PATCH", headers: H(), body: JSON.stringify(d) });
  },

  // ── الملفات الشخصية ──
  async getProfile(phone) {
    const r = await fetch(`${SB_URL}/rest/v1/profiles?phone=eq.${phone}&select=*`, { headers: H() });
    const data = await r.json();
    return Array.isArray(data) ? (data[0] || null) : null;
  },
  async addProfile(d) {
    await fetch(`${SB_URL}/rest/v1/profiles`, { method: "POST", headers: H(), body: JSON.stringify(d) });
  },
};

// ─── AUTH DATA ────────────────────────────────────────────────────────────────

const REGISTERED_USERS = [
  { phone: "0501234567", name: "أحمد العتيبي",  city: "الرياض", role: "customer" },
  { phone: "0509876543", name: "فهد الزهراني",  city: "جدة",    role: "customer" },
  { phone: "0552223344", name: "سعود القحطاني", city: "الرياض", role: "customer" },
];
const ADMIN_CREDS = { user: "admin", pass: "1234" };
const DEMO_OTP = "1234";

// ─── DATA ────────────────────────────────────────────────────────────────────

const SHEEP_DB = [
  { id: 1, breed: "نجدي",   origin: "نجد",      weight: 38, age: "10 أشهر", price: 1450, tag: "ممتاز",   avail: true  },
  { id: 2, breed: "حري",    origin: "الباحة",   weight: 32, age: "8 أشهر",  price: 1150, tag: "اقتصادي", avail: true  },
  { id: 3, breed: "صومالي", origin: "مستورد",   weight: 28, age: "7 أشهر",  price:  980, tag: "اقتصادي", avail: true  },
  { id: 4, breed: "نعيمي",  origin: "القصيم",   weight: 42, age: "11 شهر",  price: 1690, tag: "فاخر",    avail: true  },
  { id: 5, breed: "حري",    origin: "الباحة",   weight: 36, age: "9 أشهر",  price: 1320, tag: "ممتاز",   avail: true  },
  { id: 6, breed: "نجدي",   origin: "نجد",      weight: 45, age: "12 شهر",  price: 1850, tag: "فاخر",    avail: false },
  { id: 7, breed: "صومالي", origin: "مستورد",   weight: 30, age: "8 أشهر",  price: 1050, tag: "اقتصادي", avail: true  },
  { id: 8, breed: "نعيمي",  origin: "القصيم",   weight: 50, age: "14 شهر",  price: 2100, tag: "فاخر",    avail: true  },
];

const ORDERS_DB = [
  { id: "ذ-1041", customer: "أحمد العتيبي",   phone: "0501234567", breed: "نجدي",   weight: 38, price: 1450, slot: "اليوم 4–6 عصرًا",     address: "حي النزهة، الرياض",     status: "في الطريق",     payment: "مدى",                   date: "2025-05-10" },
  { id: "ذ-1040", customer: "فهد الزهراني",   phone: "0509876543", breed: "نعيمي",  weight: 42, price: 1690, slot: "اليوم 6–8 مساءً",      address: "حي الملقا، الرياض",      status: "تم الذبح",      payment: "Apple Pay",              date: "2025-05-10" },
  { id: "ذ-1039", customer: "سعود القحطاني",  phone: "0552223344", breed: "حري",    weight: 32, price: 1150, slot: "غدًا 9–11 صباحًا",    address: "حي العليا، الرياض",      status: "قيد التجهيز",  payment: "الدفع عند الاستلام",    date: "2025-05-09" },
  { id: "ذ-1038", customer: "محمد الدوسري",   phone: "0561112233", breed: "صومالي", weight: 28, price:  980, slot: "غدًا 4–6 عصرًا",      address: "حي الوادي، الرياض",      status: "تم التسليم",    payment: "مدى",                   date: "2025-05-09" },
  { id: "ذ-1037", customer: "عبدالله الشمري", phone: "0534445566", breed: "نجدي",   weight: 45, price: 1850, slot: "اليوم 4–6 عصرًا",     address: "حي الروضة، الرياض",     status: "تم التسليم",    payment: "Apple Pay",              date: "2025-05-08" },
];

const MY_ORDERS = [
  { id: "ذ-1041", breed: "نجدي",   weight: 38, price: 1450, date: "10 مايو",  status: "في الطريق",   slot: "اليوم 4–6 عصرًا" },
  { id: "ذ-1033", breed: "حري",    weight: 32, price: 1150, date: "3 مايو",   status: "تم التسليم",  slot: "3 مايو 4–6 عصرًا" },
  { id: "ذ-1021", breed: "نعيمي",  weight: 42, price: 1690, date: "22 أبريل", status: "تم التسليم",  slot: "22 أبريل مساءً" },
];

const SLOTS = ["اليوم 4–6 عصرًا", "اليوم 6–8 مساءً", "غدًا 9–11 صباحًا", "غدًا 4–6 عصرًا"];

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────

const C = {
  bg: "#F6F1E7", white: "#ffffff", ink: "#21281F",
  olive: "#46562F", clay: "#C1652F", gold: "#A9824C",
  muted: "#6b6354", border: "#E4DAC6", bg2: "#EFE8D8",
};
const TAG_COLOR = { "اقتصادي": "#7A8B5E", "ممتاز": C.gold, "فاخر": C.clay };

const STATUS_META = {
  "قيد التجهيز": { color: "#A9824C", bg: "#FBF3E4", step: 0 },
  "تم الذبح":    { color: "#46562F", bg: "#EBF1E3", step: 1 },
  "في الطريق":   { color: "#2A6E91", bg: "#E3F1F9", step: 2 },
  "تم التسليم":  { color: "#2E7D32", bg: "#E8F5E9", step: 3 },
};

// ─── ATOMS ───────────────────────────────────────────────────────────────────

function Badge({ text }) {
  const m = STATUS_META[text] || { color: C.muted, bg: C.bg2 };
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-full"
      style={{ color: m.color, background: m.bg }}>
      {text}
    </span>
  );
}

function EarTag({ sheep, compact }) {
  const w = compact ? 60 : 84;
  return (
    <div className="relative shrink-0" style={{ width: w, height: w }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path d="M50 5 L90 25 A45 45 0 1 1 10 25 Z" fill={TAG_COLOR[sheep.tag] || C.gold} />
        <circle cx="50" cy="20" r="5" fill={C.bg} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: compact ? 10 : 14 }}>
        <span className="font-black text-white" style={{ fontSize: compact ? 12 : 16 }}>{sheep.weight}كغ</span>
        <span className="text-white/70" style={{ fontSize: compact ? 7 : 8 }}>{sheep.tag}</span>
      </div>
    </div>
  );
}

function Btn({ onClick, children, variant = "primary", disabled, full, sm }) {
  const base = "font-bold rounded-full transition-colors inline-flex items-center justify-center gap-1";
  const pad = sm ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm";
  const full_ = full ? "w-full" : "";
  const styles = {
    primary:   { background: C.clay,  color: "#fff" },
    secondary: { background: C.olive, color: "#fff" },
    ghost:     { background: "transparent", color: C.ink, border: `1px solid ${C.border}` },
  };
  return (
    <button
      onClick={onClick} disabled={disabled}
      className={`${base} ${pad} ${full_} disabled:opacity-40`}
      style={styles[variant]}>
      {children}
    </button>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────

function LoginPage({ onLogin, setPage }) {
  const [tab, setTab]           = useState("customer"); // customer | admin
  const [step, setStep]         = useState("phone");    // phone | otp | register
  const [phone, setPhone]       = useState("");
  const [otp, setOtp]           = useState("");
  const [name, setName]         = useState("");
  const [city, setCity]         = useState("");
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isNew, setIsNew]       = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const sendOtp = async () => {
    setError("");
    if (!/^05\d{8}$/.test(phone)) { setError("رقم الجوال غير صحيح — يبدأ بـ 05 ويتكون من 10 أرقام"); return; }
    setLoading(true);
    try {
      const profile = await db.getProfile(phone);
      setIsNew(!profile);
      setStep("otp");
      setCountdown(60);
    } catch {
      // fallback: تحقق محلي لو انقطع الإنترنت
      setIsNew(!REGISTERED_USERS.find(u => u.phone === phone));
      setStep("otp");
      setCountdown(60);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setError("");
    if (otp !== DEMO_OTP) { setError("الرمز غير صحيح — استخدم 1234 في النموذج"); return; }
    if (isNew) { setStep("register"); return; }
    try {
      const profile = await db.getProfile(phone);
      onLogin(profile || REGISTERED_USERS.find(u => u.phone === phone));
    } catch {
      onLogin(REGISTERED_USERS.find(u => u.phone === phone));
    }
  };

  const register = async () => {
    setError("");
    if (!name.trim()) { setError("الاسم مطلوب"); return; }
    if (!city)        { setError("اختر المدينة"); return; }
    setLoading(true);
    const u = { phone, name: name.trim(), city, role: "customer" };
    try {
      await db.addProfile(u);
    } catch {
      // حفظ محلي كـ fallback
    } finally {
      REGISTERED_USERS.push(u);
      onLogin(u);
      setLoading(false);
    }
  };

  const loginAdmin = () => {
    setError("");
    if (adminUser !== ADMIN_CREDS.user || adminPass !== ADMIN_CREDS.pass) {
      setError("بيانات الدخول غير صحيحة"); return;
    }
    onLogin({ name: "المشرف", role: "admin" });
  };

  const inputStyle = (val) => ({
    borderColor: val ? C.olive : C.border, background: C.white,
    borderWidth: 1, borderStyle: "solid", borderRadius: 12,
    padding: "12px 16px", fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box",
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: C.bg }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-1">
            <span style={{ fontSize: 34 }}>🐑</span>
            <span className="font-black text-3xl" style={{ fontFamily: "Aref Ruqaa", color: C.ink }}>ذبيحتي</span>
          </div>
          <p className="text-sm" style={{ color: C.muted }}>ذبح حلال · توصيل لباب بيتك</p>
        </div>

        <div className="bg-white rounded-2xl border p-6 flex flex-col gap-4" style={{ borderColor: C.border }}>

          {/* Tab switcher — يظهر فقط في خطوة phone */}
          {step === "phone" && (
            <div className="flex gap-1 p-1 rounded-xl" style={{ background: C.bg2 }}>
              {[["customer","🐑 دخول عميل"],["admin","⚙️ مشرف"]].map(([t,l]) => (
                <button key={t} onClick={() => { setTab(t); setError(""); }}
                  className="flex-1 py-2 text-sm font-bold rounded-lg transition-all"
                  style={{
                    background: tab===t ? C.white : "transparent",
                    color: tab===t ? C.ink : C.muted,
                    boxShadow: tab===t ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                  }}>{l}</button>
              ))}
            </div>
          )}

          {/* ── عميل: إدخال الجوال ── */}
          {tab === "customer" && step === "phone" && (
            <>
              <div>
                <h2 className="font-black text-lg" style={{ color: C.ink }}>أهلاً وسهلاً 👋</h2>
                <p className="text-sm mt-1" style={{ color: C.muted }}>أدخل رقم جوالك — نرسل رمز تحقق فوري</p>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold" style={{ color: C.ink }}>رقم الجوال</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05XXXXXXXX"
                  type="tel" style={inputStyle(phone)} onKeyDown={e => e.key==="Enter" && sendOtp()} />
                <span className="text-xs" style={{ color: error ? C.error : C.muted }}>
                  {error || "رمز المملكة +966"}
                </span>
              </div>
              <button onClick={sendOtp} disabled={loading}
                className="w-full font-bold py-3 rounded-full text-sm transition-colors disabled:opacity-50"
                style={{ background: C.olive, color: "#fff" }}>
                {loading ? "جارٍ الإرسال…" : "إرسال رمز التحقق ←"}
              </button>
              <p className="text-center text-xs" style={{ color: C.muted }}>
                بالدخول توافق على{" "}
                <span style={{ color: C.clay }}>شروط الاستخدام وسياسة الخصوصية</span>
              </p>
            </>
          )}

          {/* ── عميل: إدخال OTP ── */}
          {tab === "customer" && step === "otp" && (
            <>
              <button onClick={() => { setStep("phone"); setOtp(""); setError(""); }}
                className="text-sm self-start" style={{ color: C.clay }}>← تغيير الرقم</button>
              <div>
                <h2 className="font-black text-lg" style={{ color: C.ink }}>أدخل رمز التحقق</h2>
                <p className="text-sm mt-1" style={{ color: C.muted }}>
                  أُرسل إلى <span className="font-bold" style={{ color: C.ink }}>{phone}</span>
                </p>
                <div className="mt-2 px-3 py-2 rounded-xl text-sm font-bold"
                  style={{ background: "#FFFDE7", color: "#F57F17" }}>
                  💡 رمز النموذج التجريبي: <span style={{ letterSpacing: 4 }}>1234</span>
                </div>
              </div>
              {/* صناديق OTP */}
              <div className="flex gap-2 justify-center">
                {[0,1,2,3].map(i => (
                  <div key={i} className="w-12 h-14 rounded-xl border-2 flex items-center justify-center font-black text-xl"
                    style={{ borderColor: otp[i] ? C.olive : C.border, color: C.ink, background: C.white }}>
                    {otp[i] || ""}
                  </div>
                ))}
              </div>
              <input value={otp} onChange={e => e.target.value.length <= 4 && setOtp(e.target.value.replace(/\D/g,""))}
                placeholder="اكتب الرمز" type="number" maxLength={4}
                className="text-center tracking-widest"
                style={{ ...inputStyle(otp), letterSpacing: 8 }}
                onKeyDown={e => e.key==="Enter" && verifyOtp()} />
              {error && <span className="text-xs text-center" style={{ color: C.error }}>{error}</span>}
              <button onClick={verifyOtp} disabled={otp.length < 4}
                className="w-full font-bold py-3 rounded-full text-sm disabled:opacity-50"
                style={{ background: C.olive, color: "#fff" }}>
                {isNew ? "التالي: إنشاء حساب ←" : "تسجيل الدخول ←"}
              </button>
              <p className="text-center text-xs" style={{ color: C.muted }}>
                {countdown > 0
                  ? <>إعادة الإرسال بعد <span style={{ color: C.ink, fontWeight: "bold" }}>{countdown}</span> ث</>
                  : <button onClick={() => setCountdown(60)} style={{ color: C.clay, fontWeight: "bold" }}>إعادة إرسال الرمز</button>
                }
              </p>
            </>
          )}

          {/* ── تسجيل مستخدم جديد ── */}
          {tab === "customer" && step === "register" && (
            <>
              <div>
                <span className="inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-2"
                  style={{ background: "#E8F5E9", color: "#2E7D32" }}>✓ رقم {phone} موثّق</span>
                <h2 className="font-black text-lg" style={{ color: C.ink }}>أكمل بيانات حسابك</h2>
                <p className="text-sm mt-1" style={{ color: C.muted }}>نحتاجها لإتمام التسجيل وتوصيل طلبك</p>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold" style={{ color: C.ink }}>الاسم الكامل</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="محمد العتيبي"
                  style={inputStyle(name)} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold" style={{ color: C.ink }}>المدينة</label>
                <select value={city} onChange={e => setCity(e.target.value)}
                  style={{ ...inputStyle(city), appearance: "none" }}>
                  <option value="">اختر مدينتك</option>
                  {["الرياض","جدة","مكة المكرمة","المدينة المنورة","الدمام","الخبر","أبها","تبوك","القصيم"].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              {error && <span className="text-xs" style={{ color: C.error }}>{error}</span>}
              <button onClick={register}
                className="w-full font-bold py-3 rounded-full text-sm"
                style={{ background: C.olive, color: "#fff" }}>
                إنشاء الحساب 🎉
              </button>
            </>
          )}

          {/* ── دخول المشرف ── */}
          {tab === "admin" && step === "phone" && (
            <>
              <div>
                <h2 className="font-black text-lg" style={{ color: C.ink }}>دخول المشرف 🔐</h2>
                <p className="text-sm mt-1" style={{ color: C.muted }}>للوصول إلى لوحة التحكم</p>
                <div className="mt-2 px-3 py-2 rounded-xl text-sm font-bold"
                  style={{ background: "#FFFDE7", color: "#F57F17" }}>
                  💡 المستخدم: <b>admin</b> · كلمة المرور: <b>1234</b>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold" style={{ color: C.ink }}>اسم المستخدم</label>
                <input value={adminUser} onChange={e => setAdminUser(e.target.value)} placeholder="admin"
                  style={inputStyle(adminUser)} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold" style={{ color: C.ink }}>كلمة المرور</label>
                <div className="relative">
                  <input value={adminPass} onChange={e => setAdminPass(e.target.value)}
                    type={showPass ? "text" : "password"} placeholder="••••••"
                    style={{ ...inputStyle(adminPass), paddingLeft: 48 }}
                    onKeyDown={e => e.key==="Enter" && loginAdmin()} />
                  <button onClick={() => setShowPass(v => !v)}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold"
                    style={{ color: C.muted }}>
                    {showPass ? "إخفاء" : "إظهار"}
                  </button>
                </div>
              </div>
              {error && <span className="text-xs" style={{ color: C.error }}>{error}</span>}
              <button onClick={loginAdmin}
                className="w-full font-bold py-3 rounded-full text-sm"
                style={{ background: C.olive, color: "#fff" }}>
                دخول لوحة التحكم ←
              </button>
            </>
          )}

        </div>

        <button onClick={() => setPage("home")}
          className="w-full text-center mt-4 text-sm" style={{ color: C.muted }}>
          تصفح بدون تسجيل دخول ←
        </button>
      </div>
    </div>
  );
}

// ─── HEADER ──────────────────────────────────────────────────────────────────

// ─── NOTIFICATION TEMPLATES ──────────────────────────────────────────────────

const WA_TEMPLATES = {
  "قيد التجهيز": (o) =>
    `🐑 *ذبيحتي* — تأكيد الطلب\n\nأهلاً ${o.customer}،\nتم استلام طلبك رقم *${o.id}* بنجاح ✅\n\n` +
    `الذبيحة: خروف ${o.breed} (${o.weight} كغ)\nالموعد: ${o.slot}\nالسعر: ${o.price?.toLocaleString()} ر.س\n\n` +
    `سنُبلغك فور بدء تجهيز الذبيحة 🔔`,

  "تم الذبح": (o) =>
    `🔪 *ذبيحتي* — تم الذبح\n\nأهلاً ${o.customer}،\nتم ذبح خروفك *${o.id}* بالطريقة الشرعية ✔️\n\n` +
    `جارٍ التجهيز والتغليف الآن 📦\nالتوصيل: ${o.slot}`,

  "في الطريق": (o) =>
    `🚚 *ذبيحتي* — في الطريق إليك!\n\nأهلاً ${o.customer}،\nطلبك *${o.id}* خرج للتوصيل الآن 🎉\n\n` +
    `العنوان: ${o.address || "—"}\nالموعد: ${o.slot}\n\nكن جاهزاً للاستلام 🏠`,

  "تم التسليم": (o) =>
    `✅ *ذبيحتي* — تم التسليم\n\nأهلاً ${o.customer}،\nتم تسليم طلبك *${o.id}* بنجاح 🎊\n\n` +
    `شكراً لثقتك بنا — نراك في الطلب القادم! 🐑\n\nقيّم تجربتك: ⭐⭐⭐⭐⭐`,
};

// ─── NOTIFICATIONS PANEL ──────────────────────────────────────────────────────

function NotificationsPanel({ notifs, onClose, onMarkAllRead }) {
  const unread = notifs.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 z-40 flex justify-start">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white h-full flex flex-col shadow-2xl"
        style={{ fontFamily: "Tajawal" }}>

        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: C.border }}>
          <div>
            <h2 className="font-black text-lg" style={{ color: C.ink }}>الإشعارات</h2>
            {unread > 0 && (
              <span className="text-xs" style={{ color: C.clay }}>{unread} غير مقروء</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {unread > 0 && (
              <button onClick={onMarkAllRead} className="text-xs font-bold" style={{ color: C.olive }}>
                قراءة الكل
              </button>
            )}
            <button onClick={onClose} className="text-2xl leading-none" style={{ color: C.muted }}>×</button>
          </div>
        </div>

        {/* list */}
        <div className="flex-1 overflow-y-auto">
          {notifs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 pb-20">
              <span style={{ fontSize: 52 }}>🔔</span>
              <p className="text-sm" style={{ color: C.muted }}>لا توجد إشعارات بعد</p>
            </div>
          ) : notifs.map((n, i) => (
            <div key={i}
              className="flex gap-3 px-4 py-3 border-b transition-colors"
              style={{
                borderColor: C.border,
                background: n.read ? C.white : "#FFFDF5",
              }}>
              {/* WhatsApp bubble */}
              <div className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-xl"
                style={{ background: "#25D366", fontSize: 20 }}>💬</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-black" style={{ color: "#25D366" }}>واتساب · ذبيحتي</span>
                  <span className="text-[10px] shrink-0" style={{ color: C.muted }}>{n.time}</span>
                </div>
                {/* message preview styled like WhatsApp */}
                <div className="rounded-xl rounded-tr-sm px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap"
                  style={{ background: "#DCF8C6", color: "#21281F", maxWidth: "100%", wordBreak: "break-word" }}>
                  {n.message}
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <Badge text={n.status} />
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full" style={{ background: C.clay }} />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* footer hint */}
        <div className="px-5 py-3 border-t text-xs text-center" style={{ borderColor: C.border, color: C.muted }}>
          في التطبيق الحقيقي تُرسَل هذه الرسائل على واتساب عبر API
        </div>
      </div>
    </div>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────

function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl"
      style={{
        transform: "translateX(-50%)", background: "#25D366", color: "#fff",
        fontFamily: "Tajawal", maxWidth: "90vw", animation: "fadeSlideUp .3s ease",
      }}>
      <span style={{ fontSize: 20 }}>💬</span>
      <div>
        <div className="font-black text-sm">إشعار واتساب</div>
        <div className="text-xs opacity-90">{message}</div>
      </div>
      <button onClick={onDone} className="mr-1 opacity-70 text-lg leading-none">×</button>
    </div>
  );
}

// ─── HEADER ──────────────────────────────────────────────────────────────────

function Header({ page, setPage, cart, user, onLogout, notifCount, onNotifOpen }) {
  const isAdmin = user?.role === "admin";
  const navLinks = isAdmin
    ? [["admin","لوحة التحكم"],["reports","📊 التقارير"]]
    : [["home","الرئيسية"],["track","تتبع طلبك"],["account","حسابي"]];
  const mobileLinks = isAdmin
    ? [["admin","⚙️"],["reports","📊"]]
    : [["home","🏠"],["track","📦"],["account","👤"]];

  return (
    <header className="sticky top-0 z-30 border-b" style={{ background: C.bg + "ee", backdropFilter: "blur(8px)", borderColor: C.border }}>
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <button onClick={() => setPage(isAdmin ? "admin" : "home")} className="flex items-center gap-2">
          <span style={{ fontSize: 22 }}>🐑</span>
          <span className="font-black text-xl" style={{ fontFamily: "Aref Ruqaa", color: C.ink }}>ذبيحتي</span>
          {isAdmin && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: C.olive, color: "#fff" }}>مشرف</span>}
        </button>

        <nav className="hidden sm:flex gap-5 text-sm font-medium">
          {navLinks.map(([p,l]) => (
            <button key={p} onClick={() => setPage(p)}
              className="pb-0.5 transition-colors"
              style={{ borderBottom: page===p ? `2px solid ${C.clay}` : "2px solid transparent", color: page===p ? C.clay : C.olive }}>
              {l}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center font-black text-sm"
                style={{ background: C.olive, color: "#fff" }}>{user.name[0]}</div>
              <span className="text-sm font-medium" style={{ color: C.ink }}>{user.name}</span>
              <button onClick={onLogout}
                className="text-xs font-bold px-3 py-1.5 rounded-full border"
                style={{ borderColor: C.border, color: C.muted }}>خروج</button>
            </div>
          ) : (
            <button onClick={() => setPage("login")}
              className="hidden sm:block text-xs font-bold px-4 py-2 rounded-full"
              style={{ background: C.olive, color: "#fff" }}>
              دخول / تسجيل
            </button>
          )}
          {/* bell — للمستخدمين المسجلين فقط */}
          {user && (
            <button onClick={onNotifOpen} className="relative">
              <span style={{ fontSize: 22 }}>🔔</span>
              {notifCount > 0 && (
                <span className="absolute -top-1 -left-1 text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center"
                  style={{ background: "#25D366", color: "#fff" }}>{notifCount}</span>
              )}
            </button>
          )}
          {!isAdmin && (
            <button onClick={() => setPage("cart")} className="relative">
              <span style={{ fontSize: 22 }}>🛒</span>
              {cart.length > 0 && (
                <span className="absolute -top-1 -left-1 text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center"
                  style={{ background: C.clay, color: "#fff" }}>{cart.length}</span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* mobile nav */}
      <div className="sm:hidden flex border-t" style={{ borderColor: C.border }}>
        {mobileLinks.map(([p,ic]) => (
          <button key={p} onClick={() => setPage(p)}
            className="flex-1 py-2 text-lg"
            style={{ background: page===p ? C.bg2 : "transparent" }}>{ic}</button>
        ))}
        {!isAdmin && (
          <button onClick={() => setPage("cart")} className="flex-1 py-2 text-lg relative">
            🛒
            {cart.length > 0 && (
              <span className="absolute top-1 right-2 text-[9px] font-black rounded-full w-3.5 h-3.5 flex items-center justify-center"
                style={{ background: C.clay, color: "#fff" }}>{cart.length}</span>
            )}
          </button>
        )}
        {user && (
          <button onClick={onNotifOpen} className="flex-1 py-2 text-lg relative">
            🔔
            {notifCount > 0 && (
              <span className="absolute top-1 right-2 text-[9px] font-black rounded-full w-3.5 h-3.5 flex items-center justify-center"
                style={{ background: "#25D366", color: "#fff" }}>{notifCount}</span>
            )}
          </button>
        )}
        <button onClick={() => user ? onLogout() : setPage("login")} className="flex-1 py-2 text-lg">
          {user ? "🚪" : "👤"}
        </button>
      </div>
    </header>
  );
}

// ─── HOME PAGE ───────────────────────────────────────────────────────────────

function SheepCard({ sheep, onAdd }) {
  return (
    <div className="bg-white rounded-2xl border overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
      style={{ borderColor: C.border }}>
      <div className="relative flex items-center justify-center h-36"
        style={{ background: `linear-gradient(160deg, ${C.bg2}, ${C.border})` }}>
        <span style={{ fontSize: 64 }}>🐑</span>
        <div className="absolute top-2 left-2"><EarTag sheep={sheep} compact /></div>
        {!sheep.avail && (
          <div className="absolute inset-0 flex items-center justify-center rounded-t-2xl"
            style={{ background: "rgba(33,40,31,0.55)" }}>
            <span className="text-white font-black text-sm">نفذ المخزون</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <div className="flex items-baseline justify-between">
          <h3 className="font-bold" style={{ color: C.ink }}>خروف {sheep.breed}</h3>
          <span className="text-xs" style={{ color: C.muted }}>{sheep.origin}</span>
        </div>
        <div className="text-xs flex gap-3" style={{ color: C.muted }}>
          <span>⚖️ {sheep.weight} كغ</span><span>🕐 {sheep.age}</span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-black text-lg" style={{ color: C.olive }}>{sheep.price.toLocaleString()} ر.س</span>
          <Btn onClick={() => sheep.avail && onAdd(sheep)} disabled={!sheep.avail} sm>أضف للسلة</Btn>
        </div>
      </div>
    </div>
  );
}

function HomePage({ sheep, setCart, setPage }) {
  const [filter, setFilter] = useState("الكل");
  const breeds = useMemo(() => ["الكل", ...new Set(sheep.map(s => s.breed))], [sheep]);
  const filtered = filter === "الكل" ? sheep : sheep.filter(s => s.breed === filter);

  const addToCart = (s) => {
    setCart(c => [...c, s]);
    setPage("cart");
  };

  return (
    <div>
      {/* hero */}
      <section className="max-w-5xl mx-auto px-5 pt-10 pb-8 grid sm:grid-cols-2 gap-8 items-center">
        <div>
          <span className="inline-block text-white text-xs font-bold px-3 py-1 rounded-full mb-4"
            style={{ background: C.olive }}>ذبح حلال موثّق · توصيل لين الباب</span>
          <h1 className="font-black leading-tight mb-3" style={{ fontFamily: "Aref Ruqaa", fontSize: 36, color: C.ink }}>
            غنمك يوصلك طازج، من المزرعة لين سفرتك
          </h1>
          <p className="mb-6 text-sm" style={{ color: C.muted }}>
            اختر خروفك بنفسك، حدد وزنه وموعد التوصيل — إحنا نتكفل بالذبح والتجهيز والتوصيل لباب بيتك.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Btn onClick={() => document.getElementById("listing")?.scrollIntoView({ behavior: "smooth" })} variant="primary">
              تصفح الذبائح ←
            </Btn>
            <Btn onClick={() => setPage("track")} variant="ghost">تتبع طلبك</Btn>
          </div>
        </div>
        <div className="relative flex justify-center">
          <div className="rounded-3xl p-10 flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${C.bg2}, ${C.border})` }}>
            <span style={{ fontSize: 110 }}>🐑</span>
          </div>
          <div className="absolute -bottom-4 -left-2">
            <EarTag sheep={{ weight: 42, tag: "فاخر" }} />
          </div>
        </div>
      </section>

      {/* trust */}
      <section className="max-w-5xl mx-auto px-5 mb-8 grid sm:grid-cols-3 gap-3">
        {[
          { icon: "🕌", t: "ذبح شرعي موثّق",   d: "إشراف شرعي وتوثيق فيديو عند الطلب" },
          { icon: "🚚", t: "توصيل بالموعد",     d: "اختار الوقت المناسب، اليوم أو غدًا" },
          { icon: "🔒", t: "دفع آمن",           d: "مدى، Apple Pay، أو الاستلام" },
        ].map(f => (
          <div key={f.t} className="bg-white border rounded-2xl p-4 text-center" style={{ borderColor: C.border }}>
            <div style={{ fontSize: 26 }}>{f.icon}</div>
            <div className="font-bold text-sm mt-1" style={{ color: C.ink }}>{f.t}</div>
            <div className="text-xs mt-1" style={{ color: C.muted }}>{f.d}</div>
          </div>
        ))}
      </section>

      {/* listing */}
      <section id="listing" className="max-w-5xl mx-auto px-5 pb-10">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="font-black text-xl" style={{ color: C.ink }}>الذبائح المتوفرة</h2>
          <div className="flex gap-2 flex-wrap">
            {breeds.map(b => (
              <button key={b} onClick={() => setFilter(b)}
                className="text-xs font-bold px-3 py-1.5 rounded-full border transition-colors"
                style={{
                  borderColor: filter === b ? C.olive : C.border,
                  background: filter === b ? C.olive : C.white,
                  color: filter === b ? C.white : C.ink,
                }}>
                {b}
              </button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(s => <SheepCard key={s.id} sheep={s} onAdd={addToCart} />)}
        </div>
      </section>
    </div>
  );
}

// ─── CART PAGE ───────────────────────────────────────────────────────────────

function CartPage({ cart, setCart, setPage }) {
  const total = cart.reduce((s, c) => s + c.price, 0);
  const remove = (i) => setCart(c => c.filter((_, idx) => idx !== i));

  return (
    <div className="max-w-xl mx-auto px-5 py-8">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => setPage("home")} style={{ color: C.clay }}>← رجوع</button>
        <h2 className="font-black text-xl" style={{ color: C.ink }}>سلتك</h2>
      </div>
      {cart.length === 0 ? (
        <div className="text-center py-16">
          <div style={{ fontSize: 60 }}>🛒</div>
          <p className="mt-3" style={{ color: C.muted }}>السلة فاضية — اختر خروفك من القائمة.</p>
          <div className="mt-4"><Btn onClick={() => setPage("home")}>تصفح الذبائح</Btn></div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {cart.map((item, i) => (
            <div key={i} className="bg-white border rounded-2xl p-4 flex items-center gap-3" style={{ borderColor: C.border }}>
              <EarTag sheep={item} compact />
              <div className="flex-1">
                <div className="font-bold" style={{ color: C.ink }}>خروف {item.breed}</div>
                <div className="text-xs" style={{ color: C.muted }}>{item.weight} كغ · {item.age} · {item.origin}</div>
                <div className="font-black mt-1" style={{ color: C.olive }}>{item.price.toLocaleString()} ر.س</div>
              </div>
              <button onClick={() => remove(i)} className="text-xs font-bold" style={{ color: C.clay }}>حذف</button>
            </div>
          ))}
          <div className="bg-white border rounded-2xl p-4 mt-2" style={{ borderColor: C.border }}>
            <div className="flex justify-between mb-1 text-sm" style={{ color: C.muted }}>
              <span>الإجمالي ({cart.length} ذبيحة)</span>
              <span className="font-black text-base" style={{ color: C.ink }}>{total.toLocaleString()} ر.س</span>
            </div>
            <div className="flex justify-between text-xs mb-4" style={{ color: C.muted }}>
              <span>رسوم التوصيل</span><span className="font-bold" style={{ color: "#2E7D32" }}>مجاني</span>
            </div>
            <Btn full onClick={() => setPage("checkout")} variant="secondary">إتمام الطلب ←</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CHECKOUT PAGE ───────────────────────────────────────────────────────────

function CheckoutPage({ cart, setCart, setPage, addOrder, user, addNotif }) {
  const [step, setStep] = useState(1);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("mada");
  const [orderId] = useState("ذ-" + (1042 + Math.floor(Math.random() * 50)));
  const total = cart.reduce((s, c) => s + c.price, 0);

  const confirm = async () => {
    const order = {
      id: orderId, ...cart[0], slot, address, payment,
      status: "قيد التجهيز",
      customer: user?.name || "عميل",
      phone: user?.phone || "",
    };
    await addOrder(order); // يحفظ في Supabase وفي الـ state
    const now = new Date();
    addNotif({
      orderId,
      status:  "قيد التجهيز",
      message: WA_TEMPLATES["قيد التجهيز"](order),
      time:    `${now.getHours()}:${String(now.getMinutes()).padStart(2,"0")}`,
      read:    false,
    });
    setStep(4);
  };

  if (step === 4) return (
    <div className="max-w-md mx-auto px-5 py-16 text-center">
      <div style={{ fontSize: 70 }}>✅</div>
      <h2 className="font-black text-2xl mt-4" style={{ color: C.ink }}>تم استلام طلبك!</h2>
      <div className="my-4 bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
        <div className="text-xs mb-1" style={{ color: C.muted }}>رقم الطلب</div>
        <div className="font-black text-xl" style={{ color: C.olive }}>{orderId}</div>
        <div className="text-xs mt-3" style={{ color: C.muted }}>موعد التوصيل</div>
        <div className="font-bold" style={{ color: C.ink }}>{slot}</div>
        <div className="text-xs mt-3" style={{ color: C.muted }}>ستصلك رسالة واتساب بتأكيد الذبح والتوصيل</div>
      </div>
      <div className="flex gap-3 justify-center">
        <Btn onClick={() => { setCart([]); setPage("track"); }} variant="secondary">تتبع طلبك</Btn>
        <Btn onClick={() => { setCart([]); setPage("home"); }} variant="ghost">العودة للرئيسية</Btn>
      </div>
    </div>
  );

  return (
    <div className="max-w-md mx-auto px-5 py-8">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => step > 1 ? setStep(s => s-1) : setPage("cart")} style={{ color: C.clay }}>← رجوع</button>
        <h2 className="font-black text-xl" style={{ color: C.ink }}>إتمام الطلب</h2>
      </div>

      {/* progress */}
      <div className="flex gap-2 mb-6">
        {["العنوان","الدفع","التأكيد"].map((l,i) => (
          <div key={l} className="flex-1 flex flex-col gap-1 items-center">
            <div className="h-1.5 w-full rounded-full" style={{ background: i < step ? C.olive : C.border }} />
            <span className="text-[10px]" style={{ color: i < step ? C.olive : C.muted }}>{l}</span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-3">
          <label className="font-bold text-sm" style={{ color: C.ink }}>عنوان التوصيل</label>
          <input value={address} onChange={e => setAddress(e.target.value)}
            placeholder="الحي، الشارع، رقم المبنى"
            className="border rounded-xl px-4 py-3 text-sm outline-none"
            style={{ borderColor: address ? C.olive : C.border }} />
          <label className="font-bold text-sm mt-2" style={{ color: C.ink }}>موعد التوصيل</label>
          <div className="grid grid-cols-2 gap-2">
            {SLOTS.map(s => (
              <button key={s} onClick={() => setSlot(s)}
                className="text-xs rounded-xl py-2.5 px-3 border font-medium transition-colors"
                style={{
                  borderColor: slot===s ? C.olive : C.border,
                  background: slot===s ? C.olive : C.white,
                  color: slot===s ? C.white : C.ink,
                }}>{s}</button>
            ))}
          </div>
          <div className="mt-3">
            <Btn full disabled={!address} onClick={() => setStep(2)} variant="secondary">التالي: الدفع ←</Btn>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-3">
          <label className="font-bold text-sm" style={{ color: C.ink }}>طريقة الدفع</label>
          {[
            { id: "mada",      label: "مدى",                  icon: "💳" },
            { id: "applepay",  label: "Apple Pay",            icon: "🍎" },
            { id: "cod",       label: "الدفع عند الاستلام",   icon: "💵" },
          ].map(p => (
            <button key={p.id} onClick={() => setPayment(p.id)}
              className="flex items-center gap-3 border rounded-xl px-4 py-3 text-sm transition-all"
              style={{
                borderColor: payment===p.id ? C.olive : C.border,
                background: payment===p.id ? C.olive+"11" : C.white,
              }}>
              <span>{p.icon}</span>
              <span className="font-medium" style={{ color: C.ink }}>{p.label}</span>
              {payment===p.id && <span className="mr-auto text-lg" style={{ color: C.olive }}>✓</span>}
            </button>
          ))}
          <div className="border-t pt-3 mt-1" style={{ borderColor: C.border }}>
            <div className="flex justify-between text-sm">
              <span style={{ color: C.muted }}>الإجمالي</span>
              <span className="font-black" style={{ color: C.ink }}>{total.toLocaleString()} ر.س</span>
            </div>
          </div>
          <Btn full onClick={() => setStep(3)} variant="secondary">التالي: التأكيد ←</Btn>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-3">
          <div className="bg-white border rounded-2xl p-4 flex flex-col gap-2" style={{ borderColor: C.border }}>
            {cart.map((it,i) => (
              <div key={i} className="flex items-center gap-3">
                <EarTag sheep={it} compact />
                <div>
                  <div className="font-bold text-sm" style={{ color: C.ink }}>خروف {it.breed}</div>
                  <div className="text-xs" style={{ color: C.muted }}>{it.weight} كغ</div>
                </div>
                <div className="mr-auto font-black" style={{ color: C.olive }}>{it.price.toLocaleString()} ر.س</div>
              </div>
            ))}
          </div>
          {[
            { label: "العنوان",  value: address },
            { label: "الموعد",   value: slot },
            { label: "الدفع",    value: payment === "mada" ? "مدى" : payment === "applepay" ? "Apple Pay" : "الدفع عند الاستلام" },
          ].map(r => (
            <div key={r.label} className="flex justify-between text-sm border-b pb-2" style={{ borderColor: C.border }}>
              <span style={{ color: C.muted }}>{r.label}</span>
              <span className="font-medium" style={{ color: C.ink }}>{r.value}</span>
            </div>
          ))}
          <div className="flex justify-between font-black mt-1">
            <span style={{ color: C.ink }}>الإجمالي</span>
            <span style={{ color: C.olive }}>{total.toLocaleString()} ر.س</span>
          </div>
          <Btn full onClick={confirm} variant="primary">تأكيد وإرسال الطلب 🎉</Btn>
        </div>
      )}
    </div>
  );
}

// ─── ORDER TRACKING PAGE ──────────────────────────────────────────────────────

const TRACK_STEPS = ["قيد التجهيز","تم الذبح","في الطريق","تم التسليم"];

function TrackingPage({ liveOrders }) {
  const [orderId, setOrderId] = useState("ذ-1041");
  const [searched, setSearched] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const search = () => {
    const all = [...ORDERS_DB, ...liveOrders];
    const found = all.find(o => o.id === orderId.trim());
    if (found) { setSearched(found); setNotFound(false); }
    else { setSearched(null); setNotFound(true); }
  };

  const stepIdx = searched ? TRACK_STEPS.indexOf(searched.status) : -1;

  return (
    <div className="max-w-lg mx-auto px-5 py-8">
      <h2 className="font-black text-2xl mb-2" style={{ color: C.ink }}>تتبع طلبك</h2>
      <p className="text-sm mb-6" style={{ color: C.muted }}>أدخل رقم الطلب لمعرفة حالة الذبح والتوصيل</p>

      <div className="flex gap-2 mb-6">
        <input value={orderId} onChange={e => setOrderId(e.target.value)}
          placeholder="مثال: ذ-1041"
          className="flex-1 border rounded-xl px-4 py-3 text-sm outline-none"
          style={{ borderColor: C.border }}
          onKeyDown={e => e.key==="Enter" && search()} />
        <Btn onClick={search} variant="primary">بحث</Btn>
      </div>

      {notFound && (
        <div className="text-center py-8">
          <div style={{ fontSize: 50 }}>🔍</div>
          <p className="mt-3 font-bold" style={{ color: C.ink }}>لم يُعثر على الطلب</p>
          <p className="text-xs mt-1" style={{ color: C.muted }}>تأكد من رقم الطلب وحاول مجددًا</p>
        </div>
      )}

      {searched && (
        <div className="flex flex-col gap-4">
          <div className="bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs" style={{ color: C.muted }}>رقم الطلب</div>
                <div className="font-black text-lg" style={{ color: C.ink }}>{searched.id}</div>
              </div>
              <Badge text={searched.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm mb-5">
              <div><div className="text-xs" style={{ color: C.muted }}>الذبيحة</div><div className="font-bold" style={{ color: C.ink }}>خروف {searched.breed} · {searched.weight} كغ</div></div>
              <div><div className="text-xs" style={{ color: C.muted }}>موعد التوصيل</div><div className="font-bold" style={{ color: C.ink }}>{searched.slot}</div></div>
            </div>

            {/* stepper */}
            <div className="relative flex justify-between">
              <div className="absolute top-4 left-0 right-0 h-0.5 mx-8" style={{ background: C.border }} />
              <div className="absolute top-4 left-0 h-0.5 mx-8 transition-all duration-700"
                style={{ background: C.olive, width: `${Math.max(0, stepIdx / (TRACK_STEPS.length - 1)) * 100}%` }} />
              {TRACK_STEPS.map((s, i) => {
                const done = i <= stepIdx;
                const icons = ["⚙️","🔪","🚚","✅"];
                return (
                  <div key={s} className="flex flex-col items-center gap-1 z-10" style={{ width: 64 }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 transition-all"
                      style={{
                        background: done ? C.olive : C.white,
                        borderColor: done ? C.olive : C.border,
                        color: done ? "#fff" : C.muted,
                      }}>
                      {icons[i]}
                    </div>
                    <span className="text-[9px] text-center leading-tight" style={{ color: done ? C.olive : C.muted }}>{s}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {searched.address && (
            <div className="bg-white border rounded-2xl p-4" style={{ borderColor: C.border }}>
              <div className="text-xs mb-1" style={{ color: C.muted }}>عنوان التوصيل</div>
              <div className="font-medium text-sm" style={{ color: C.ink }}>📍 {searched.address}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── ACCOUNT PAGE ─────────────────────────────────────────────────────────────

function AccountPage({ setPage, liveOrders, user, onLogout }) {
  const [tab, setTab] = useState("orders");
  const userOrders = [
    ...liveOrders.filter(o => o.phone === user?.phone),
    ...(user?.phone === "0501234567" ? MY_ORDERS.slice(1) : []),
  ];

  return (
    <div className="max-w-xl mx-auto px-5 py-8">
      {/* profile card */}
      <div className="bg-white border rounded-2xl p-5 mb-6 flex items-center gap-4" style={{ borderColor: C.border }}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl font-black"
          style={{ background: C.olive, color: "#fff" }}>{user?.name?.[0] || "؟"}</div>
        <div className="flex-1">
          <div className="font-black text-lg" style={{ color: C.ink }}>{user?.name}</div>
          <div className="text-sm" style={{ color: C.muted }}>{user?.phone} · {user?.city}</div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: "#E8F5E9", color: "#2E7D32" }}>✓ موثّق بالجوال</span>
        </div>
        <button onClick={onLogout} className="text-xs font-bold px-3 py-1.5 rounded-full border"
          style={{ borderColor: C.border, color: C.muted }}>خروج</button>
      </div>

      {/* tabs */}
      <div className="flex gap-1 mb-5 bg-white border rounded-xl p-1" style={{ borderColor: C.border }}>
        {[["orders","طلباتي"],["addresses","عناويني"],["settings","الإعدادات"]].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            className="flex-1 py-2 text-sm font-bold rounded-lg transition-colors"
            style={{ background: tab===t ? C.olive : "transparent", color: tab===t ? C.white : C.muted }}>
            {l}
          </button>
        ))}
      </div>

      {tab === "orders" && (
        <div className="flex flex-col gap-3">
          {userOrders.length === 0 && (
            <div className="text-center py-10">
              <div style={{ fontSize: 48 }}>🛒</div>
              <p className="mt-2 text-sm" style={{ color: C.muted }}>ما سويت طلبات بعد</p>
              <div className="mt-3"><Btn onClick={() => setPage("home")}>تصفح الذبائح</Btn></div>
            </div>
          )}
          {userOrders.map(o => (
            <div key={o.id} className="bg-white border rounded-2xl p-4 flex items-center gap-3" style={{ borderColor: C.border }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                style={{ background: C.bg2 }}>🐑</div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm" style={{ color: C.ink }}>خروف {o.breed}</span>
                  <Badge text={o.status} />
                </div>
                <div className="text-xs mt-0.5" style={{ color: C.muted }}>{o.id} · {o.date} · {o.price.toLocaleString()} ر.س</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "addresses" && (
        <div className="flex flex-col gap-3">
          {["حي النزهة، الرياض — المنزل","حي العليا، الرياض — المكتب"].map((a,i) => (
            <div key={i} className="bg-white border rounded-2xl p-4 flex items-center gap-3" style={{ borderColor: C.border }}>
              <span style={{ fontSize: 22 }}>📍</span>
              <span className="text-sm flex-1" style={{ color: C.ink }}>{a}</span>
              <button className="text-xs" style={{ color: C.clay }}>حذف</button>
            </div>
          ))}
          <Btn variant="ghost" full>+ إضافة عنوان</Btn>
        </div>
      )}

      {tab === "settings" && (
        <div className="flex flex-col gap-3">
          {[
            { l: "الإشعارات عبر واتساب",   v: true  },
            { l: "إشعارات SMS",             v: false },
            { l: "حفظ بيانات الدفع",        v: true  },
          ].map(s => (
            <div key={s.l} className="bg-white border rounded-2xl p-4 flex items-center justify-between" style={{ borderColor: C.border }}>
              <span className="text-sm" style={{ color: C.ink }}>{s.l}</span>
              <div className="w-10 h-6 rounded-full relative cursor-pointer transition-colors"
                style={{ background: s.v ? C.olive : C.border }}>
                <div className="w-4 h-4 rounded-full bg-white absolute top-1 transition-all"
                  style={{ right: s.v ? 4 : "auto", left: s.v ? "auto" : 4 }} />
              </div>
            </div>
          ))}
          <Btn variant="ghost" full onClick={onLogout}>تسجيل الخروج 🚪</Btn>
        </div>
      )}
    </div>
  );
}

// ─── SHEEP FORM MODAL ────────────────────────────────────────────────────────

const EMPTY_FORM = { breed: "", origin: "", weight: "", age: "", price: "", tag: "ممتاز", avail: true };
const BREEDS_LIST  = ["نجدي","حري","صومالي","نعيمي","عربي","سوداني"];
const ORIGINS_LIST = ["نجد","الباحة","القصيم","مستورد","الطائف","جازان"];
const TAGS_LIST    = ["اقتصادي","ممتاز","فاخر"];

function SheepFormModal({ initial, onSave, onClose }) {
  const isEdit = !!initial?.id;
  const [form, setForm] = useState(initial
    ? { breed: initial.breed, origin: initial.origin, weight: String(initial.weight),
        age: initial.age, price: String(initial.price), tag: initial.tag, avail: initial.avail }
    : { ...EMPTY_FORM }
  );
  const [errors, setErrors] = useState({});

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.breed)                       e.breed  = "اختر السلالة";
    if (!form.origin)                      e.origin = "اختر المصدر";
    if (!form.weight || isNaN(form.weight) || +form.weight <= 0) e.weight = "وزن صحيح مطلوب";
    if (!form.age.trim())                  e.age    = "العمر مطلوب";
    if (!form.price  || isNaN(form.price)  || +form.price  <= 0) e.price  = "سعر صحيح مطلوب";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) return;
    onSave({ breed: form.breed, origin: form.origin, weight: +form.weight,
             age: form.age.trim(), price: +form.price, tag: form.tag, avail: form.avail });
  };

  const sel = (label, key, opts) => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-bold" style={{ color: C.ink }}>{label}</label>
      <select value={form[key]} onChange={e => set(key, e.target.value)}
        className="border rounded-xl px-3 py-2.5 text-sm outline-none"
        style={{ borderColor: errors[key] ? C.error : form[key] ? C.olive : C.border, background: C.white }}>
        <option value="">اختر…</option>
        {opts.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      {errors[key] && <span className="text-xs" style={{ color: C.error }}>{errors[key]}</span>}
    </div>
  );

  const inp = (label, key, placeholder, type = "text") => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-bold" style={{ color: C.ink }}>{label}</label>
      <input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={placeholder} type={type}
        className="border rounded-xl px-3 py-2.5 text-sm outline-none"
        style={{ borderColor: errors[key] ? C.error : form[key] ? C.olive : C.border, background: C.white }} />
      {errors[key] && <span className="text-xs" style={{ color: C.error }}>{errors[key]}</span>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
        style={{ fontFamily: "Tajawal" }}>

        {/* header */}
        <div className="flex items-center justify-between">
          <h3 className="font-black text-lg" style={{ color: C.ink }}>
            {isEdit ? "✏️ تعديل الذبيحة" : "➕ إضافة ذبيحة جديدة"}
          </h3>
          <button onClick={onClose} className="text-2xl leading-none" style={{ color: C.muted }}>×</button>
        </div>

        {/* preview tag */}
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: C.bg2 }}>
          <EarTag sheep={{ weight: form.weight || "—", tag: form.tag || "ممتاز" }} compact />
          <div>
            <div className="font-bold text-sm" style={{ color: C.ink }}>
              {form.breed ? `خروف ${form.breed}` : "اسم السلالة"}
            </div>
            <div className="text-xs" style={{ color: C.muted }}>
              {form.weight ? `${form.weight} كغ` : "الوزن"} · {form.price ? `${Number(form.price).toLocaleString()} ر.س` : "السعر"}
            </div>
          </div>
          <span className="mr-auto text-xs font-bold px-2 py-0.5 rounded-full"
            style={{ background: form.avail ? "#E8F5E9" : "#FFEBEE", color: form.avail ? "#2E7D32" : "#C62828" }}>
            {form.avail ? "متوفر" : "غير متوفر"}
          </span>
        </div>

        {/* fields */}
        <div className="grid grid-cols-2 gap-3">
          {sel("السلالة", "breed", BREEDS_LIST)}
          {sel("المصدر / المنشأ", "origin", ORIGINS_LIST)}
          {inp("الوزن (كغ)", "weight", "مثال: 38", "number")}
          {inp("العمر", "age", "مثال: 10 أشهر")}
          {inp("السعر (ر.س)", "price", "مثال: 1450", "number")}
          {sel("الفئة", "tag", TAGS_LIST)}
        </div>

        {/* availability toggle */}
        <div className="flex items-center justify-between p-3 rounded-xl border" style={{ borderColor: C.border }}>
          <span className="text-sm font-bold" style={{ color: C.ink }}>متوفر للبيع الآن؟</span>
          <button onClick={() => set("avail", !form.avail)}
            className="w-12 h-7 rounded-full relative transition-colors"
            style={{ background: form.avail ? C.olive : C.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-1 shadow transition-all"
              style={{ right: form.avail ? 4 : "auto", left: form.avail ? "auto" : 4 }} />
          </button>
        </div>

        {/* actions */}
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 font-bold py-2.5 rounded-full text-sm border transition-colors"
            style={{ borderColor: C.border, color: C.muted }}>إلغاء</button>
          <button onClick={save} className="flex-1 font-bold py-2.5 rounded-full text-sm text-white transition-colors"
            style={{ background: C.olive }}>
            {isEdit ? "حفظ التعديلات ✓" : "إضافة الذبيحة 🐑"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── DELETE CONFIRM MODAL ─────────────────────────────────────────────────────

function ConfirmModal({ sheep, onConfirm, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-xs p-6 shadow-2xl text-center flex flex-col gap-4"
        style={{ fontFamily: "Tajawal" }}>
        <div style={{ fontSize: 48 }}>🗑️</div>
        <h3 className="font-black text-lg" style={{ color: C.ink }}>حذف الذبيحة؟</h3>
        <p className="text-sm" style={{ color: C.muted }}>
          هل أنت متأكد من حذف <span className="font-bold" style={{ color: C.ink }}>خروف {sheep.breed}</span>؟
          <br />هذا الإجراء لا يمكن التراجع عنه.
        </p>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 font-bold py-2.5 rounded-full text-sm border"
            style={{ borderColor: C.border, color: C.muted }}>إلغاء</button>
          <button onClick={onConfirm} className="flex-1 font-bold py-2.5 rounded-full text-sm text-white"
            style={{ background: "#C62828" }}>نعم، احذف</button>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN DASHBOARD ─────────────────────────────────────────────────────────

function AdminPage({ sheep, setSheep, liveOrders, setLiveOrders, onLogout, addNotif }) {
  const [tab, setTab]             = useState("orders");
  const [modal, setModal]         = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [orderFilter, setOrderFilter] = useState("الكل");

  const allOrders   = [...ORDERS_DB, ...liveOrders];
  const statusCycle = { "قيد التجهيز":"تم الذبح","تم الذبح":"في الطريق","في الطريق":"تم التسليم","تم التسليم":"تم التسليم" };

  const advanceStatus = async (id) => {
    const newStatus = statusCycle[liveOrders.find(o=>o.id===id)?.status || "قيد التجهيز"];
    // تحديث فوري للواجهة
    setLiveOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      const updated = { ...o, status: newStatus };
      if (WA_TEMPLATES[newStatus]) {
        const now = new Date();
        addNotif({
          orderId: id, status: newStatus,
          message: WA_TEMPLATES[newStatus](updated),
          time: `${now.getHours()}:${String(now.getMinutes()).padStart(2,"0")}`,
          read: false,
        });
      }
      return updated;
    }));
    // حفظ في Supabase
    try { await db.patchOrder(id, { status: newStatus }); } catch {}
  };

  const toggleAvail = async (id) => {
    const current = sheep.find(s => s.id === id);
    setSheep(prev => prev.map(s => s.id===id ? { ...s, avail: !s.avail } : s));
    try { await db.patchSheep(id, { avail: !current?.avail }); } catch {}
  };

  const addSheep = async (data) => {
    setModal(null);
    try {
      const saved = await db.addSheep(data);
      setSheep(prev => [...prev, saved || { ...data, id: Date.now() }]);
    } catch {
      setSheep(prev => [...prev, { ...data, id: Date.now() }]);
    }
  };

  const editSheep = async (data) => {
    const id = modal.id;
    setSheep(prev => prev.map(s => s.id===id ? { ...s, ...data } : s));
    setModal(null);
    try { await db.patchSheep(id, data); } catch {}
  };

  const deleteSheep = async () => {
    const id = delTarget.id;
    setSheep(prev => prev.filter(s => s.id !== id));
    setDelTarget(null);
    try { await db.delSheep(id); } catch {}
  };

  const filteredOrders = orderFilter === "الكل"
    ? allOrders
    : allOrders.filter(o => o.status === orderFilter);

  const stats = {
    total:   allOrders.length,
    revenue: allOrders.reduce((s,o) => s + o.price, 0),
    pending: allOrders.filter(o => o.status !== "تم التسليم").length,
    avail:   sheep.filter(s => s.avail).length,
  };

  return (
    <div className="max-w-5xl mx-auto px-5 py-8">

      {/* modals */}
      {modal === "add" && (
        <SheepFormModal onSave={addSheep} onClose={() => setModal(null)} />
      )}
      {modal && modal !== "add" && (
        <SheepFormModal initial={modal} onSave={editSheep} onClose={() => setModal(null)} />
      )}
      {delTarget && (
        <ConfirmModal sheep={delTarget} onConfirm={deleteSheep} onClose={() => setDelTarget(null)} />
      )}

      {/* page header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-black text-2xl" style={{ color: C.ink }}>لوحة التحكم</h2>
        <Btn sm variant="ghost" onClick={onLogout}>خروج 🚪</Btn>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "إجمالي الطلبات",  value: stats.total,                            icon: "📋" },
          { label: "الإيرادات",        value: stats.revenue.toLocaleString()+" ر.س", icon: "💰" },
          { label: "قيد التنفيذ",      value: stats.pending,                          icon: "⏳" },
          { label: "في المخزن",        value: stats.avail+" رأس",                    icon: "🐑" },
        ].map(s => (
          <div key={s.label} className="bg-white border rounded-2xl p-4" style={{ borderColor: C.border }}>
            <div style={{ fontSize: 22 }}>{s.icon}</div>
            <div className="font-black text-xl mt-1" style={{ color: C.ink }}>{s.value}</div>
            <div className="text-xs mt-0.5" style={{ color: C.muted }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* tabs */}
      <div className="flex gap-1 mb-5 w-fit p-1 rounded-xl" style={{ background: C.bg2 }}>
        {[["orders","📋 الطلبات"],["inventory","🐑 المخزون"]].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            className="px-5 py-2 text-sm font-bold rounded-lg transition-all"
            style={{
              background: tab===t ? C.white : "transparent",
              color: tab===t ? C.ink : C.muted,
              boxShadow: tab===t ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            }}>{l}</button>
        ))}
      </div>

      {/* ── ORDERS TAB ── */}
      {tab === "orders" && (
        <div className="flex flex-col gap-3">
          {/* filter by status */}
          <div className="flex gap-2 flex-wrap mb-1">
            {["الكل","قيد التجهيز","تم الذبح","في الطريق","تم التسليم"].map(f => (
              <button key={f} onClick={() => setOrderFilter(f)}
                className="text-xs font-bold px-3 py-1.5 rounded-full border transition-colors"
                style={{
                  borderColor: orderFilter===f ? C.olive : C.border,
                  background:  orderFilter===f ? C.olive : C.white,
                  color:        orderFilter===f ? C.white : C.ink,
                }}>{f}</button>
            ))}
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-10" style={{ color: C.muted }}>لا توجد طلبات بهذه الحالة</div>
          )}

          {filteredOrders.map(o => {
            const isLive = liveOrders.find(lo => lo.id===o.id);
            return (
              <div key={o.id} className="bg-white border rounded-2xl p-4" style={{ borderColor: C.border }}>
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-black" style={{ color: C.ink }}>{o.id}</span>
                      <Badge text={o.status} />
                      {isLive && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: "#FFF3E0", color: "#E65100" }}>🔴 جديد</span>
                      )}
                    </div>
                    <div className="text-sm font-medium" style={{ color: C.ink }}>
                      {o.customer || "عميل جديد"} · {o.phone || "—"}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: C.muted }}>
                      خروف {o.breed} {o.weight} كغ &nbsp;·&nbsp; {o.price?.toLocaleString()} ر.س &nbsp;·&nbsp; {o.payment || "—"}
                    </div>
                    <div className="text-xs" style={{ color: C.muted }}>
                      🕐 {o.slot} {o.address ? `· 📍 ${o.address}` : ""}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {isLive && o.status !== "تم التسليم" && (
                      <Btn sm onClick={() => advanceStatus(o.id)} variant="secondary">
                        → {statusCycle[o.status]}
                      </Btn>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── INVENTORY TAB ── */}
      {tab === "inventory" && (
        <div>
          {/* toolbar */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="text-sm" style={{ color: C.muted }}>
              {sheep.filter(s=>s.avail).length} متوفر &nbsp;·&nbsp; {sheep.filter(s=>!s.avail).length} نفذ
            </div>
            <Btn onClick={() => setModal("add")} variant="primary" sm>➕ إضافة ذبيحة جديدة</Btn>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sheep.map(s => (
              <div key={s.id}
                className="bg-white border rounded-2xl p-4 flex flex-col gap-3 transition-opacity"
                style={{ borderColor: C.border, opacity: s.avail ? 1 : 0.6 }}>

                {/* top row */}
                <div className="flex items-start gap-3">
                  <EarTag sheep={s} compact />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm" style={{ color: C.ink }}>خروف {s.breed}</div>
                    <div className="text-xs mt-0.5" style={{ color: C.muted }}>{s.origin} · {s.age}</div>
                    <div className="text-xs mt-0.5" style={{ color: C.muted }}>⚖️ {s.weight} كغ</div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: s.avail ? "#E8F5E9" : "#FFEBEE", color: s.avail ? "#2E7D32" : "#C62828" }}>
                    {s.avail ? "متوفر" : "نفذ"}
                  </span>
                </div>

                {/* price */}
                <div className="flex items-center justify-between px-1">
                  <span className="font-black text-base" style={{ color: C.olive }}>{s.price.toLocaleString()} ر.س</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: C.bg2, color: TAG_COLOR[s.tag] || C.muted }}>{s.tag}</span>
                </div>

                {/* action buttons */}
                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t" style={{ borderColor: C.border }}>
                  <button onClick={() => setModal(s)}
                    className="text-xs font-bold py-2 rounded-xl border transition-colors flex items-center justify-center gap-1"
                    style={{ borderColor: C.border, color: C.ink }}>
                    ✏️ تعديل
                  </button>
                  <button onClick={() => toggleAvail(s.id)}
                    className="text-xs font-bold py-2 rounded-xl border transition-colors flex items-center justify-center"
                    style={{
                      borderColor: s.avail ? C.olive : C.border,
                      color: s.avail ? C.olive : C.muted,
                      background: s.avail ? C.olive+"11" : "transparent",
                    }}>
                    {s.avail ? "⏸ إيقاف" : "▶ تفعيل"}
                  </button>
                  <button onClick={() => setDelTarget(s)}
                    className="text-xs font-bold py-2 rounded-xl border transition-colors flex items-center justify-center"
                    style={{ borderColor: "#FFCDD2", color: "#C62828", background: "#FFF5F5" }}>
                    🗑 حذف
                  </button>
                </div>
              </div>
            ))}

            {/* add new card */}
            <button onClick={() => setModal("add")}
              className="border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-2 transition-colors hover:border-olive"
              style={{ borderColor: C.border, minHeight: 180 }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                style={{ background: C.bg2 }}>➕</div>
              <span className="text-sm font-bold" style={{ color: C.muted }}>إضافة ذبيحة جديدة</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────

function ReportsPage({ liveOrders, sheep }) {
  const [period, setPeriod] = useState("today");

  const allOrders = [...ORDERS_DB, ...liveOrders];

  // محاكاة التواريخ — في التطبيق الحقيقي تُفلتر من قاعدة البيانات
  const periodOrders = period === "today"
    ? allOrders.filter((_, i) => i < 3)
    : period === "week"
    ? allOrders.filter((_, i) => i < 5)
    : allOrders;

  const revenue    = periodOrders.reduce((s, o) => s + o.price, 0);
  const delivered  = periodOrders.filter(o => o.status === "تم التسليم").length;
  const pending    = periodOrders.filter(o => o.status !== "تم التسليم").length;
  const avgPrice   = periodOrders.length ? Math.round(revenue / periodOrders.length) : 0;

  // توزيع حسب السلالة
  const byBreed = periodOrders.reduce((acc, o) => {
    acc[o.breed] = (acc[o.breed] || 0) + 1;
    return acc;
  }, {});

  // توزيع حسب طريقة الدفع
  const byPayment = periodOrders.reduce((acc, o) => {
    const k = o.payment || "غير محدد";
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

  // توزيع حسب الحالة
  const byStatus = TRACK_STEPS.map(s => ({
    label: s,
    count: periodOrders.filter(o => o.status === s).length,
  }));

  const maxBreed = Math.max(...Object.values(byBreed), 1);

  const PERIOD_LABELS = { today: "اليوم", week: "هذا الأسبوع", month: "هذا الشهر" };

  return (
    <div className="max-w-5xl mx-auto px-5 py-8">

      {/* header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="font-black text-2xl" style={{ color: C.ink }}>📊 التقارير</h2>
          <p className="text-sm mt-0.5" style={{ color: C.muted }}>
            نظرة سريعة على أداء المشروع
          </p>
        </div>
        {/* period selector */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ background: C.bg2 }}>
          {Object.entries(PERIOD_LABELS).map(([k, l]) => (
            <button key={k} onClick={() => setPeriod(k)}
              className="px-4 py-2 text-sm font-bold rounded-lg transition-all"
              style={{
                background: period === k ? C.white : "transparent",
                color: period === k ? C.ink : C.muted,
                boxShadow: period === k ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}>{l}</button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: "💰", label: "الإيرادات",        value: revenue.toLocaleString() + " ر.س", color: C.olive },
          { icon: "📋", label: "إجمالي الطلبات",   value: periodOrders.length,               color: C.ink  },
          { icon: "✅", label: "تم التسليم",        value: delivered,                          color: "#2E7D32" },
          { icon: "⏳", label: "قيد التنفيذ",       value: pending,                            color: C.clay },
        ].map(k => (
          <div key={k.label} className="bg-white border rounded-2xl p-4 flex flex-col gap-1"
            style={{ borderColor: C.border }}>
            <span style={{ fontSize: 24 }}>{k.icon}</span>
            <span className="font-black text-xl" style={{ color: k.color }}>{k.value}</span>
            <span className="text-xs" style={{ color: C.muted }}>{k.label}</span>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-4">

        {/* مبيعات حسب السلالة */}
        <div className="bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
          <h3 className="font-black mb-4" style={{ color: C.ink }}>🐑 مبيعات حسب السلالة</h3>
          {Object.keys(byBreed).length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: C.muted }}>لا توجد بيانات</p>
          ) : (
            <div className="flex flex-col gap-3">
              {Object.entries(byBreed)
                .sort((a, b) => b[1] - a[1])
                .map(([breed, count]) => (
                  <div key={breed}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium" style={{ color: C.ink }}>خروف {breed}</span>
                      <span className="font-black" style={{ color: C.olive }}>{count} رأس</span>
                    </div>
                    <div className="h-2.5 rounded-full overflow-hidden" style={{ background: C.bg2 }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(count / maxBreed) * 100}%`,
                          background: `linear-gradient(90deg, ${C.olive}, ${C.gold})`,
                        }} />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* حالة الطلبات */}
        <div className="bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
          <h3 className="font-black mb-4" style={{ color: C.ink }}>📦 حالة الطلبات</h3>
          <div className="flex flex-col gap-3">
            {byStatus.map(({ label, count }) => {
              const m = STATUS_META[label] || { color: C.muted, bg: C.bg2 };
              const pct = periodOrders.length ? Math.round((count / periodOrders.length) * 100) : 0;
              return (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium" style={{ color: C.ink }}>{label}</span>
                    <span className="font-black" style={{ color: m.color }}>{count} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ background: C.bg2 }}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: m.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* طرق الدفع */}
        <div className="bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
          <h3 className="font-black mb-4" style={{ color: C.ink }}>💳 طرق الدفع</h3>
          {Object.keys(byPayment).length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: C.muted }}>لا توجد بيانات</p>
          ) : (
            <div className="flex flex-col gap-3">
              {Object.entries(byPayment).map(([method, count]) => {
                const icons = { "مدى": "💳", "Apple Pay": "🍎", "الدفع عند الاستلام": "💵", "غير محدد": "❓" };
                const pct = Math.round((count / periodOrders.length) * 100);
                return (
                  <div key={method}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium" style={{ color: C.ink }}>
                        {icons[method] || "💳"} {method}
                      </span>
                      <span className="font-black" style={{ color: C.ink }}>{count} ({pct}%)</span>
                    </div>
                    <div className="h-2.5 rounded-full overflow-hidden" style={{ background: C.bg2 }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: C.gold }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ملخص المخزون */}
        <div className="bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
          <h3 className="font-black mb-4" style={{ color: C.ink }}>🏠 ملخص المخزون الحالي</h3>
          <div className="flex flex-col gap-2">
            {[
              { label: "متوفر للبيع",    value: sheep.filter(s => s.avail).length,  color: "#2E7D32", bg: "#E8F5E9" },
              { label: "غير متوفر",      value: sheep.filter(s => !s.avail).length, color: C.clay,   bg: "#FFEBEE" },
              { label: "إجمالي الرأس",   value: sheep.length,                       color: C.ink,    bg: C.bg2 },
              { label: "متوسط السعر",    value: Math.round(sheep.reduce((s,sh)=>s+sh.price,0)/sheep.length).toLocaleString() + " ر.س",
                color: C.olive, bg: "#FFFDE7" },
            ].map(r => (
              <div key={r.label} className="flex items-center justify-between px-3 py-2.5 rounded-xl"
                style={{ background: r.bg }}>
                <span className="text-sm" style={{ color: C.ink }}>{r.label}</span>
                <span className="font-black" style={{ color: r.color }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* جدول آخر الطلبات */}
      <div className="bg-white border rounded-2xl p-5" style={{ borderColor: C.border }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black" style={{ color: C.ink }}>🧾 آخر الطلبات — {PERIOD_LABELS[period]}</h3>
          <span className="text-xs font-bold px-3 py-1 rounded-full"
            style={{ background: C.bg2, color: C.muted }}>{periodOrders.length} طلب</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${C.border}` }}>
                {["رقم الطلب","العميل","الذبيحة","المبلغ","الدفع","الحالة"].map(h => (
                  <th key={h} className="text-right pb-2 px-2 font-bold text-xs"
                    style={{ color: C.muted, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periodOrders.map((o, i) => (
                <tr key={o.id} style={{ borderBottom: `1px solid ${C.border}`, background: i%2===0 ? C.white : C.bg+"55" }}>
                  <td className="py-2.5 px-2 font-black text-xs" style={{ color: C.olive }}>{o.id}</td>
                  <td className="py-2.5 px-2" style={{ color: C.ink, whiteSpace: "nowrap" }}>{o.customer || "—"}</td>
                  <td className="py-2.5 px-2 text-xs" style={{ color: C.muted, whiteSpace: "nowrap" }}>
                    {o.breed} {o.weight}كغ
                  </td>
                  <td className="py-2.5 px-2 font-bold" style={{ color: C.olive, whiteSpace: "nowrap" }}>
                    {o.price?.toLocaleString()} ر.س
                  </td>
                  <td className="py-2.5 px-2 text-xs" style={{ color: C.muted }}>{o.payment || "—"}</td>
                  <td className="py-2.5 px-2"><Badge text={o.status} /></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: `2px solid ${C.border}` }}>
                <td colSpan={3} className="pt-3 px-2 text-xs font-bold" style={{ color: C.muted }}>
                  الإجمالي ({periodOrders.length} طلب)
                </td>
                <td className="pt-3 px-2 font-black" style={{ color: C.olive }}>
                  {revenue.toLocaleString()} ر.س
                </td>
                <td colSpan={2} className="pt-3 px-2 text-xs" style={{ color: C.muted }}>
                  متوسط: {avgPrice.toLocaleString()} ر.س
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage]             = useState("home");
  const [user, setUser]             = useState(null);
  const [cart, setCart]             = useState([]);
  const [sheep, setSheep]           = useState(SHEEP_DB);   // يبدأ بالبيانات التجريبية
  const [liveOrders, setLiveOrders] = useState([]);
  const [notifs, setNotifs]         = useState([]);
  const [notifOpen, setNotifOpen]   = useState(false);
  const [toast, setToast]           = useState(null);
  const [dbLoading, setDbLoading]   = useState(true);
  const [dbReady, setDbReady]       = useState(false);

  // ── تحميل البيانات من Supabase عند فتح التطبيق ──
  useEffect(() => {
    const load = async () => {
      try {
        const [sheepData, ordersData] = await Promise.all([
          db.getSheep(),
          db.getOrders(),
        ]);
        if (Array.isArray(sheepData) && sheepData.length > 0) setSheep(sheepData);
        if (Array.isArray(ordersData)) setLiveOrders(ordersData);
        setDbReady(true);
      } catch (e) {
        // قاعدة البيانات غير متاحة — نشتغل بالبيانات التجريبية
        console.warn("Supabase unavailable, using demo data");
        setDbReady(false);
      } finally {
        setDbLoading(false);
      }
    };
    load();
  }, []);

  const login  = (u) => { setUser(u); setPage(u.role === "admin" ? "admin" : "home"); };
  const logout = ()  => { setUser(null); setPage("home"); setNotifOpen(false); };

  const go = (p) => {
    if ((p === "checkout" || p === "account") && !user) { setPage("login"); return; }
    if (p === "admin" && user?.role !== "admin")         { setPage("login"); return; }
    setPage(p);
  };

  const addOrder = async (o) => {
    setLiveOrders(prev => [o, ...prev]); // تحديث فوري للواجهة
    if (dbReady) {
      try { await db.addOrder(o); } catch (e) { console.warn("addOrder db failed", e); }
    }
  };

  const addNotif = (n) => {
    setNotifs(prev => [n, ...prev]);
    setToast(n.status);
  };

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const unreadCount = notifs.filter(n => !n.read).length;

  // ── شاشة التحميل ──
  if (dbLoading) return (
    <div dir="rtl" style={{ fontFamily: "Tajawal", background: "#F6F1E7", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <style>{FONTS}</style>
      <span style={{ fontSize: 64, animation: "spin 1.5s linear infinite", display: "inline-block" }}>🐑</span>
      <p style={{ fontFamily: "Aref Ruqaa", fontSize: 28, fontWeight: 900, color: "#21281F", margin: 0 }}>ذبيحتي</p>
      <p style={{ fontSize: 14, color: "#6b6354", margin: 0 }}>جارٍ تحميل البيانات…</p>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );

  if (page === "login") return (
    <div dir="rtl" style={{ fontFamily: "Tajawal" }}>
      <style>{FONTS}</style>
      <LoginPage onLogin={login} setPage={setPage} />
    </div>
  );

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage sheep={sheep} setCart={setCart} setPage={go} user={user} />;
      case "cart":
        return <CartPage cart={cart} setCart={setCart} setPage={go} user={user} />;
      case "checkout":
        if (!user) { go("login"); return null; }
        return <CheckoutPage cart={cart} setCart={setCart} setPage={go} user={user} addOrder={addOrder} addNotif={addNotif} />;
      case "track":
        return <TrackingPage liveOrders={liveOrders} user={user} />;
      case "account":
        if (!user) { go("login"); return null; }
        return <AccountPage setPage={go} liveOrders={liveOrders} user={user} onLogout={logout} />;
      case "admin":
        if (user?.role !== "admin") { go("login"); return null; }
        return <AdminPage sheep={sheep} setSheep={setSheep} liveOrders={liveOrders} setLiveOrders={setLiveOrders} onLogout={logout} addNotif={addNotif} />;
      case "reports":
        if (user?.role !== "admin") { go("login"); return null; }
        return <ReportsPage liveOrders={liveOrders} sheep={sheep} />;
      default:
        return <HomePage sheep={sheep} setCart={setCart} setPage={go} user={user} />;
    }
  };

  return (
    <div dir="rtl" style={{ fontFamily: "Tajawal", background: C.bg, minHeight: "100vh", color: C.ink }}>
      <style>{`
        ${FONTS}
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(16px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      <Header
        page={page} setPage={go} cart={cart}
        user={user} onLogout={logout}
        notifCount={unreadCount}
        onNotifOpen={() => { setNotifOpen(true); }}
      />

      <main>{renderPage()}</main>

      <footer className="border-t py-6 text-center text-xs" style={{ borderColor: C.border, color: C.muted }}>
        © ذبيحتي — نموذج أولي تفاعلي
      </footer>

      {/* Notifications Panel */}
      {notifOpen && (
        <NotificationsPanel
          notifs={notifs}
          onClose={() => setNotifOpen(false)}
          onMarkAllRead={() => { markAllRead(); }}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={`تم إرسال إشعار: "${toast}"`}
          onDone={() => setToast(null)}
        />
      )}
    </div>
  );
}
