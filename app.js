/* ============================================================
   Worldwide Loan & Marketing Hub — Supabase + Netlify
   Link-promotion features: promo banner, follow links, product promo URLs
   5-language translator, visitor/marketer/admin gating,
   no business data in localStorage.
   Repair pass: working modals, real CRUD, auth feedback,
   settings upsert by fixed id, product input sync, logout.
============================================================ */

const SUPABASE_URL = window.SUPABASE_URL
const SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || SUPABASE_URL.includes('YOUR_PROJECT')) {
  const b = document.createElement('div')
  b.style.cssText =
    'position:fixed;top:0;left:0;right:0;background:#fef2f2;color:#991b1b;' +
    'padding:10px 20px;font-size:0.9rem;border-bottom:1px solid #fecaca;z-index:1000;text-align:center;'
  b.textContent = 'Supabase credentials missing — copy config.js.example to config.js and add your keys.'
  document.body.insertAdjacentElement('afterbegin', b)
  throw new Error('Missing Supabase credentials')
}

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

/* ===== State ===== */
const SETTINGS_ID = '00000000-0000-0000-0000-000000000001'
let currentLang = localStorage.getItem('wmh_lang') || 'en'
let profile = null
let settingsId = SETTINGS_ID
let products = []
let campaigns = []
let settings = {
  tagline: "Marketing Division · Advertise · Campaigns · Leads",
  ann_title: "Welcome to the Marketing Hub",
  ann_desc: "We advertise products and services. We are not a lender or broker.",
  disclaimer: "Worldwide Loan and Marketing Hub is a marketing and education platform. No money is collected. Verify every provider independently.",
  telegram: "", whatsapp: "", share_link: "",
  promo_banner_url: "", promo_banner_text: ""
}

/* ===== Translations (EN / TH / VI / MS / ID) ===== */
const langData = {
  en: {
    brandTag: "Marketing Division · Advertise · Campaigns · Leads",
    noticeBold: "Marketing & education only:", noticeRest: "No money is collected. Not a lender or broker.",
    eyebrow: "WELCOME", title: "Market products. Grow reach.",
    sub: "Sign in to view products, send enquiries to customer care, or use marketing tools if you are a marketer or admin.",
    emailLabel: "Email", pwLabel: "Password", loginBtn: "SIGN IN",
    secure: "Secured by Supabase Auth", noAccount: "New here?", register: "Create account",
    welcome: "Welcome back", statProducts: "Products", statCampaigns: "Campaigns", statLeads: "Leads",
    allTools: "Available to Everyone", catalog: "Catalog", info: "Site Info", care: "Customer Care", join: "Join Team",
    followTitle: "Follow / Contact Us", followTg: "Telegram", followWa: "WhatsApp", followShare: "Share", followAll: "All Links",
    staffTools: "Marketing Tools (Marketer / Admin)", ads: "Ads", campaigns: "Campaigns", ai: "AI Studio", social: "Social Connect",
    staffNotice: "AI and social connectors are locked for visitors. Only Marketers and Admins can use them.",
    adminTitle: "⚙ Admin Settings", lblPromoText: "Promo Banner Text", lblPromoUrl: "Promo Banner URL",
    lblTagline: "Tagline", lblAnnTitle: "Announcement Title", lblAnnDesc: "Announcement Description",
    lblDisclaimer: "Legal Disclaimer", lblTg: "Telegram URL", lblWa: "WhatsApp URL", lblShare: "Share URL",
    saveSettings: "💾 Save Settings",
    logout: "Sign Out", forgot: "Forgot password?"
  },
  th: {
    brandTag: "ฝ่ายการตลาด · โฆษณา · แคมเปญ · ลีด",
    noticeBold: "เพื่อการตลาดและการศึกษาเท่านั้น:", noticeRest: "ไม่มีการเก็บเงิน ไม่ใช่ผู้ให้กู้หรือนายหน้า",
    eyebrow: "ยินดีต้อนรับ", title: "ทำการตลาดสินค้า เพิ่มการเข้าถึง",
    sub: "เข้าสู่ระบบเพื่อดูสินค้า ส่งคำถามถึงฝ่ายบริการลูกค้า หรือใช้เครื่องมือการตลาดหากคุณเป็นนักการตลาดหรือผู้ดูแล",
    emailLabel: "อีเมล", pwLabel: "รหัสผ่าน", loginBtn: "เข้าสู่ระบบ",
    secure: "ปลอดภัยด้วย Supabase Auth", noAccount: "ใหม่ที่นี่?", register: "สร้างบัญชี",
    welcome: "ยินดีต้อนรับกลับ", statProducts: "สินค้า", statCampaigns: "แคมเปญ", statLeads: "ลีด",
    allTools: "ใช้ได้สำหรับทุกคน", catalog: "แคตตาล็อก", info: "ข้อมูลเว็บไซต์", care: "ฝ่ายบริการลูกค้า", join: "ร่วมทีม",
    followTitle: "ติดต่อ / ติดตามเรา", followTg: "โทรเลข", followWa: "WhatsApp", followShare: "แชร์", followAll: "ลิงก์ทั้งหมด",
    staffTools: "เครื่องมือการตลาด (นักการตลาด / ผู้ดูแล)", ads: "โฆษณา", campaigns: "แคมเปญ", ai: "AI Studio", social: "เชื่อมต่อโซเชียล",
    staffNotice: "AI และการเชื่อมต่อโซเชียลถูกจำกัดสำหรับผู้เยี่ยมชม เฉพาะนักการตลาดและผู้ดูแลเท่านั้นที่ใช้ได้",
    adminTitle: "⚙ ตั้งค่าผู้ดูแล", lblPromoText: "ข้อความแบนเนอร์โปรโมท", lblPromoUrl: "ลิงก์แบนเนอร์โปรโมท",
    lblTagline: "สโลแกน", lblAnnTitle: "หัวข้อประกาศ", lblAnnDesc: "รายละเอียดประกาศ",
    lblDisclaimer: "ข้อจำกัดความรับผิด", lblTg: "ลิงก์ Telegram", lblWa: "ลิงก์ WhatsApp", lblShare: "ลิงก์แชร์",
    saveSettings: "💾 บันทึกการตั้งค่า",
    logout: "ออกจากระบบ", forgot: "ลืมรหัสผ่าน?"
  },
  vi: {
    brandTag: "Phòng Marketing · Quảng cáo · Chiến dịch · Leads",
    noticeBold: "Chỉ marketing & giáo dục:", noticeRest: "Không thu tiền. Không phải bên cho vay hay môi giới.",
    eyebrow: "CHÀO MỪNG", title: "Quảng bá sản phẩm. Tăng tiếp cận.",
    sub: "Đăng nhập để xem sản phẩm, gửi câu hỏi đến chăm sóc khách hàng hoặc dùng công cụ marketing nếu bạn là marketer hoặc admin.",
    emailLabel: "Email", pwLabel: "Mật khẩu", loginBtn: "ĐĂNG NHẬP",
    secure: "Bảo mật bởi Supabase Auth", noAccount: "Mới ở đây?", register: "Tạo tài khoản",
    welcome: "Chào mừng quay lại", statProducts: "Sản phẩm", statCampaigns: "Chiến dịch", statLeads: "Leads",
    allTools: "Có sẵn cho mọi người", catalog: "Danh mục", info: "Thông tin trang web", care: "Chăm sóc khách hàng", join: "Tham gia đội ngũ",
    followTitle: "Theo dõi / Liên hệ", followTg: "Telegram", followWa: "WhatsApp", followShare: "Chia sẻ", followAll: "Tất cả liên kết",
    staffTools: "Công cụ marketing (Marketer / Admin)", ads: "Quảng cáo", campaigns: "Chiến dịch", ai: "AI Studio", social: "Kết nối mạng xã hội",
    staffNotice: "AI và kết nối mạng xã hội bị khóa với khách truy cập. Chỉ Marketer và Admin mới được sử dụng.",
    adminTitle: "⚙ Cài đặt Admin", lblPromoText: "Văn bản Banner Khuyến mãi", lblPromoUrl: "URL Banner Khuyến mãi",
    lblTagline: "Thẻ ngữ", lblAnnTitle: "Tiêu đề thông báo", lblAnnDesc: "Mô tả thông báo",
    lblDisclaimer: "Bản miễn trách nhiệm pháp lý", lblTg: "URL Telegram", lblWa: "URL WhatsApp", lblShare: "URL chia sẻ",
    saveSettings: "💾 Lưu cài đặt",
    logout: "Đăng xuất", forgot: "Quên mật khẩu?"
  },
  ms: {
    brandTag: "Bahagian Pemasaran · Iklan · Kempen · Leads",
    noticeBold: "Pemasaran & pendidikan sahaja:", noticeRest: "Tiada wang dikumpul. Bukan pemberi pinjam atau perantara.",
    eyebrow: "SELAMAT DATANG", title: "Hantar hasil produk. Capai rangkungan.",
    sub: "Log masuk untuk melihat produk, hantar soalan kepada penjagaan pelanggan, atau gunakan alat pemasaran jika anda adalah marketer atau admin.",
    emailLabel: "Email", pwLabel: "Kata Laluan", loginBtn: "MASUK",
    secure: "Diperolehi oleh Supabase Auth", noAccount: "Baru di sini?", register: "Cipta Akaun",
    welcome: "Selamat datang kembali", statProducts: "Produk", statCampaigns: "Kempen", statLeads: "Leads",
    allTools: "Tersedia untuk semua orang", catalog: "Katalog", info: "Maklumat Laman Web", care: "Penjagaan Pelanggan", join: "Sertai Pasukan",
    followTitle: "Ikuti / Hubungi Kami", followTg: "Telegram", followWa: "WhatsApp", followShare: "Kongsi", followAll: "Semua Pautan",
    staffTools: "Alat Pemasaran (Marketer / Admin)", ads: "Iklan", campaigns: "Kempen", ai: "AI Studio", social: "Sambungan Sosial",
    staffNotice: "AI dan sambungan sosial dikunci untuk lawatan. Hanya Marketer dan Admin boleh menggunakannya.",
    adminTitle: "⚙ Tetapan Admin", lblPromoText: "Teks Banner Promosi", lblPromoUrl: "URL Banner Promosi",
    lblTagline: "Tagline", lblAnnTitle: "Tajuk Pengumuman", lblAnnDesc: "Keterangan Pengumuman",
    lblDisclaimer: "Penafian Undang-undang", lblTg: "URL Telegram", lblWa: "URL WhatsApp", lblShare: "URL Kongsi",
    saveSettings: "💾 Simpan Tetapan",
    logout: "Log keluar", forgot: "Lupa kata laluan?"
  },
  id: {
    brandTag: "Divisi Pemasaran · Iklan · Kampanye · Leads",
    noticeBold: "Pemasaran & pendidikan hanya:", noticeRest: "Tidak ada uang yang dikumpulkan. Bukan pemberi pinjam atau perantara.",
    eyebrow: "SELAMAT DATANG", title: "Pasarkan produk. Jangkau lebih jauh.",
    sub: "Masuk untuk melihat produk, mengirim pertanyaan ke pelanggan, atau menggunakan alat pemasaran jika Anda adalah marketer atau admin.",
    emailLabel: "Email", pwLabel: "Kata Sandi", loginBtn: "MASUK",
    secure: "Diberi keamanan oleh Supabase Auth", noAccount: "Baru di sini?", register: "Buat Akun",
    welcome: "Selamat datang kembali", statProducts: "Produk", statCampaigns: "Kampanye", statLeads: "Leads",
    allTools: "Tersedia untuk semua orang", catalog: "Katalog", info: "Info Situs", care: "Pelanggan", join: "Bergabung",
    followTitle: "Ikuti / Kontak Kami", followTg: "Telegram", followWa: "WhatsApp", followShare: "Bagikan", followAll: "Semua Tautan",
    staffTools: "Alat Pemasaran (Marketer / Admin)", ads: "Iklan", campaigns: "Kampanye", ai: "AI Studio", social: "Koneksi Sosial",
    staffNotice: "AI dan koneksi sosial terkunci untuk pengunjung. Hanya Marketer dan Admin yang dapat menggunakannya.",
    adminTitle: "⚙ Pengaturan Admin", lblPromoText: "Teks Banner Promosi", lblPromoUrl: "URL Banner Promosi",
    lblTagline: "Tagline", lblAnnTitle: "Judul Pengumuman", lblAnnDesc: "Deskripsi Pengumuman",
    lblDisclaimer: "Penafian Hukum", lblTg: "URL Telegram", lblWa: "URL WhatsApp", lblShare: "URL Bagikan",
    saveSettings: "💾 Simpan Pengaturan",
    logout: "Keluar", forgot: "Lupa kata sandi?"
  }
}

