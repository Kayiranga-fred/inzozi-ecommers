let activityLog = [];

// Enhanced Activity Tracking System
const ActivityTracker = {
  schema: {
    id: () => 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    timestamp: () => new Date().toISOString(),
    page: () => state.currentPage || 'unknown',
    type: '',
    action: '',
    details: {},
    userId: () => state.isLoggedIn ? (state.user?.id || 'user_' + Math.random().toString(36).substr(2,5)) : 'guest_' + Math.random().toString(36).substr(2,5)
  },
  
  init() {
    // Load persisted logs
    const saved = localStorage.getItem('inzozi_activity');
    if (saved) {
      activityLog = JSON.parse(saved);
    }
    // Track initial pageview
    this.track('pageview', 'initial_load', { referrer: document.referrer });
    
    // Global event tracking
    this.setupGlobalTracking();
  },
  
  track(type, action, details = {}) {
    const log = {
      id: this.schema.id(),
      timestamp: this.schema.timestamp(),
      page: this.schema.page(),
      type,
      action,
      details: { ...details, userAgent: navigator.userAgent.slice(0,50) },
      userId: this.schema.userId()
    };
    activityLog.unshift(log); // Newest first
    activityLog.splice(1000); // Keep last 1000 max
    
    // Persist
    localStorage.setItem('inzozi_activity', JSON.stringify(activityLog));
    
    // Auto-update report page
    if (document.getElementById('page-report')?.classList.contains('active')) {
      updateReport();
    }
  },
  
  setupGlobalTracking() {
    // Navigation tracking
    document.addEventListener('click', (e) => {
      if (e.target.closest('nav a')) {
        const page = e.target.dataset.page;
        ActivityTracker.track('navigation', page, { element: 'nav_link' });
      }
    });
    
    // Scroll tracking
    let scrollTracked = false;
    window.addEventListener('scroll', () => {
      if (!scrollTracked && window.scrollY > window.innerHeight * 0.2) {
        ActivityTracker.track('engagement', 'scrolled_20%', {});
        scrollTracked = true;
      }
    });
    
    // Time tracking
    let sessionStart = Date.now();
    window.addEventListener('beforeunload', () => {
      const timeSpent = Math.round((Date.now() - sessionStart) / 1000);
      ActivityTracker.track('session', 'end', { timeSpent });
    });
  },
  
  getStats() {
    const stats = {
      total: activityLog.length,
      byType: {},
      topPages: {},
      today: 0,
      week: 0
    };
    
    const now = new Date();
    const today = now.toDateString();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    activityLog.forEach(log => {
      const logDate = new Date(log.timestamp).toDateString();
      
      // Stats
      stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;
      stats.topPages[log.page] = (stats.topPages[log.page] || 0) + 1;
      
      // Time-based
      if (logDate === today) stats.today++;
      if (new Date(log.timestamp) > weekAgo) stats.week++;
    });
    
    return stats;
  }
};

// Init tracking
// ── STATE 
const state = {
  cart: [],
  currentPage: 'home',
  dashView: 'overview',
  isLoggedIn: false,
  user: null,
  filterCategory: 'all',
  filterPrice: 500000,
  sortBy: 'featured'
};

