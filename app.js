/* ============================================================
   Worldwide Loan & Marketing Hub — Supabase + Netlify
   Link-promotion features: promo banner, follow links, product promo URLs
   5-language translator, visitor/marketer/admin gating,
   no business data in localStorage.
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
let currentLang = localStorage.getItem('wmh_lang') || 'en'
let profile = null
let products = []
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
    saveSettings: "💾 Save Settings"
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
    saveSettings: "💾 บันทึกการตั้งค่า"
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
    saveSettings: "💾 Lưu cài đặt"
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
    saveSettings: "💾 Simpan Tetapan"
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
    saveSettings: "💾 Simpan Pengaturan"
  }
}

function t(key) {
  return (langData[currentLang] && langData[currentLang][key]) || (langData.en[key]) || key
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
  document.getElementById('brandTag').textContent = t('brandTag')
  langSelect.value = currentLang
}

function setLang(code) {
  currentLang = code
  localStorage.setItem('wmh_lang', code)
  applyLang()
}

/* ===== Auth views ===== */
function showLogin() {
  viewLogin.classList.remove('hidden')
  viewDash.classList.add('hidden')
  bottomNav.classList.add('hidden')
}

function showDash() {
  viewLogin.classList.add('hidden')
  viewDash.classList.remove('hidden')
  bottomNav.classList.remove('hidden')
}

/* ===== Profile / role ===== */
async function loadProfile() {
  let role = 'visitor', name = 'User', email = ''
  const { data: { user } } = await sb.auth.getUser()
  if (user) {
    email = user.email || ''
    name = (user.user_metadata && user.user_metadata.full_name) || user.email.split('@')[0] || 'User'
    const { data: prof } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle()
    if (prof) {
      profile = prof
      role = prof.role || 'visitor'
      name = prof.full_name || name
    } else {
      profile = { id: user.id, role, full_name: name, email }
    }
  }
  dashUser.textContent = name

  if (role === 'marketer' || role === 'admin') {
    staffTools.classList.remove('hidden')
  } else {
    staffTools.classList.add('hidden')
    adminPanel.classList.add('hidden')
  }
  await loadStats()
  await loadSettings()
  await loadProducts()
  await loadPromoBanner()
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
  const { data } = await sb.from('settings').select('*').maybeSingle()
  if (data) settings = data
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
  const { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false })
  if (!error && data) {
    products = data
    renderProductList()
  }
}

function renderProductList() {
  productEditList.innerHTML = ''
  products.forEach(p => {
    const row = document.createElement('div')
    row.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:8px'
    row.innerHTML = `
      <input type="text" value="${p.name || ''}" placeholder="Product name" style="flex:1;padding:8px;border-radius:8px;border:1px solid var(--border);background:#081522;color:var(--text);font-size:12px">
      <input type="text" value="${p.promo_url || ''}" placeholder="Promo URL" style="flex:1.5;padding:8px;border-radius:8px;border:1px solid var(--border);background:#081522;color:var(--text);font-size:12px">
      <button onclick="deleteProduct('${p.id}')" style="padding:6px;border-radius:6px;border:none;background:var(--danger);color:#fff;cursor:pointer;font-size:11px">×</button>
    `
    productEditList.appendChild(row)
  })
  if (products.length === 0) {
    productEditList.innerHTML = '<div style="font-size:11px;color:var(--muted);padding:8px">No products yet.</div>'
  }
}

window.addProductRow = function () {
  products.push({ id: 'new-' + Date.now(), name: '', promo_url: '' })
  renderProductList()
}

window.deleteProduct = async function (id) {
  if (id.startsWith('new-')) {
    products = products.filter(p => p.id !== id)
    renderProductList()
    return
  }
  if (!confirm('Delete this product?')) return
  const { error } = await sb.from('products').delete().eq('id', id)
  if (error) { alert(error.message); return }
  products = products.filter(p => p.id !== id)
  renderProductList()
  await loadStats()
}

async function saveSettings() {
  const updates = {
    tagline: document.getElementById('editTagline').value,
    ann_title: document.getElementById('editAnnTitle').value,
    ann_desc: document.getElementById('editAnnDesc').value,
    disclaimer: document.getElementById('editDisclaimer').value,
    telegram: document.getElementById('editTg').value,
    whatsapp: document.getElementById('editWa').value,
    share_link: document.getElementById('editShare').value,
    promo_banner_text: document.getElementById('editPromoText').value,
    promo_banner_url: document.getElementById('editPromoUrl').value,
  }
  const { error } = await sb.from('settings').upsert(updates)
  if (error) { alert(error.message); return }
  settings = updates
  document.getElementById('brandTag').textContent = updates.tagline

  // Save products (insert new, update existing)
  for (const p of products) {
    if (p.id.startsWith('new-')) {
      await sb.from('products').insert({ name: p.name, promo_url: p.promo_url })
    } else {
      await sb.from('products').update({ name: p.name, promo_url: p.promo_url }).eq('id', p.id)
    }
  }

  await loadPromoBanner()
  alert('Settings saved')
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
  subEl.textContent = settings.promo_banner_url || ''
  banner.classList.remove('hidden')
}