function t(key) {
  return (langData[currentLang] && langData[currentLang][key]) || (langData.en[key]) || key
}

/* ===== Helpers ===== */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ))
}

function toast(msg, kind) {
  let box = document.getElementById('toastBox')
  if (!box) {
    box = document.createElement('div')
    box.id = 'toastBox'
    document.body.appendChild(box)
  }
  const el = document.createElement('div')
  el.className = 'toast' + (kind === 'error' ? ' error' : '')
  el.textContent = msg
  box.appendChild(el)
  setTimeout(() => el.classList.add('show'), 20)
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300) }, 3200)
}

function showAuth(msg, isErr) {
  const el = document.getElementById('authStatus')
  if (!el) return
  el.textContent = msg
  el.classList.toggle('error', !!isErr)
  el.classList.remove('hidden')
}

function hideAuth() {
  const el = document.getElementById('authStatus')
  if (el) el.classList.add('hidden')
}

/* ===== DOM refs ===== */
const viewLogin = document.getElementById('view-login')
const viewDash = document.getElementById('view-dash')
const bottomNav = document.getElementById('bottomNav')
const dashUser = document.getElementById('dashUser')
const staffTools = document.getElementById('staffTools')
const adminPanel = document.getElementById('adminPanel')
const promoBanner = document.getElementById('promoBanner')
const promoBannerText = document.getElementById('promoBannerText')
const promoBannerSub = document.getElementById('promoBannerSub')
const productEditList = document.getElementById('productEditList')
const langSelect = document.getElementById('langSelect')

/* ===== Language ===== */
function applyLang() {
  document.querySelectorAll('[id^="t_"]').forEach(el => {
    const key = el.id.slice(2)
    const val = t(key)
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      if (!el.value) el.placeholder = val
    } else {
      el.textContent = val
    }
  })
  document.querySelectorAll('[data-t]').forEach(el => {
    el.textContent = t(el.getAttribute('data-t'))
  })
  document.getElementById('brandTag').textContent = (settings && settings.tagline) || t('brandTag')
  langSelect.value = currentLang
}

function setLang(code) {
  currentLang = code
  localStorage.setItem('wmh_lang', code)
  applyLang()
}
window.setLang = setLang

/* ===== Auth views ===== */
function showLogin() {
  viewLogin.classList.remove('hidden')
  viewDash.classList.add('hidden')
  bottomNav.classList.add('hidden')
}

function currentRole() {
  return (profile && profile.role) ? profile.role : 'visitor'
}
function isAdmin() { return currentRole() === 'admin' }
function isMarketer() { return currentRole() === 'marketer' }
function canUseAdsCampaigns() { return isAdmin() || isMarketer() }
function canUseAdminTools() { return isAdmin() }

function applyRoleUI() {
  const role = currentRole()
  const staffTools = document.getElementById('staffTools')
  const adsItem = document.getElementById('toolAds')
  const campItem = document.getElementById('toolCampaigns')
  const aiItem = document.getElementById('toolAI')
  const socialItem = document.getElementById('toolSocial')
  const adminOnlyTools = document.getElementById('adminOnlyTools')
  const adminPanel = document.getElementById('adminPanel')
  const adminToggle = document.getElementById('adminToggle')

  // Admin controls must not be visible to customers or marketers.
  if (adminToggle) adminToggle.style.display = isAdmin() ? '' : 'none'

  // Remove unauthorized tools from DOM (not just hide).
  if (!canUseAdsCampaigns()) {
    if (adsItem) adsItem.remove();
    if (campItem) campItem.remove();
  }
  // AI Studio/Social Connect must never appear in marketer/visitor marketing-tools card.
  if (aiItem) aiItem.remove();
  if (socialItem) socialItem.remove();

  // Marketing tools card: only marketer/admin (Ads/Campaigns). Visitors get nothing.
  if (staffTools) {
    staffTools.classList.toggle('hidden', !canUseAdsCampaigns())
    staffTools.style.display = canUseAdsCampaigns() ? '' : 'none'
  }

  // Admin-only tools area (AI Studio + Social Connect) is inside admin panel only.
  if (adminOnlyTools) adminOnlyTools.style.display = isAdmin() ? '' : 'none';
  if (adminPanel && !isAdmin()) adminPanel.classList.add('hidden');

  const notice = document.getElementById('t_staffNotice')
  if (notice) notice.style.display = 'none';
}

function showDash() {
  viewLogin.classList.add('hidden')
  viewDash.classList.remove('hidden')
  bottomNav.classList.remove('hidden')
  applyRoleUI()
  // Render referral info safely when profile is available.
  try {
    const referralBox = document.getElementById('referralBox')
    if (referralBox && profile) {
      if (!referralBox.querySelector('.referral-info')) {
        referralBox.innerHTML = '<div class="referral-info">' + renderReferralInfo() + '</div>'
      }
      if (typeof renderConversionStatus === 'function') renderConversionStatus()
    }
  } catch (e) {
    console.warn('[ui] referral render warning:', e && e.message ? e.message : e)
  }
}

/* ===== Profile / role ===== */
/* ============================================================
   Referral System
   Each user gets a unique referral token and link.
   3 successful referrals complete the token.
   ============================================================ */

// Generate a unique referral token (using user ID shortened)
function generateReferralToken() {
  return 'REF' + Math.random().toString(36).substr(2, 8).toUpperCase()
}

// Generate referral link with the user's referral token
function generateReferralLink(token) {
  const base = window.location.origin + window.location.pathname
  return base + '?ref=' + encodeURIComponent(token)
}

// Save referral data to the user's profile
// ONLY fills missing referral fields. Never overwrites an existing role or referral_count.
async function ensureReferralData(userId) {
  // Read minimal profile fields first (schema-safe).
  const { data: existing, error: readErr } = await sb
    .from('profiles')
    .select('id, role')
    .eq('id', userId)
    .maybeSingle()

  if (readErr) {
    console.error('[auth] profile read error:', readErr)
    return { ok: false, error: readErr }
  }

  console.log('[auth] profile select result', { userId, found: !!existing, row: existing })

  // If profile row does not exist or is not visible under RLS, attempt minimal self-create.
  // This only works if DB policy allows authenticated users to insert their own row.
  if (!existing) {
    console.warn('[auth] no profile row visible for user, attempting minimal self-create:', userId)
    const { data: inserted, error: insErr } = await sb
      .from('profiles')
      .insert({ id: userId, role: 'visitor' })
      .select('id, role')
      .maybeSingle()
    if (insErr) {
      console.error('[auth] profile self-create failed:', insErr)
      return { ok: false, missing: true, error: insErr }
    }
    console.log('[auth] minimal profile row created for user:', inserted || { id: userId, role: 'visitor' })
    return { ok: true, profile: inserted || { id: userId, role: 'visitor' } }
  }

  // Best-effort: initialize referral token only if the schema supports it.
  // Do not block login if referral columns are missing.
  try {
    const { data: refRow, error: refReadErr } = await sb
      .from('profiles')
      .select('referral_token')
      .eq('id', userId)
      .maybeSingle()

    if (refReadErr) {
      // Missing column or RLS issue on optional referral fields: warn but don't block login.
      console.warn('[auth] referral fields unavailable, skipping referral init:', refReadErr.message)
      return { ok: true, profile: existing, referralSkipped: true }
    }

    if (refRow && !refRow.referral_token) {
      const token = generateReferralToken()
      const link = generateReferralLink(token)
      const { error: updateErr } = await sb
        .from('profiles')
        .update({ referral_token: token, referral_link: link })
        .eq('id', userId)

      if (updateErr) {
        console.warn('[auth] referral token update skipped:', updateErr.message)
        // Don't block login for referral update failure.
      }
    }
  } catch (e) {
    console.warn('[auth] referral init skipped:', e && e.message ? e.message : e)
  }

  return { ok: true, profile: existing }
}

// Load user profile from Supabase profiles table.
// Accepts userId explicitly to avoid scope issues.
// Returns { ok, profile, error, missing } - does NOT silently downgrade roles.
async function loadProfile(userId) {
  console.log('[auth] loadProfile start', { userId })
  const { data: profileData, error } = await sb
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    console.error('[auth] loadProfile error:', error.message, error)
    return { ok: false, error }
  }
  if (!profileData) {
    console.warn('[auth] loadProfile: no profile row for user', userId)
    return { ok: false, missing: true }
  }

  profile = profileData
  console.log('[auth] loadProfile ok', { id: profileData.id, role: profileData.role })
  return { ok: true, profile: profileData }
}

// Parse referral link to extract token
function parseReferralLink(url) {
  try {
    const params = new URL(url).searchParams
    return params.get('ref')
  } catch {
    return null
  }
}

// Check if the current referral is a self-referral
function isSelfReferral(currentUserId, referredBy) {
  return currentUserId === referredBy
}

// Referral display HTML
function renderReferralInfo() {
  if (!profile || !profile.referral_token) {
    return ''
  }
  const token = profile.referral_token
  const link = profile.referral_link || generateReferralLink(token)
  const count = profile.referral_count || 0
  return `
    <div class="referral-box">
      <p>Your Referral</p>
      <input type="text" id="referralLinkInput" value="${link}" readonly />
      <button class="small-btn" onclick="copyReferralLink()">Copy</button>
      <div class="referral-progress">
        ${count}/3 Referrals
        <div class="progress-bar">
          <div class="progress" style="width: ${(count / 3) * 100}%"></div>
        </div>
      </div>
    </div>`
}

// Copy the current user's referral URL.
window.copyReferralLink = async function() {
  const field = document.getElementById('referralLinkInput')
  const value = field ? field.value : ''
  if (!value) { toast('Referral link is not available yet.', 'error'); return }
  try {
    await navigator.clipboard.writeText(value)
  } catch (_) {
    if (field) { field.focus(); field.select(); document.execCommand('copy') }
  }
  toast('Referral link copied ✓')
}

// Add referral HTML to the dashboard
function addReferralToDashboard() {
  const statGrid = document.querySelector('.stat-grid')
  if (!statGrid) return
  const existing = document.getElementById('referralBox')
  if (existing) return // Already added
  const referralHtml = renderReferralInfo()
  const box = document.createElement('div')
  box.id = 'referralBox'
  box.className = 'stat-box'
  box.innerHTML = referralHtml
  statGrid.appendChild(box)
}