//  PRODUCTS DATA 
const products = [
  // Photography
  { id:1, name:'Sony Alpha A7 IV', cat:'camera', catLabel:'Cameras', emoji:'📷', price:1890000, oldPrice:2100000, desc:'Full-frame mirrorless with 33MP sensor. Perfect for portraits & events.', badge:'hot', rating:4.8, reviews:124, brand:'Sony', inStock:8 },
  { id:2, name:'Canon EOS R6 Mark II', cat:'camera', catLabel:'Cameras', emoji:'📸', price:2350000, oldPrice:null, desc:'Advanced autofocus, 40fps burst. The ultimate action camera.', badge:'new', rating:4.9, reviews:89, brand:'Canon', inStock:5 },
  { id:3, name:'Nikon Z9 Pro', cat:'camera', catLabel:'Cameras', emoji:'🎞️', price:3200000, oldPrice:3500000, desc:'Professional flagship mirrorless. 45.7MP, 8K video.', badge:'sale', rating:4.7, reviews:56, brand:'Nikon', inStock:3 },
  { id:4, name:'DJI Ronin 4D Cinema', cat:'video', catLabel:'Video', emoji:'🎬', price:4500000, oldPrice:null, desc:'Professional cinema camera with built-in 4-axis stabilization.', badge:'new', rating:4.9, reviews:34, brand:'DJI', inStock:2 },
  { id:5, name:'Sigma 85mm f/1.4 Art', cat:'lens', catLabel:'Lenses', emoji:'🔭', price:650000, oldPrice:720000, desc:'Stunning bokeh & sharpness. Portrait photographers dream lens.', badge:null, rating:4.8, reviews:201, brand:'Sigma', inStock:12 },
  { id:6, name:'Sony 24-70mm GM II', cat:'lens', catLabel:'Lenses', emoji:'🎯', price:890000, oldPrice:null, desc:'G Master standard zoom. Unmatched across all apertures.', badge:null, rating:4.9, reviews:178, brand:'Sony', inStock:7 },
  { id:7, name:'DJI Mini 4 Pro', cat:'drone', catLabel:'Drones', emoji:'🚁', price:1100000, oldPrice:1200000, desc:'Omnidirectional obstacle sensing. 4K/60fps drone under 249g.', badge:'hot', rating:4.7, reviews:312, brand:'DJI', inStock:15 },
  { id:8, name:'Godox AD400 Pro Flash', cat:'lighting', catLabel:'Lighting', emoji:'💡', price:480000, oldPrice:null, desc:'400W portable monolight. 0.01-1 sec recycle time.', badge:null, rating:4.6, reviews:143, brand:'Godox', inStock:20 },
  // IT Tools
  { id:9, name:'MacBook Pro M3 Max', cat:'laptop', catLabel:'Laptops', emoji:'💻', price:4200000, oldPrice:4600000, desc:'18-core GPU, 128GB RAM option. Unmatched pro performance.', badge:'hot', rating:4.9, reviews:445, brand:'Apple', inStock:6 },
  { id:10, name:'Dell XPS 15 2024', cat:'laptop', catLabel:'Laptops', emoji:'🖥️', price:2800000, oldPrice:null, desc:'OLED 3.5K display, RTX 4070. Creator & developer powerhouse.', badge:'new', rating:4.7, reviews:234, brand:'Dell', inStock:9 },
  { id:11, name:'Samsung T9 SSD 4TB', cat:'storage', catLabel:'Storage', emoji:'💾', price:185000, oldPrice:210000, desc:'2000MB/s transfer. Ruggedized portable SSD.', badge:'sale', rating:4.8, reviews:567, brand:'Samsung', inStock:30 },
  { id:12, name:'Logitech MX Keys S', cat:'accessories', catLabel:'Accessories', emoji:'⌨️', price:65000, oldPrice:null, desc:'Smart illuminated keyboard with flow multi-device.', badge:null, rating:4.6, reviews:389, brand:'Logitech', inStock:25 },
];

// ── SERVICES DATA 
const services = [
  { id:1, name:'Photography Session', emoji:'📸', tag:'Photography', price:'From RWF 80,000', desc:'Professional studio & outdoor photo sessions. Portraits, events, weddings, products.', features:['1-3 hour session','Edited digital files','Print-ready exports','Online gallery'] },
  { id:2, name:'Videography Package', emoji:'🎬', tag:'Videography', price:'From RWF 150,000', desc:'Full video production service. Corporate films, events, music videos, documentaries.', features:['4K recording','Drone footage add-on','Color grading','Soundtrack licensing'] },
  { id:3, name:'Live Streaming Setup', emoji:'📡', tag:'Live Stream', price:'From RWF 60,000', desc:'Complete live streaming for events, conferences, and online broadcasts.', features:['Multi-camera setup','Real-time graphics','Platform distribution','Recording archive'] },
  { id:4, name:'Equipment Rental', emoji:'🎒', tag:'Rental', price:'From RWF 30,000/day', desc:'Rent professional cameras, lenses, lights, and audio gear by the day or week.', features:['Daily & weekly rates','Delivery available','Insurance included','Technical support'] },
  { id:5, name:'IT Support & Setup', emoji:'💻', tag:'IT Services', price:'From RWF 25,000', desc:'Computer setup, network configuration, software installation, and troubleshooting.', features:['On-site & remote','Same-day response','Network setup','Data recovery'] },
  { id:6, name:'Digital Marketing', emoji:'📱', tag:'Marketing', price:'From RWF 50,000/mo', desc:'Social media management, content creation, and digital advertising campaigns.', features:['Content strategy','Photo & video content','Ad management','Monthly reports'] },
];