window.openPromoBanner = function () {
  if (settings.promo_banner_url) {
    window.open(settings.promo_banner_url, '_blank')
  }
}

window.openPromoLink = function (type) {
  const url = settings[type]
  if (url) window.open(url, '_blank')
}

window.openLinkList = function () {
  const links = [
    { label: t('followTg'), url: settings.telegram, icon: '✈' },
    { label: t('followWa'), url: settings.whatsapp, icon: '💬' },
    { label: t('followShare'), url: settings.share_link, icon: '🔗' }
  ].filter(l => l.url)

  let html = '<p style="margin-bottom:10px">Tap a link to open:</p>'
  links.forEach(l => {
    html += `<div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border);border-radius:12px;margin-bottom:8px;background:#0b1929">
      <div style="font-size:18px">${l.icon}</div>
      <div style="flex:1"><div style="font-weight:700;color:var(--text)">${l.label}</div><div style="font-size:11px;color:var(--muted);word-break:break-all">${l.url}</div></div>
      <button onclick="window.open('${l.url}','_blank')" style="padding:6px 12px;border-radius:8px;border:none;background:var(--accent);color:#04131c;font-weight:800;cursor:pointer;font-size:11px">Open</button>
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
  const email = document.getElementById('loginEmail').value
  const pw = document.getElementById('pw').value
  const { error } = await sb.auth.signInWithPassword({ email, password: pw })
  if (error) { alert(error.message); return }
}

window.handleRegister = async function (e) {
  e.preventDefault()
  const email = document.getElementById('loginEmail').value
  const pw = document.getElementById('pw').value
  const { error } = await sb.auth.signUp({ email, password: pw })
  if (error) { alert(error.message); return }
  alert('Account created. Please check your email to confirm, then sign in.')
}

window.togglePw = function () {
  const inp = document.getElementById('pw')
  const btn = document.querySelector('.toggle')
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈' }
  else { inp.type = 'password'; btn.textContent = '👁' }
}

sb.auth.onAuthStateChange(async (event, session) => {
  if (session) {
    await loadProfile()
    showDash()
  } else {
    showLogin()
  }
})

/* ===== Dashboard actions ===== */
window.toggleAdmin = function () {
  adminPanel.classList.toggle('hidden')
}

window.openProfile = function () {
  openModal('profile')
}

window.openModal = function (kind) {
  const overlay = document.getElementById('modalOverlay')
  const body = document.getElementById('modalBody')
  const title = document.getElementById('modalTitle')
  overlay.classList.remove('hidden')
  const maps = {
    catalog: [t('catalog'), '<p>Product catalog coming soon.</p>'],
    info: [t('info'), '<p>Worldwide Loan and Marketing Hub — marketing and education platform.</p>'],
    care: [t('care'), '<p>Customer care: support@example.com</p>'],
    join: [t('join'), '<p>Join the team — applications coming soon.</p>'],
    profile: ['Profile', `<p><strong>Email:</strong> ${profile ? profile.email : ''}</p><p><strong>Role:</strong> ${profile ? profile.role : 'visitor'}</p>`],
    ads: [t('ads'), '<p>Ads manager coming soon.</p>'],
    campaigns: [t('campaigns'), '<p>Campaign builder coming soon.</p>'],
    ai: [t('ai'), '<p>AI Studio is locked for visitors.</p>'],
    social: [t('social'), '<p>Social Connect is locked for visitors.</p>'],
    linklist: [t('followAll'), '']
  }
  const m = maps[kind] || maps.info
  title.textContent = m[0]
  if (kind === 'linklist') {
    openLinkList()
    overlay.classList.add('hidden')
    return
  }
  body.innerHTML = m[1]
}

window.closeModal = function () {
  document.getElementById('modalOverlay').classList.add('hidden')
}

window.goToDashboard = function () { /* already on dashboard */ }
window.openCatalog = function () { openModal('catalog') }
window.openInfo = function () { openModal('info') }
window.openContactCare = function () { openModal('care') }
window.openRecruit = function () { openModal('join') }
window.openAds = function () { openModal('ads') }
window.openCampaigns = function () { openModal('campaigns') }
window.openAIStudio = function () { openModal('ai') }
window.openSocial = function () { openModal('social') }

/* ===== Init ===== */
document.addEventListener('DOMContentLoaded', async () => {
  applyLang()
  const { data: { session } } = await sb.auth.getSession()
  if (session) { await loadProfile(); showDash() }
  else { showLogin() }
})