async function loadStats() {
  const targets = [
    { table: 'products', el: 'statProducts' },
    { table: 'campaigns', el: 'statCampaigns' },
    { table: 'leads', el: 'statLeads' }
  ]
  for (const { table, el } of targets) {
    const { count, error } = await sb.from(table).select('*', { head: true, count: 'exact' })
    if (!error) {
      const node = document.getElementById(el)
      if (node) node.textContent = count || 0
    }
  }
}

/* ===== Settings ===== */
async function loadSettings() {
  const { data, error } = await sb.from('settings').select('*').limit(1)
  if (!error && data && data[0]) {
    settings = Object.assign({}, settings, data[0])
    settingsId = data[0].id || SETTINGS_ID
  } else {
    settingsId = SETTINGS_ID
  }
  const setInput = (id, val) => { const n = document.getElementById(id); if (n) n.value = val || '' }
  setInput('editPromoText', settings.promo_banner_text)
  setInput('editPromoUrl', settings.promo_banner_url)
  setInput('editTagline', settings.tagline)
  setInput('editAnnTitle', settings.ann_title)
  setInput('editAnnDesc', settings.ann_desc)
  setInput('editDisclaimer', settings.disclaimer)
  setInput('editTg', settings.telegram)
  setInput('editWa', settings.whatsapp)
  setInput('editShare', settings.share_link)
  document.getElementById('brandTag').textContent = settings.tagline || t('brandTag')
}

async function loadProducts() {
  let { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false })
  if (error) {
    // fallback if created_at is missing (migration not yet run)
    ;({ data, error } = await sb.from('products').select('*'))
  }
  if (!error && data) {
    products = data
    renderProductList()
  }
}

function renderProductList() {
  productEditList.innerHTML = ''
  products.forEach(p => {
    const row = document.createElement('div')
    row.className = 'product-row'
    row.setAttribute('data-id', p.id)
    row.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:8px'
    row.innerHTML = `
      <input type="text" class="p-name" value="${esc(p.name)}" placeholder="Product name" style="flex:1;padding:8px;border-radius:8px;border:1px solid var(--border);background:#081522;color:var(--text);font-size:12px">
      <input type="text" class="p-url" value="${esc(p.promo_url)}" placeholder="Promo URL" style="flex:1.5;padding:8px;border-radius:8px;border:1px solid var(--border);background:#081522;color:var(--text);font-size:12px">
      <button onclick="deleteProduct('${esc(p.id)}')" style="padding:6px;border-radius:6px;border:none;background:var(--danger);color:#fff;cursor:pointer;font-size:11px">×</button>
    `
    productEditList.appendChild(row)
  })
  if (products.length === 0) {
    productEditList.innerHTML = '<div style="font-size:11px;color:var(--muted);padding:8px">No products yet.</div>'
  }
}

function syncProductInputs() {
  productEditList.querySelectorAll('[data-id]').forEach(row => {
    const p = products.find(x => x.id === row.getAttribute('data-id'))
    if (!p) return
    const name = row.querySelector('.p-name')
    const url = row.querySelector('.p-url')
    if (name) p.name = name.value.trim()
    if (url) p.promo_url = url.value.trim()
  })
}

window.addProductRow = function () {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  products.push({ id: 'new-' + Date.now(), name: '', promo_url: '' })
  renderProductList()
  const rows = productEditList.querySelectorAll('[data-id]')
  const last = rows[rows.length - 1]
  if (last) { const inp = last.querySelector('.p-name'); if (inp) inp.focus() }
}

window.deleteProduct = async function (id) {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  syncProductInputs()
  if (id.startsWith('new-')) {
    products = products.filter(p => p.id !== id)
    renderProductList()
    return
  }
  if (!confirm('Delete this product?')) return
  const { error } = await sb.from('products').delete().eq('id', id)
  if (error) { toast('Delete failed: ' + error.message, 'error'); return }
  products = products.filter(p => p.id !== id)
  renderProductList()
  await loadStats()
  toast('Product deleted')
}

window.saveSettings = async function () {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  syncProductInputs()
  const btn = document.getElementById('saveSettingsBtn')
  const origText = btn ? btn.textContent : ''
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...' }

  // Only save fields that exist in the Admin Settings form.
  // Do NOT include care_data/conversion_data here: those columns may not exist in the live DB,
  // and resetting them would erase existing records.
  const updates = {
    id: settingsId || SETTINGS_ID,
    tagline: document.getElementById('editTagline').value.trim(),
    ann_title: document.getElementById('editAnnTitle').value.trim(),
    ann_desc: document.getElementById('editAnnDesc').value.trim(),
    disclaimer: document.getElementById('editDisclaimer').value.trim(),
    telegram: document.getElementById('editTg').value.trim(),
    whatsapp: document.getElementById('editWa').value.trim(),
    share_link: document.getElementById('editShare').value.trim(),
    promo_banner_text: document.getElementById('editPromoText').value.trim(),
    promo_banner_url: document.getElementById('editPromoUrl').value.trim()
  }

  let { error } = await sb.from('settings').upsert(updates)
  // Backward-compatible retry: if live schema is missing a column, remove it and retry once.
  if (error && /Could not find .* column|column .* does not exist/i.test(error.message || '')) {
    const missing = (error.message || '').match(/'([^']+)' column/)?.[1] || (error.message || '').match(/column "([^"]+)"/i)?.[1]
    if (missing && Object.prototype.hasOwnProperty.call(updates, missing)) {
      console.warn('[settings] retrying save without missing column:', missing)
      const retry = Object.assign({}, updates)
      delete retry[missing]
      ;({ error } = await sb.from('settings').upsert(retry))
      if (!error) Object.assign(updates, retry)
    }
  }
  if (error) {
    if (btn) { btn.disabled = false; btn.textContent = origText }
    toast('Settings could not be saved: ' + error.message, 'error')
    return
  }
  settings = Object.assign({}, settings, updates)
  document.getElementById('brandTag').textContent = updates.tagline || t('brandTag')

  // Save products (insert new, update existing) — skip empty new rows
  const problems = []
  for (const p of products) {
    if (!p.name && !p.promo_url) {
      if (p.id.startsWith('new-')) continue
    }
    if (p.id.startsWith('new-')) {
      if (!p.name) continue
      const { error: e2 } = await sb.from('products').insert({ name: p.name, promo_url: p.promo_url })
      if (e2) problems.push(p.name + ': ' + e2.message)
    } else {
      const { error: e2 } = await sb.from('products').update({ name: p.name, promo_url: p.promo_url }).eq('id', p.id)
      if (e2) problems.push(p.name + ': ' + e2.message)
    }
  }

  await loadProducts()
  await loadStats()
  await loadPromoBanner()

  if (btn) { btn.disabled = false; btn.textContent = origText }
  if (problems.length) toast('Saved with issues — ' + problems.join('; '), 'error')
  else toast('Settings saved ✓')
}

async function loadPromoBanner() {
  const banner = document.getElementById('promoBanner')
  const textEl = document.getElementById('promoBannerText')
  const subEl = document.getElementById('promoBannerSub')
  if (!settings.promo_banner_url && !settings.promo_banner_text) {
    banner.classList.add('hidden')
    return
  }
  textEl.textContent = settings.promo_banner_text || 'Promo'
  subEl.textContent = settings.promo_banner_url || 'Tap to open'
  banner.classList.remove('hidden')
}

window.openPromoBanner = function () {
  const url = normalizeExternalUrl(settings.promo_banner_url)
  if (url) {
    window.open(url, '_blank', 'noopener')
  } else {
    toast('No promo link configured yet')
  }
}

function normalizeExternalUrl(url) {
  const raw = String(url || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (/^mailto:/i.test(raw) || /^tel:/i.test(raw)) return raw
  if (/^wa\.me\//i.test(raw) || /^t\.me\//i.test(raw) || /^telegram\.me\//i.test(raw)) return 'https://' + raw
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return 'mailto:' + raw
  if (/^\+?[\d\s\-()]{7,}$/.test(raw)) return 'https://wa.me/' + raw.replace(/[^\d]/g, '')
  return 'https://' + raw.replace(/^\/+/, '')
}

window.openPromoLink = function (type) {
  const key = type === 'share' ? 'share_link' : type
  const url = normalizeExternalUrl(settings[key])
  if (url) {
    window.open(url, '_blank', 'noopener')
  } else {
    toast('Link not configured yet - an admin can add it in Admin Settings')
  }
}

window.openLinkList = function () {
  const links = [
    { label: t('followTg'), url: normalizeExternalUrl(settings.telegram), icon: 'TG' },
    { label: t('followWa'), url: normalizeExternalUrl(settings.whatsapp), icon: 'WA' },
    { label: t('followShare'), url: normalizeExternalUrl(settings.share_link), icon: 'Share' }
  ].filter(l => l.url)

  let html = '<p style="margin-bottom:10px">Tap a link to open:</p>'
  links.forEach(l => {
    const u = esc(l.url)
    html += `<div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border);border-radius:12px;margin-bottom:8px;background:#0b1929">
      <div style="font-size:18px">${l.icon}</div>
      <div style="flex:1"><div style="font-weight:700;color:var(--text)">${esc(l.label)}</div><div style="font-size:11px;color:var(--muted);word-break:break-all">${u}</div></div>
      <button onclick="window.open('${u}','_blank','noopener')" style="padding:6px 12px;border-radius:8px;border:none;background:var(--accent);color:#04131c;font-weight:800;cursor:pointer;font-size:11px">Open</button>
    </div>`
  })
  if (!links.length) html = '<p>No links configured yet.</p>'

  document.getElementById('modalTitle').textContent = t('followAll')
  document.getElementById('modalBody').innerHTML = html
  document.getElementById('modalOverlay').classList.remove('hidden')
}
/* ===== Auth handlers ===== */
window.handleLogin = async function (e) {
  e.preventDefault()
  hideAuth()
  const email = document.getElementById('loginEmail').value.trim()
  const pw = document.getElementById('pw').value
  const btn = document.querySelector('#view-login .btn')
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuth('Please enter a valid email address.', true); return }
  if (pw.length < 6) { showAuth('Password must be at least 6 characters.', true); return }
  const orig = btn ? btn.textContent : ''
  if (btn) { btn.disabled = true; btn.textContent = 'Signing in…' }
  console.log('[auth] signInWithPassword start', { email })
  const { data, error } = await sb.auth.signInWithPassword({ email, password: pw })
  if (btn) { btn.disabled = false; btn.textContent = orig }
  if (error) {
    console.error('[auth] signInWithPassword error:', error.message, error)
    showAuth(error.message, true)
    return
  }
  console.log('[auth] signInWithPassword success', { userId: data?.user?.id, hasSession: !!data?.session })
  // onAuthStateChange handles the redirect to dashboard.
}

window.handleRegister = async function (e) {
  e.preventDefault()
  hideAuth()
  const email = document.getElementById('loginEmail').value.trim()
  const pw = document.getElementById('pw').value
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuth('Please enter a valid email address.', true); return }
  if (pw.length < 6) { showAuth('Password must be at least 6 characters.', true); return }
  const link = e.currentTarget
  if (link) { link.style.pointerEvents = 'none'; link.style.opacity = '.6' }
  const { data, error } = await sb.auth.signUp({ email, password: pw })
  if (link) { link.style.pointerEvents = ''; link.style.opacity = '' }
  if (error) { showAuth(error.message, true); return }
  if (data && data.session) {
    showAuth('Account created — signed in ✓')
  } else {
    showAuth('Account created. Check your email to confirm, then sign in.')
  }
}