// ── IREMBO SERVICES 
const iremboServices = [
  { name:'Birth Certificate', emoji:'📋', desc:'Apply for birth registration and certified copies', url:'https://irembo.gov.rw' },
  { name:'National ID Renewal', emoji:'🪪', desc:'Renew or replace your national identity card', url:'https://irembo.gov.rw' },
  { name:'Passport Application', emoji:'🛂', desc:'Apply for new passport or renew existing one', url:'https://irembo.gov.rw' },
  { name:'Business Registration', emoji:'🏢', desc:'Register your company with RDB', url:'https://irembo.gov.rw' },
  { name:'Driving License', emoji:'🚗', desc:'Apply for or renew your driving license', url:'https://irembo.gov.rw' },
  { name:'Land Certificate', emoji:'🏡', desc:'Land registration and title deeds services', url:'https://irembo.gov.rw' },
  { name:'Police Clearance', emoji:'🔒', desc:'Request criminal background clearance certificate', url:'https://irembo.gov.rw' },
  { name:'TIN Registration', emoji:'🧾', desc:'Tax Identification Number for individuals & businesses', url:'https://irembo.gov.rw' },
  { name:'Court Summons', emoji:'⚖️', desc:'Track court cases and receive summons online', url:'https://irembo.gov.rw' },
  { name:'Marriage Certificate', emoji:'💍', desc:'Civil marriage registration and certificate issuance', url:'https://irembo.gov.rw' },
  { name:'Student Visa', emoji:'✈️', desc:'Apply for study permits and visas', url:'https://irembo.gov.rw' },
  { name:'Property Transfer', emoji:'📝', desc:'Transfer land and property ownership', url:'https://irembo.gov.rw' },
];

// ── RENDER HELPERS ──────────────────────────────────────
function productCard(p) {
  const priceStr = p.price.toLocaleString();
  const oldPriceStr = p.oldPrice ? `<del>RWF ${p.oldPrice.toLocaleString()}</del> ` : '';
  const badgeHtml = p.badge ? `<div class="product-badge badge-${p.badge}">${p.badge}</div>` : '';
  return `
    <div class="product-card" onclick="openProductDetail(${p.id})">
      <div class="product-img">
        ${badgeHtml}
        ${p.emoji}
        <div class="product-actions">
          <button class="prod-action-btn" onclick="event.stopPropagation();addToCart(${p.id})" title="Add to cart">🛒</button>
          <button class="prod-action-btn" onclick="event.stopPropagation();showToast('Added to wishlist','❤️')" title="Wishlist">♡</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-cat">${p.catLabel}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <div>
            <div class="product-price">${oldPriceStr}RWF ${priceStr}</div>
            <div class="rating"><span class="stars">★★★★★</span> ${p.rating} (${p.reviews})</div>
          </div>
          <button class="btn-cart" onclick="event.stopPropagation();addToCart(${p.id})">🛒</button>
        </div>
      </div>
    </div>`;
}

// ── PAGE NAVIGATION ─────────────────────────────────────
function navigateTo(page) {
  closeMenu();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('[data-page]').forEach(a => a.classList.remove('active'));
  document.getElementById('dashboard-layout').classList.remove('active');

  const el = document.getElementById('page-' + page);
  if (el) { el.classList.add('active'); state.currentPage = page; }

  updateActiveLinks(page);
  updateNavigationMode(page);

  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderPage(page);
}

function renderPage(page) {
  if (page === 'shop') renderShop();
  if (page === 'services') renderServices();
  if (page === 'irembo') renderIrembo();
  if (page === 'report') {
    const reportBox = document.getElementById("report-logs");
    if (reportBox) {
      reportBox.innerHTML = "";
      updateReport();
    }
  }
}

function toggleMenu() {
  const button = document.getElementById('hamburgerToggle');
  const opened = document.body.classList.toggle('sidebar-open');
  button.classList.toggle('open', opened);
}

function closeMenu() {
  document.body.classList.remove('sidebar-open');
  document.getElementById('hamburgerToggle').classList.remove('open');
}