window.handleForgot = async function () {
  hideAuth()
  const email = document.getElementById('loginEmail').value.trim()
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuth('Enter your email above first, then tap “Forgot password?”.', true); return }
  const { error } = await sb.auth.resetPasswordForEmail(email)
  if (error) { showAuth(error.message, true); return }
  showAuth('Reset link sent to ' + email + '. Open it to set a new password.')
}

window.signOut = async function () {
  const { error } = await sb.auth.signOut()
  if (error) { toast('Sign out failed: ' + error.message, 'error'); return }
  hideAuth()
  const pw = document.getElementById('pw')
  if (pw) pw.value = ''
  // onAuthStateChange returns to the login view
}
window.togglePw = function () {
  const inp = document.getElementById('pw')
  const btn = document.querySelector('.toggle')
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈' }
  else { inp.type = 'password'; btn.textContent = '👁' }
}

// Handle signed-in state outside the auth callback to avoid Supabase auth-lock deadlocks.
let _authHandling = false
async function handleSignedIn(session) {
  if (_authHandling) {
    console.log('[auth] handleSignedIn skipped (already handling)')
    return
  }
  _authHandling = true
  try {
    const user = session.user
    console.log('[auth] signed in', { userId: user.id, email: user.email })

    // Confirm the client has an authenticated session before profile queries.
    const { data: sessionData, error: sessionErr } = await sb.auth.getSession()
    const activeSession = (sessionData && sessionData.session) ? sessionData.session : session
    console.log('[auth] session check', {
      hasSession: !!(sessionData && sessionData.session),
      sessionUserId: sessionData?.session?.user?.id || null,
      sessionError: sessionErr ? sessionErr.message : null
    })

    // Ensure the client uses this session for PostgREST/RLS requests.
    // Only set if getSession() didn't return a usable session.
    if (!(sessionData && sessionData.session) && activeSession?.access_token && activeSession?.refresh_token) {
      const { error: setErr } = await sb.auth.setSession({
        access_token: activeSession.access_token,
        refresh_token: activeSession.refresh_token
      })
      if (setErr) console.warn('[auth] setSession warning:', setErr.message)
      else console.log('[auth] session applied to client')
    }

    // Ensure referral token exists without overwriting role/count.
    const refResult = await ensureReferralData(user.id)
    console.log('[auth] ensureReferralData result', refResult)
    if (!refResult.ok) {
      const errMsg = refResult.error ? (refResult.error.message || refResult.error.code || 'unknown error') : 'profile not found'
      const msg = refResult.missing
        ? 'Your account profile was not found or could not be read. Please contact support. (' + errMsg + ')'
        : 'Could not load your profile: ' + errMsg
      console.error('[auth] ensureReferralData failed', { refResult, errMsg })
      profile = null
      await sb.auth.signOut()
      showAuth(msg, true)
      showLogin()
      return
    }

    // Load profile before any role-dependent decisions.
    const result = await loadProfile(user.id)
    console.log('[auth] loadProfile result', result)
    if (!result.ok) {
      const errMsg = result.error ? (result.error.message || result.error.code || 'unknown error') : 'profile not found'
      const msg = result.missing
        ? 'Your account profile was not found or could not be read. Please contact support. (' + errMsg + ')'
        : 'Could not load your profile: ' + errMsg
      console.error('[auth] profile load failed', { result, errMsg })
      profile = null
      await sb.auth.signOut()
      showAuth(msg, true)
      showLogin()
      return
    }

    console.log('[auth] login complete, showing dashboard', { role: profile?.role, id: profile?.id })
    showDash()
  } catch (err) {
    console.error('[auth] handleSignedIn error:', err)
    profile = null
    showAuth('Sign-in error: ' + (err && err.message ? err.message : 'unknown error'), true)
    showLogin()
  } finally {
    _authHandling = false
  }
}

sb.auth.onAuthStateChange((event, session) => {
  console.log('[auth] onAuthStateChange', { event, hasSession: !!session, userId: session?.user?.id })
  // Defer async work to avoid Supabase auth-lock deadlocks.
  setTimeout(() => {
    if (session) {
      handleSignedIn(session).catch(err => {
        console.error('[auth] handleSignedIn unhandled error:', err)
        showAuth('Sign-in error: ' + (err && err.message ? err.message : 'unknown error'), true)
        showLogin()
      })
    } else {
      profile = null
      showLogin()
    }
  }, 0)
})

/* ===== Dashboard actions ===== */
window.toggleAdmin = function () {
  if (!profile || profile.role !== 'admin') {
    toast('Admin access only', 'error')
    return
  }
  adminPanel.classList.toggle('hidden')
  if (!adminPanel.classList.contains('hidden')) {
    adminPanel.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

window.openProfile = function () {
  openModal('profile')
}

/* ===== Modal content (real data) ===== */
function setModal(title, html) {
  document.getElementById('modalTitle').textContent = title
  document.getElementById('modalBody').innerHTML = html
  document.getElementById('modalOverlay').classList.remove('hidden')
}

async function renderCatalog() {
  setModal(t('catalog'), '<p>Loading…</p>')
  let list = products
  if (!list.length) await loadProducts()
  list = products
  if (!list.length) {
    setModal(t('catalog'), '<p>No products published yet. Check back soon.</p>')
    return
  }
  let html = ''
  list.forEach(p => {
    html += `<div class="info-row"><div class="info-left"><div class="info-icon">🛍️</div>
      <div><b>${esc(p.name || 'Untitled product')}</b>${p.promo_url ? `<small style="word-break:break-all">${esc(p.promo_url)}</small>` : ''}</div></div>
      ${p.promo_url ? `<button class="tag" onclick="window.open('${esc(p.promo_url)}','_blank','noopener')" style="cursor:pointer">Open →</button>` : '<span class="tag muted">No link</span>'}
    </div>`
  })
  setModal(t('catalog'), html)
}

function renderSiteInfo() {
  let html = `<p style="font-weight:700;color:var(--accent)">${esc(settings.ann_title || '')}</p>
    <p style="margin-bottom:10px">${esc(settings.ann_desc || '')}</p>
    <p style="margin-bottom:10px">${esc(settings.tagline || '')}</p>`
  if (settings.promo_banner_text) {
    html += `<div class="info-row"><div class="info-left"><div class="info-icon">📣</div>
      <div><b>${esc(settings.promo_banner_text)}</b></div></div></div>`
  }
  html += `<div class="disclaimer">${esc(settings.disclaimer || '')}</div>`
  setModal(t('info'), html)
}

function renderCare() {
  const links = []
  const wa = normalizeExternalUrl(settings.whatsapp)
  const tg = normalizeExternalUrl(settings.telegram)
  const share = normalizeExternalUrl(settings.share_link)
  if (wa) links.push({ label: 'WhatsApp', url: wa, icon: 'WA' })
  if (tg) links.push({ label: 'Telegram', url: tg, icon: 'TG' })
  if (share) links.push({ label: 'Share', url: share, icon: 'Link' })
  let html = '<p style="margin-bottom:10px">Contact customer care through any of these channels:</p>'
  if (!links.length) {
    html += '<p style="color:var(--muted)">No contact channels configured yet. An admin can add them in Admin Settings.</p>'
  } else {
    links.forEach(l => {
      const u = esc(l.url)
      html += `<div class="info-row"><div class="info-left"><div class="info-icon">${l.icon}</div>
        <div><b>${esc(l.label)}</b><small style="word-break:break-all">${u}</small></div></div>
        <button class="tag" onclick="window.open('${u}','_blank','noopener')" style="cursor:pointer">Open</button></div>`
    })
  }
  // Store support enquiries in the existing leads table; do not write to
  // care_data because that column is not part of the confirmed settings schema.
  const safeProfile = profile || {};
  html += `
    <h3 style="margin-top:14px;font-size:13px">Submit Support Enquiry</h3>
    <form onsubmit="submitLead(event,'care')">
      <label>Name</label><input id="leadName" required maxlength="80" value="${esc(safeProfile.full_name || '')}" />
      <label>Email</label><input id="leadEmail" type="email" required maxlength="120" value="${esc(safeProfile.email || '')}" />
      <label>Message</label><textarea id="leadMsg" required maxlength="1000"></textarea>
      <button class="action-btn primary" type="submit">Send Enquiry</button>
    </form>`
  setModal(t('care'), html);
}

function renderJoin() {
  const safe = profile || {}
  const html = `<p style="margin-bottom:10px">Apply to become a marketer. Your application will be reviewed by an administrator.</p>
    <form onsubmit="submitLead(event,'join')">
      <label>Name</label><input id="leadName" required maxlength="80" value="${esc(safe.full_name || '')}" />
      <label>Email</label><input id="leadEmail" type="email" required maxlength="120" value="${esc(safe.email || '')}" />
      <label>Phone / WhatsApp</label><input id="leadPhone" required maxlength="40" placeholder="e.g. +1234567890" />
      <label>Why do you want to join?</label><textarea id="leadMsg" required maxlength="1000"></textarea>
      <button class="action-btn primary" type="submit">Submit application</button>
    </form>
    <p style="margin-top:8px;color:var(--muted);font-size:12px">Status after submit: <strong>Pending admin review</strong>. You will remain a visitor until an administrator approves.</p>`
  setModal(t('join'), html)
}

function renderProfile() {
  const role = profile ? (profile.role || 'visitor') : 'visitor'
  const email = profile && profile.email ? profile.email : ''
  const name = profile && profile.full_name ? profile.full_name : dashUser.textContent
  const html = `
    <p><strong>Name:</strong> ${esc(name)}</p>
    <p><strong>Email:</strong> ${esc(email)}</p>
    <p><strong>Role:</strong> <span class="tag">${esc(role)}</span></p>
    <button class="action-btn" style="margin-top:14px" onclick="signOut()">🚪 ${t('logout')}</button>`
  setModal('Profile', html)
}

function renderAds() {
  let html = '<p style="margin-bottom:10px">Products currently being promoted:</p>'
  if (!products.length) {
    html += '<p style="color:var(--muted)">No products yet. Add them in Admin Settings → Products.</p>'
  } else {
    products.forEach(p => {
      html += `<div class="info-row"><div class="info-left"><div class="info-icon">📣</div>
        <div><b>${esc(p.name || 'Untitled')}</b><small>${p.promo_url ? esc(p.promo_url) : 'No promo URL'}</small></div></div>
        ${p.promo_url ? `<button class="tag" onclick="window.open('${esc(p.promo_url)}','_blank','noopener')" style="cursor:pointer">Open →</button>` : ''}
      </div>`
    })
  }
  if (settings.promo_banner_text) {
    html += `<div class="disclaimer">Current banner: ${esc(settings.promo_banner_text)}${settings.promo_banner_url ? ' — ' + esc(settings.promo_banner_url) : ''}</div>`
  }
  setModal(t('ads'), html)
}

async function renderCampaigns() {
  setModal(t('campaigns'), '<p>Loading…</p>')
  const { data, error } = await sb.from('campaigns').select('*').order('created_at', { ascending: false })
  if (error) { setModal(t('campaigns'), `<p style="color:var(--danger)">Could not load campaigns: ${esc(error.message)}</p>`); return }
  campaigns = data || []
  drawCampaigns()
}

function drawCampaigns() {
  let html = `<form onsubmit="saveCampaign(event)">
    <label>Campaign name</label><input id="campName" required maxlength="120" />
    <label>Description</label><textarea id="campDesc" maxlength="2000"></textarea>
    <label>Status</label>
    <select id="campStatus"><option value="active">Active</option><option value="draft">Draft</option><option value="paused">Paused</option></select>
    <button class="action-btn primary" type="submit">+ Create campaign</button>
  </form><h3 style="margin-top:14px;font-size:13px">Existing campaigns</h3>`
  if (!campaigns.length) {
    html += '<p style="color:var(--muted)">No campaigns yet.</p>'
  } else {
    campaigns.forEach(c => {
      const tagCls = c.status === 'active' ? 'tag' : 'tag muted'
      html += `<div class="info-row"><div class="info-left"><div class="info-icon">🎯</div>
        <div><b>${esc(c.name || 'Untitled')}</b><small>${esc(c.description || '')}</small></div></div>
        <span class="${tagCls}">${esc(c.status || 'active')}</span>
        <button onclick="deleteCampaign('${esc(c.id)}')" style="padding:5px 9px;border-radius:6px;border:none;background:var(--danger);color:#fff;cursor:pointer;font-size:11px">×</button>
      </div>`
    })
  }
  setModal(t('campaigns'), html)
}

window.saveCampaign = async function (e) {
  e.preventDefault()
  if (!canUseAdsCampaigns()) { toast('Marketer or admin access only', 'error'); return; }
  const name = document.getElementById('campName').value.trim()
  const description = document.getElementById('campDesc').value.trim()
  const status = document.getElementById('campStatus').value
  const { error } = await sb.from('campaigns').insert({ name, description, status })
  if (error) { toast('Could not save campaign: ' + error.message, 'error'); return }
  toast('Campaign created ✓')
  await renderCampaigns()
  await loadStats()
}

window.deleteCampaign = async function (id) {
  if (!canUseAdsCampaigns()) { toast('Marketer or admin access only', 'error'); return; }
  if (!confirm('Delete this campaign?')) return
  const { error } = await sb.from('campaigns').delete().eq('id', id)
  if (error) { toast('Delete failed: ' + error.message, 'error'); return }
  toast('Campaign deleted')
  await renderCampaigns()
  await loadStats()
}

// Lead limit: max 200 leads per site (configured in settings.lead_limit, default 200)
// Stored as setting so it can be changed without code updates
const DEFAULT_LEAD_LIMIT = 200;

async function checkLeadLimit(source) {
  let limit = DEFAULT_LEAD_LIMIT;
  try {
    const { data, error } = await sb.from('settings').select('lead_limit').maybeSingle();
    if (!error && data && data.lead_limit) limit = data.lead_limit;
    // If column doesn't exist or query fails, fall back to default (do not block submission).
  } catch (_) {
    // schema mismatch - use default
  }

  // Count current leads (best-effort; do not block on count failure)
  try {
    const { count, error } = await sb.from('leads').select('*', { head: true, count: 'exact' });
    if (error) {
      console.warn('[leads] count check failed, allowing submit:', error.message);
      return true;
    }
    if ((count || 0) >= limit) {
      const sourceName = source === 'care' ? 'Customer Care' : source === 'join' ? 'Join Team' : source;
      toast(`Lead limit reached (${count}/${limit}) - ${sourceName} is currently full. Please try again later or contact admin.`, 'error');
      return false;
    }
  } catch (e) {
    console.warn('[leads] limit check error, allowing submit:', e && e.message ? e.message : e);
  }
  return true;
}

window.submitLead = async function (e, source) {
  e.preventDefault()
  if (e.target && e.target.dataset && e.target.dataset.submitting === '1') return;

  // Check lead limit first
  const allowed = await checkLeadLimit(source);
  if (!allowed) return;

  const name = (document.getElementById('leadName')?.value || '').trim()
  const email = (document.getElementById('leadEmail')?.value || '').trim()
  const message = document.getElementById('leadMsg') ? document.getElementById('leadMsg').value.trim() : ''
  const phone = document.getElementById('leadPhone') ? document.getElementById('leadPhone').value.trim() : ''
  if (!name || !email) { toast('Please fill in name and email.', 'error'); return; }
  if ((source === 'join' || source === 'care') && !message) { toast('Please add a message.', 'error'); return; }

  const btn = e.target.querySelector('button[type="submit"]')
  const orig = btn ? btn.textContent : ''
  if (btn) { btn.disabled = true; btn.textContent = 'Sending...' }
  if (e.target && e.target.dataset) e.target.dataset.submitting = '1';

  const payload = { name, email, message, source }
  // Include phone only when provided; retry without it if schema lacks the column.
  if (phone) payload.phone = phone

  let { error } = await sb.from('leads').insert(payload)
  if (error && phone && /(phone.*column|column.*phone)/i.test(error.message || '')) {
    const retry = { name, email, message, source }
    const r2 = await sb.from('leads').insert(retry)
    error = r2.error
    if (!error) console.warn('[leads] phone column missing; saved application without phone')
  }

  if (btn) { btn.disabled = false; btn.textContent = orig }
  if (e.target && e.target.dataset) e.target.dataset.submitting = '0';
  if (error) { toast('Could not send: ' + error.message, 'error'); return }

  if (source === 'join') {
    toast('Application submitted ✓ — awaiting administrator review.')
  } else {
    toast('Sent ✓ — we will get back to you')
  }
  closeModal()
  await loadStats()
}

window.renderAI = function () {
  if (!canUseAdminTools()) { toast('Not authorized.', 'error'); closeModal(); return; }
  const isAdminOrMarketer = isAdmin()
  const hasProvider = settings.ai_provider && settings.ai_provider !== 'none'
  const providerStatus = hasProvider ? `Connected: ${settings.ai_provider}` : 'Not configured'

  let html = ''
  html += `<div class="ai-studio-header">
    <h3>${t('ai')}</h3>
    <div style="font-size:11px;color:var(--muted);margin-top:4px">${providerStatus}</div>
  </div>`

  // Only show tool selection for authorized users
  if (isAdminOrMarketer) {
    html += `
      <div style="margin:12px 0">
        <label style="display:block;margin-bottom:6px">Tool</label>
        <select id="aiToolSelect" onchange="updateAITool(this.value)">
          <option value="flyer">AI Flyer Generator</option>
          <option value="image">AI Image Generator</option>
          <option value="copy">AI Marketing Copy & Caption</option>
          <option value="script">AI Script Generator</option>
          <option value="video">AI Short Video Generator</option>
        </select>
      </div>`
  } else {
    html += '<p style="color:var(--muted)">AI Studio is available to Administrators only.</p>'
  }

  // Flyer Generator
  html += `
    <div id="aiFlyerSection" style="margin:12px 0;display:none">
      <h4>AI Flyer Generator</h4>
      <label>Campaign Title</label><input id="aiFlyerTitle" required maxlength="120" />
      <label>Promotional Details</label><textarea id="aiFlyerDetails" rows="3" required maxlength="500"></label>
      <label>Optional: Brand/Design Instructions</label><textarea id="aiFlyerBrand" rows="2" maxlength="200"></label>
      <label>Image Dimensions (optional)</label><input id="aiFlyerDims" placeholder="e.g. 800x1000" style="width:100px">
      <div style="margin-top:8px">
        <button class="action-btn" onclick="generateAIFlyer()">Generate Flyer</button>
        <button class="action-btn" style="margin-left:8px;display:none" onclick="regenerateAIFlyer()">Regenerate</button>
      </div>
      <div id="aiFlyerResult" style="margin-top:12px;padding:12px;border:1px solid var(--border);border-radius:8;min-height:200;display:none;align-items:center;justify-content:center"></div>
    </div>`

  // Image Generator
  html += `
    <div id="aiImageSection" style="margin:12px 0;display:none">
      <h4>AI Image Generator</h4>
      <label>Prompt</label><textarea id="aiImagePrompt" rows="3" required maxlength="500"></label>
      <label>Optional: Negative Prompt</label><textarea id="aiImageNegative" rows="2" placeholder="What to avoid"></textarea>
      <label>Style/Format</label>
      <select id="aiImageStyle">
        <option value="default">Default</option>
        <option value="realistic">Realistic</option>
        <option value="art">Artistic</option>
        <option value="illustration">Illustration</option>
      </select>
      <div style="margin-top:8px">
        <button class="action-btn" onclick="generateAIImage()">Generate Image</button>
        <button class="action-btn" style="margin-left:8px;display:none" onclick="regenerateAIImage()">Regenerate</button>
      </div>
      <div id="aiImageResult" style="margin-top:12px;padding:12px;border:1px solid var(--border);border-radius:8;min-height:200;display:none;align-items:center;justify-content:center"></div>
    </div>`

  // Marketing Copy & Caption Generator
  html += `
    <div id="aiCopySection" style="margin:12px 0;display:none">
      <h4>AI Marketing Copy & Caption Generator</h4>
      <label>What are you promoting?</label><input id="aiCopyPromo" required maxlength="120" />
      <label>Key Benefits/Features</label><textarea id="aiCopyBenefits" rows="3" maxlength="500"></label>
      <label>Target Audience</label><input id="aiCopyAudience" required maxlength="120" />
      <label>Tone/Style</label>
      <select id="aiCopyTone">
        <option value="professional">Professional</option>
        <option value="friendly">Friendly</option>
        <option value="urgent">Urgent</option>
        <option value="educational">Educational</option>
      </select>
      <div style="margin-top:8px">
        <button class="action-btn" onclick="generateAICopy()">Generate Copy</button>
      </div>
      <div id="aiCopyResult" style="margin-top:12px;padding:12px;border:1px solid var(--border);border-radius:8;min-height:150;display:none"></div>
    </div>`

  // Script Generator
  html += `
    <div id="aiScriptSection" style="margin:12px 0;display:none">
      <h4>AI Script Generator</h4>
      <label>What is the video about?</label><textarea id="aiScriptTopic" rows="3" required maxlength="300"></label>
      <label>Video Type</label>
      <select id="aiScriptType">
        <option value="promo">Promotional Video</option>
        <option value="explainer">Explainer</option>
        <option value="testimonial">Testimonial</option>
      </select>
      <label>Key Scenes/Points</label><textarea id="aiScriptPoints" rows="3" maxlength="300"></label>
      <div style="margin-top:8px">
        <button class="action-btn" onclick="generateAIScript()">Generate Script</button>
      </div>
      <div id="aiScriptResult" style="margin-top:12px;padding:12px;border:1px solid var(--border);border-radius:8;min-height:150;display:none"></div>
    </div>`

  // Video Generator
  html += `
    <div id="aiVideoSection" style="margin:12px 0;display:none">
      <h4>AI Short Video Generator</h4>
      <label>Video Prompt</label><textarea id="aiVideoPrompt" rows="3" required maxlength="500"></label>
      <label>Style</label>
      <select id="aiVideoStyle">
        <option value="auto">Auto (provider default)</option>
        <option value "animated">Animated</option>
        <option value="live-action">Live-action</option>
      </select>
      <div style="margin-top:8px">
        <button class="action-btn" onclick="generateAIVideo()">Generate Video</button>
      </div>
      <div id="aiVideoResult" style="margin-top:12px;padding:12px;border:1px solid var(--border);border-radius:8;min-height:200;display:none;align-items:center;justify-content:center">
        <div id="aiVideoStatus" style="font-size:12px"></div>
      </div>
    </div>`

  setModal(t('ai'), html)
  updateAITool('flyer') // default to flyer tool
}

// Update the active AI tool section
window.updateAITool = function(tool) {
  // Hide all sections
  const sections = ['aiFlyerSection', 'aiImageSection', 'aiCopySection', 'aiScriptSection', 'aiVideoSection']
  sections.forEach(id => {
    const el = document.getElementById(id)
    if (el) el.style.display = 'none'
  })
  
  // Show selected section
  const selector = document.getElementById('aiToolSelect').value
  const activeSection = document.getElementById(`ai${selector.charAt(0).toUpperCase() + selector.slice(1)}Section`)
  if (activeSection) activeSection.style.display = 'block'
}

// ============================================================
// AI GENERATION FUNCTIONS
// ============================================================

// Generate AI Flyer
async function generateAIFlyer() {
  const title = document.getElementById('aiFlyerTitle').value.trim()
  const details = document.getElementById('aiFlyerDetails').value.trim()
  const brand = document.getElementById('aiFlyerBrand').value.trim() || ''
  const dims = document.getElementById('aiFlyerDims').value.trim()
  const resultDiv = document.getElementById('aiFlyerResult')
  const generateBtn = document.querySelector('#aiFlyerSection button:first-child')
  const regenBtn = document.querySelector('#aiFlyerSection button:last-child')

  if (!title || !details) {
    toast('Please fill in all required fields', 'error')
    return
  }

  // Show loading state
  resultDiv.innerHTML = ''
  resultDiv.style.display = 'flex'
  resultDiv.style.flexDirection = 'column'
  resultDiv.style.background = 'var(--surface)'
  resultDiv.innerHTML += '<p>Generating flyer…</p>'
  if (generateBtn) generateBtn.disabled = true
  if (regenBtn) regenBtn.style.display = 'none'

  try {
    // Call server-side function for AI generation
    const { data, error } = await sb.rpc('generate_ai_flyer', {
      p_title: title,
      p_details: details,
      p_brand: brand,
      p_dims: dims || '800x1000'
    })

    if (error) throw error

    // Display result
    resultDiv.innerHTML = `
      <img src="${data.image_url}" alt="${title}" style="max-width:100%;max-height:500px;border-radius:8;object-fit:contain">
      <p style="margin-top:8;text-align:center;font-size:12">${t('flyer_generated')}</p>
    `
    resultDiv.style.display = 'flex'

    // Save to media library if user confirms
    if (confirm('Save this flyer to the media library?')) {
      const { error: saveError } = await sb.from('media_assets').insert({
        id: 'flyer-' + Date.now(),
        title: title,
        type: 'flyer',
        url: data.image_url,
        created_by: profile?.id || 'admin',
        created_at: new Date().toISOString()
      })
      if (saveError) toast('Flyer generated but could not save: ' + saveError.message, 'error')
      else toast('Flyer generated and saved to media library ✓', 'success')
    }

  } catch (err) {
    console.error('AI Flyer generation error:', err)
    resultDiv.innerHTML = `<p style="color:var(--danger)">Generation failed: ${err.message || 'Unknown error'}</p>`
    resultDiv.style.display = 'flex'
    toast('AI Flyer generation failed', 'error')
  } finally {
    if (generateBtn) generateBtn.disabled = false
    if (regenBtn) regenBtn.style.display = 'inline-block'
  }
}

// Regenerate AI Flyer
window.regenerateAIFlyer = function() {
  generateAIFlyer()
}

// Regenerate AI Image
window.regenerateAIImage = function() {
  generateAIImage()
}

// Generate AI Image
async function generateAIImage() {
  const prompt = document.getElementById('aiImagePrompt').value.trim()
  const negative = document.getElementById('aiImageNegative')?.value.trim() || ''
  const style = document.getElementById('aiImageStyle').value
  const resultDiv = document.getElementById('aiImageResult')
  const generateBtn = document.querySelector('#aiImageSection button:first-child')
  const regenBtn = document.querySelector('#aiImageSection button:last-child')

  if (!prompt) {
    toast('Please enter a prompt', 'error')
    return
  }

  resultDiv.innerHTML = ''
  resultDiv.style.display = 'flex'
  resultDiv.style.flexDirection = 'column'
  resultDiv.style.background = 'var(--surface)'
  resultDiv.innerHTML += '<p>Generating image…</p>'
  if (generateBtn) generateBtn.disabled = true
  if (regenBtn) regenBtn.style.display = 'none'

  try {
    const { data, error } = await sb.rpc('generate_ai_image', {
      p_prompt: prompt,
      p_negative: negative,
      p_style: style
    })

    if (error) throw error

    resultDiv.innerHTML = `
      <img src="${data.image_url}" alt="${prompt}" style="max-width:100%;max-height:500px;border-radius:8;object-fit:contain">
      <p style="margin-top:8;text-align:center;font-size:12">${t('image_generated')}</p>
    `
    resultDiv.style.display = 'flex'

    if (confirm('Save this image to the media library?')) {
      const { error: saveError } = await sb.from('media_assets').insert({
        id: 'image-' + Date.now(),
        title: prompt.substring(0, 50) + '...',
        type: 'image',
        url: data.image_url,
        created_by: profile?.id || 'admin',
        created_at: new Date().toISOString()
      })
      if (saveError) toast('Image generated but could not save: ' + saveError.message, 'error')
      else toast('Image generated and saved to media library ✓', 'success')
    }

  } catch (err) {
    console.error('AI Image generation error:', err)
    resultDiv.innerHTML = `<p style="color:var(--danger)">Generation failed: ${err.message || 'Unknown error'}</p>`
    resultDiv.style.display = 'flex'
    toast('AI Image generation failed', 'error')
  } finally {
    if (generateBtn) generateBtn.disabled = false
    if (regenBtn) regenBtn.style.display = 'inline-block'
  }
}

// Generate AI Marketing Copy & Caption
async function generateAICopy() {
  const promo = document.getElementById('aiCopyPromo').value.trim()
  const benefits = document.getElementById('aiCopyBenefits').value.trim()
  const audience = document.getElementById('aiCopyAudience').value.trim()
  const tone = document.getElementById('aiCopyTone').value
  const resultDiv = document.getElementById('aiCopyResult')
  const generateBtn = document.querySelector('#aiCopySection button')

  if (!prompt || !benefits || !audience) {
    toast('Please fill in all required fields', 'error')
    return
  }

  resultDiv.innerHTML = ''
  resultDiv.style.display = 'flex'
  resultDiv.style.flexDirection = 'column'
  resultDiv.style.background = 'var(--surface)'
  resultDiv.innerHTML += '<p>Generating copy…</p>'
  if (generateBtn) generateBtn.disabled = true

  try {
    const { data, error } = await sb.rpc('generate_ai_copy', {
      p_prompt: promo,
      p_benefits: benefits,
      p_audience: audience,
      p_tone: tone
    })

    if (error) throw error

    resultDiv.innerHTML = `
      <div style="white-space:pre-wrap;color:var(--text)">${data.text || 'No text generated'}</div>
      <div style="margin-top:8;text-align:right"><button class="small-btn" onclick="copyGeneratedText('${data.text || ''}')">Copy</button></div>
    `
    resultDiv.style.display = 'flex'

    if (confirm('Save this copy to the media library?')) {
      const { error: saveError } = await sb.from('media_assets').insert({
        id: 'copy-' + Date.now(),
        title: 'AI Marketing Copy',
        type: 'copy',
        content: data.text || '',
        created_by: profile?.id || 'admin',
        created_at: new Date().toISOString()
      })
      if (saveError) toast('Copy generated but could not save: ' + saveError.message, 'error')
      else toast('Copy generated and saved to media library ✓', 'success')
    }

  } catch (err) {
    console.error('AI Copy generation error:', err)
    resultDiv.innerHTML = `<p style="color:var(--danger)">Generation failed: ${err.message || 'Unknown error'}</p>`
    resultDiv.style.display = 'flex'
    toast('AI Copy generation failed', 'error')
  } finally {
    if (generateBtn) generateBtn.disabled = false
  }
}

// Generate AI Script
async function generateAIScript() {
  const topic = document.getElementById('aiScriptTopic').value.trim()
  const type = document.getElementById('aiScriptType').value
  const points = document.getElementById('aiScriptPoints').value.trim()
  const resultDiv = document.getElementById('aiScriptResult')
  const generateBtn = document.querySelector('#aiScriptSection button')

  if (!topic) {
    toast('Please enter a topic', 'error')
    return
  }

  resultDiv.innerHTML = ''
  resultDiv.style.display = 'flex'
  resultDiv.style.flexDirection = 'column'
  resultDiv.style.background = 'var(--surface)'
  resultDiv.innerHTML += '<p>Generating script…</p>'
  if (generateBtn) generateBtn.disabled = true

  try {
    const { data, error } = await sb.rpc('generate_ai_script', {
      p_topic: topic,
      p_type: type,
      p_points: points || ''
    })

    if (error) throw error

    resultDiv.innerHTML = `
      <div style="white-space:pre-wrap;color:var(--text)">${data.text || 'No script generated'}</div>
      <div style="margin-top:8;text-align:right"><button class="small-btn" onclick="copyGeneratedText('${data.text || ''}')">Copy</button></div>
    `
    resultDiv.style.display = 'flex'

    if (confirm('Save this script to the media library?')) {
      const { error: saveError } = await sb.from('media_assets').insert({
        id: 'script-' + Date.now(),
        title: 'AI Script',
        type: 'script',
        content: data.text || '',
        created_by: profile?.id || 'admin',
        created_at: new Date().toISOString()
      })
      if (saveError) toast('Script generated but could not save: ' + saveError.message, 'error')
      else toast('Script generated and saved to media library ✓', 'success')
    }

  } catch (err) {
    console.error('AI Script generation error:', err)
    resultDiv.innerHTML = `<p style="color:var(--danger)">Generation failed: ${err.message || 'Unknown error'}</p>`
    resultDiv.style.display = 'flex'
    toast('AI Script generation failed', 'error')
  } finally {
    if (generateBtn) generateBtn.disabled = false
  }
}

// Generate AI Video
async function generateAIVideo() {
  const prompt = document.getElementById('aiVideoPrompt').value.trim()
  const style = document.getElementById('aiVideoStyle').value
  const resultDiv = document.getElementById('aiVideoResult')
  const statusDiv = document.getElementById('aiVideoStatus')
  const generateBtn = document.querySelector('#aiVideoSection button')

  if (!prompt) {
    toast('Please enter a prompt', 'error')
    return
  }

  // Show initial status
  statusDiv.innerHTML = '<p>Queued for generation…</p>'
  statusDiv.style.color = 'var(--muted)'
  generateBtn.disabled = true
  resultDiv.style.display = 'flex'
  resultDiv.style.flexDirection = 'column'
  resultDiv.innerHTML += '<p>Initializing…</p>'

  try {
    const { data, error } = await sb.rpc('generate_ai_video', {
      p_prompt: prompt,
      p_style: style
    })

    if (error) throw error

    // Track generation job
    if (data.job_id) {
      // Poll for completion
      statusDiv.innerHTML = '<p>Processing…</p>'
      statusDiv.style.color = 'var(--accent)'

      // Poll every 2 seconds for up to 30 seconds
      let attempts = 0
      const pollInterval = setInterval(async () => {
        attempts++
        if (attempts > 15) {
          clearInterval(pollInterval)
          statusDiv.innerHTML = '<p style="color:var(--danger)">Generation timed out</p>'
          return
        }

        const { data: statusData, error: pollError } = await sb.rpc('check_ai_video_status', {
          p_job_id: data.job_id
        })

        if (pollError) {
          clearInterval(pollInterval)
          statusDiv.innerHTML = '<p style="color:var(--danger)">Could not check status</p>'
          return
        }

        if (statusData.status === 'COMPLETED') {
          clearInterval(pollInterval)
          // Display the completed video
          statusDiv.innerHTML = ''
          resultDiv.innerHTML = `
            <video width="100%" controls>
              <source src="${statusData.video_url}" type="video/mp4">
              Your browser does not support the video tag.
            </video>
            <p style="margin-top:8;text-align:center;font-size:12">Video generated successfully</p>
          `
          resultDiv.style.display = 'flex'

          if (confirm('Save this video to the media library?')) {
            const { error: saveError } = await sb.from('media_assets').insert({
              id: 'video-' + Date.now(),
              title: 'AI Generated Video',
              type: 'video',
              url: statusData.video_url,
              created_by: profile?.id || 'admin',
              created_at: new Date().toISOString()
            })
            if (saveError) toast('Video generated but could not save: ' + saveError.message, 'error')
            else toast('Video generated and saved to media library ✓', 'success')
          }
        } else if (statusData.status === 'FAILED') {
          clearInterval(pollInterval)
          statusDiv.innerHTML = '<p style="color:var(--danger)">Generation failed</p>'
          resultDiv.innerHTML = '<p>Video generation failed. Please try again.</p>'
          resultDiv.style.display = 'flex'
          toast('AI Video generation failed', 'error')
        } else {
          statusDiv.innerHTML = '<p>Processing…</p>'
        }
      }, 2000)
    } else if (data.status === 'COMPLETED') {
      resultDiv.innerHTML = `
        <video width="100%" controls>
          <source src="${data.video_url}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
        <p style="margin-top:8;text-align:center;font-size:12">Video generated successfully</p>
      `
      resultDiv.style.display = 'flex'

      if (confirm('Save this video to the media library?')) {
        const { error: saveError } = await sb.from('media_assets').insert({
          id: 'video-' + Date.now(),
          title: 'AI Generated Video',
          type: 'video',
          url: data.video_url,
          created_by: profile?.id || 'admin',
          created_at: new Date().toISOString()
        })
        if (saveError) toast('Video generated but could not save: ' + saveError.message, 'error')
        else toast('Video generated and saved to media library ✓', 'success')
      }
    } else if (data.status === 'FAILED') {
      statusDiv.innerHTML = '<p style="color:var(--danger)">Generation failed</p>'
      resultDiv.innerHTML = '<p>Video generation failed. Please try again.</p>'
      resultDiv.style.display = 'flex'
      toast('AI Video generation failed', 'error')
    } else {
      statusDiv.innerHTML = '<p>' + (data.status || 'Unknown status') + '</p>'
    }

  } catch (err) {
    console.error('AI Video generation error:', err)
    statusDiv.innerHTML = '<p style="color:var(--danger)">Generation failed: ' + (err.message || 'Unknown error') + '</p>'
    resultDiv.style.display = 'flex'
    toast('AI Video generation failed', 'error')
  } finally {
    generateBtn.disabled = false
  }
}

// Copy generated text to clipboard
window.copyGeneratedText = function(text) {
  if (!text) return
  navigator.clipboard.writeText(text).then(() => {
    toast('Copied to clipboard ✓')
  }).catch(() => {
    // Fallback for older browsers
    const textarea = document.createElement('textarea')
    textarea.value = text
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    toast('Copied to clipboard ✓')
  })
}

/* ============================================================
   Social Connector — supports up to 3 accounts per platform
   Accounts stored in telegram field as newline-separated list
   ============================================================ */

// Parse telegram field for up to 3 accounts
function parseTelegramAccounts() {
  if (!settings.telegram) return [];
  return settings.telegram.split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .slice(0, 3); // max 3 accounts
}

// Render account selector HTML
function renderAccountSelector(accounts) {
  const max = 3;
  let html = '';
  for (let i = 0; i < max; i++) {
    const acc = accounts[i] || '';
    const selected = i === 0 ? 'selected' : '';
    html += `<option value="${i}" ${selected}>Account ${i + 1}: ${acc || '(empty)'}</option>`;
  }
  return html;
}

window.renderSocial = function () {
  if (!canUseAdminTools()) { toast('Not authorized.', 'error'); closeModal(); return; }
  let html = ''
  const links = []

  // Parse existing accounts
  const tgAccounts = parseTelegramAccounts();

  // Show configured links first (use first account by default for display)
  if (tgAccounts.length > 0) {
    // Show first account link as default, or show all with selectors
    const selectedAcc = tgAccounts[0] || '';
    if (selectedAcc) {
      links.push({ label: 'Telegram', url: selectedAcc, icon: '✈', accountIdx: 0 });
    }
  }
  if (settings.whatsapp) {
    links.push({ label: 'WhatsApp', url: settings.whatsapp, icon: '💬' });
  }
  if (settings.share_link) {
    links.push({ label: 'Share link', url: settings.share_link, icon: '🔗' });
  }

  // If no links configured, show admin form to add them (admin only)
  if (!links.length) {
    const isAdmin = profile && profile.role === 'admin'
    html = `<p><b>Social Media Connector</b></p>
      ${isAdmin ? '<p style="margin-top:8px">Configure up to 3 social accounts. These will appear in "Follow / Contact Us" and enable sharing.</p>' : ''}
      ${isAdmin ? '<form onsubmit="saveSocial(event)">' : ''}
      ${isAdmin ? '<div class="info-row"><label>Telegram Accounts (max 3, newline-separated)</label><textarea id="socialTg" rows="3" maxlength="600" placeholder="t.me/user1\nt.me/user2\nt.me/user3"></textarea></div>' : ''}
      ${isAdmin ? '<div class="info-row"><label>WhatsApp URL</label><input id="socialWa" required maxlength="200" placeholder="https://wa.me/123" /></div>' : ''}
      ${isAdmin ? '<div class="info-row"><label>Share URL (website)</label><input id="socialShare" required maxlength="200" placeholder="https://yourwebsite.com" /></div>' : ''}
      ${isAdmin ? '<p id="accountCountHint" style="margin-top:8px;color:var(--muted)">Currently: 0/3 accounts</p>' : ''}
      ${isAdmin ? '<button class="action-btn primary" type="submit">Save Social Accounts</button>' : ''}
      ${isAdmin ? '</form>' : ''}
      ${isAdmin ? '<p style="margin-top:8px;color:var(--muted)">After saving, refresh "Follow / Contact Us" to see links.</p>' : ''}
      ${isAdmin ? '<p style="margin-top:8px;color:var(--muted)">When 3 accounts are filled, you can replace the oldest or log out.</p>' : ''}`
  } else {
    // Show existing links with account selectors
    html = '<p style="margin-bottom:10px">Configured social links:</p>'
    
    // If we have telegram accounts, show selector
    if (tgAccounts.length > 0) {
      html += `<p>Select Telegram account:</p>
<select id="tgAccountSelector" onchange="updateTgAccountDisplay()">
  ${renderAccountSelector(tgAccounts)}
</select>
<p id="tgUrlDisplay" style="margin:6px 0 10px;word-break:break-all">${esc(tgAccounts[0] || '')}</p>`
    }
    
    links.forEach(l => {
      const accInfo = l.accountIdx !== undefined ? ` (Account ${l.accountIdx + 1})` : '';
      html += `<div class="info-row"><div class="info-left"><div class="info-icon">${l.icon}</div>
        <div><b>${l.label}</b><small style="word-break:break-all">${esc(l.url)}</small></div></div>
        <button class="tag" onclick="window.open('${esc(l.url)}','_blank','noopener')" style="cursor:pointer">Open →</button></div>`
    })
    
    // Show account management if 3 accounts filled
    if (tgAccounts.length >= 3) {
      html += `<p style="margin-top:8px;color:var(--danger)">3 accounts filled — <button onclick="replaceOldestAccount()" style="margin-left:8px;color:var(--accent);cursor:pointer">Replace oldest</button> <button onclick="clearAllAccounts()" style="margin-left:8px;cursor:pointer">Log out all</button></p>`
    }
    html += '<p style="margin-top:8px;color:var(--muted)">Use the Admin Settings to update or add more social links.</p>'
  }

  setModal(t('social'), html)
}

// Update the displayed Telegram account based on selector
window.updateTgAccountDisplay = function() {
  const selector = document.getElementById('tgAccountSelector');
  const idx = parseInt(selector.value);
  const tgUrl = document.getElementById('tgUrlDisplay');
  if (tgUrl) {
    const accounts = parseTelegramAccounts();
    tgUrl.textContent = accounts[idx] || 'No account selected';
  }
}

// Replace the oldest account with a new one
window.replaceOldestAccount = async function() {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  const accounts = parseTelegramAccounts();
  // Show prompt to enter new account
  const newAcc = prompt('Enter replacement Telegram account:', '');
  if (newAcc && newAcc.trim()) {
    accounts.shift();
    accounts.push(newAcc.trim());
    // Keep exactly the newest three accounts.
    const tg = accounts.slice(-3).join('\n');
    const { error } = await sb.from('settings').upsert({
      id: SETTINGS_ID,
      telegram: tg,
    });
    if (error) {
      toast('Could not update accounts: ' + error.message, 'error');
      return;
    }
    // Update local settings
    settings = Object.assign({}, settings, { telegram: tg });
    document.getElementById('brandTag').textContent = settings.tagline || t('brandTag');
    toast('Account replaced ✓');
    renderSocial();
  } else {
    // User cancelled = log out effect
    closeModal();
  }
}

// Clear all accounts (log out effect)
window.clearAllAccounts = async function() {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  if (confirm('Clear all social accounts?')) {
    const { error } = await sb.from('settings').upsert({
      id: SETTINGS_ID,
      telegram: '',
      whatsapp: '',
      share_link: ''
    });
    if (error) {
      toast('Could not clear accounts: ' + error.message, 'error');
      return;
    }
    settings = Object.assign({}, settings, { telegram: '', whatsapp: '', share_link: '' });
    document.getElementById('brandTag').textContent = settings.tagline || t('brandTag');
    toast('Accounts cleared ✓');
    renderSocial();
  }
}

// Save social accounts (called from form submission)
window.saveSocial = async function (e) {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  e.preventDefault()
  
  const tg = document.getElementById('socialTg').value.trim();
  const wa = document.getElementById('socialWa').value.trim();
  const share = document.getElementById('socialShare').value.trim();

  // Validate: if telegram has more than 3 lines, trim to 3
  const tgLines = tg.split('\n').map(s => s.trim()).filter(s => s.length > 0);
  const validatedTg = tgLines.length > 3 ? tgLines.slice(0, 3).join('\n') : tg;

  const { error } = await sb.from('settings').upsert({
    id: SETTINGS_ID,
    telegram: validatedTg,
    whatsapp: wa,
    share_link: share,
  });

  if (error) {
    toast('Could not save social accounts: ' + error.message, 'error');
    return;
  }

  // Update local settings object
  settings = Object.assign({}, settings, { telegram: validatedTg, whatsapp: wa, share_link: share });
  document.getElementById('brandTag').textContent = settings.tagline || t('brandTag');

  // Update account count hint
  const hint = document.getElementById('accountCountHint');
  if (hint) {
    const tgAccounts = parseTelegramAccounts();
    hint.textContent = `Currently: ${tgAccounts.length}/3 accounts`;
  }

  toast('Social accounts saved ✓');
  closeModal();
  await renderSocial();
}

// ============================================================
// CONVERSION SYSTEM
// ============================================================

// Check if user has enough referrals to convert
async function checkReferralEligibility() {
  // Use settings conversion data for referral count
  const convData = settings.conversion_data || { pending_requests: [], completed_referrals: 0 };
  const referrals = convData.completed_referrals || 0;
  const eligible = referrals >= 3;
  return { eligible, count: referrals };
}

// Get pending conversion requests from settings
function getPendingRequests() {
  const convData = settings.conversion_data || { pending_requests: [], completed_referrals: 0 };
  return convData.pending_requests || [];
}

// Generate a unique reference number
function generateReferenceNumber() {
  return 'REF' + Math.random().toString(36).substr(2, 8).toUpperCase();
}

// Submit conversion request
window.convertReferral = async function () {
  // Check eligibility
  const { eligible, count } = await checkReferralEligibility();
  if (!eligible) {
    toast(`You need 3 referrals to convert (you have ${count}/3)`, 'error');
    return;
  }
  
  // Check for existing pending request
  const pending = getPendingRequests();
  if (pending.length > 0) {
    toast('You already have a pending conversion request', 'error');
    return;
  }
  
  // Create conversion request
  const requestId = 'req-' + Date.now();
  const request = {
    id: requestId,
    userId: profile.id,
    userEmail: profile.email || '',
    referralCount: profile.referral_count,
    referenceNumber: generateReferenceNumber(),
    status: 'Pending',
    createdAt: new Date().toISOString(),
    adminNotes: null
  };
  
  // Save to settings
  const convData = settings.conversion_data || { pending_requests: [], completed_referrals: 0 };
  convData.pending_requests.push(requestId);
  convData.completed_referrals = profile.referral_count;
  convData.last_conversion_request = requestId;
  
  const { error } = await sb.from('settings').upsert({
    id: settingsId || SETTINGS_ID,
    conversion_data: JSON.stringify(convData)
  });
  
  if (error) {
    toast('Could not save conversion request: ' + error.message, 'error');
    return;
  }
  
  // Update local settings
  settings.conversion_data = convData;
  
  toast('Conversion request submitted ✓ - Reference: ' + request.referenceNumber);
  
  // Update dashboard display
  renderConversionStatus();
}

// Render conversion status in dashboard (safe: no-op until profile/session is ready)
function renderConversionStatus() {
  if (!profile) return;
  const convData = settings.conversion_data || { pending_requests: [], completed_referrals: 0 };
  const pending = typeof getPendingRequests === 'function' ? getPendingRequests() : [];
  const count = profile.referral_count || 0;

  const referralBox = document.getElementById('referralBox');
  if (!referralBox) return;

  // Preserve the real referral info UI; only add/update conversion status.
  const existingInfo = referralBox.querySelector('.referral-info');
  if (!existingInfo) {
    // If the real referral UI wasn't rendered yet, render it safely.
    const infoHtml = typeof renderReferralInfo === 'function' ? renderReferralInfo() : '';
    referralBox.innerHTML = infoHtml || '';
  }

  let statusEl = referralBox.querySelector('.conversion-status');
  if (!statusEl) {
    statusEl = document.createElement('div');
    statusEl.className = 'conversion-status';
    referralBox.appendChild(statusEl);
  }
  statusEl.innerHTML = `
      <div style="margin-top:8px">
        <p style="margin:0 0 6px 0">Referral Progress: ${count}/3 Referrals</p>
        ${pending.length > 0 ? '<p style="margin:0 0 6px 0">Conversion Pending</p>' : ''}
        <button ${count >= 3 ? '' : 'disabled'} id="convertBtn" onclick="convertReferral()">Convert</button>
      </div>
    `;
}

// NOTE: do not run at top-level; profile/DOM may not be ready. Called after sign-in/dashboard render.

// ============================================================
// CUSTOMER CARE SYSTEM
// ============================================================

// Submit a customer care ticket
window.submitCareTicket = async function (e) {
  e.preventDefault();
  
  const name = document.getElementById('leadName').value.trim();
  const email = document.getElementById('leadEmail').value.trim();
  const message = document.getElementById('leadMsg').value.trim();
  const refNumber = document.getElementById('careRefNumber')?.value.trim() || '';
  
  if (!name || !email || !message) {
    toast('Please fill in all required fields', 'error');
    return;
  }
  
  const ticketId = 'ticket-' + (settings.care_data.next_ticket_id++);
  const ticket = {
    id: ticketId,
    name,
    email,
    message,
    referenceNumber: refNumber,
    status: 'Open',
    createdAt: new Date().toISOString(),
    adminResponse: null,
    adminNotes: null
  };
  
  const careData = settings.care_data || { tickets: [], next_ticket_id: 1 };
  careData.tickets.push(ticket);
  
  const { error } = await sb.from('settings').upsert({
    id: settingsId || SETTINGS_ID,
    care_data: JSON.stringify(careData)
  });
  
  if (error) {
    toast('Could not submit ticket: ' + error.message, 'error');
    return;
  }
  
  settings.care_data = careData;
  toast('Ticket submitted ✓ - We will get back to you');
  closeModal();
  
  // Refresh ticket list
  renderCareTickets();
}

// Render care tickets for the current user
function renderCareTickets() {
  const careData = settings.care_data || { tickets: [], next_ticket_id: 1 };
  const allTickets = Array.isArray(careData.tickets) ? careData.tickets : [];
  const p = profile || {};
  const tickets = allTickets.filter(t =>
    (p.email && t.email === p.email) || (p.full_name && t.name === p.full_name)
  );
  
  const ticketList = document.getElementById('careTicketList');
  if (!ticketList) return;
  
  if (tickets.length === 0) {
    ticketList.innerHTML = '<p>No support tickets yet.</p>';
    return;
  }
  
  let html = '';
  tickets.forEach(ticket => {
    html += `
      <div class="ticket-item">
        <div>
          <strong>Ticket #${ticket.id}</strong>
          <span style="font-size:0.8em;color:var(--muted);">${ticket.status}</span>
        </div>
        <p>${truncate(ticket.message, 100)}</p>
        ${ticket.adminResponse ? `<p><strong>Admin:</strong> ${truncate(ticket.adminResponse, 150)}</p>` : ''}
        <button class="small-btn" onclick="viewTicket('${ticket.id}')">Details</button>
      </div>`;
  });
  ticketList.innerHTML = html;
}

// View ticket details
window.viewTicket = function(ticketId) {
  const careData = settings.care_data || { tickets: [], next_ticket_id: 1 };
  const ticket = careData.tickets.find(t => t.id === ticketId);
  if (!ticket) return;
  
  const html = `
    <p><strong>Ticket #${ticket.id}</strong></p>
    <p><strong>Name:</strong> ${ticket.name}</p>
    <p><strong>Email:</strong> ${ticket.email}</p>
    <p><strong>Message:</strong> ${ticket.message}</p>
    ${ticket.referenceNumber ? `<p><strong>Conversion Reference:</strong> ${ticket.referenceNumber}</p>` : ''}
    <p><strong>Status:</strong> ${ticket.status}</p>
    ${ticket.adminResponse ? `<p><strong>Admin Response:</strong> ${ticket.adminResponse}</p>` : ''}
    ${ticket.adminNotes ? `<p><strong>Admin Notes:</strong> ${ticket.adminNotes}</p>` : ''}
    <p><strong>Created:</strong> ${new Date(ticket.createdAt).toLocaleString()}</p>
  `;
  setModal('Ticket Details', html);
}

// Admin: Reply to a ticket
window.adminReplyTicket = async function(ticketId, response) {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  const careData = settings.care_data || { tickets: [], next_ticket_id: 1 };
  const ticket = careData.tickets.find(t => t.id === ticketId);
  
  if (!ticket) return;
  
  ticket.adminResponse = response;
  ticket.status = 'In Progress';
  
  const { error } = await sb.from('settings').upsert({
    id: settingsId || SETTINGS_ID,
    care_data: JSON.stringify(careData)
  });
  
  if (error) {
    toast('Could not update ticket: ' + error.message, 'error');
    return;
  }
  
  settings.care_data = careData;
  toast('Reply submitted ✓');
  renderCareTickets();
}

// Admin: Update ticket status
window.adminUpdateTicketStatus = async function(ticketId, newStatus, notes) {
  if (!isAdmin()) { toast('Admin access only', 'error'); return; }
  const careData = settings.care_data || { tickets: [], next_ticket_id: 1 };
  const ticket = careData.tickets.find(t => t.id === ticketId);
  
  if (!ticket) return;
  
  ticket.status = newStatus;
  if (notes) ticket.adminNotes = notes;
  
  const { error } = await sb.from('settings').upsert({
    id: settingsId || SETTINGS_ID,
    care_data: JSON.stringify(careData)
  });
  
  if (error) {
    toast('Could not update ticket: ' + error.message, 'error');
    return;
  }
  
  settings.care_data = careData;
  toast('Ticket status updated ✓');
  renderCareTickets();
}

// Truncate text
function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

window.openModal = function (kind) {
  // Role guards (UI hiding is not enough).
  if ((kind === 'ads' || kind === 'campaigns') && !canUseAdsCampaigns()) {
    toast('Not authorized.', 'error'); return;
  }
  if ((kind === 'ai' || kind === 'social') && !canUseAdminTools()) {
    toast('Not authorized.', 'error'); return;
  }
  switch (kind) {
    case 'catalog': renderCatalog(); break
    case 'info': renderSiteInfo(); break
    case 'care': renderCare(); break
    case 'join': renderJoin(); break
    case 'profile': renderProfile(); break
    case 'ads': renderAds(); break
    case 'campaigns': renderCampaigns(); break
    case 'ai': renderAI(); break
    case 'social': renderSocial(); break
    case 'linklist': openLinkList(); break
    default: renderSiteInfo()
  }
}

window.closeModal = function () {
  document.getElementById('modalOverlay').classList.add('hidden')
}

window.goToDashboard = function () {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
window.openCatalog = function () { openModal('catalog') }
window.openInfo = function () { openModal('info') }
window.openContactCare = function () { openModal('care') }
window.openRecruit = function () { openModal('join') }
window.openAds = function () { if (!canUseAdsCampaigns()) { toast('Not authorized.', 'error'); return; } openModal('ads') }
window.openCampaigns = function () { if (!canUseAdsCampaigns()) { toast('Not authorized.', 'error'); return; } openModal('campaigns') }
window.openAIStudio = function () { if (!canUseAdminTools()) { toast('Not authorized.', 'error'); return; } openModal('ai') }
window.openSocial = function () { if (!canUseAdminTools()) { toast('Not authorized.', 'error'); return; } openModal('social') }

/* Modal dismiss: overlay click + Escape key */
document.addEventListener('click', e => {
  if (e.target && e.target.id === 'modalOverlay') closeModal()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal()
})

/* ===== Init ===== */
document.addEventListener('DOMContentLoaded', async () => {
  applyLang()
  const { data: { session } } = await sb.auth.getSession()
  // If a session exists, onAuthStateChange (INITIAL_SESSION) runs loadProfile(),
  // which verifies the token and clears dead sessions. Only handle the no-session case here.
  if (!session) showLogin()
})