function updateActiveLinks(page) {
  document.querySelectorAll('[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
}

function updateNavigationMode(page) {
  document.body.classList.toggle('page-home-active', page === 'home');
}

// Set initial navigation mode on page load
window.addEventListener('DOMContentLoaded', () => {
  updateActiveLinks(state.currentPage || 'home');
  updateNavigationMode(state.currentPage || 'home');
});

// ── HOME PAGE ───────────────────────────────────────────
function renderHomeFeatured() {
  const el = document.getElementById('home-products');
  if (!el) return;
  const featured = products.filter(p => p.badge === 'hot' || p.badge === 'new').slice(0, 4);
  el.innerHTML = featured.map(productCard).join('');
}

// ── SHOP PAGE ───────────────────────────────────────────
function renderShop() {
  const el = document.getElementById('shop-products-grid');
  if (!el) return;
  let filtered = [...products];
  if (state.filterCategory !== 'all') filtered = filtered.filter(p => p.cat === state.filterCategory || p.catLabel.toLowerCase().includes(state.filterCategory));
  filtered = filtered.filter(p => p.price <= state.filterPrice);
  if (state.sortBy === 'price-asc') filtered.sort((a,b) => a.price - b.price);
  if (state.sortBy === 'price-desc') filtered.sort((a,b) => b.price - a.price);
  if (state.sortBy === 'rating') filtered.sort((a,b) => b.rating - a.rating);
  el.innerHTML = filtered.length ? filtered.map(productCard).join('') : '<p style="color:var(--text3);grid-column:1/-1;text-align:center;padding:60px 0">No products match your filters.</p>';
  const cnt = document.getElementById('shop-count');
  if (cnt) cnt.textContent = filtered.length;
}

// ── PRODUCT DETAIL ──────────────────────────────────────
function openProductDetail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const el = document.getElementById('page-product');
  const oldPriceStr = p.oldPrice ? ` <del>RWF ${p.oldPrice.toLocaleString()}</del>` : '';
  el.innerHTML = `
    <div class="product-detail">
      <p class="breadcrumb" style="margin-bottom:32px">
        <a href="#" onclick="navigateTo('shop')" style="color:var(--text3);text-decoration:none">Shop</a>
        <span> / </span> <span>${p.catLabel}</span> <span> / </span> <span>${p.name}</span>
      </p>
      <div class="product-detail-grid">
        <div class="product-gallery">
          <div class="main-img">${p.emoji}</div>
          <div class="thumb-strip">
            ${[p.emoji, '📦', '🔍', '⚙️'].map((e,i) => `<div class="thumb ${i===0?'active':''}">${e}</div>`).join('')}
          </div>
        </div>
        <div class="product-detail-info">
          <div class="pd-cat">${p.catLabel} · ${p.brand}</div>
          <h1 class="pd-name">${p.name}</h1>
          <div class="pd-rating">
            <span style="color:#f59e0b">★★★★★</span>
            <span style="font-family:var(--font-display);font-weight:700;font-size:0.9rem">${p.rating}</span>
            <span style="color:var(--text3);font-size:0.82rem">(${p.reviews} reviews)</span>
            <span style="color:var(--accent);font-size:0.82rem;margin-left:8px">${p.inStock} in stock</span>
          </div>
          <div class="pd-price-area">
            <span class="pd-price">RWF ${p.price.toLocaleString()}${oldPriceStr}</span>
          </div>
          <p class="pd-desc">${p.desc} Premium quality from ${p.brand}, backed by our 12-month warranty and dedicated support.</p>
          <div class="pd-options">
            <div class="pd-option-title">Warranty</div>
            <div class="option-chips">
              <div class="chip active">12 months</div>
              <div class="chip">24 months +RWF 50,000</div>
            </div>
          </div>
          <div class="qty-selector">
            <span class="qty-label">Qty</span>
            <div class="qty-controls">
              <button class="qty-btn" onclick="changeQty(-1)">−</button>
              <span class="qty-val" id="qty-val">1</span>
              <button class="qty-btn" onclick="changeQty(1)">+</button>
            </div>
          </div>
          <div class="pd-actions">
            <button class="btn-primary" onclick="addToCart(${p.id});showCart()">🛒 Add to Cart</button>
            <button class="btn-secondary" onclick="showToast('Added to wishlist','❤️')">♡ Wishlist</button>
          </div>
          <div class="pd-features">
            <div class="pd-feature"><span>🚚</span> Free delivery in Kigali</div>
            <div class="pd-feature"><span>🔄</span> 7-day returns</div>
            <div class="pd-feature"><span>🛡️</span> Genuine product</div>
            <div class="pd-feature"><span>📞</span> Expert support</div>
          </div>
        </div>
      </div>
    </div>`;
  navigateTo('product');
}

let qty = 1;
function changeQty(delta) {
  qty = Math.max(1, Math.min(10, qty + delta));
  const el = document.getElementById('qty-val');
  if (el) el.textContent = qty;
}

// ── SERVICES PAGE 
function renderServices() {
  const el = document.getElementById('services-grid');
  if (!el) return;
  el.innerHTML = services.map(s => `
    <div class="service-big-card">
      <div class="sbc-img">${s.emoji}</div>
      <div class="sbc-body">
        <div class="sbc-tag">${s.tag}</div>
        <h3 class="sbc-name">${s.name}</h3>
        <p class="sbc-desc">${s.desc}</p>
        <div class="sbc-price">${s.price}</div>
        <ul style="list-style:none;margin-bottom:20px">
          ${s.features.map(f => `<li style="font-size:0.82rem;color:var(--text2);padding:4px 0;display:flex;align-items:center;gap:8px"><span style="color:var(--accent)">✓</span> ${f}</li>`).join('')}
        </ul>
        <button class="btn-primary" onclick="navigateTo('contact')">Book Now →</button>
      </div>
    </div>`).join('');
}

// ── IREMBO PAGE ─────────────────────────────────────────
function renderIrembo() {
  const el = document.getElementById('irembo-grid');
  if (!el) return;
  el.innerHTML = iremboServices.map(s => `
    <a class="irembo-service-card" href="${s.url}" target="_blank" rel="noopener">
      <div class="isc-icon">${s.emoji}</div>
      <div class="isc-name">${s.name}</div>
      <div class="isc-desc">${s.desc}</div>
      <div class="isc-arrow">→</div>
    </a>`).join('');
}

// ── CART ────────────────────────────────────────────────
function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = state.cart.find(x => x.id === id);
  if (existing) existing.qty++;
  else state.cart.push({ ...p, qty: 1 });
  updateCartUI();
  showToast(`${p.name} added to cart`, '🛒');
  activityLog.push({
    type: "cart",
    message: `${p.name} added to cart`,
    time: new Date().toLocaleString()
  });
  updateReport();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(x => x.id !== id);
  updateCartUI();
}

function updateCartUI() {
  const total = state.cart.reduce((s,i) => s + i.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(b => b.textContent = total);
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total-val');
  if (itemsEl) {
    itemsEl.innerHTML = state.cart.length ? state.cart.map(i => `
      <div class="cart-item">
        <div class="cart-item-img">${i.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${i.name}</div>
          <div class="cart-item-price">RWF ${(i.price * i.qty).toLocaleString()} ${i.qty > 1 ? `<span style="color:var(--text3)">(×${i.qty})</span>` : ''}</div>
        </div>
        <div class="cart-item-remove" onclick="removeFromCart(${i.id})">✕</div>
      </div>`).join('') :
      '<p style="text-align:center;color:var(--text3);padding:40px 0;font-size:0.9rem">Your cart is empty</p>';
  }
  if (totalEl) {
    const sum = state.cart.reduce((s,i) => s + i.price * i.qty, 0);
    totalEl.textContent = 'RWF ' + sum.toLocaleString();
  }
}

function showCart() {
  document.getElementById('cart-sidebar').classList.add('open');
}
function hideCart() {
  document.getElementById('cart-sidebar').classList.remove('open');
}

// ── AUTH MODAL ──────────────────────────────────────────
function showAuth() {
  document.getElementById('auth-modal').classList.add('open');
}
function hideAuth() {
  document.getElementById('auth-modal').classList.remove('open');
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  document.querySelector(`.auth-tab[data-tab="${tab}"]`).classList.add('active');
  document.getElementById(`form-${tab}`).classList.add('active');
}

function handleLogin(e) {
  e.preventDefault();
  state.isLoggedIn = true;
  state.user = { name: 'Admin', role: 'Store Manager', initials: 'AD' };
  hideAuth();
  showToast('Welcome back, Admin!', '👋');
  document.getElementById('btn-login').textContent = 'Dashboard';
  document.getElementById('btn-login').onclick = openDashboard;
}

function handleRegister(e) {
  e.preventDefault();
  showToast('Account created! Please log in.', '✅');
  switchAuthTab('login');
}

// ── DASHBOARD ───────────────────────────────────────────
function openDashboard() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('dashboard-layout').classList.add('active');
  renderDashboard();
}

function closeDashboard() {
  document.getElementById('dashboard-layout').classList.remove('active');
  navigateTo('home');
}

function renderDashboard() {
  renderDashKPIs();
  renderDashChart();
  renderDashOrders();
  renderDashInventory();
  renderDashProducts();
}

function renderDashKPIs() {
  const kpis = [
    { label:'Total Revenue', value:'RWF 47.2M', change:'+18.5%', up:true, icon:'💰' },
    { label:'Orders This Month', value:'284', change:'+12.3%', up:true, icon:'📦' },
    { label:'Active Products', value:products.length, change:'+4', up:true, icon:'🏷️' },
    { label:'Avg. Order Value', value:'RWF 166K', change:'-3.2%', up:false, icon:'📊' },
  ];
  const el = document.getElementById('kpi-grid');
  if (!el) return;
  el.innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <div class="kpi-icon">${k.icon}</div>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value">${k.value}</div>
      <div class="kpi-change ${k.up ? 'up':'down'}">${k.up ? '↑':'↓'} ${k.change} vs last month</div>
    </div>`).join('');
}

function renderDashChart() {
  const el = document.getElementById('revenue-chart');
  if (!el) return;
  const data = [
    {m:'Jan', v:62}, {m:'Feb', v:78}, {m:'Mar', v:55}, {m:'Apr', v:91},
    {m:'May', v:84}, {m:'Jun', v:70}, {m:'Jul', v:95}, {m:'Aug', v:88},
    {m:'Sep', v:72}, {m:'Oct', v:100}, {m:'Nov', v:86}, {m:'Dec', v:90}
  ];
  const max = Math.max(...data.map(d => d.v));
  el.innerHTML = data.map((d,i) => `
    <div class="bar-wrap">
      <div class="bar ${i===9?'accent-bar':''}" style="height:${(d.v/max)*100}%" data-val="${d.v}M"></div>
      <div class="bar-label">${d.m}</div>
    </div>`).join('');
}

function renderDashOrders() {
  const el = document.getElementById('orders-tbody');
  if (!el) return;
  const orders = [
    { id:'#INZ-1042', customer:'Kalisa Jean', product:'Sony Alpha A7 IV', amount:'RWF 1,890,000', status:'completed', date:'14 Apr 2025' },
    { id:'#INZ-1041', customer:'Uwimana Grace', product:'DJI Mini 4 Pro', amount:'RWF 1,100,000', status:'processing', date:'13 Apr 2025' },
    { id:'#INZ-1040', customer:'Nkusi Patrick', product:'MacBook Pro M3', amount:'RWF 4,200,000', status:'pending', date:'13 Apr 2025' },
    { id:'#INZ-1039', customer:'Mukamana Diane', product:'Sigma 85mm f/1.4', amount:'RWF 650,000', status:'completed', date:'12 Apr 2025' },
    { id:'#INZ-1038', customer:'Habimana Eric', product:'Godox AD400 Pro', amount:'RWF 480,000', status:'cancelled', date:'11 Apr 2025' },
    { id:'#INZ-1037', customer:'Ingabire Alice', product:'Samsung T9 SSD', amount:'RWF 185,000', status:'completed', date:'11 Apr 2025' },
  ];
  el.innerHTML = orders.map(o => `
    <tr>
      <td style="font-family:var(--font-display);font-weight:700;color:var(--accent)">${o.id}</td>
      <td>${o.customer}</td>
      <td style="color:var(--text2)">${o.product}</td>
      <td style="font-family:var(--font-display);font-weight:700">${o.amount}</td>
      <td><span class="status-badge status-${o.status}">${o.status}</span></td>
      <td style="color:var(--text3)">${o.date}</td>
    </tr>`).join('');
}

function renderDashInventory() {
  const el = document.getElementById('inventory-list');
  if (!el) return;
  const sorted = [...products].sort((a,b) => a.inStock - b.inStock).slice(0,6);
  const maxStock = 30;
  el.innerHTML = sorted.map(p => {
    const pct = (p.inStock / maxStock) * 100;
    const cls = pct < 20 ? 'low' : pct < 50 ? 'med' : '';
    return `<div class="inv-item">
      <div class="inv-name">${p.name}</div>
      <div class="inv-bar-wrap"><div class="inv-bar ${cls}" style="width:${pct}%"></div></div>
      <div class="inv-count" style="color:${cls==='low'?'#ef4444':cls==='med'?'var(--accent2)':'var(--text3)'}">${p.inStock}</div>
    </div>`;
  }).join('');
}

function renderDashProducts() {
  const el = document.getElementById('dash-products-list');
  if (!el) return;
  el.innerHTML = products.slice(0,5).map(p => `
    <div class="mini-product">
      <div class="mini-prod-img">${p.emoji}</div>
      <div>
        <div class="mini-prod-name">${p.name}</div>
        <div class="mini-prod-cat">${p.catLabel}</div>
      </div>
      <div class="mini-prod-price">RWF ${(p.price/1000).toFixed(0)}K</div>
    </div>`).join('');
}

// ── TOAST ────────────────────────────────────────────────
function showToast(msg, icon = '✅') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast success';
  toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; toast.style.transition = 'all 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ── FILTER / SORT ────────────────────────────────────────
function toggleFilter(el, cat) {
  document.querySelectorAll('.filter-option').forEach(x => x.classList.remove('checked'));
  el.classList.add('checked');
  state.filterCategory = cat;
  renderShop();
}

function updatePriceFilter(val) {
  state.filterPrice = parseInt(val);
  const label = document.getElementById('price-max-label');
  if (label) label.textContent = 'RWF ' + parseInt(val).toLocaleString();
  renderShop();
}

function updateSort(val) {
  state.sortBy = val;
  renderShop();
}

// ── CONTACT FORM ─────────────────────────────────────────
function submitContact(e) {
  e.preventDefault();
  showToast('Message sent! We\'ll respond within 24 hours.', '📩');
  e.target.reset();
}

// ── REPORT PAGE ─────────────────────────────────────────
function updateReport() {
  const reportBox = document.getElementById('report-logs');
  if (!reportBox) return;
  
  const stats = ActivityTracker.getStats();
  let html = '<div style="padding:16px">';
  
  if (activityLog.length === 0) {
    html += '<p style="color:var(--text3);text-align:center;padding:40px 0">No activity recorded yet. Start using the website to see logs here.</p>';
  } else {
    // Display recent logs
    html += '<table style="width:100%;font-size:0.85rem;border-collapse:collapse">';
    html += '<thead style="border-bottom:2px solid var(--border,#e5e7eb)">';
    html += '<tr><th style="padding:8px;text-align:left">Time</th><th style="padding:8px;text-align:left">Type</th><th style="padding:8px;text-align:left">Action</th><th style="padding:8px;text-align:left">Page</th></tr>';
    html += '</thead><tbody>';
    
    // Show last 20 logs
    activityLog.slice(0, 20).forEach(log => {
      const time = new Date(log.timestamp).toLocaleTimeString();
      html += `<tr style="border-bottom:1px solid var(--border,#e5e7eb)">
        <td style="padding:8px">${time}</td>
        <td style="padding:8px"><span style="background:var(--accent2,#f59e0b);color:white;padding:2px 6px;border-radius:4px;font-weight:600">${log.type}</span></td>
        <td style="padding:8px">${log.action}</td>
        <td style="padding:8px;color:var(--text3)">${log.page}</td>
      </tr>`;
    });
    
    html += '</tbody></table>';
    
    // Stats
    html += '<div style="margin-top:20px;padding-top:20px;border-top:1px solid var(--border,#e5e7eb)">';
    html += `<p style="margin:4px 0"><strong>Total Events:</strong> ${stats.total}</p>`;
    html += `<p style="margin:4px 0"><strong>Today:</strong> ${stats.today}</p>`;
    html += `<p style="margin:4px 0"><strong>This Week:</strong> ${stats.week}</p>`;
    html += '</div>';
  }
  
  html += '</div>';
  reportBox.innerHTML = html;
}

// ── INIT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  ActivityTracker.init();
  navigateTo('home');
  renderHomeFeatured();
  updateCartUI();
});

