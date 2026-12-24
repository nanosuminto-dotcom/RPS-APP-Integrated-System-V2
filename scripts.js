const DB_URL = 'https://btumflgeykoxjyukdhia.supabase.co';
const DB_KEY = 'sb_publishable_8mkoROjVmAN00-NldBmmiQ_pjRjTPVq';
const ONLINE_TABLE_CANDIDATES = ['Data_Online', 'Data_Onlie'];

    let dbClient;
    let session = null;
    let currentData = null;
    let rawOn = [];
    let targetOn = 0;

    // Helper Format Angka & Teks
    const fmt = (v) => (v || 0).toLocaleString('id-ID');

    // Helper Format Angka & Teks
    const kFmt = (v) => { if (v === 0) return '-'; if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M'; if (v >= 1000) return (v / 1000).toFixed(0) + 'K'; return v; };

    try {
      dbClient = window.supabase.createClient(DB_URL, DB_KEY);
    } catch (err) {
      console.error("Gagal menginisialisasi Supabase:", err);
    }

    function setAuthScreen(mode) {
      const loginPage = document.getElementById('loginPage');
      const mainArea = document.getElementById('mainArea');
      if (!loginPage || !mainArea) return;

      const showLogin = mode === 'login';
      loginPage.style.display = showLogin ? 'flex' : 'none';
      mainArea.style.display = showLogin ? 'none' : 'flex';
    }

    window.addEventListener('DOMContentLoaded', () => {
      setupYearSelector();
      bindThousandInput('#posX');
      bindThousandInput('#fPosX');
      bindThousandInput('#grab');
      bindThousandInput('#fGrab');
      bindThousandInput('#shopee');
      bindThousandInput('#fShopee');
      bindThousandInput('#tiktok');
      bindThousandInput('#fTiktok');
      bindThousandInput('#web');
      bindThousandInput('#fWeb');

      const savedSession = localStorage.getItem('mr_v20_session');
      setAuthScreen('login');

      const salesDateInput = document.getElementById('inDate');
      if (salesDateInput) {
        salesDateInput.addEventListener('change', () => {
          if (typeof updateStatusTombolRPS === 'function') updateStatusTombolRPS(salesDateInput.value);
        });
      }

      if (!savedSession) {
        document.body.classList.add('app-ready');
        return;
      }

      try {
        const parsed = JSON.parse(savedSession);
        if (!parsed || (!parsed.Username && !parsed.username)) {
          throw new Error('session tidak valid');
        }

        session = parsed;
        localStorage.setItem('currentUser', JSON.stringify(parsed));
        activateMainApp(session);
      } catch (e) {
        console.error('Gagal memparsing sesi:', e);
        localStorage.removeItem('mr_v20_session');
        localStorage.removeItem('currentUser');
        session = null;
        setAuthScreen('login');
      }

      document.body.classList.add('app-ready');
    });

    function setupYearSelector() { 
      const s = document.getElementById('matrixYear'); 
      if(!s) return;
      const cur = new Date().getFullYear(); 
      let h = ""; 
      for(let i=cur; i>=2024; i--) { 
        h += `<option value="${i}">${i}</option>`; 
      } 
      s.innerHTML = h; 
    }
    function toggleTheme() {
  const body = document.body;
  const themeIcon = document.getElementById('themeIcon');
  const themeText = document.getElementById('themeText');

  body.classList.toggle('light-mode');

  const isLightNow = body.classList.contains('light-mode');
  if (isLightNow) {
    if (themeIcon) themeIcon.innerText = '🌙';
    if (themeText) themeText.innerText = 'Gelap';
    localStorage.setItem('theme', 'light');
  } else {
    if (themeIcon) themeIcon.innerText = '☀️';
    if (themeText) themeText.innerText = 'Terang';
    localStorage.setItem('theme', 'dark');
  }

  // Tandai bahwa perubahan dipicu oleh pergantian tema (hindari pop-up "memuat grafik")
  window._isThemeSwitching = true;

  try {
    // 1. Update grafik bar secara otomatis saat mode berganti
    if (typeof updateBarChartDashboard === 'function') {
      updateBarChartDashboard();
    }

    // 2. Update grafik YoY tanpa memicu pop-up loading jika fungsi redraw tersedia
    if (typeof renderYoYChartTheme === 'function') {
      renderYoYChartTheme();
    } else if (typeof loadYoYData === 'function') {
      loadYoYData({ silent: true, fromThemeToggle: true });
    } else if (typeof updateYoYDashboard === 'function') {
      updateYoYDashboard({ silent: true, fromThemeToggle: true });
    }
  } finally {
    setTimeout(() => {
      window._isThemeSwitching = false;
    }, 300);
  }
}

// Sinkronisasi saat halaman dimuat
window.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme');
  const themeIcon = document.getElementById('themeIcon');
  const themeText = document.getElementById('themeText');

  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    if (themeIcon) themeIcon.innerText = '🌙';
    if (themeText) themeText.innerText = 'Gelap';
  } else {
    if (themeIcon) themeIcon.innerText = '☀️';
    if (themeText) themeText.innerText = 'Terang';
  }
});
    const GM_OTP_GAS_URL = 'https://script.google.com/macros/s/AKfycbxXlpKo9l8rmdwxAreNxsjqMipDVVPak-N4RLnKWIy5J9zUYUxFHpb9XtoqbGk82q6Mmg/exec';
const GM_OTP_SECRET = 'GANTI_DENGAN_SECRET_PANJANG_ANDA';
const GM_DEVICE_STORAGE_KEY = 'RPS_DEVICE_ID';
const GM_SESSION_TOKEN_KEY = 'mr_v20_session_token';
const MAX_ACTIVE_DEVICES = 2;
let gmSessionGuardTimer = null;
let gmIsLoggingOut = false;

function getOrCreateDeviceId() {
  let id = localStorage.getItem(GM_DEVICE_STORAGE_KEY);
  if (!id) {
    id = 'dev_' + (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
    localStorage.setItem(GM_DEVICE_STORAGE_KEY, id);
  }
  return id;
}

function getDeviceLabel() {
  const plat = navigator.platform || 'PC';
  const ua = navigator.userAgent.includes('Edg') ? 'Edge'
    : navigator.userAgent.includes('Chrome') ? 'Chrome'
    : navigator.userAgent.includes('Firefox') ? 'Firefox' : 'Browser';
  return `${plat} - ${ua}`;
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sendOtpEmailViaGAS({ email, username, otp, deviceLabel }) {
  const res = await fetch(GM_OTP_GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ secret: GM_OTP_SECRET, email, username, otp, deviceLabel })
  });
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch (_) {
    throw new Error('Respons Web App GAS tidak valid.');
  }
  if (!json.ok) throw new Error(json.error || 'Gagal mengirim email OTP.');
}

async function verifyDeviceOrOtp(userObj, deviceId) {
  const username = String(userObj.Username || '').trim();
  const deviceLabel = getDeviceLabel();
  const nowIso = new Date().toISOString();

  const { data: knownDev, error: devErr } = await dbClient
    .from('Ref_User_Devices')
    .select('id')
    .eq('Username', username)
    .eq('device_id', deviceId)
    .limit(1);

  if (devErr) throw devErr;

  if (knownDev && knownDev.length > 0) {
    const { error: updDevErr } = await dbClient
      .from('Ref_User_Devices')
      .update({ last_seen_at: nowIso, device_label: deviceLabel })
      .eq('id', knownDev[0].id);
    if (updDevErr) console.warn('Gagal update last_seen_at device:', updDevErr.message);
    return true;
  }

  const email = String(userObj.email || '').trim();
  if (!email) {
    await Swal.fire({
      icon: 'error',
      title: 'Email Belum Terdaftar',
      text: `Akun ${username} belum memiliki email di Ref_User untuk verifikasi OTP device baru.`
    });
    return false;
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const otpHash = await sha256Hex(`${username.toLowerCase()}:${deviceId}:${otp}`);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  // Pakai RPC SECURITY DEFINER agar tidak terbentur RLS INSERT pada Auth_OTP_Codes
  const { data: otpId, error: insErr } = await dbClient.rpc('create_login_otp', {
    p_username: username,
    p_email: email,
    p_device_id: deviceId,
    p_otp_hash: otpHash,
    p_expires_at: expiresAt
  });

  if (insErr) throw insErr;

  await sendOtpEmailViaGAS({
    email,
    username,
    otp,
    deviceLabel
  });

  const { value: inputOtp } = await Swal.fire({
    title: 'Verifikasi OTP Email',
    html: `Kode 6 digit dikirim ke <b>${email}</b>. Berlaku 5 menit.`,
    input: 'text',
    inputAttributes: { maxlength: 6, inputmode: 'numeric', placeholder: 'Masukkan PIN OTP' },
    showCancelButton: true,
    confirmButtonText: 'Verifikasi',
    cancelButtonText: 'Batal',
    allowOutsideClick: false
  });

  if (!inputOtp) return false;

  const cleanOtp = String(inputOtp).trim();
  const inputHash = await sha256Hex(`${username.toLowerCase()}:${deviceId}:${cleanOtp}`);
  const isExpired = Date.now() > Date.parse(expiresAt);

  if (inputHash !== otpHash || isExpired) {
    if (otpId) {
      await dbClient
        .from('Auth_OTP_Codes')
        .update({ attempts: 1 })
        .eq('id', otpId);
    }
    await Swal.fire({
      icon: 'error',
      title: 'OTP Gagal',
      text: isExpired ? 'Kode OTP sudah kedaluwarsa.' : 'Kode OTP salah.'
    });
    return false;
  }

  if (otpId) {
    await dbClient
      .from('Auth_OTP_Codes')
      .update({ used_at: new Date().toISOString() })
      .eq('id', otpId);
  }

  const { error: devUpsertErr } = await dbClient
    .from('Ref_User_Devices')
    .upsert({
      Username: username,
      device_id: deviceId,
      device_label: deviceLabel,
      verified_at: nowIso,
      last_seen_at: nowIso
    }, { onConflict: 'Username,device_id' });

  if (devUpsertErr) throw devUpsertErr;

  return true;
}

function startSingleDeviceWatcher(username, sessionToken) {
  if (gmSessionGuardTimer) clearInterval(gmSessionGuardTimer);
  gmIsLoggingOut = false;

  const checkSession = async () => {
    if (gmIsLoggingOut) return;
    try {
      const { data, error } = await dbClient
        .from('Ref_User')
        .select('active_sessions, active_session_token, is_active')
        .ilike('Username', username)
        .limit(1);

      if (error || !data || !data[0]) return;
      const row = data[0];
      const sessions = Array.isArray(row.active_sessions) ? row.active_sessions : [];
      const stillAllowed = sessions.length > 0
        ? sessions.some(s => s && s.token === sessionToken)
        : row.active_session_token === sessionToken;

      if (row.is_active === false || !stillAllowed) {
        forceLogoutLocal('Sesi Anda berakhir karena batas maksimal 2 device aktif terlampaui atau akun dinonaktifkan.');
      }
    } catch (_) {}
  };

  checkSession();
  gmSessionGuardTimer = setInterval(checkSession, 20000);
}

function forceLogoutLocal(message) {
  if (gmIsLoggingOut) return;
  gmIsLoggingOut = true;
  if (gmSessionGuardTimer) clearInterval(gmSessionGuardTimer);
  session = null;
  localStorage.removeItem('mr_v20_session');
  localStorage.removeItem('currentUser');
  localStorage.removeItem(GM_SESSION_TOKEN_KEY);
  setAuthScreen('login');
  Swal.fire({ icon: 'warning', title: 'Logout Otomatis', text: message });
}

async function doLogout() {
  const currentUser = session || JSON.parse(localStorage.getItem('mr_v20_session') || 'null');
  const currentToken = localStorage.getItem(GM_SESSION_TOKEN_KEY);

  try {
    if (currentUser?.No && currentToken) {
      const { data, error } = await dbClient
        .from('Ref_User')
        .select('active_sessions')
        .eq('No', currentUser.No)
        .limit(1);

      if (!error && data && data[0]) {
        const remaining = (Array.isArray(data[0].active_sessions) ? data[0].active_sessions : [])
          .filter(s => s && s.token !== currentToken);
        const latest = remaining[remaining.length - 1] || null;

        await dbClient
          .from('Ref_User')
          .update({
            active_sessions: remaining,
            active_device_id: latest ? latest.device_id : null,
            active_session_token: latest ? latest.token : null,
            session_updated_at: new Date().toISOString()
          })
          .eq('No', currentUser.No);
      }
    }
  } catch (err) {
    console.warn('Gagal membersihkan slot sesi saat logout:', err.message);
  }

  if (gmSessionGuardTimer) clearInterval(gmSessionGuardTimer);
  gmIsLoggingOut = true;
  session = null;
  localStorage.removeItem('mr_v20_session');
  localStorage.removeItem('currentUser');
  localStorage.removeItem(GM_SESSION_TOKEN_KEY);
  setAuthScreen('login');
}

async function doLogin() {
  const u = (document.getElementById('user')?.value || '').trim();
  const p = (document.getElementById('pass')?.value || '').trim();

  if (!u || !p) {
    Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'Username dan Password wajib diisi!' });
    return;
  }

  try {
    const { data, error } = await dbClient
      .from('Ref_User')
      .select('*')
      .ilike('Username', u)
      .limit(1);

    if (error) {
      Swal.fire({ icon: 'error', title: 'Gagal Database', text: error.message });
      return;
    }

    if (!data || data.length === 0) {
      Swal.fire({ icon: 'error', title: 'Gagal', text: 'Username tidak ditemukan di database!' });
      return;
    }

    const userObj = data[0];
    if (userObj.is_active === false) {
      Swal.fire({ icon: 'error', title: 'Akun Nonaktif', text: 'Akun Anda sedang dinonaktifkan.' });
      return;
    }

    if (String(userObj.password ?? '') !== p) {
      Swal.fire({ icon: 'error', title: 'Gagal', text: 'Password salah!' });
      return;
    }

    const deviceId = getOrCreateDeviceId();
    const verified = await verifyDeviceOrOtp(userObj, deviceId);
    if (!verified) return;

    const newSessionToken = 'sess_' + (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
    const nowIso = new Date().toISOString();

    const existingSessions = Array.isArray(userObj.active_sessions)
      ? userObj.active_sessions.filter(s => s && s.device_id !== deviceId)
      : [];

    const nextSessions = [
      ...existingSessions,
      { device_id: deviceId, token: newSessionToken, updated_at: nowIso }
    ]
      .sort((a, b) => String(a.updated_at).localeCompare(String(b.updated_at)))
      .slice(-MAX_ACTIVE_DEVICES);

    const { error: updErr } = await dbClient
      .from('Ref_User')
      .update({
        active_device_id: deviceId,
        active_session_token: newSessionToken,
        active_sessions: nextSessions,
        session_updated_at: nowIso
      })
      .eq('No', userObj.No);

    if (updErr) throw updErr;

    const activeUser = {
      ...userObj,
      active_device_id: deviceId,
      active_session_token: newSessionToken,
      active_sessions: nextSessions
    };
    session = activeUser;
    gmIsLoggingOut = false;
    localStorage.setItem('mr_v20_session', JSON.stringify(activeUser));
    localStorage.setItem('currentUser', JSON.stringify(activeUser));
    localStorage.setItem(GM_SESSION_TOKEN_KEY, newSessionToken);

    activateMainApp(activeUser);
    startSingleDeviceWatcher(activeUser.Username, newSessionToken);

    Swal.fire({
      icon: 'success',
      title: 'Berhasil',
      text: `Selamat datang, ${activeUser.Username}!`,
      timer: 1200,
      showConfirmButton: false
    });
  } catch (err) {
    console.error('Error sistem login:', err);
    Swal.fire({ icon: 'error', title: 'Error', text: err.message || 'Gagal terhubung ke database Supabase.' });
  }
}

function activateMainApp(userObj) {
  setAuthScreen('app');

  const navUserName = document.getElementById('navUserName');
  const navUserRole = document.getElementById('navUserRole');
  const navUserInitial = document.getElementById('navUserInitial');

  if (navUserName) navUserName.innerText = userObj.Username || userObj.username || 'USER';
  if (navUserRole) navUserRole.innerText = userObj.Role || userObj.role || 'MEMBER';

  const uname = userObj.Username || userObj.username || 'U';
  if (navUserInitial) navUserInitial.innerText = uname.charAt(0).toUpperCase();

  const savedTab = localStorage.getItem('mr_v20_tab');
  if (window.innerWidth < 768) {
    if (!savedTab || savedTab === 'dashboard' || savedTab === 'dashboardFinance') {
      showTab('menu');
      return;
    }
  }

  const lastTab = savedTab || 'dashboard';
  showTab(lastTab);
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    const savedUser = JSON.parse(localStorage.getItem('mr_v20_session') || 'null');
    const savedToken = localStorage.getItem(GM_SESSION_TOKEN_KEY);
    if (savedUser?.Username && savedToken) {
      startSingleDeviceWatcher(savedUser.Username, savedToken);
    }
  } catch (_) {}
});
    function toggleSubmenu(element) {
      const submenu = element.nextElementSibling;
      const icon = element.querySelector('.fa-chevron-down');
      if (submenu) {
        submenu.classList.toggle('hidden');
        if (icon) {
          icon.style.transform = submenu.classList.contains('hidden') ? 'rotate(0deg)' : 'rotate(180deg)';
        }
      }
    }

    function showTab(id) { 
  if (id === 'logistik_analysis') id = 'logistikAnalysis';

  if (id === 'menu') {
    const allTabs = [
      'dashboard','input','search','analisa', 'po', 'purchase', 'allocation', 'payment-plan', 'purchase-analisa', 'supplier-analisa', 'logistik', 'logistikAnalysis', 'gm', 'online', 'grafik', 'grafikBar', 
      'payment', 'dashboardFinance', 'financeInput', 'paymentSearch', 'accountTransfer', 'info-promo',
      'settingsUsers','settingsCabang', 'settingsSupplier', 'settingsApk', 'settingsZap', 'profile'
    ];
    allTabs.forEach(t => {
      const el = document.getElementById('tab-' + t);
      if (el) el.classList.add('hidden');
    });

    const menuTab = document.getElementById('tab-menu');
    if (menuTab) menuTab.classList.remove('hidden');

    const headEl = document.getElementById('headerTitle');
    if (headEl) headEl.innerText = 'RPS APP INTEGRATED';
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.remove('active');
      const onclick = btn.getAttribute('onclick');
      if (onclick && onclick.includes(`showTab('menu')`)) {
        btn.classList.add('active');
      }
    });

    localStorage.setItem('mr_v20_tab', 'menu');
    return;
  }

  if (id === 'profile') {
    const menuTabEl = document.getElementById('tab-menu');
    if (menuTabEl) menuTabEl.classList.add('hidden');

    const tabsProfileCheck = [
      'dashboard','input','search','analisa', 'po', 'purchase', 'allocation', 'payment-plan', 'purchase-analisa', 'supplier-analisa', 'logistik', 'logistikAnalysis', 'gm', 'online', 'grafik', 'grafikBar', 
      'payment', 'dashboardFinance', 'financeInput', 'paymentSearch', 'accountTransfer',
      'settingsUsers','settingsCabang', 'settingsSupplier', 'settingsApk', 'settingsZap'
    ];
    tabsProfileCheck.forEach(t => {
      const el = document.getElementById('tab-' + t);
      if (el) el.classList.add('hidden');
    });

    const profileTab = document.getElementById('tab-profile');
    if (profileTab) profileTab.classList.remove('hidden');
    
    const headEl = document.getElementById('headerTitle');
    if (headEl) headEl.innerText = 'PROFIL AKUN PENGGUNA';
    
    if (typeof loadActiveProfile === "function") loadActiveProfile();
    localStorage.setItem('mr_v20_tab', 'profile');
    return;
  }

  const activeSession = session || JSON.parse(localStorage.getItem('currentUser')) || {};
  const roleSekarang = (activeSession.role || activeSession.Role || "").toUpperCase();
  const branchSekarang = (activeSession.branchId || activeSession.cabang || "").toLowerCase();
  
  const isInitializing = !session && !localStorage.getItem('currentUser');
  const isOwner = isInitializing || (roleSekarang.includes("OWNER") || roleSekarang.includes("SUPER ADMIN") || branchSekarang === "all");
  const isAdmin = isInitializing || (roleSekarang.includes("ADMIN")); 
  
  const menuKhususOwner = [
    'payment-plan', 'payment', 'dashboardFinance', 'financeInput', 'paymentSearch', 'accountTransfer', 
    'settingsCabang','settingsSupplier', 'settingsApk', 'settingsZap'
  ];
  
  const isMenuUsers = (id === 'settingsUsers');

  if (!isInitializing && menuKhususOwner.includes(id) && !isOwner) {
    if (typeof Swal !== 'undefined') {
      Swal.fire({ icon: 'error', title: 'Akses Ditolak', text: 'Hanya untuk Owner!' });
    }
    return showTab('dashboard'); 
  }
  
  if (!isInitializing && isMenuUsers && !isOwner && !isAdmin) {
    if (typeof Swal !== 'undefined') {
      Swal.fire({ icon: 'error', title: 'Akses Ditolak', text: 'Hanya untuk Owner & Admin!' });
    }
    return showTab('dashboard');
  }

  const profileTabEl = document.getElementById('tab-profile');
  if (profileTabEl) profileTabEl.classList.add('hidden');
  
  const menuTabEl = document.getElementById('tab-menu');
  if (menuTabEl) menuTabEl.classList.add('hidden');

  const tabs = [
    'dashboard','input','search','analisa', 'po', 'purchase', 'allocation', 'payment-plan', 'purchase-analisa', 'supplier-analisa', 'logistik', 'logistikAnalysis', 'gm', 'online', 'grafik', 'grafikBar', 
    'payment', 'dashboardFinance', 'financeInput', 'paymentSearch', 'accountTransfer',
    'settingsUsers','settingsCabang', 'settingsSupplier', 'settingsApk', 'settingsZap'
  ];
  
  tabs.forEach(t => { 
    const contentEl = document.getElementById('tab-' + t);
    const navEl = document.getElementById('nav-' + t);
    
    if(contentEl) {
      contentEl.classList.add('hidden'); 
    }
    
    if(navEl) {
      navEl.classList.remove('active-menu', 'text-yellow-500', 'text-yellow-400', 'text-purple-400', 'text-cyan-400', 'text-green-400', 'text-amber-400', 'text-orange-400', 'text-emerald-400', 'text-indigo-400', 'text-teal-400', 'bg-white/10');
      navEl.classList.add('text-white/50'); 
      
      if (menuKhususOwner.includes(t) && !isOwner) {
        navEl.classList.add('hidden');
      } else if (menuKhususOwner.includes(t) && isOwner) {
        navEl.classList.remove('hidden');
      }
    }
  }); 

  let targetTab = document.getElementById('tab-' + id);
  if (!targetTab && id === 'logistik_analysis') {
    targetTab = document.getElementById('tab-logistik_analysis');
  }
  
  if(targetTab) {
    targetTab.classList.remove('hidden');
  } else {
    console.error("Tab tidak ditemukan: tab-" + id);
  }

  switch(id) {
    case 'dashboard': if (typeof updateUI === "function") updateUI(); break;
    case 'dashboardFinance': if (typeof loadOwnerDashboardData === "function") loadOwnerDashboardData(); break; 
    case 'financeInput': if (typeof loadFinanceDropdownOptions === "function") loadFinanceDropdownOptions(); if (typeof resetFinanceForm === "function") resetFinanceForm(); break;
    case 'payment': if (typeof loadDaftarPembayaran === "function") loadDaftarPembayaran(); break;
    case 'paymentSearch': if (typeof clearPaymentSearch === "function") clearPaymentSearch(); break; 
    case 'accountTransfer': if (typeof clearMutationSearch === "function") clearMutationSearch(); if (typeof loadMutationBankDropdown === "function") loadMutationBankDropdown(); break; 
    case 'online': if (typeof loadOnlineModule === "function") loadOnlineModule(); break;
    case 'grafik': if (typeof loadGrafikModule === "function") loadGrafikModule(); break;
    case 'grafikBar': break; 
    case 'search': if (typeof loadSearchData === "function") loadSearchData(); break;
    case 'logistik': if (typeof LogistikApp !== 'undefined') LogistikApp.init(); break;
    case 'logistikAnalysis': if (typeof loadLogistikAnalysisModule === "function") loadLogistikAnalysisModule(); break;
    case 'gm': if (typeof loadGMData === "function") loadGMData(); break;
    case 'po': if (typeof loadPOTab === "function") loadPOTab(); break;
    case 'purchase': if (typeof loadBeliTab === "function") loadBeliTab(); break;
    case 'allocation': if (typeof loadAllocationModule === "function") loadAllocationModule(); break;
    case 'purchase-analisa': break; 
    case 'supplier-analisa': break; 
    case 'input': 
      if (typeof setToday === "function") setToday();
      if (typeof loadSalesHistory === "function") loadSalesHistory();
      if (typeof loadOnlineHistory === "function") loadOnlineHistory();
      if (typeof updateUI === "function") updateUI();
      if (typeof updateStatusTombolRPS === "function") updateStatusTombolRPS();
      break;
    case 'settingsUsers': if (typeof loadUsersSettings === "function") loadUsersSettings(); break;
    case 'settingsCabang': if (typeof loadCabangSettings === "function") loadCabangSettings(); break;
    case 'settingsSupplier': if (typeof loadSupplierSettings === "function") loadSupplierSettings(); break;
    case 'settingsApk': if (typeof loadConfigSettings === "function") loadConfigSettings(); break;
    case 'settingsZap': if (typeof loadZapData === "function") loadZapData(); break;
  }

  const activeNav = document.getElementById('nav-' + id);
  if(activeNav) {
    activeNav.classList.remove('text-white/50');
    let activeColor = 'text-yellow-500'; 
    if (id === 'allocation') activeColor = 'text-yellow-400';
    if (id === 'logistik') activeColor = 'text-purple-400';
    if (id === 'logistikAnalysis') activeColor = 'text-indigo-400';
    if (id === 'info-promo') activeColor = 'text-cyan-400';
    if (id === 'purchase-analisa') activeColor = 'text-cyan-400'; 
    if (id === 'supplier-analisa') activeColor = 'text-teal-400'; 
    if (id === 'gm') activeColor = 'text-teal-400'; 
    if (id === 'online' || id === 'payment' || id === 'payment-plan') activeColor = 'text-cyan-400'; 
    if (id === 'grafik' || id === 'grafikBar') activeColor = 'text-green-400'; 
    if (id === 'dashboardFinance') activeColor = 'text-amber-400'; 
    if (id === 'financeInput') activeColor = 'text-orange-400'; 
    if (id === 'paymentSearch') activeColor = 'text-yellow-400'; 
    if (id === 'accountTransfer') activeColor = 'text-emerald-400'; 
    
    activeNav.classList.add('active-menu', activeColor, 'bg-white/10');
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
    const onclick = btn.getAttribute('onclick');
    if (onclick && (onclick.includes(`showTab('${id}')`) || onclick.includes(`showTab('logistik_analysis')`))) {
      btn.classList.add('active');
    }
  });

  const headEl = document.getElementById('headerTitle');
  if(headEl) {
    const titles = {
      'dashboard': 'DASHBOARD UTAMA', 
      'input': 'INPUT DATA BARU', 
      'search': 'PENCARIAN DATA',
      'analisa': 'ANALISA DATA', 
      'po': 'PURCHASE ORDER (PO)', 
      'purchase': 'DATA PEMBELIAN',
      'allocation': 'DATA ALLOCATION',
      'payment-plan': 'PAYMENT PLAN & INVOICE',
      'purchase-analisa': 'PURCHASE ANALYSIS',
      'supplier-analisa': 'SUPPLIER ANALYSIS', 
      'logistik': 'MANAJEMEN LOGISTIK', 
      'logistikAnalysis': 'LOGISTIK ANALYSIS',
      'info-promo': 'INFO PROMO LOGISTIK',
      'gm': 'DATA PRODUK GRABMERCHANT', 
      'online': 'DASHBOARD SALES ONLINE', 
      'grafik': 'GRAFIK ANALISA YOY',
      'grafikBar': 'COMPARATIVE BAR & GROWTH ANALYTICS', 
      'payment': 'DATA PEMBAYARAN SUPPLIER', 
      'dashboardFinance': 'FINANCE MANAGEMENT DASHBOARD',
      'financeInput': 'BATCH REKENING TRANSACTION MUTASI', 
      'paymentSearch': 'PAYMENT SUPPLIER REPORT',
      'accountTransfer': 'ACCOUNT TRANSFER MUTASI REKENING', 
      'settingsUsers': 'MANAJEMEN USERS',
      'settingsCabang': 'MANAJEMEN CABANG',
      'settingsSupplier': 'MANAJEMEN SUPPLIER',
      'settingsApk': 'KONFIGURASI APLIKASI',
      'settingsZap': 'ZAP DATA MONITORING'
    };
    headEl.innerText = titles[id] || id.toUpperCase();
  }

  localStorage.setItem('mr_v20_tab', id); 
}
    function logout() {
      localStorage.removeItem('mr_v20_session');
      localStorage.removeItem('currentUser');
      session = null;
      setAuthScreen('login');
      document.getElementById('user').value = '';
      document.getElementById('pass').value = '';
    }

    function formatRp(value) {
      const num = Number(value || 0);
      return `Rp ${num.toLocaleString('id-ID')}`;
    }

    function formatAngka(value) {
      const num = Number(value || 0);
      return num.toLocaleString('id-ID');
    }

    function cleanNum(value) {
      if (value === null || value === undefined || value === '') return 0;
      const cleaned = String(value).replace(/[^0-9.-]/g, '');
      if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
      const num = Number(cleaned);
      return Number.isFinite(num) ? num : 0;
    }

    function getRowValue(row, keys) {
      for (const key of keys) {
        if (row && Object.prototype.hasOwnProperty.call(row, key) && row[key] !== null && row[key] !== undefined && row[key] !== '') {
          return row[key];
        }
      }
      return 0;
    }

    function formatTanggalTeks(tglStr) {
      if (!tglStr) return tglStr;
      const raw = String(tglStr).trim();
      if (!raw) return raw;
      const datePart = raw.includes('T') ? raw.split('T')[0] : raw;
      const normalized = datePart.includes('/') ? datePart.replace(/\//g, '-') : datePart;
      const parts = normalized.split('-');
      if (parts.length !== 3) return normalized;

      let tgl = parts[0];
      let bln = parts[1];
      let thn = parts[2];

      if (tgl.length === 4) {
        thn = parts[0];
        bln = parts[1];
        tgl = parts[2];
      }

      const bulanMap = {
        '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
        '05': 'Mei', '06': 'Jun', '07': 'Jul', '08': 'Agu',
        '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Des'
      };

      return `${String(tgl).padStart(2, '0')}-${bulanMap[String(bln).padStart(2, '0')] || bln}-${thn}`;
    }

    function formatTanggalCabang(tglStr) {
      return formatTanggalTeks(tglStr);
    }

    function normalizeHistoryDate(value) {
      if (!value) return '-';
      const raw = String(value).trim();
      const base = raw.split('T')[0].split(' ')[0];
      const cleaned = base.replace(/\//g, '-');
      const parts = cleaned.split('-');
      if (parts.length !== 3) return raw;

      let y = parts[0];
      let m = parts[1];
      let d = parts[2];

      if (d.length === 4) {
        y = parts[2];
        m = parts[1];
        d = parts[0];
      }

      const bulanMap = {
        '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
        '05': 'Mei', '06': 'Jun', '07': 'Jul', '08': 'Agu',
        '09': 'Sep', '10': 'Okt', '11': 'Nov', '12': 'Des'
      };

      return `${String(d).padStart(2, '0')}-${bulanMap[String(m).padStart(2, '0')] || m}-${y}`;
    }

    function sanitizeNumericString(value) {
      if (value === null || value === undefined) return '';
      let str = String(value).trim();
      if (!str) return '';
      str = str.replace(/\s+/g, '');
      str = str.replace(/\./g, '');
      str = str.replace(/,/g, '');
      str = str.replace(/[^\d-]/g, '');
      if (str === '-' || str === '') return '';
      return str;
    }

    function numberFromValue(value, fallback = 0) {
      if (value === null || value === undefined || value === '') return fallback;
      const cleaned = sanitizeNumericString(value);
      if (!cleaned) return fallback;
      const num = Number(cleaned);
      return Number.isFinite(num) ? num : fallback;
    }

    function readNumericInput(id, fallback = 0) {
      const el = document.getElementById(id);
      if (!el) return fallback;
      const raw = sanitizeNumericString(el.value);
      if (!raw) return fallback;
      const value = Number(raw);
      return Number.isFinite(value) ? value : fallback;
    }

    function normalizeDateValue(value) {
      if (!value) return '';
      const raw = String(value).trim();
      if (!raw) return '';

      const iso = raw.includes('T') ? raw.split('T')[0] : raw;
      const monthMap = {
        jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
        jul: '07', aug: '08', sep: '09', oct: '10', okt: '10', nov: '11', des: '12',
        dec: '12'
      };

      const slash = iso.includes('/') ? iso.split('/') : null;
      if (slash && slash.length === 3) {
        const [a, b, c] = slash;
        if (a.length === 4) return `${a}-${String(b).padStart(2, '0')}-${String(c).padStart(2, '0')}`;
        if (c.length === 4) return `${c}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
        return `${c}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
      }

      const dashed = iso.replace(/\//g, '-');
      const parts = dashed.split('-');
      if (parts.length === 3) {
        const [a, b, c] = parts;
        const key = String(b).toLowerCase();
        const monthCandidate = monthMap[key] || Number(b);

        if (a.length === 4) {
          const month = monthCandidate || '01';
          return `${a}-${String(month).padStart(2, '0')}-${String(c).padStart(2, '0')}`;
        }

        if (c.length === 4) {
          const month = monthCandidate || '01';
          return `${c}-${String(month).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
        }

        if (monthMap[key]) {
          return `${c}-${monthMap[key]}-${String(a).padStart(2, '0')}`;
        }
      }

      return iso;
    }

    function normalizeCabangValue(value) {
      const raw = String(value ?? '').trim();
      if (!raw) return 'ALL';
      const upper = raw.toUpperCase();
      return upper.includes('ONLINE') ? 'ONLINE' : upper;
    }

    function formatInputNumber(value) {
      if (value === null || value === undefined || value === '') return '';
      const cleaned = sanitizeNumericString(value);
      if (!cleaned) return '';
      const num = Number(cleaned);
      if (!Number.isFinite(num)) return '';
      return num.toLocaleString('id-ID');
    }

    function applyThousandFormatInput(inputEl) {
      if (!inputEl) return;
      const start = inputEl.selectionStart;
      const end = inputEl.selectionEnd;
      const raw = sanitizeNumericString(inputEl.value);
      const formatted = raw ? Number(raw).toLocaleString('id-ID') : '';
      inputEl.value = formatted;
      const nextPos = Math.max(0, Math.min(start, formatted.length));
      inputEl.setSelectionRange(nextPos, nextPos);
      if (typeof inputEl.oninput === 'function') {
        inputEl.oninput = null;
      }
    }

    function bindThousandInput(selector) {
      const input = document.querySelector(selector);
      if (!input) return;
      input.addEventListener('input', (event) => {
        const raw = sanitizeNumericString(event.target.value);
        event.target.value = raw ? Number(raw).toLocaleString('id-ID') : '';
      });
    }

    function bindAllNumericInputs() {
      ['#posX', '#fPosX', '#grab', '#fGrab', '#shopee', '#fShopee', '#tiktok', '#fTiktok', '#web', '#fWeb'].forEach((selector) => {
        const input = document.querySelector(selector);
        if (!input) return;
        input.addEventListener('input', (event) => {
          const raw = sanitizeNumericString(event.target.value);
          event.target.value = raw ? Number(raw).toLocaleString('id-ID') : '';
        });
      });
    }

let allUserData = [];

// 1. LOAD DATA LANGSUNG DARI SUPABASE DENGAN DEBUGGING
function loadUsersSettings() {
  const tbody = document.getElementById('userTableBody');
  const currentUser = (session && session.username) ? session.username : "";
  const currentRole = (session && session.role) ? session.role.trim().toLowerCase() : "";

  tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-gray-500"><i class="fa fa-spinner fa-spin"></i> Memuat data dari Supabase...</td></tr>';
  
  // Coba pastikan nama tabel di sini ("Ref_User") sudah sama persis dengan di Supabase
  fetch(`${DB_URL}/rest/v1/Ref_User?select=*`, {
    method: 'GET',
    headers: {
      'apikey': DB_KEY,
      'Authorization': `Bearer ${DB_KEY}`,
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    if (!response.ok) throw new Error('Gagal mengambil data. Status: ' + response.status);
    return response.json();
  })
  .then(users => {
    console.log("CEK DATA SUPABASE:", users); // Lihat hasil ini di Console (F12)

    if (!users || users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-amber-400 italic">Data kosong atau Nama Tabel Supabase keliru.</td></tr>';
      return;
    }

    const formattedUsers = users.map(row => ({
      username: row.Username || row.username || "",
      role: row.Role || row.role || "",
      cabang: row.ID_Cabang || row.id_cabang || row.ID_cabang || row.Cabang || "",
      password: row.password || row.Password || ""
    }));
    if (currentRole === 'owner') {
      allUserData = formattedUsers;
    } else {
      allUserData = formattedUsers.filter(u => {
        return u.username && currentUser && u.username.toLowerCase() === currentUser.toLowerCase();
      });
    }

    renderUserTable(allUserData);
  })
  .catch(error => {
    console.error("Error:", error);
    tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-red-400">Error: ${error.message}</td></tr>`;
  });
}
// 2. RENDER TABEL (Tetap Sama)
function renderUserTable(data) {
  const tbody = document.getElementById('userTableBody');
  const btnTambah = document.getElementById('btnTambahUser');
  
  const role = (session && session.role) ? session.role.trim().toLowerCase() : "";
  const isOwner = (role === "owner");

  if (btnTambah) {
    btnTambah.style.display = isOwner ? "block" : "none";
  }
  
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-gray-500 italic">Data tidak ditemukan.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(u => {
    const uname = u[0];
    const urole = u[1];
    const ucabang = u[2];

    return `
      <tr class="border-b border-white/5 hover:bg-white/5 transition-all text-white">
        <td class="p-3 font-bold text-cyan-400">${uname}</td>
        <td class="p-3"><span class="bg-white/10 px-2 py-0.5 rounded text-[10px]">${urole}</span></td>
        <td class="p-3">${ucabang}</td>
        <td class="p-3 font-mono text-gray-500">****</td>
        <td class="p-3 text-center">
          <button type="button" onclick="editUser('${uname}', '${urole}', '${ucabang}')" class="text-blue-400 bg-blue-500/10 px-2 py-1 rounded hover:bg-blue-500/20">
              <i class="fa fa-edit"></i> Edit
          </button>
          
          ${isOwner ? `
          <button type="button" onclick="hapusUser('${uname}')" class="text-red-400 bg-red-500/10 px-2 py-1 rounded hover:bg-red-500/20 ml-2">
              <i class="fa fa-trash"></i> Hapus
          </button>` : ''}
        </td>
      </tr>
    `;
  }).join('');
}

// 3. FILTER TABEL
function filterUserTable() {
  const userQ = document.getElementById('userSearch').value.toLowerCase();
  const cabQ = document.getElementById('cabangSearch').value.toLowerCase();
  
  if (userQ === "" && cabQ === "") { 
    renderUserTable(allUserData); 
    return; 
  }
  
  const filtered = allUserData.filter(u => {
    const username = (u[0] || "").toString().toLowerCase();
    const cabang = (u[2] || "").toString().toLowerCase();
    return username.includes(userQ) && cabang.includes(cabQ);
  });
  
  renderUserTable(filtered);
}

// 4. MODAL & INPUT CABANG DARI SUPABASE
function loadCabangDropdown(selectedValue = "") {
  fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*`, {
    method: 'GET',
    headers: {
      'apikey': DB_KEY,
      'Authorization': `Bearer ${DB_KEY}`,
      'Content-Type': 'application/json'
    }
  })
  .then(res => res.json())
  .then(cabangs => {
    const select = document.getElementById('u_cabang');
    // Sesuaikan properti nama kolom cabang di tabel Supabase Anda (misal: c.Nama_Cabang atau c.id_cabang)
    select.innerHTML = '<option value="">-- Pilih Cabang --</option>' + 
      cabangs.map(c => {
        const namaCabang = c.ID_Cabang || c.nama_cabang || c.Cabang;
        return `<option value="${namaCabang}" ${namaCabang === selectedValue ? 'selected' : ''}>${namaCabang}</option>`;
      }).join('');
  })
  .catch(err => console.error("Gagal load cabang:", err));
}

function openUserModal() {
  const isOwner = (session && session.role.trim().toLowerCase() === "owner");
  
  if (!isOwner) {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menambah user.' });
    return;
  }
  
  document.getElementById('modalUserTitle').innerText = "TAMBAH USER";
  document.getElementById('u_username').value = "";
  document.getElementById('u_old_username').value = "";
  document.getElementById('u_password').value = "";
  document.getElementById('u_role').value = "USER"; 
  loadCabangDropdown(""); 
  
  document.getElementById('u_role').disabled = false;
  document.getElementById('u_cabang').disabled = false;
  document.getElementById('u_role').style.opacity = "1";
  document.getElementById('u_cabang').style.opacity = "1";

  document.getElementById('modalUser').classList.remove('hidden');
}

function editUser(username, role, cabang) {
  const isOwner = (session && session.role.trim().toLowerCase() === "owner");
  
  document.getElementById('modalUserTitle').innerText = "EDIT USER: " + username;
  document.getElementById('u_username').value = username;
  document.getElementById('u_role').value = role;
  document.getElementById('u_old_username').value = username; 
  document.getElementById('u_password').value = ""; 
  
  loadCabangDropdown(cabang);

  const roleField = document.getElementById('u_role');
  const cabangField = document.getElementById('u_cabang');
  
  roleField.disabled = !isOwner;
  cabangField.disabled = !isOwner;
  
  roleField.style.opacity = isOwner ? "1" : "0.5";
  cabangField.style.opacity = isOwner ? "1" : "0.5";

  document.getElementById('modalUser').classList.remove('hidden');
}

// 5. SIMPAN USER KE SUPABASE (INSERT / UPDATE)
function simpanUser() {
  const isOwner = (session.role.trim().toLowerCase() === "owner");
  const username = document.getElementById('u_username').value;
  const oldUsername = document.getElementById('u_old_username').value;
  const password = document.getElementById('u_password').value;
  const role = isOwner ? document.getElementById('u_role').value : session.role;
  const cabang = isOwner ? document.getElementById('u_cabang').value : session.cabang;

  if (!username) {
    Swal.fire({ icon: 'error', title: 'Oops...', text: 'Username wajib diisi!' });
    return;
  }

  document.getElementById('modalUser').classList.add('hidden');
  Swal.fire({
    title: 'Memproses...',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  const payload = {
    Username: username,
    Role: role,
    ID_Cabang: cabang
  };
  if (password) {
    payload.password = password;
  }

  let fetchUrl = `${DB_URL}/rest/v1/Ref_User`;
  let method = 'POST';
  let headers = {
    'apikey': DB_KEY,
    'Authorization': `Bearer ${DB_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  };

  // Jika Edit (oldUsername ada isinya)
  if (oldUsername) {
    fetchUrl = `${DB_URL}/rest/v1/Ref_User?Username=eq.${encodeURIComponent(oldUsername)}`;
    method = 'PATCH';
  }

  fetch(fetchUrl, {
    method: method,
    headers: headers,
    body: JSON.stringify(payload)
  })
  .then(res => {
    if (!res.ok) throw new Error('Gagal menyimpan data ke Supabase.');
    Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Data tersimpan.', timer: 1500, showConfirmButton: false });
    loadUsersSettings();
  })
  .catch(err => {
    Swal.fire({ icon: 'error', title: 'Gagal', text: err.message });
  });
}

// 6. HAPUS USER DARI SUPABASE
function hapusUser(username) {
  Swal.fire({
    title: 'Hapus User?',
    text: `User ${username} akan dihapus permanen!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Ya, Hapus!',
    background: '#1a1a1a',
    color: '#fff'
  }).then((result) => {
    if (result.isConfirmed) {
      fetch(`${DB_URL}/rest/v1/Ref_User?Username=eq.${encodeURIComponent(username)}`, {
        method: 'DELETE',
        headers: {
          'apikey': DB_KEY,
          'Authorization': `Bearer ${DB_KEY}`,
          'Content-Type': 'application/json'
        }
      })
      .then(res => {
        if (!res.ok) throw new Error('Gagal menghapus data.');
        loadUsersSettings();
        Swal.fire({icon: 'success', title: 'Terhapus!', background: '#1a1a1a', color: '#fff', timer: 1500, showConfirmButton: false});
      })
      .catch(err => {
        Swal.fire({icon: 'error', title: 'Gagal', text: err.message});
      });
    }
  });
}

// =========================================================================
// MANAJEMEN SETTINGS USERS (STRICT RBAC & DATA FILTERING)
// =========================================================================

// Fungsi Helper untuk mendeteksi role aktif
function getSessionRole() {
  if (typeof session === 'undefined' || !session) return "";
  const roleVal = session.role || session.Role || session.level || session.jabatan || "";
  return roleVal.toString().trim().toUpperCase();
}

// Fungsi Helper untuk mendapatkan username yang sedang login
function getSessionUsername() {
  if (typeof session === 'undefined' || !session) return "";
  return (session.username || session.Username || session.user || "").toString().trim().toLowerCase();
}

// 1. LOAD DATA DARI SUPABASE
async function loadUsersSettings() {
  const tbody = document.getElementById('userTableBody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-cyan-400 animate-pulse"><i class="fa fa-spinner fa-spin"></i> Memuat data user...</td></tr>';
  
  try {
    let { data, error } = await dbClient
      .from('Ref_User')
      .select('*')
      .order('No', { ascending: true });

    if (error) throw error;

    const role = getSessionRole();
    const currentUsername = getSessionUsername();

    let rawData = data || [];

    // Jika BUKAN Owner, data difilter HANYA untuk user yang sedang login saja
    if (role !== "OWNER") {
      rawData = rawData.filter(u => (u.Username || "").toString().trim().toLowerCase() === currentUsername);
    }

    allUserData = rawData;
    renderUserTable(allUserData);

  } catch (err) {
    console.error("Gagal memuat Ref_User:", err);
    tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-rose-400 font-bold">Gagal Memuat Data: ${err.message || ''}</td></tr>`;
  }
}

// 2. RENDER TABEL & KONTROL HAK AKSES TOMBOL
function renderUserTable(data) {
  const tbody = document.getElementById('userTableBody');
  const btnTambah = document.getElementById('btnTambahUser');
  
  const role = getSessionRole();
  const isOwner = (role === "OWNER");

  // Tombol tambah user baru HANYA muncul untuk Owner
  if (btnTambah) {
    btnTambah.style.display = isOwner ? "block" : "none";
  }
  
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-gray-500 italic">Data tidak ditemukan.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(u => `
    <tr class="border-b border-white/5 hover:bg-white/5 transition-all text-white text-xs">
      <td class="p-3 font-bold text-cyan-400">${u.Username || '-'}</td>
      <td class="p-3">
        <span class="bg-white/10 px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider">
          ${u.Role || '-'}
        </span>
      </td>
      <td class="p-3">${u.ID_Cabang || '-'}</td>
      <td class="p-3 font-mono text-gray-500">****</td>
      
      <!-- Tombol Aksi: Owner bisa Edit & Hapus, Admin/User hanya bisa Edit (ganti password akun sendiri) -->
      <td class="p-3 text-center">
        <div class="inline-flex items-center gap-1.5">
          <button type="button" onclick="editUser('${u.Username}', '${u.Role}', '${u.ID_Cabang}')" class="bg-blue-600/80 hover:bg-blue-600 text-white px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors shadow">
            <i class="fa fa-edit text-[10px]"></i> Edit
          </button>
          
          ${isOwner ? `
          <button type="button" onclick="hapusUser('${u.Username}')" class="bg-rose-600/80 hover:bg-rose-600 text-white px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors shadow">
            <i class="fa fa-trash text-[10px]"></i> Hapus
          </button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// 3. FILTER & PENCARIAN
function filterUserTable() {
  const userQ = document.getElementById('userSearch')?.value.toLowerCase().trim() || "";
  const cabQ = document.getElementById('cabangSearchUser')?.value.toLowerCase().trim() || "";
  
  if (userQ === "" && cabQ === "") { 
    renderUserTable(allUserData); 
    return; 
  }
  
  const filtered = allUserData.filter(u => {
    const username = (u.Username || "").toString().toLowerCase();
    const cabang = (u.ID_Cabang || "").toString().toLowerCase();
    return username.includes(userQ) && cabang.includes(cabQ);
  });
  renderUserTable(filtered);
}

// 4. LOAD DROPDOWN CABANG
async function loadCabangDropdown(selectedValue = "") {
  try {
    const cabangUnik = [...new Set(allUserData.map(u => u.ID_Cabang))].filter(Boolean);
    const select = document.getElementById('u_cabang');
    if (!select) return;

    select.innerHTML = '<option value="">-- Pilih Cabang --</option>' + 
      cabangUnik.map(c => `<option value="${c}" ${c.toLowerCase() === selectedValue.toLowerCase() ? 'selected' : ''}>${c}</option>`).join('');
  } catch (err) {
    console.error("Gagal load cabang:", err);
  }
}

// MODAL: TAMBAH USER BARU (Hanya Owner)
function openUserModal() {
  const isOwner = (getSessionRole() === "OWNER");
  
  if (!isOwner) {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menambah user.', background: '#1a1a1a', color: '#fff' });
    return;
  }
  
  document.getElementById('modalUserTitle').innerText = "TAMBAH USER";
  document.getElementById('u_username').value = "";
  document.getElementById('u_old_username').value = "";
  document.getElementById('u_role').value = "Admin";
  document.getElementById('u_password').value = "";
  
  loadCabangDropdown(""); 
  
  document.getElementById('u_username').disabled = false;
  document.getElementById('u_role').disabled = false;
  document.getElementById('u_cabang').disabled = false;
  document.getElementById('u_role').style.opacity = "1";
  document.getElementById('u_cabang').style.opacity = "1";

  document.getElementById('modalUser').classList.remove('hidden');
}

// MODAL: EDIT USER (Full Edit untuk Owner, Ganti Password Saja untuk Non-Owner)
function editUser(username, role, cabang) {
  const isOwner = (getSessionRole() === "OWNER");
  
  document.getElementById('modalUserTitle').innerText = isOwner ? "EDIT USER: " + username : "GANTI PASSWORD: " + username;
  document.getElementById('u_username').value = username;
  document.getElementById('u_old_username').value = username; 
  document.getElementById('u_role').value = role;
  document.getElementById('u_password').value = ""; 
  
  loadCabangDropdown(cabang);

  const userField = document.getElementById('u_username');
  const roleField = document.getElementById('u_role');
  const cabangField = document.getElementById('u_cabang');
  
  if (userField && roleField && cabangField) {
    // Jika Owner, semua bisa diedit. Jika Admin/User, field identitas dikunci.
    userField.disabled = !isOwner;
    roleField.disabled = !isOwner;
    cabangField.disabled = !isOwner;
    
    userField.style.opacity = isOwner ? "1" : "0.5";
    roleField.style.opacity = isOwner ? "1" : "0.5";
    cabangField.style.opacity = isOwner ? "1" : "0.5";
  }

  document.getElementById('modalUser').classList.remove('hidden');
}

// 5. SIMPAN DATA KE SUPABASE (INSERT / UPDATE)
async function simpanUser() {
  const isOwner = (getSessionRole() === "OWNER");
  
  const username = document.getElementById('u_username').value.trim();
  const oldUsername = document.getElementById('u_old_username').value.trim();
  const password = document.getElementById('u_password').value.trim();
  
  const role = isOwner ? document.getElementById('u_role').value.trim() : (session.role || session.Role || 'Admin');
  const cabang = isOwner ? document.getElementById('u_cabang').value.trim() : (session.cabang || session.ID_Cabang || 'ALL');

  if (!username) {
    Swal.fire({ icon: 'error', title: 'Oops...', text: 'Username wajib diisi!', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalUser').classList.add('hidden');
  Swal.fire({
    title: 'Memproses...',
    allowOutsideClick: false,
    background: '#1a1a1a',
    color: '#fff',
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    if (oldUsername) {
      // MODE UPDATE (Ganti password / edit data)
      let updatePayload = {};
      
      if (isOwner) {
        updatePayload = {
          Username: username,
          Role: role,
          ID_Cabang: cabang
        };
      }
      
      if (password) {
        updatePayload.password = password;
      }

      if (Object.keys(updatePayload).length > 0) {
        let { error } = await dbClient
          .from('Ref_User')
          .update(updatePayload)
          .eq('Username', oldUsername);

        if (error) throw error;
      }
    } else {
      // MODE TAMBAH BARU (INSERT) - Hanya Owner
      if (!isOwner) {
        throw new Error("Akses ditolak. Hanya Owner yang dapat menambah user baru.");
      }

      const maxNo = allUserData.length > 0 ? Math.max(...allUserData.map(u => u.No || 0)) + 1 : 1;

      let { error } = await dbClient
        .from('Ref_User')
        .insert([{
          No: maxNo,
          Username: username,
          Role: role || 'Admin',
          ID_Cabang: cabang || 'ALL',
          password: password || '1234'
        }]);

      if (error) throw error;
    }

    Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Data berhasil disimpan.', timer: 1500, showConfirmButton: false, background: '#1a1a1a', color: '#fff' });
    loadUsersSettings();

  } catch (err) {
    console.error("Gagal menyimpan user:", err);
    Swal.fire({ icon: 'error', title: 'Gagal', text: err.message || 'Terjadi kesalahan sistem.', background: '#1a1a1a', color: '#fff' });
  }
}

// 6. HAPUS DATA DARI SUPABASE (Hanya Owner)
function hapusUser(username) {
  const isOwner = (getSessionRole() === "OWNER");

  if (!isOwner) {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menghapus user.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  Swal.fire({
    title: 'Hapus User?',
    text: `User ${username} akan dihapus permanen!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Ya, Hapus!',
    background: '#1a1a1a',
    color: '#fff'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        let { error } = await dbClient
          .from('Ref_User')
          .delete()
          .eq('Username', username);

        if (error) throw error;

        loadUsersSettings();
        Swal.fire({ icon: 'success', title: 'Terhapus!', background: '#1a1a1a', color: '#fff', timer: 1500, showConfirmButton: false });
      } catch (err) {
        console.error("Gagal menghapus user:", err);
        Swal.fire({ icon: 'error', title: 'Gagal', text: err.message || 'Gagal menghapus data.', background: '#1a1a1a', color: '#fff' });
      }
    }
  });
}
// =========================================================================
// MANAJEMEN SETTINGS CABANG (SUPABASE & STRICT RBAC OWNER)
// =========================================================================

function getSessionRole() {
  if (typeof session === 'undefined' || !session) return "";
  const roleVal = session.role || session.Role || session.level || session.jabatan || "";
  return roleVal.toString().trim().toUpperCase();
}

let allCabangData = [];

function escapeJsAttr(val) {
  return String(val ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/\r?\n/g, ' ');
}

async function loadCabangSettings() {
  const tbody = document.getElementById('cabangTableBody');
  const container = document.getElementById('tab-settingsCabang') || (tbody ? tbody.closest('.space-y-4, .p-4, div') : null);
  const isOwner = (getSessionRole() === "OWNER");

  if (!isOwner) {
    if (container) {
      container.innerHTML = `
        <div class="p-8 text-center text-rose-400 font-bold bg-[#1a1a1a] rounded-lg border border-white/10 my-4 shadow-xl">
          <i class="fa fa-lock text-3xl mb-2"></i>
          <p>Akses Ditolak. Menu Manajemen Cabang khusus untuk Owner.</p>
        </div>
      `;
    }
    return;
  }

  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-cyan-400 animate-pulse"><i class="fa fa-spinner fa-spin"></i> Memuat data cabang...</td></tr>';

  try {
    const { data, error } = await dbClient
      .from('Ref_Cabang')
      .select('*')
      .order('No', { ascending: true });

    if (error) throw error;

    allCabangData = data || [];
    renderCabangTable(allCabangData);
  } catch (err) {
    console.error("Gagal memuat Ref_Cabang:", err);
    tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-rose-400 font-bold">Gagal Memuat Data: ${err.message || ''}</td></tr>`;
  }
}

function renderCabangTable(data) {
  const tbody = document.getElementById('cabangTableBody');
  const btnTambah = document.getElementById('btnTambahCabang');
  const isOwner = (getSessionRole() === "OWNER");

  if (btnTambah) {
    btnTambah.style.display = isOwner ? "flex" : "none";
  }
  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-white/50 italic">Data tidak ditemukan</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(c => {
    const targetNum = Number(c.Target_Bulanan) || 0;
    const targetFormatted = targetNum.toLocaleString('id-ID');
    const safeId = escapeJsAttr(c.ID_Cabang);
    const safeNama = escapeJsAttr(c.Nama_Cabang);
    const safeLokasi = escapeJsAttr(c.Lokasi);

    return `
      <tr class="border-b border-white/5 hover:bg-white/5 transition-all text-white text-xs">
        <td class="p-3 font-bold text-cyan-400">${c.ID_Cabang || '-'}</td>
        <td class="p-3">${c.Nama_Cabang || '-'}</td>
        <td class="p-3">${c.Lokasi || '-'}</td>
        <td class="p-3 font-mono">${targetFormatted}</td>
        <td class="p-3 text-center">
          <div class="inline-flex items-center gap-1.5">
            <button type="button" onclick="editCabang('${safeId}', '${safeNama}', '${safeLokasi}', '${targetNum}')" class="bg-blue-600/80 hover:bg-blue-600 text-white px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors shadow">
              <i class="fa fa-edit text-[10px]"></i> Edit
            </button>
            <button type="button" onclick="hapusCabang('${safeId}')" class="bg-rose-600/80 hover:bg-rose-600 text-white px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors shadow">
              <i class="fa fa-trash text-[10px]"></i> Hapus
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openCabangModal() {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menambah cabang.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalCabangTitle').innerText = "TAMBAH CABANG BARU";
  document.getElementById('c_id').value = "";
  document.getElementById('c_nama').value = "";
  document.getElementById('c_lokasi').value = "";
  document.getElementById('c_target').value = "";
  document.getElementById('c_old_id').value = "";

  document.getElementById('c_id').disabled = false;
  document.getElementById('modalCabang').classList.remove('hidden');
}

function editCabang(id, nama, lokasi, target) {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat mengubah data cabang.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalCabangTitle').innerText = "EDIT CABANG: " + id;
  document.getElementById('c_id').value = id;
  document.getElementById('c_nama').value = (!nama || nama === 'null') ? '' : nama;
  document.getElementById('c_lokasi').value = (!lokasi || lokasi === 'null') ? '' : lokasi;
  document.getElementById('c_target').value = (!target || target === 'null') ? '' : target;
  document.getElementById('c_old_id').value = id;

  document.getElementById('c_id').disabled = false;
  document.getElementById('modalCabang').classList.remove('hidden');
}

async function simpanCabang() {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', background: '#1a1a1a', color: '#fff' });
    return;
  }

  const id = document.getElementById('c_id').value.trim();
  const nama = document.getElementById('c_nama').value.trim();
  const lokasi = document.getElementById('c_lokasi').value.trim();
  const targetRaw = document.getElementById('c_target').value.replace(/[^0-9.-]/g, '').trim();
  const oldId = document.getElementById('c_old_id').value.trim();

  if (!id) {
    Swal.fire({ icon: 'error', title: 'ID Cabang wajib diisi!', background: '#1a1a1a', color: '#fff' });
    return;
  }

  const targetNum = targetRaw ? Number(targetRaw) : 0;
  if (targetNum > 10000000000) {
    Swal.fire({ icon: 'error', title: 'Target maksimal 10 Milyar!', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalCabang').classList.add('hidden');
  Swal.fire({
    title: 'Memproses...',
    allowOutsideClick: false,
    background: '#1a1a1a',
    color: '#fff',
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    if (oldId) {
      const { error } = await dbClient
        .from('Ref_Cabang')
        .update({
          ID_Cabang: id,
          Nama_Cabang: nama || null,
          Lokasi: lokasi || null,
          Target_Bulanan: targetRaw ? targetNum : null
        })
        .eq('ID_Cabang', oldId);

      if (error) throw error;
    } else {
      const maxNo = allCabangData.length > 0
        ? Math.max(...allCabangData.map(c => Number(c.No) || 0)) + 1
        : 1;

      const { error } = await dbClient
        .from('Ref_Cabang')
        .insert([{
          No: maxNo,
          ID_Cabang: id,
          Nama_Cabang: nama || null,
          Lokasi: lokasi || null,
          Target_Bulanan: targetRaw ? targetNum : null
        }]);

      if (error) throw error;
    }

    Swal.fire({ icon: 'success', title: 'Berhasil disimpan', timer: 1500, showConfirmButton: false, background: '#1a1a1a', color: '#fff' });
    await loadCabangSettings();
  } catch (err) {
    console.error("Gagal menyimpan cabang:", err);
    Swal.fire({ icon: 'error', title: 'Gagal', text: err.message || 'Terjadi kesalahan sistem.', background: '#1a1a1a', color: '#fff' });
  }
}

function hapusCabang(id) {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menghapus cabang.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  Swal.fire({
    title: 'Hapus Cabang?',
    text: `Cabang ${id} akan dihapus permanen!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Ya, Hapus!',
    background: '#1a1a1a',
    color: '#fff'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const { error } = await dbClient
          .from('Ref_Cabang')
          .delete()
          .eq('ID_Cabang', id);

        if (error) throw error;

        await loadCabangSettings();
        Swal.fire({ icon: 'success', title: 'Terhapus!', background: '#1a1a1a', color: '#fff', timer: 1500, showConfirmButton: false });
      } catch (err) {
        console.error("Gagal menghapus cabang:", err);
        Swal.fire({ icon: 'error', title: 'Gagal', text: err.message || 'Gagal menghapus data.', background: '#1a1a1a', color: '#fff' });
      }
    }
  });
}

function filterCabangTable() {
  if (getSessionRole() !== "OWNER") return;

  const searchInput = document.getElementById('cabangSearch') || document.getElementById('cabangSearchCabang');
  const input = searchInput ? searchInput.value.toLowerCase().trim() : "";

  if (!allCabangData || allCabangData.length === 0) return;

  if (input === "") {
    renderCabangTable(allCabangData);
    return;
  }

  const filtered = allCabangData.filter(c => {
    const idCabang = String(c.ID_Cabang || "").toLowerCase();
    const namaCabang = String(c.Nama_Cabang || "").toLowerCase();
    const lokasi = String(c.Lokasi || "").toLowerCase();
    return idCabang.includes(input) || namaCabang.includes(input) || lokasi.includes(input);
  });

  renderCabangTable(filtered);
}
// =========================================================================
// MANAJEMEN SETTINGS SUPPLIER (SUPABASE & STRICT RBAC OWNER)
// =========================================================================

// Fungsi Helper untuk mendeteksi role aktif secara fleksibel
function getSessionRole() {
  if (typeof session === 'undefined' || !session) return "";
  const roleVal = session.role || session.Role || session.level || session.jabatan || "";
  return roleVal.toString().trim().toUpperCase();
}

let allSuppData = [];

// 1. LOAD DATA DARI SUPABASE (Ref_Supp) - DIPERBAIKI (Tanpa order 'No')
async function loadSupplierSettings() {
  const tbody = document.getElementById('supplierTableBody');
  const container = document.getElementById('tab-settingsSupplier') || (tbody ? tbody.closest('.space-y-4, .p-4, div') : null);
  
  const isOwner = (getSessionRole() === "OWNER");

  if (!isOwner) {
    if (container) {
      container.innerHTML = `
        <div class="p-8 text-center text-rose-400 font-bold bg-[#1a1a1a] rounded-lg border border-white/10 my-4 shadow-xl">
          <i class="fa fa-lock text-3xl mb-2"></i>
          <p>Akses Ditolak. Menu Manajemen Supplier khusus untuk Owner.</p>
        </div>
      `;
    }
    return;
  }

  if (!tbody) {
    console.error("ID supplierTableBody TIDAK DITEMUKAN di HTML!");
    return;
  }
  
  tbody.innerHTML = '<tr><td colspan="7" class="p-4 text-center text-cyan-400 animate-pulse"><i class="fa fa-spinner fa-spin"></i> Memuat data supplier...</td></tr>';
  
  try {
    // Menggunakan kodesupp sebagai pengurutan default agar tidak error 400
    let { data, error } = await dbClient
      .from('Ref_Supp')
      .select('*')
      .order('kodesupp', { ascending: true });

    if (error) throw error;

    allSuppData = data || [];
    renderSupplierTable(allSuppData);

  } catch (err) {
    console.error("Gagal ambil data dari Supabase:", err);
    tbody.innerHTML = '<tr><td colspan="7" class="p-4 text-center text-red-400 font-bold">Gagal memuat data!</td></tr>';
  }
}

// 2. RENDER TABEL (Sesuai kolom Supabase: kodesupp, namsupp, bank, norek, tempo, namarek)
function renderSupplierTable(data) {
  const tbody = document.getElementById('supplierTableBody');
  const btnTambah = document.getElementById('btnTambahSupplier');
  
  const isOwner = (getSessionRole() === "OWNER");
  if (btnTambah) {
    btnTambah.style.display = isOwner ? "flex" : "none";
  }

  if (!tbody) return;

  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="p-4 text-center text-white/50 italic">Tidak ada data supplier</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(s => {
    const kode = String(s.kodesupp || "").replace(/'/g, "\\'");
    const nama = String(s.namsupp || "").replace(/'/g, "\\'");
    const bank = String(s.bank || "").replace(/'/g, "\\'");
    const norek = String(s.norek || "").replace(/'/g, "\\'");
    const tempo = s.tempo !== undefined && s.tempo !== null ? s.tempo : 0;
    const namarek = String(s.namarek || "").replace(/'/g, "\\'");

    return `
    <tr class="border-b border-white/5 hover:bg-white/5 text-white text-xs">
      <td class="p-3 font-bold text-cyan-400 sticky left-0 bg-[#161920] z-10">${s.kodesupp || '-'}</td>
      <td class="p-3 font-medium">${s.namsupp || '-'}</td>
      <td class="p-3">${s.bank || '-'}</td>
      <td class="p-3 font-mono text-[10px]">${String(s.norek || "").split(',').join('<br>')}</td>
      <td class="p-3 text-center font-semibold text-amber-400">${tempo} Hari</td>
      <td class="p-3 text-[10px]">${String(s.namarek || "").split(',').join('<br>')}</td>
      
      <!-- Tombol Aksi: Edit (Biru) & Hapus (Merah) -->
      <td class="p-3 text-center whitespace-nowrap">
        <div class="inline-flex items-center gap-1.5">
          <button onclick="editSupplier('${kode}', '${tempo}', '${nama}', '${bank}', '${norek}', '${namarek}')" 
                  class="bg-blue-600/80 hover:bg-blue-600 text-white px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors shadow">
            <i class="fa fa-edit text-[10px]"></i> Edit
          </button>
          
          ${isOwner ? `
          <button onclick="hapusSupplier('${s.kodesupp}')" 
                  class="bg-rose-600/80 hover:bg-rose-600 text-white px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 transition-colors shadow">
            <i class="fa fa-trash text-[10px]"></i> Hapus
          </button>` : ''}
        </div>
      </td>
    </tr>`;
  }).join('');
}

// 3. MODAL CONTROLS
function openSupplierModal() {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menambah supplier.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalSupplierTitle').innerText = "TAMBAH SUPPLIER BARU";
  document.getElementById('s_kode').value = "";
  document.getElementById('s_tempo').value = "";
  document.getElementById('s_nama').value = "";
  document.getElementById('s_old_kode').value = "";
  
  for(let i=1; i<=3; i++) {
    const el = document.getElementById('s_rek' + i);
    if (el) el.value = "";
  }
  
  document.getElementById('s_kode').disabled = false;
  document.getElementById('modalSupplier').classList.remove('hidden');
}

function editSupplier(kode, tempo, nama, bankStr, rekStr, anStr) {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat mengubah data supplier.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalSupplierTitle').innerText = "EDIT SUPPLIER: " + kode;
  document.getElementById('s_kode').value = kode;
  document.getElementById('s_tempo').value = tempo === 'null' ? '' : tempo;
  document.getElementById('s_nama').value = nama === 'null' ? '' : nama;

  const b = (bankStr || "").split(',');
  const r = (rekStr || "").split(',');
  const a = (anStr || "").split(',');

  for(let i = 1; i <= 3; i++) {
    const el = document.getElementById('s_rek' + i);
    if (!el) continue;
    const idx = i - 1;
    
    if (b[idx] !== undefined && b[idx] !== "" && b[idx] !== "undefined") {
      let cleanRek = (r[idx] || '').trim();
      // Buang tanda petik jika data lama masih memilikinya
      if (cleanRek.startsWith("'")) cleanRek = cleanRek.substring(1);
      
      el.value = `${b[idx].trim()} | ${cleanRek} | ${a[idx] && a[idx] !== 'undefined' ? a[idx].trim() : ''}`;
    } else {
      el.value = "";
    }
  }

  document.getElementById('s_old_kode').value = kode;
  document.getElementById('s_kode').disabled = false;
  document.getElementById('modalSupplier').classList.remove('hidden');
}
// 4. DATA ACTIONS KE SUPABASE (INSERT / UPDATE) - DIPERBAIKI TANPA 'No'
async function simpanSupplier() {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', background: '#1a1a1a', color: '#fff' });
    return;
  }

  const getVal = (id) => document.getElementById(id) ? document.getElementById(id).value.trim() : "";
  const inputs = [getVal('s_rek1'), getVal('s_rek2'), getVal('s_rek3')];
  
  const banks = [], reks = [], ans = [];
  inputs.forEach(item => {
    if (item !== "") {
      const parts = item.split('|');
      if(parts[0]) banks.push(parts[0].trim());
      
      if(parts[1]) {
        // Langsung ambil nomor rekening sebagai teks murni (tanpa tanda petik)
        let rekVal = parts[1].trim();
        reks.push(rekVal);
      }
      
      if(parts[2]) ans.push(parts[2].trim());
    }
  });

  const kode = getVal('s_kode').toUpperCase();
  const oldKode = getVal('s_old_kode');
  const tempoVal = getVal('s_tempo');
  const namaVal = getVal('s_nama');

  if (!kode) {
    Swal.fire({ icon: 'error', title: 'Kode Supplier wajib diisi!', background: '#1a1a1a', color: '#fff' });
    return;
  }

  document.getElementById('modalSupplier').classList.add('hidden');
  Swal.fire({
    title: 'Memproses...',
    allowOutsideClick: false,
    background: '#1a1a1a',
    color: '#fff',
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    const payload = {
      kodesupp: kode,
      namsupp: namaVal || null,
      bank: banks.length > 0 ? banks.join(',') : null,
      norek: reks.length > 0 ? reks.join(',') : null, // Tersimpan bersih tanpa tanda petik
      tempo: tempoVal !== "" ? Number(tempoVal) : 0,
      namarek: ans.length > 0 ? ans.join(',') : null
    };

    if (oldKode) {
      // MODE UPDATE
      let { error } = await dbClient
        .from('Ref_Supp')
        .update(payload)
        .eq('kodesupp', oldKode);

      if (error) throw error;
    } else {
      // MODE INSERT
      let { error } = await dbClient
        .from('Ref_Supp')
        .insert([payload]);

      if (error) throw error;
    }

    Swal.fire({
      icon: 'success', 
      title: 'Berhasil Disimpan!', 
      timer: 1500, 
      showConfirmButton: false,
      background: '#1a1a1a', 
      color: '#fff'
    });
    
    loadSupplierSettings();

  } catch (err) {
    console.error("Gagal menyimpan supplier:", err);
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: err.message || 'Terjadi kesalahan sistem.',
      background: '#1a1a1a', 
      color: '#fff'
    });
  }
}

// 5. HAPUS DATA DARI SUPABASE
function hapusSupplier(kode) {
  if (getSessionRole() !== "OWNER") {
    Swal.fire({ icon: 'error', title: 'Akses Ditolak!', text: 'Hanya Owner yang dapat menghapus supplier.', background: '#1a1a1a', color: '#fff' });
    return;
  }

  Swal.fire({
    title: 'Hapus Supplier?',
    text: `Supplier ${kode} akan dihapus permanen!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Ya, Hapus!',
    background: '#1a1a1a',
    color: '#fff'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        let { error } = await dbClient
          .from('Ref_Supp')
          .delete()
          .eq('kodesupp', kode);

        if (error) throw error;

        loadSupplierSettings();
        Swal.fire({ icon: 'success', title: 'Terhapus!', background: '#1a1a1a', color: '#fff', timer: 1500, showConfirmButton: false });
      } catch (err) {
        console.error("Gagal menghapus supplier:", err);
        Swal.fire({ icon: 'error', title: 'Gagal', text: err.message || 'Gagal menghapus data.', background: '#1a1a1a', color: '#fff' });
      }
    }
  });
}

// 6. FILTER & PENCARIAN
function filterSupplierTable() {
  if (getSessionRole() !== "OWNER") return;

  const searchInput = document.getElementById("suppSearch");
  const input = searchInput ? searchInput.value.toUpperCase().trim() : "";
  
  if (!allSuppData || allSuppData.length === 0) return;

  if (input === "") {
    renderSupplierTable(allSuppData);
    return;
  }

  const filtered = allSuppData.filter(s => {
    const kode = String(s.kodesupp || "").toUpperCase();
    const nama = String(s.namsupp || "").toUpperCase();
    return kode.includes(input) || nama.includes(input);
  });
  
  renderSupplierTable(filtered);
}

    function loadOnlineModule() {
      if (!dbClient) return;

      (async () => {
        const candidates = ['Data_Online', 'Data_Onlie'];
        let rows = [];

        for (const tableName of candidates) {
          try {
            const { data, error } = await dbClient.from(tableName).select('*').order('Tanggal', { ascending: false });
            if (!error && Array.isArray(data) && data.length) {
              rows = data;
              break;
            }
          } catch (err) {
            console.warn('Cek table online gagal:', tableName, err);
          }
        }

        rawOn = (rows || []).map((item) => {
          const tgl = normalizeDateValue(item.Tanggal || item.tanggal || item.Tgl || item.tgl || '');
          const sShopee = numberFromValue(item.Sales_Shopee ?? item.sShopee ?? item.Shopee ?? item.sales_shopee ?? 0);
          const sTiktok = numberFromValue(item.Sales_Tiktok ?? item.sTiktok ?? item.Tiktok ?? item.sales_tiktok ?? 0);
          const sWeb = numberFromValue(item.Sales_Web ?? item.sWeb ?? item.Web ?? item.sales_web ?? 0);
          const totalS = sShopee + sTiktok + sWeb;
          return { tgl, sShopee, sTiktok, sWeb, totalS };
        });

        try {
          const { data: targetRows, error: targetErr } = await dbClient
            .from('Ref_Cabang')
            .select('Target_Online,target_online,Target_Bulanan,target_bulanan')
            .or('ID_Cabang.eq.ONLINE,ID_Cabang.eq.online,ID_Cabang.eq.ALL,ID_Cabang.eq.all')
            .limit(1);

          if (!targetErr && Array.isArray(targetRows) && targetRows.length) {
            const val = Number(targetRows[0].Target_Online ?? targetRows[0].target_online ?? targetRows[0].Target_Bulanan ?? targetRows[0].target_bulanan ?? 0);
            targetOn = Number.isFinite(val) ? val : 0;
          } else {
            targetOn = 0;
          }
        } catch (err) {
          console.warn('Gagal mengambil target online:', err);
          targetOn = 0;
        }

        updateOnlineDashboard();
      })();
    }

    function updateOnlineDashboard() {
      const channel = document.getElementById('onChannelFilter') ? document.getElementById('onChannelFilter').value : 'all';
      const today = new Date();
      const cM = today.getMonth();
      const cY = today.getFullYear();

      const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const kemarenDate = new Date(todayDateOnly);
      kemarenDate.setDate(kemarenDate.getDate() - 1);
      const yStr = kemarenDate.toISOString().split('T')[0];

      let cards = { yes: { s: 0, t: 0, w: 0, tot: 0 }, mon: { s: 0, t: 0, w: 0, tot: 0 }, ytd: { s: 0, t: 0, w: 0, tot: 0 } };
      let matrix = { Shopee: Array(12).fill(0), Tiktok: Array(12).fill(0), Web: Array(12).fill(0), Summary: Array(12).fill(0) };
      let donut = { Shopee: 0, Tiktok: 0, Web: 0 };

      let labels7 = [];
      let values7 = [];

      for (let i = 6; i >= 0; i--) {
        let d = new Date(todayDateOnly);
        d.setDate(d.getDate() - i);
        labels7.push(d.getDate().toString());
        values7.push(0);
      }

      rawOn.forEach((item) => {
        if (!item.tgl && !item.Tanggal && !item.tanggal) return;

        const itemDate = item.tgl || item.Tanggal || item.tanggal || '';
        const parts = String(itemDate).split('-');
        if (parts.length !== 3) return;

        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        const m = d.getMonth();
        const y = d.getFullYear();
        const itemStr = itemDate;

        if (y === cY) {
          if (itemStr === yStr) {
            cards.yes.s += Number(item.sShopee || 0);
            cards.yes.t += Number(item.sTiktok || 0);
            cards.yes.w += Number(item.sWeb || 0);
            cards.yes.tot += Number(item.totalS || 0);
          }

          if (m === cM) {
            cards.mon.s += Number(item.sShopee || 0);
            cards.mon.t += Number(item.sTiktok || 0);
            cards.mon.w += Number(item.sWeb || 0);
            cards.mon.tot += Number(item.totalS || 0);
            donut.Shopee += Number(item.sShopee || 0);
            donut.Tiktok += Number(item.sTiktok || 0);
            donut.Web += Number(item.sWeb || 0);
          }

          cards.ytd.s += Number(item.sShopee || 0);
          cards.ytd.t += Number(item.sTiktok || 0);
          cards.ytd.w += Number(item.sWeb || 0);
          cards.ytd.tot += Number(item.totalS || 0);

          const isS = channel === 'all' || channel === 'Shopee';
          const isT = channel === 'all' || channel === 'Tiktok';
          const isW = channel === 'all' || channel === 'Web';
          const valFiltered = (isS ? Number(item.sShopee || 0) : 0) + (isT ? Number(item.sTiktok || 0) : 0) + (isW ? Number(item.sWeb || 0) : 0);

          matrix.Shopee[m] += Number(item.sShopee || 0);
          matrix.Tiktok[m] += Number(item.sTiktok || 0);
          matrix.Web[m] += Number(item.sWeb || 0);
          matrix.Summary[m] += valFiltered;

          const diffDays = Math.floor((todayDateOnly - d) / (1000 * 60 * 60 * 24));
          if (diffDays >= 0 && diffDays <= 6) {
            values7[6 - diffDays] += valFiltered;
          }
        }
      });

      const set = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.innerText = fmt(v);
      };

      set('onYesS', cards.yes.s);
      set('onYesT', cards.yes.t);
      set('onYesW', cards.yes.w);
      set('onYesTot', cards.yes.tot);
      set('onMonS', cards.mon.s);
      set('onMonT', cards.mon.t);
      set('onMonW', cards.mon.w);
      set('onMonTot', cards.mon.tot);
      set('onYtdS', cards.ytd.s);
      set('onYtdT', cards.ytd.t);
      set('onYtdW', cards.ytd.w);
      set('onYtdTot', cards.ytd.tot);

      renderTargetOn(cards.mon.tot, targetOn);
      renderLineChartOnline(labels7, values7);
      renderOnlineMatrixTable(matrix, 'onMatrixSales', 'Rp');
      renderDonutOnline(donut);
    }

    function renderTargetOn(actual, target) {
      const panel = document.getElementById('onTargetPanel');
      if (!panel) return;

      const pct = target > 0 ? Math.min((actual / target) * 100, 100).toFixed(1) : 0;
      panel.innerHTML = `
        <p class="label-mini !mb-3 text-cyan-400 font-bold uppercase text-[9px]">Target MTD Online</p>
        <div class="relative pt-1">
          <div class="flex items-center justify-between mb-1">
            <span class="text-[11px] font-black italic text-white">${pct}%</span>
            <span class="text-[9px] text-white/50 italic">Target: ${fmt(target)}</span>
          </div>
          <div class="overflow-hidden h-1.5 flex rounded bg-cyan-900">
            <div style="width:${pct}%" class="bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)]"></div>
          </div>
          <p class="text-[9px] mt-2 text-white/50 italic">Achieved: <span class="text-white font-bold">Rp ${fmt(actual)}</span></p>
        </div>
      `;
    }

    function renderLineChartOnline(labels, dataValues) {
      const canvas = document.getElementById('cLineOnline');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (window.myLineOn) window.myLineOn.destroy();

      const gradient = ctx.createLinearGradient(0, 0, 0, 200);
      gradient.addColorStop(0, 'rgba(6, 182, 212, 0.4)');
      gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');

      window.myLineOn = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Sales Online',
            data: dataValues,
            borderColor: '#06b6d4',
            borderWidth: 3,
            fill: true,
            backgroundColor: gradient,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: '#06b6d4'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 8 } } },
            x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 8 } } }
          }
        }
      });
    }

    function renderOnlineMatrixTable(matrixData, targetId, prefix) {
      const container = document.getElementById(targetId);
      if (!container) return;

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      let html = `<table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-white/10 text-white/40 uppercase text-[8px]">
            <th class="p-2">Channel</th>
            ${months.map((m) => `<th class="p-2 text-center">${m}</th>`).join('')}
            <th class="p-2 text-right bg-white/5">TOTAL</th>
          </tr>
        </thead>
        <tbody class="text-white text-[9px]">`;

      Object.keys(matrixData).forEach((channel) => {
        const arr = matrixData[channel] || [];
        const rowTotal = arr.reduce((a, b) => a + b, 0);
        const isSum = channel === 'Summary';
        html += `<tr class="border-b border-white/5 ${isSum ? 'bg-cyan-500/10 font-bold' : ''}">
          <td class="p-2 text-white/70">${channel}</td>
          ${arr.map((val) => `<td class="p-2 text-center">${val > 0 ? fmt(val) : '-'}</td>`).join('')}
          <td class="p-2 text-right bg-white/5 ${isSum ? 'text-cyan-400' : ''}">${fmt(rowTotal)}</td>
        </tr>`;
      });

      html += `</tbody></table>`;
      container.innerHTML = html;
    }

    function renderDonutOnline(data) {
      const canvas = document.getElementById('onDonutShare');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (window.myDonutOn) window.myDonutOn.destroy();

      const total = (data.Shopee || 0) + (data.Tiktok || 0) + (data.Web || 0);
      const vals = [data.Shopee || 0, data.Tiktok || 0, data.Web || 0];
      const colors = ['#06b6d4', '#fb923c', '#a855f7'];

      window.myDonutOn = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Shopee', 'Tiktok', 'Web'],
          datasets: [{
            data: vals,
            backgroundColor: colors,
            borderWidth: 0,
            hoverOffset: 8
          }]
        },
        options: {
          cutout: '70%',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } }
        }
      });

      let legendHtml = '';
      ['Shopee', 'Tiktok', 'Web'].forEach((lab, i) => {
        const pct = total > 0 ? ((vals[i] / total) * 100).toFixed(1) : 0;
        legendHtml += `
          <div class="flex justify-between items-center py-1 border-b border-white/5">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full" style="background:${colors[i]}"></div>
              <span class="text-white/60 text-[10px]">${lab}</span>
            </div>
            <span class="font-bold text-white text-[10px]">${pct}%</span>
          </div>`;
      });

      const legEl = document.getElementById('onDonutLeg');
      if (legEl) legEl.innerHTML = legendHtml;
    }

    // --- REKAP RPS BERDASARKAN TANGGAL (FIX LIMIT & TANGGAL 26 KE ATAS) ---
    async function getRpsSummaryByDate(dateInput) {
      const targetDate = String(dateInput || '').trim();
      if (!targetDate || !dbClient) return { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      const normalized = normalizeDateValue(targetDate);
      if (!normalized) return { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      const parts = normalized.split('-');
      const startOfMonth = `${parts[0]}-${parts[1]}-01`;

      const { data, error } = await dbClient
        .from('Data_Penjualan')
        .select('*')
        .gte('Tanggal', startOfMonth)
        .lte('Tanggal', normalized);

      if (error) throw error;

      const harian = { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 };
      const mtd = { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 };

      for (const row of data || []) {
        const rawDate = row.Tanggal || row.tanggal || row.Tgl || row.tgl;
        if (!rawDate) continue;
        const rowDateStr = String(rawDate).split('T')[0];

        const pos = cleanNum(getRowValue(row, ['Sales_PosX', 'Sales_POSX', 'PosX', 'posX']));
        const frekPos = cleanNum(getRowValue(row, ['Freq_PosX', 'Freq_POSX', 'FreqPosX', 'freqPosX']));
        const grab = cleanNum(getRowValue(row, ['Sales_Grabmart', 'Sales_Grab', 'Grabmart', 'grab']));
        const frekGrab = cleanNum(getRowValue(row, ['Freq_Grabmart', 'Freq_Grab', 'FreqGrabmart', 'freqGrab']));

        mtd.pos += pos;
        mtd.frekPos += frekPos;
        mtd.grab += grab;
        mtd.frekGrab += frekGrab;

        if (rowDateStr === normalized) {
          harian.pos += pos;
          harian.frekPos += frekPos;
          harian.grab += grab;
          harian.frekGrab += frekGrab;
        }
      }

      return { harian, mtd };
    }

    // --- REKAP PER CABANG (FIX AKURASI DATA TERBARU) ---
    async function getCabangSummaryByDate(dateInput, cabangCode) {
      const targetDate = String(dateInput || '').trim();
      const cabangInput = String(cabangCode || '').trim();
      if (!targetDate || !cabangInput || !dbClient) return { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      const normalizeBranchName = (value) => {
        return String(value || '').trim().toLowerCase().replace(/[^a-z]/g, '');
      };

      const branchKey = normalizeBranchName(cabangInput);
      const branchAliases = {
        kgd: ['kgd', 'kelapagading'],
        cdk: ['cdk', 'cilandak'],
        pkp: ['pkp', 'pondokkelapa'],
        cpy: ['cpy', 'cipayung']
      };

      const normalized = normalizeDateValue(targetDate);
      if (!normalized) return { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      const parts = normalized.split('-');
      const startOfMonth = `${parts[0]}-${parts[1]}-01`;

      const { data, error } = await dbClient
        .from('Data_Penjualan')
        .select('*')
        .gte('Tanggal', startOfMonth)
        .lte('Tanggal', normalized);

      if (error) throw error;

      const harian = { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 };
      const mtd = { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 };

      for (const row of data || []) {
        const rawDate = row.Tanggal || row.tanggal || row.Tgl || row.tgl;
        if (!rawDate) continue;
        const rowDateStr = String(rawDate).split('T')[0];

        const rowCabang = normalizeBranchName(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || '');
        const matchesCabang = Object.keys(branchAliases).some((key) => {
          if (branchKey !== key) return false;
          return branchAliases[key].includes(rowCabang);
        });
        if (!matchesCabang) continue;

        const pos = Number(row.Sales_PosX ?? row.Sales_POSX ?? row.PosX ?? row.posX ?? 0) || 0;
        const grab = Number(row.Sales_Grabmart ?? row.Sales_Grab ?? row.Grabmart ?? row.grab ?? 0) || 0;
        const frekPos = Number(row.Freq_PosX ?? row.Freq_POSX ?? row.FreqPosX ?? row.freqPosX ?? 0) || 0;
        const frekGrab = Number(row.Freq_Grabmart ?? row.Freq_Grab ?? row.FreqGrabmart ?? row.freqGrab ?? 0) || 0;

        mtd.pos += pos;
        mtd.grab += grab;
        mtd.frekPos += frekPos;
        mtd.frekGrab += frekGrab;

        if (rowDateStr === normalized) {
          harian.pos += pos;
          harian.grab += grab;
          harian.frekPos += frekPos;
          harian.frekGrab += frekGrab;
        }
      }

      return { harian, mtd };
    }

    // --- REKAP BERDASARKAN RANGE TANGGAL ---
    async function getRpsSummaryByRange(startDate, endDate) {
      if (!dbClient) return { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      let start = String(startDate || '').trim();
      let end = String(endDate || '').trim();
      if (!end && start) end = start;
      if (!start && end) {
        const parts = end.split('-');
        start = `${parts[0]}-${parts[1]}-01`;
      }
      if (!start || !end) return { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      const normalizedStart = normalizeDateValue(start);
      const normalizedEnd = normalizeDateValue(end);

      const { data, error } = await dbClient
        .from('Data_Penjualan')
        .select('*')
        .gte('Tanggal', normalizedStart)
        .lte('Tanggal', normalizedEnd);

      if (error) throw error;

      const region = { harian: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 }, mtd: { pos: 0, frekPos: 0, frekGrab: 0, grab: 0 } };

      for (const row of data || []) {
        const rawDate = row.Tanggal || row.tanggal || row.Tgl || row.tgl;
        if (!rawDate) continue;
        const rowDateStr = String(rawDate).split('T')[0];

        const pos = cleanNum(getRowValue(row, ['Sales_PosX', 'Sales_POSX', 'PosX', 'posX']));
        const frekPos = cleanNum(getRowValue(row, ['Freq_PosX', 'Freq_POSX', 'FreqPosX', 'freqPosX']));
        const grab = cleanNum(getRowValue(row, ['Sales_Grabmart', 'Sales_Grab', 'Grabmart', 'grab']));
        const frekGrab = cleanNum(getRowValue(row, ['Freq_Grabmart', 'Freq_Grab', 'FreqGrabmart', 'freqGrab']));

        region.mtd.pos += pos;
        region.mtd.frekPos += frekPos;
        region.mtd.grab += grab;
        region.mtd.frekGrab += frekGrab;

        if (rowDateStr === normalizedEnd) {
          region.harian.pos += pos;
          region.harian.frekPos += frekPos;
          region.harian.grab += grab;
          region.harian.frekGrab += frekGrab;
        }
      }

      return region;
    }

    function getLocalDateISO(date = new Date()) {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    function normalizeCabangForRpsCheck(value) {
      const raw = String(value ?? '').trim().toLowerCase();
      if (!raw) return '';

      const candidates = ['kgd', 'cdk', 'pkp', 'cpy'];
      for (const candidate of candidates) {
        if (raw.includes(candidate)) return candidate;
      }
      return '';
    }

    async function getRpsReadyDates() {
      if (!dbClient) return new Set();

      const cabangWajib = ['kgd', 'cdk', 'pkp', 'cpy'];

      try {
        const { data, error } = await dbClient.from('Data_Penjualan').select('Tanggal, ID_Cabang');
        if (error || !Array.isArray(data)) return new Set();

        const byDate = new Map();
        (data || []).forEach((row) => {
          const rawDate = row.Tanggal || row.tanggal || row.Tgl || row.tgl;
          const rowDate = normalizeDateValue(rawDate);
          if (!rowDate) return;

          const cabang = normalizeCabangForRpsCheck(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || '');
          if (!cabang || !cabangWajib.includes(cabang)) return;

          if (!byDate.has(rowDate)) byDate.set(rowDate, new Set());
          byDate.get(rowDate).add(cabang);
        });

        const ready = new Set();
        byDate.forEach((cabangs, dateKey) => {
          if (cabangWajib.every((cabang) => cabangs.has(cabang))) ready.add(dateKey);
        });

        return ready;
      } catch (err) {
        console.error('Gagal membuat daftar tanggal RPS siap:', err);
        return new Set();
      }
    }

    async function cekStatusCabang(tanggalInput) {
      if (!dbClient || !tanggalInput) return false;

      const targetDate = normalizeDateValue(tanggalInput);
      if (!targetDate) return false;

      try {
        const readyDates = await getRpsReadyDates();
        return readyDates.has(targetDate);
      } catch (err) {
        console.error('Gagal mengecek status cabang sales:', err);
        return false;
      }
    }

    function updateStatusTombolRPS(targetDate = null) {
      const btn = document.getElementById('btnRPS');
      if (!btn) return;

      const dateForCheck = normalizeDateValue(targetDate || document.getElementById('inDate')?.value || getLocalDateISO());

      if (!dbClient) {
        btn.disabled = true;
        btn.classList.add('bg-gray-400', 'cursor-not-allowed');
        btn.classList.remove('bg-emerald-600', 'text-white');
        return;
      }

      cekStatusCabang(dateForCheck).then((isLengkap) => {
        btn.disabled = !isLengkap;

        if (isLengkap) {
          btn.classList.remove('bg-gray-400', 'cursor-not-allowed');
          btn.classList.add('bg-emerald-600', 'text-white');
        } else {
          btn.classList.add('bg-gray-400', 'cursor-not-allowed');
          btn.classList.remove('bg-emerald-600', 'text-white');
        }
      });
    }

    function cekDanBukaModal(event, tanggal) {
      const btn = event && event.currentTarget ? event.currentTarget : document.getElementById('btnRPS');
      if (btn && btn.disabled) {
        Swal.fire({
          icon: 'info',
          title: 'Data Belum Lengkap',
          text: 'Pastikan cabang KGD, CDK, PKP, dan CPY sudah mengisi data untuk tanggal ini!'
        });
        return;
      }

      const targetDate = normalizeDateValue(tanggal || document.getElementById('inDate')?.value || getLocalDateISO());
      return prosesLaporanRPS(targetDate, targetDate);
    }

    function bukaModalRPS(tanggalInput) {
      let tglStr = tanggalInput;
      if (!tglStr) {
        tglStr = getLocalDateISO();
      } else {
        const dateObj = new Date(tanggalInput);
        if (!Number.isNaN(dateObj.getTime())) tglStr = getLocalDateISO(dateObj);
      }

      const mulai = document.getElementById('tglMulai');
      const selesai = document.getElementById('tglSelesai');
      if (mulai) mulai.value = tglStr;
      if (selesai) selesai.value = tglStr;

      const modal = document.getElementById('modalRPS');
      if (modal) modal.classList.remove('hidden');
    }

    async function prosesLaporanRPS(startDateInput = null, endDateInput = null) {
      let filter = {
        start: startDateInput,
        end: endDateInput
      };

      const mulaiEl = document.getElementById('tglMulai');
      const selesaiEl = document.getElementById('tglSelesai');
      const modal = document.getElementById('modalRPS');

      if (mulaiEl && selesaiEl) {
        filter.start = mulaiEl.value || startDateInput;
        filter.end = selesaiEl.value || endDateInput;
      }

      if (!filter.start || !filter.end) {
        const endDate = filter.end || filter.start || new Date().toISOString().split('T')[0];
        const endObj = new Date(`${endDate}T12:00:00`);
        filter.start = `${endObj.getFullYear()}-${String(endObj.getMonth() + 1).padStart(2, '0')}-01`;
        filter.end = endDate;
      }

      if (modal) {
        modal.classList.add('hidden');
      }

      Swal.fire({ title: 'Menyusun Laporan...', didOpen: () => Swal.showLoading() });

      try {
        const res = await getRpsSummaryByRange(filter.start, filter.end);
        Swal.close();

        const tglDisplay = formatTanggalTeks(filter.end);
        const pesan = `Alhamdulillah, Aamiin Ya Rabbal'alamiin\n\n` +
          `Total Penjualan Keseluruhan PT RPS\n\n` +
          `Total Penjualan Harian Keseluruhan Outlet PT RPS\n` +
          `Tanggal : ${tglDisplay}\n` +
          `Sales : Rp ${formatAngka(res.harian.pos)}\n` +
          `Frek : ${formatAngka(res.harian.frekPos || 0)}\n` +
          `GrabMart : Rp ${formatAngka(res.harian.grab)}\n` +
          `Frek GM : ${formatAngka(res.harian.frekGrab || 0)}\n\n\n` +
          `Periode: s/d ${tglDisplay}\n` +
          `Sales : Rp ${formatAngka(res.mtd.pos)}\n` +
          `Frek : ${formatAngka(res.mtd.frekPos || 0)}\n` +
          `GrabMart : Rp ${formatAngka(res.mtd.grab)}\n` +
          `Frek GM : ${formatAngka(res.mtd.frekGrab || 0)}`;

        triggerWhatsApp(pesan, 'Laporan Total RPS');
      } catch (error) {
        Swal.close();
        console.error('Gagal proses laporan RPS:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Data laporan RPS tidak bisa diproses.' });
      }
    }

    async function copyCabangForDate(cabangCode, dateInput) {
      const cabang = String(cabangCode || '').toUpperCase();
      const tanggal = normalizeDateValue(dateInput || getLocalDateISO()) || dateInput || getLocalDateISO();
      const namaCabang = {
        KGD: 'Kelapa Gading',
        CDK: 'Cilandak',
        PKP: 'Pondok Kelapa',
        CPY: 'Cipayung'
      }[cabang] || cabang || 'Cabang';

      Swal.fire({
        title: 'Sedang Menghitung...',
        html: `Mohon tunggu, sedang memproses data <b>${namaCabang.toUpperCase()}</b>`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      try {
        const summary = await getCabangSummaryByDate(tanggal, cabang);
        const dStr = formatTanggalTeks(tanggal);

        Swal.close();
        const pesan = `Assalamualaikum Warahmatullahi Wabarakatuh\n\n` +
          `Laporan Penjualan Harian STS ${namaCabang}\n` +
          `Tanggal : ${dStr}\n` +
          `Sales : Rp ${formatAngka(summary.harian.pos)}\n` +
          `Frek POS : ${formatAngka(summary.harian.frekPos || 0)}\n` +
          `Grabmart : Rp ${formatAngka(summary.harian.grab)}\n` +
          `Frek GM : ${formatAngka(summary.harian.frekGrab || 0)}\n\n` +
          `s.d Tanggal : ${dStr}\n` +
          `Sales : Rp ${formatAngka(summary.mtd.pos)}\n` +
          `Frek POS : ${formatAngka(summary.mtd.frekPos || 0)}\n` +
          `Grabmart : Rp ${formatAngka(summary.mtd.grab)}\n` +
          `Frek GM : ${formatAngka(summary.mtd.frekGrab || 0)}`;

        triggerWhatsApp(pesan, `Laporan Cabang ${namaCabang}`);
      } catch (error) {
        Swal.close();
        console.error('Gagal copy cabang:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Data cabang tidak bisa diolah.' });
      }
    }

    async function copyCabang(jsonStr) {
      const raw = String(jsonStr || '').replace(/&quot;/g, '"');
      const r = JSON.parse(raw);
      const cabang = String(r.ID_Cabang || r.id_cabang || r.cabang || r.Cabang || '').toUpperCase();
      const tanggal = r.Tanggal || r.tanggal || r.Tgl || r.tgl || new Date().toISOString().split('T')[0];
      await copyCabangForDate(cabang, tanggal);
    }

    async function copyTotalForDate(dateInput) {
      const rawDate = normalizeDateValue(dateInput || new Date().toISOString().split('T')[0]);
      const tglInput = rawDate || dateInput || new Date().toISOString().split('T')[0];
      const tglDisplay = formatTanggalTeks(tglInput);

      Swal.fire({ title: 'Menghitung...', didOpen: () => Swal.showLoading() });

      try {
        const res = await getRpsSummaryByDate(tglInput);
        Swal.close();
        const pesan = `Alhamdulillah, Aamiin Ya Rabbal'alamiin\n\n` +
          `Total Penjualan Keseluruhan PT RPS\n\n` +
          `Total Penjualan Harian Keseluruhan Outlet PT RPS\n` +
          `Tanggal : ${tglDisplay}\n` +
          `Sales : Rp ${formatAngka(res.harian.pos)}\n` +
          `Frek : ${formatAngka(res.harian.frekPos || 0)}\n` +
          `GrabMart : Rp ${formatAngka(res.harian.grab)}\n` +
          `Frek GM : ${formatAngka(res.harian.frekGrab || 0)}\n\n\n` +
          `Periode: s/d ${tglDisplay}\n` +
          `Sales : Rp ${formatAngka(res.mtd.pos)}\n` +
          `Frek : ${formatAngka(res.mtd.frekPos || 0)}\n` +
          `GrabMart : Rp ${formatAngka(res.mtd.grab)}\n` +
          `Frek GM : ${formatAngka(res.mtd.frekGrab || 0)}`;

        triggerWhatsApp(pesan, 'Laporan Total RPS');
      } catch (error) {
        Swal.close();
        console.error('Gagal copy total RPS:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Data total RPS tidak bisa diolah.' });
      }
    }

    async function copyTotal(btn) {
      const row = btn && btn.closest ? btn.closest('tr') : null;
      if (!row) return;

      const tglMentahInput = row.cells[0].innerText.trim().split(' ')[0];
      const rawDate = normalizeDateValue(tglMentahInput);
      const tglInput = rawDate || tglMentahInput;
      await copyTotalForDate(tglInput);
    }

    function triggerWhatsApp(pesan, judul) {
      const safeCopy = async () => {
        try {
          await navigator.clipboard.writeText(pesan);
        } catch (error) {
          const textarea = document.createElement('textarea');
          textarea.value = pesan;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
      };

      safeCopy().finally(() => {
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Disalin!',
          text: judul + ' telah siap dikirim.',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981'
        });
      });
    }

    function buildSalesWaText(row, mode = 'cabang') {
      const tanggal = formatTanggalTeks(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
      const cabang = String(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || row.Unit || row.unit || 'ALL').toUpperCase();
      const posX = cleanNum(row.Sales_PosX ?? row.Sales_POSX ?? row.PosX ?? row.posX ?? 0);
      const grab = cleanNum(row.Sales_Grabmart ?? row.Sales_Grab ?? row.Grabmart ?? row.grab ?? 0);
      const freqPos = cleanNum(row.Freq_PosX ?? row.Freq_POSX ?? row.FreqPosX ?? row.freqPosX ?? 0);
      const freqGrab = cleanNum(row.Freq_Grabmart ?? row.Freq_Grab ?? row.FreqGrabmart ?? row.freqGrab ?? 0);
      const total = posX + grab;

      if (mode === 'total') {
        return [
          '_Alhamdulillah, Aamiin Ya Rabbal\'alamiin_',
          '',
          '*Total Penjualan Keseluruhan PT RPS*',
          '',
          '*Total Penjualan Harian Keseluruhan Outlet PT RPS*',
          `Tanggal : *${tanggal}*`,
          `Sales : *Rp ${formatAngka(posX)}*`,
          `Frek : *${formatAngka(freqPos)}*`,
          `GrabMart : *Rp ${formatAngka(grab)}*`,
          `Frek GM : *${formatAngka(freqGrab)}*`,
          '',
          `*Periode: s/d ${tanggal}*`,
          `Sales : *Rp ${formatAngka(total)}*`,
          `Frek : *${formatAngka(freqPos + freqGrab)}*`,
          `GrabMart : *Rp ${formatAngka(total)}*`,
          `Frek GM : *${formatAngka(freqPos + freqGrab)}*`
        ].join('\n');
      }

      return [
        'Assalamualaikum Warahmatullahi Wabarakatuh',
        '',
        `*Laporan Penjualan Harian STS ${cabang}*`,
        `Tanggal : *${tanggal}*`,
        `Sales : *Rp ${formatAngka(posX)}*`,
        `Frek POS : *${formatAngka(freqPos)}*`,
        `Grabmart : *Rp ${formatAngka(grab)}*`,
        `Frek GM : *${formatAngka(freqGrab)}*`,
        '',
        `*s.d Tanggal : ${tanggal}*`,
        `Sales : *Rp ${formatAngka(total)}*`,
        `Frek POS : *${formatAngka(freqPos + freqGrab)}*`,
        `Grabmart : *Rp ${formatAngka(total)}*`,
        `Frek GM : *${formatAngka(freqPos + freqGrab)}*`
      ].join('\n');
    }

    function buildOnlineWaText(row, mode = 'cabang') {
      const tanggal = normalizeHistoryDate(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
      const cabang = String(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || row.Unit || row.unit || 'ONLINE').toUpperCase();
      const shopee = numberFromValue(row.Sales_Shopee ?? row.Shopee ?? row.sales_shopee ?? 0);
      const freqShopee = numberFromValue(row.Freq_Shopee ?? row.freq_shopee ?? 0);
      const tiktok = numberFromValue(row.Sales_Tiktok ?? row.Tiktok ?? row.sales_tiktok ?? 0);
      const freqTiktok = numberFromValue(row.Freq_Tiktok ?? row.freq_tiktok ?? 0);
      const web = numberFromValue(row.Sales_Web ?? row.Web ?? row.sales_web ?? 0);
      const freqWeb = numberFromValue(row.Freq_Web ?? row.freq_web ?? 0);
      const total = shopee + tiktok + web;
      const title = mode === 'total' ? `*TOTAL ONLINE - ${cabang}*` : `*ONLINE CABANG ${cabang}*`;

      return [
        title,
        `Tanggal: ${tanggal}`,
        `Shopee: ${formatRp(shopee)} | Frek: ${freqShopee}`,
        `Tiktok: ${formatRp(tiktok)} | Frek: ${freqTiktok}`,
        `Web: ${formatRp(web)} | Frek: ${freqWeb}`,
        `Total: ${formatRp(total)}`,
        '',
        'Terima kasih.'
      ].join('\n');
    }

    async function copyTextToClipboard(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }

      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    async function handleCopyToWa(row, tableType, mode = 'cabang') {
      if (tableType === 'sales') {
        const rawDate = row.Tanggal || row.tanggal || row.Tgl || row.tgl || new Date().toISOString().split('T')[0];
        const normalizedDate = normalizeDateValue(rawDate) || rawDate;
        const cabangCode = String(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || '').toUpperCase();

        if (mode === 'cabang') {
          await copyCabangForDate(cabangCode, normalizedDate);
          return;
        }

        if (mode === 'total') {
          await copyTotalForDate(normalizedDate);
          return;
        }
      }

      const text = tableType === 'sales' ? buildSalesWaText(row, mode) : buildOnlineWaText(row, mode);
      const titleText = tableType === 'sales' ? 'Laporan Sales' : 'Laporan Online';

      try {
        await copyTextToClipboard(text);
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Disalin!',
          text: titleText + ' telah siap dikirim.',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981'
        });
      } catch (error) {
        console.error('Gagal copy to WA:', error);
        Swal.fire({
          icon: 'error',
          title: 'Gagal',
          text: 'Teks tidak bisa disalin, silakan coba lagi.'
        });
      }
    }

    document.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-copy-wa]');
      if (!button) return;

      try {
        const tableType = button.dataset.copyWa;
        const mode = button.dataset.copyMode || 'cabang';
        const rowText = button.dataset.row;
        if (!rowText) return;

        const row = JSON.parse(decodeURIComponent(rowText));
        await handleCopyToWa(row, tableType, mode);
      } catch (error) {
        console.error('Gagal menangani tombol copy WA:', error);
      }
    });

    function setToday() {
      const today = getLocalDateISO();
      const salesDate = document.getElementById('inDate');
      const onlineDate = document.getElementById('inDateOnline');
      if (salesDate) salesDate.value = today;
      if (onlineDate) onlineDate.value = today;
      if (typeof updateStatusTombolRPS === 'function') updateStatusTombolRPS(today);
    }

    function getSalesRowRef(row) {
      const id = row && (row.id ?? row.ID ?? row.Id ?? row.row_id ?? row.rowId);
      const date = row && (row.Tanggal ?? row.tanggal ?? row.Tgl ?? row.tgl ?? '');
      const branch = row && (row.ID_Cabang ?? row.id_cabang ?? row.Cabang ?? row.cabang ?? row.Unit ?? row.unit ?? 'ALL');
      return {
        id: id !== undefined && id !== null && id !== '' ? Number(id) : null,
        date: normalizeDateValue(date),
        branch: normalizeCabangValue(branch)
      };
    }

    function getOnlineRowRef(row) {
      const id = row && (row.id ?? row.ID ?? row.Id ?? row.row_id ?? row.rowId);
      const date = row && (row.Tanggal ?? row.tanggal ?? row.Tgl ?? row.tgl ?? '');
      const branch = row && (row.ID_Cabang ?? row.id_cabang ?? row.Cabang ?? row.cabang ?? row.Unit ?? row.unit ?? 'ONLINE');
      return {
        id: id !== undefined && id !== null && id !== '' ? Number(id) : null,
        date: normalizeDateValue(date),
        branch: normalizeCabangValue(branch)
      };
    }

    function setSalesFormForEdit(row) {
      const ref = getSalesRowRef(row);
      document.getElementById('inDate').value = ref.date || '';
      document.getElementById('posX').value = formatInputNumber(numberFromValue(row.Sales_PosX ?? row.Sales_POSX ?? row.PosX ?? row.posX ?? 0, 0));
      document.getElementById('fPosX').value = numberFromValue(row.Freq_PosX ?? row.Freq_POSX ?? row.FreqPosX ?? row.freqPosX ?? 0, 0);
      document.getElementById('grab').value = formatInputNumber(numberFromValue(row.Sales_Grabmart ?? row.Sales_Grab ?? row.Grabmart ?? row.grab ?? 0, 0));
      document.getElementById('fGrab').value = numberFromValue(row.Freq_Grabmart ?? row.Freq_Grab ?? row.FreqGrabmart ?? row.freqGrab ?? 0, 0);
      document.getElementById('editId').value = ref.id ?? '';
      document.getElementById('editBranch').value = ref.branch || 'ALL';
      document.getElementById('btnS').textContent = 'Update Sales';
      document.getElementById('btnCancel').classList.remove('hidden');
      document.getElementById('formTitle').textContent = 'EDIT SALES';
      document.getElementById('inDate').focus();
    }

    function setOnlineFormForEdit(row) {
      const ref = getOnlineRowRef(row);
      document.getElementById('inDateOnline').value = ref.date || '';
      document.getElementById('shopee').value = formatInputNumber(numberFromValue(row.Sales_Shopee ?? row.Shopee ?? row.sales_shopee ?? 0, 0));
      document.getElementById('fShopee').value = numberFromValue(row.Freq_Shopee ?? row.freq_shopee ?? 0, 0);
      document.getElementById('tiktok').value = formatInputNumber(numberFromValue(row.Sales_Tiktok ?? row.Tiktok ?? row.sales_tiktok ?? 0, 0));
      document.getElementById('fTiktok').value = numberFromValue(row.Freq_Tiktok ?? row.freq_tiktok ?? 0, 0);
      document.getElementById('web').value = formatInputNumber(numberFromValue(row.Sales_Web ?? row.Web ?? row.sales_web ?? 0, 0));
      document.getElementById('fWeb').value = numberFromValue(row.Freq_Web ?? row.freq_web ?? 0, 0);
      document.getElementById('editIdOnline').value = ref.id ?? '';
      document.getElementById('editOnlineKey').value = `${ref.date}|${ref.branch}`;
      document.getElementById('editOnlineBranch').value = ref.branch || 'ONLINE';
      document.getElementById('btnO').textContent = 'Update Online';
      document.getElementById('btnCancelOnline').classList.remove('hidden');
      document.getElementById('formTitleOnline').textContent = 'EDIT ONLINE';
      document.getElementById('inDateOnline').focus();
    }

    function cancelEdit() {
      document.getElementById('editId').value = '';
      document.getElementById('editBranch').value = '';
      document.getElementById('inDate').value = '';
      document.getElementById('posX').value = '';
      document.getElementById('fPosX').value = '';
      document.getElementById('grab').value = '';
      document.getElementById('fGrab').value = '';
      document.getElementById('btnS').textContent = 'Simpan Sales';
      document.getElementById('btnCancel').classList.add('hidden');
      document.getElementById('formTitle').textContent = 'INPUT SALES';
    }

    function cancelEditOnline() {
      document.getElementById('editIdOnline').value = '';
      document.getElementById('editOnlineKey').value = '';
      document.getElementById('editOnlineBranch').value = '';
      document.getElementById('inDateOnline').value = '';
      document.getElementById('shopee').value = '';
      document.getElementById('fShopee').value = '';
      document.getElementById('tiktok').value = '';
      document.getElementById('fTiktok').value = '';
      document.getElementById('web').value = '';
      document.getElementById('fWeb').value = '';
      document.getElementById('btnO').textContent = 'Simpan Online';
      document.getElementById('btnCancelOnline').classList.add('hidden');
      document.getElementById('formTitleOnline').textContent = 'INPUT ONLINE';
    }

    async function save() {
      if (!dbClient) return;

      const dateValue = normalizeDateValue(document.getElementById('inDate').value);
      const posValue = readNumericInput('posX', 0);
      const freqPosValue = readNumericInput('fPosX', 0);
      const grabValue = readNumericInput('grab', 0);
      const freqGrabValue = readNumericInput('fGrab', 0);
      const editId = document.getElementById('editId').value;
      const branchValue = normalizeCabangValue(document.getElementById('editBranch').value || session?.ID_Cabang || session?.branchId || session?.Cabang || 'ALL');

      if (!dateValue) {
        Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'Tanggal wajib diisi.' });
        return;
      }

      if (posValue === 0) {
        Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'PosX wajib diisi.' });
        return;
      }

      if (freqPosValue === 0) {
        Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'Frek PosX wajib diisi.' });
        return;
      }

      // --- 1. OTOMATIS HITUNG TOTAL & TOTAL FREQ ---
      const totalSalesValue = posValue + grabValue;
      const totalFreqValue = freqPosValue + freqGrabValue;

      // --- 2. OTOMATIS TENTUKAN NAMA HARI BERDASARKAN TANGGAL ---
      const daysList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const dateObjForDay = new Date(`${dateValue}T00:00:00`);
      const namaHari = !Number.isNaN(dateObjForDay.getTime()) ? daysList[dateObjForDay.getDay()] : '';

      // --- 3. AMBIL USERNAME AKTIF DARI SESI / REF_USER ---
      let currentUsername = session?.username || session?.Username || session?.nama || branchValue;
      try {
        if (session?.user_id || session?.id) {
          const { data: userRef } = await dbClient.from('Ref_User').select('username').eq('id', session.user_id || session.id).single();
          if (userRef && userRef.username) currentUsername = userRef.username;
        }
      } catch (e) {
        console.warn('Gagal mengambil username dari Ref_User:', e);
      }

      // --- 4. SUSUN PAYLOAD LENGKAP UNTUK SUPABASE ---
      const payload = {
        Tanggal: dateValue,
        ID_Cabang: branchValue,
        Sales_PosX: posValue,
        Freq_PosX: freqPosValue,
        Sales_Grabmart: grabValue,
        Freq_Grabmart: freqGrabValue,
        Total_Sales: totalSalesValue, // <-- Masuk ke Supabase
        Total_Freq: totalFreqValue,   // <-- Masuk ke Supabase
        Input_By: currentUsername,     // <-- Masuk ke Supabase
        Hari: namaHari                 // <-- Otomatis terisi nama hari (Senin, Selasa, dll)
      };

      try {
        let duplicateQuery = dbClient.from('Data_Penjualan').select('id, Tanggal, ID_Cabang').eq('Tanggal', dateValue).eq('ID_Cabang', branchValue);
        if (editId) duplicateQuery = duplicateQuery.neq('id', Number(editId));

        const { data: duplicateRows, error: duplicateError } = await duplicateQuery;
        if (duplicateError) throw duplicateError;

        if (duplicateRows && duplicateRows.length > 0) {
          Swal.fire({
            icon: 'warning',
            title: 'Data sudah tersimpan',
            text: 'Tanggal dan cabang ini sudah ada di Data_Penjualan. Silakan hapus data lama lalu input kembali.'
          });
          return;
        }

        if (editId) {
          const { error } = await dbClient.from('Data_Penjualan').update(payload).eq('id', Number(editId));
          if (error) throw error;
        } else {
          const { error } = await dbClient.from('Data_Penjualan').insert([payload]);
          if (error) throw error;
        }

        cancelEdit();
        await loadSalesHistory();
        if (typeof updateStatusTombolRPS === 'function') updateStatusTombolRPS(document.getElementById('inDate')?.value || getLocalDateISO());
        Swal.fire({ icon: 'success', title: 'Berhasil', text: editId ? 'Data sales berhasil diperbarui.' : 'Data sales berhasil ditambah.' });
      } catch (error) {
        console.error('Gagal simpan sales:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Proses simpan sales gagal.' });
      }
    }
    async function saveOnline() {
  if (!dbClient) return;

  const dateValue = normalizeDateValue(document.getElementById('inDateOnline').value);
  const shopeeValue = readNumericInput('shopee', 0);
  const freqShopeeValue = readNumericInput('fShopee', 0);
  const tiktokValue = readNumericInput('tiktok', 0);
  const freqTiktokValue = readNumericInput('fTiktok', 0);
  const webValue = readNumericInput('web', 0);
  const freqWebValue = readNumericInput('fWeb', 0);
  const editId = document.getElementById('editIdOnline').value;
  const branchValue = normalizeCabangValue(document.getElementById('editOnlineBranch').value || session?.ID_Cabang || session?.branchId || session?.Cabang || 'ONLINE');

  if (!dateValue) {
    Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'Tanggal wajib diisi.' });
    return;
  }

  // --- HITUNG TOTAL SALES & TOTAL FREQ ---
  const totalSalesValue = shopeeValue + tiktokValue + webValue;
  const totalFreqValue = freqShopeeValue + freqTiktokValue + freqWebValue;

  // --- AMBIL USERNAME AKTIF ---
  let currentUsername = session?.username || session?.Username || session?.nama || 'System';
  try {
    if (session?.user_id || session?.id) {
      const { data: userRef } = await dbClient.from('Ref_User').select('username').eq('id', session.user_id || session.id).single();
      if (userRef && userRef.username) currentUsername = userRef.username;
    }
  } catch (e) {
    console.warn('Gagal mengambil username dari Ref_User:', e);
  }

  // Menyesuaikan dengan nama kolom di Supabase: Total_Online & Total_Freqon
  const payload = {
    Tanggal: dateValue,
    ID_Cabang: branchValue,
    Sales_Shopee: shopeeValue,
    Freq_Shopee: freqShopeeValue,
    Sales_Tiktok: tiktokValue,
    Freq_Tiktok: freqTiktokValue,
    Sales_Web: webValue,
    Freq_Web: freqWebValue,
    Total_Online: totalSalesValue,
    Total_Freqon: totalFreqValue,
    Input_By: currentUsername
  };

  try {
    let result;
    if (editId) {
      result = await dbClient.from('Data_Online').update(payload).eq('id', Number(editId));
    } else {
      result = await dbClient.from('Data_Online').insert([payload]);
    }

    if (result.error) {
      console.error('Detail Error Supabase:', result.error);
      throw result.error;
    }

    cancelEditOnline();
    if (typeof loadOnlineHistory === 'function') await loadOnlineHistory();
    
    Swal.fire({ icon: 'success', title: 'Berhasil', text: editId ? 'Data online berhasil diperbarui.' : 'Data online berhasil ditambah.' });
  } catch (error) {
    console.error('Gagal simpan online:', error);
    Swal.fire({ 
      icon: 'error', 
      title: 'Gagal', 
      text: 'Proses simpan online gagal: ' + (error.message || JSON.stringify(error)) 
    });
  }
}
    async function editSalesRow(rowId, rowDate, rowBranch) {
      try {
        let row = null;
        const idValue = rowId !== null && rowId !== undefined && rowId !== '' && rowId !== 'null' ? Number(rowId) : null;
        if (idValue) {
          const { data, error } = await dbClient.from('Data_Penjualan').select('*').eq('id', idValue).limit(1);
          if (!error && data && data.length) row = data[0];
        }

        if (!row && rowDate) {
          const { data, error } = await dbClient.from('Data_Penjualan').select('*').eq('Tanggal', normalizeDateValue(rowDate)).eq('ID_Cabang', normalizeCabangValue(rowBranch || 'ALL')).limit(1);
          if (!error && data && data.length) row = data[0];
        }

        if (!row) {
          Swal.fire({ icon: 'error', title: 'Data tidak ditemukan', text: 'Row yang ingin di-edit tidak ditemukan di database.' });
          return;
        }

        setSalesFormForEdit(row);
      } catch (error) {
        console.error('Gagal edit sales:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Tidak bisa membuka form edit sales.' });
      }
    }

    async function deleteSalesRow(rowId, rowDate, rowBranch) {
      const targetId = rowId !== null && rowId !== undefined && rowId !== '' && rowId !== 'null' ? Number(rowId) : null;
      const confirmed = await Swal.fire({
        title: 'Yakin hapus data ini?',
        text: 'Data yang dihapus tidak bisa dikembalikan.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Ya, Hapus',
        cancelButtonText: 'Batal'
      });

      if (!confirmed.isConfirmed) return;

      try {
        let idValue = targetId;
        if (!idValue && rowDate) {
          const rowToDelete = await dbClient.from('Data_Penjualan').select('id').eq('Tanggal', normalizeDateValue(rowDate)).eq('ID_Cabang', normalizeCabangValue(rowBranch || 'ALL')).limit(1);
          if (rowToDelete.data && rowToDelete.data.length) {
            idValue = rowToDelete.data[0].id;
          }
        }

        if (!idValue) {
          Swal.fire({ icon: 'warning', title: 'Tidak ada target', text: 'Data yang akan dihapus tidak ditemukan.' });
          return;
        }

        const { error } = await dbClient.from('Data_Penjualan').delete().eq('id', idValue);
        if (error) throw error;
        await loadSalesHistory();
        if (typeof updateStatusTombolRPS === 'function') updateStatusTombolRPS(document.getElementById('inDate')?.value || getLocalDateISO());
        Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Data sales berhasil dihapus.' });
      } catch (error) {
        console.error('Gagal hapus sales:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Data sales gagal dihapus.' });
      }
    }

    async function editOnlineRow(rowId, rowDate, rowBranch) {
      try {
        let row = null;
        const idValue = rowId !== null && rowId !== undefined && rowId !== '' && rowId !== 'null' ? Number(rowId) : null;
        if (idValue) {
          const { data, error } = await dbClient.from('Data_Online').select('*').eq('id', idValue).limit(1);
          if (!error && data && data.length) row = data[0];
        }

        if (!row && rowDate) {
          const { data, error } = await dbClient.from('Data_Online').select('*').eq('Tanggal', normalizeDateValue(rowDate)).eq('ID_Cabang', normalizeCabangValue(rowBranch || 'ONLINE')).limit(1);
          if (!error && data && data.length) row = data[0];
        }

        if (!row) {
          Swal.fire({ icon: 'error', title: 'Data tidak ditemukan', text: 'Row online yang ingin di-edit tidak ditemukan di database.' });
          return;
        }

        setOnlineFormForEdit(row);
      } catch (error) {
        console.error('Gagal edit online:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Tidak bisa membuka form edit online.' });
      }
    }

    async function deleteOnlineRow(rowId, rowDate, rowBranch) {
      const targetId = rowId !== null && rowId !== undefined && rowId !== '' && rowId !== 'null' ? Number(rowId) : null;
      const confirmed = await Swal.fire({
        title: 'Yakin hapus data ini?',
        text: 'Data yang dihapus tidak bisa dikembalikan.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Ya, Hapus',
        cancelButtonText: 'Batal'
      });

      if (!confirmed.isConfirmed) return;

      try {
        let idValue = targetId;
        if (!idValue && rowDate) {
          const rowToDelete = await dbClient.from('Data_Online').select('id').eq('Tanggal', normalizeDateValue(rowDate)).eq('ID_Cabang', normalizeCabangValue(rowBranch || 'ONLINE')).limit(1);
          if (rowToDelete.data && rowToDelete.data.length) {
            idValue = rowToDelete.data[0].id;
          }
        }

        if (!idValue) {
          Swal.fire({ icon: 'warning', title: 'Tidak ada target', text: 'Data yang akan dihapus tidak ditemukan.' });
          return;
        }

        const { error } = await dbClient.from('Data_Online').delete().eq('id', idValue);
        if (error) throw error;
        await loadOnlineHistory();
        Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Data online berhasil dihapus.' });
      } catch (error) {
        console.error('Gagal hapus online:', error);
        Swal.fire({ icon: 'error', title: 'Gagal', text: 'Data online gagal dihapus.' });
      }
    }

    async function loadSalesHistory() {
      const table = document.getElementById('hTable');
      if (!table || !dbClient) return;

      try {
        const { data, error } = await dbClient
          .from('Data_Penjualan')
          .select('*')
          .order('Tanggal', { ascending: false })
          .limit(75);

        if (error) throw error;

        if (!data || !data.length) {
          table.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-gray-400">Belum ada data sales.</td></tr>';
          return;
        }

        const readyDates = new Set();
        const dateBranchMap = new Map();
        const requiredBranches = ['kgd', 'cdk', 'pkp', 'cpy'];

        (data || []).forEach((row) => {
          const salesDate = normalizeDateValue(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
          if (!salesDate) return;

          const cabang = normalizeCabangForRpsCheck(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || '');
          if (!cabang || !requiredBranches.includes(cabang)) return;

          if (!dateBranchMap.has(salesDate)) dateBranchMap.set(salesDate, new Set());
          dateBranchMap.get(salesDate).add(cabang);
        });

        dateBranchMap.forEach((cabangs, dateKey) => {
          if (requiredBranches.every((branch) => cabangs.has(branch))) {
            readyDates.add(dateKey);
          }
        });

        table.innerHTML = data.map((row) => {
          const tanggal = normalizeHistoryDate(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
          const cabang = String(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || 'ALL').toUpperCase();
          const posX = numberFromValue(row.Sales_PosX ?? row.Sales_POSX ?? row.PosX ?? row.posX ?? 0);
          const grab = numberFromValue(row.Sales_Grabmart ?? row.Sales_Grab ?? row.Grabmart ?? row.grab ?? 0);
          const freqPos = numberFromValue(row.Freq_PosX ?? row.Freq_POSX ?? row.FreqPosX ?? row.freqPosX ?? 0);
          const freqGrab = numberFromValue(row.Freq_Grabmart ?? row.Freq_Grab ?? row.FreqGrabmart ?? row.freqGrab ?? 0);
          const total = posX + grab;
          const totalFreq = freqPos + freqGrab;

          const salesId = row.id ?? row.ID ?? row.Id ?? row.row_id ?? row.rowId ?? null;
          const salesDate = normalizeDateValue(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
          const salesBranch = normalizeCabangValue(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || row.Unit || row.unit || 'ALL');
          const isRowRpsReady = !salesDate || readyDates.has(salesDate);

          return `
            <tr class="border-b border-[#343b47] hover:bg-white/5 align-middle">
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-gray-200">${tanggal}</div>
                  <div class="mt-0.5 text-[8px] uppercase tracking-wide text-gray-400">${cabang}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-cyan-300">${formatRp(posX)}</div>
                  <div class="mt-0.5 text-[8px] text-cyan-200/80">F: ${freqPos}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-green-300">${formatRp(grab)}</div>
                  <div class="mt-0.5 text-[8px] text-green-200/80">F: ${freqGrab}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle text-right">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-black text-white">${formatRp(total)}</div>
                  <div class="mt-0.5 text-[8px] text-gray-400">TF: ${totalFreq}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="flex items-center justify-center gap-1">
                  <button type="button" data-copy-wa="sales" data-copy-mode="cabang" data-row="${encodeURIComponent(JSON.stringify(row))}" class="px-1.5 py-1 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[8px] font-black uppercase leading-none">Cabang</button>
                  <button type="button" data-copy-wa="sales" data-copy-mode="total" data-row="${encodeURIComponent(JSON.stringify(row))}" class="px-1.5 py-1 rounded text-[8px] font-black uppercase leading-none ${isRowRpsReady ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-gray-500/20 text-gray-400 border border-gray-500/30 cursor-not-allowed opacity-50'}" ${isRowRpsReady ? '' : 'disabled'}>RPS</button>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="flex items-center justify-end gap-1 whitespace-nowrap">
                  <button type="button" onclick="editSalesRow(${salesId ?? 'null'}, '${salesDate}', '${salesBranch}')" class="px-1.5 py-1 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[8px] font-black uppercase leading-none">Edit</button>
                  <button type="button" onclick="deleteSalesRow(${salesId ?? 'null'}, '${salesDate}', '${salesBranch}')" class="px-1.5 py-1 rounded bg-red-500/15 text-red-300 border border-red-500/30 text-[8px] font-black uppercase leading-none">Hapus</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');

        if (typeof updateStatusTombolRPS === 'function') updateStatusTombolRPS(document.getElementById('inDate')?.value || getLocalDateISO());
      } catch (error) {
        console.error('Gagal memuat history Data_Penjualan:', error);
        table.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-red-300">Gagal memuat history sales.</td></tr>';
      }
    }

    async function loadOnlineHistory() {
      const table = document.getElementById('hTableOnline');
      if (!table || !dbClient) return;

      const candidates = ['Data_Online', 'Data_Onlie'];
      let rows = [];

      for (const tableName of candidates) {
        try {
          const { data, error } = await dbClient.from(tableName).select('*').order('Tanggal', { ascending: false }).limit(75);
          if (!error && Array.isArray(data) && data.length) {
            rows = data;
            break;
          }
        } catch (err) {
          console.warn('Cek table online gagal:', tableName, err);
        }
      }

      try {
        if (!rows.length) {
          table.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-gray-400">Belum ada data online.</td></tr>';
          return;
        }

        table.innerHTML = rows.map((row) => {
          const tanggal = normalizeHistoryDate(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
          const cabang = String(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || 'ONLINE').toUpperCase();
          const shopee = numberFromValue(row.Sales_Shopee ?? row.Shopee ?? row.sales_shopee ?? 0);
          const freqShopee = numberFromValue(row.Freq_Shopee ?? row.freq_shopee ?? 0);
          const tiktok = numberFromValue(row.Sales_Tiktok ?? row.Tiktok ?? row.sales_tiktok ?? 0);
          const freqTiktok = numberFromValue(row.Freq_Tiktok ?? row.freq_tiktok ?? 0);
          const web = numberFromValue(row.Sales_Web ?? row.Web ?? row.sales_web ?? 0);
          const freqWeb = numberFromValue(row.Freq_Web ?? row.freq_web ?? 0);
          const total = shopee + tiktok + web;
          const totalFreq = freqShopee + freqTiktok + freqWeb;
          const onlineId = row.id ?? row.ID ?? row.Id ?? row.row_id ?? row.rowId ?? null;
          const onlineDate = normalizeDateValue(row.Tanggal || row.tanggal || row.Tgl || row.tgl || '');
          const onlineBranch = normalizeCabangValue(row.ID_Cabang || row.id_cabang || row.Cabang || row.cabang || row.Unit || row.unit || 'ONLINE');

          return `
            <tr class="border-b border-[#343b47] hover:bg-white/5 align-middle">
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-gray-200">${tanggal}</div>
                  <div class="mt-0.5 text-[8px] uppercase tracking-wide text-gray-400">${cabang}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-orange-300">${formatRp(shopee)}</div>
                  <div class="mt-0.5 text-[8px] text-orange-200/80">F: ${freqShopee}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-pink-300">${formatRp(tiktok)}</div>
                  <div class="mt-0.5 text-[8px] text-pink-200/80">F: ${freqTiktok}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-bold text-blue-300">${formatRp(web)}</div>
                  <div class="mt-0.5 text-[8px] text-blue-200/80">F: ${freqWeb}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle text-right">
                <div class="leading-[1.15]">
                  <div class="text-[10px] font-black text-white">${formatRp(total)}</div>
                  <div class="mt-0.5 text-[8px] text-gray-400">F: ${totalFreq}</div>
                </div>
              </td>
              <td class="p-1.5 align-middle">
                <div class="flex items-center justify-end gap-1 whitespace-nowrap">
                  <button type="button" onclick="editOnlineRow(${onlineId ?? 'null'}, '${onlineDate}', '${onlineBranch}')" class="px-1.5 py-1 rounded bg-orange-500/15 text-orange-300 border border-orange-500/30 text-[8px] font-black uppercase leading-none">Edit</button>
                  <button type="button" onclick="deleteOnlineRow(${onlineId ?? 'null'}, '${onlineDate}', '${onlineBranch}')" class="px-1.5 py-1 rounded bg-red-500/15 text-red-300 border border-red-500/30 text-[8px] font-black uppercase leading-none">Hapus</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
      } catch (error) {
        console.error('Gagal memuat history Data_Online:', error);
        table.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-red-300">Gagal memuat history online.</td></tr>';
      }
    }

    async function getDashboardData(userRole, branchId, filterBranch = null, filterYear = null) {
  try {
    console.log("Memuat seluruh data dashboard dari Supabase (Bypass Limit 1000 & Strict Match Dinamis Ref_Cabang)...");

    // 1. Ambil data referensi cabang dari tabel Ref_Cabang (Urut berdasarkan kolom 'No')
    let cabangRes = await dbClient.from('Ref_Cabang').select('*').order('No', { ascending: true });
    let cabangRows = (cabangRes.data || []).filter(r => {
      let id = String(r.ID_Cabang || '').trim().toLowerCase();
      return id !== 'office' && id !== 'online';
    });

    // Buat daftar cabang dinamis berdasarkan Ref_Cabang
    let dynamicBranches = cabangRows.map(r => r.ID_Cabang.toString().toLowerCase().trim());

    let allSalesRows = [];
    let pageSize = 1000;
    let page = 0;
    let fetchMore = true;

    while (fetchMore) {
      let start = page * pageSize;
      let end = start + pageSize - 1;
      
      let { data, error } = await dbClient
        .from('Data_Penjualan')
        .select('*')
        .order('Tanggal', { ascending: false })
        .range(start, end);

      if (error) {
        console.error("Gagal mengambil batch Data_Penjualan:", error);
        break;
      }

      if (data && data.length > 0) {
        allSalesRows = allSalesRows.concat(data);
        if (data.length < pageSize) {
          fetchMore = false;
        } else {
          page++;
        }
      } else {
        fetchMore = false;
      }
    }

    let targetsM = {};
    let targetsY = {};
    let currentRealYear = new Date().getFullYear();
    let currYear = filterYear ? parseInt(filterYear) : currentRealYear;
    
    let monthsElapsed = (currYear === currentRealYear) ? (new Date().getMonth() + 1) : 12;

    cabangRows.forEach(r => {
      if (r.ID_Cabang) {
        let b = r.ID_Cabang.toString().toLowerCase().trim();
        let tBulanan = Number(r.Target_Bulanan) || Number(r.target_bulanan) || 0;
        targetsM[b] = tBulanan;
        targetsY[b] = tBulanan * monthsElapsed;
      }
    });

    const activeFilterBranch = (filterBranch && filterBranch !== 'all' && filterBranch !== '') ? filterBranch.toLowerCase().trim() : 'all';

    let matrixSales = { pos: {}, grab: {} };
    let matrixFreq = { pos: {}, grab: {} };

    dynamicBranches.forEach(b => {
      matrixSales.pos[b] = new Array(12).fill(0);
      matrixSales.grab[b] = new Array(12).fill(0);
      matrixFreq.pos[b] = new Array(12).fill(0);
      matrixFreq.grab[b] = new Array(12).fill(0);
    });

    let last7Days = [];
    let now = new Date();
    for (let i = 6; i >= 0; i--) {
      let d = new Date(now);
      d.setDate(now.getDate() - i);
      let yyyy = d.getFullYear();
      let mm = String(d.getMonth() + 1).padStart(2, '0');
      let dd = String(d.getDate()).padStart(2, '0');
      last7Days.push({ dateStr: `${yyyy}-${mm}-${dd}`, label: `${dd}/${mm}`, pos: 0, grab: 0 });
    }

    const createDataObj = () => ({ pos: 0, grab: 0 });
    let monY = { total: createDataObj() };
    let monM = { total: createDataObj() };
    let monYearTotal = { total: createDataObj() };
    let contribPos = {}, contribGrab = {};

    dynamicBranches.forEach(b => {
      monY[b] = createDataObj();
      monM[b] = createDataObj();
      monYearTotal[b] = createDataObj();
      contribPos[b] = 0;
      contribGrab[b] = 0;
    });
    
    let totalPos = 0, totalGrab = 0, totalFreqP = 0, totalFreqG = 0, validEntries = [];

    let yesterdayObj = new Date(now);
    yesterdayObj.setDate(now.getDate() - 1);
    let targetYesterdayStr = `${yesterdayObj.getFullYear()}-${String(yesterdayObj.getMonth() + 1).padStart(2, '0')}-${String(yesterdayObj.getDate()).padStart(2, '0')}`;
    let activeMonthIdx = yesterdayObj.getMonth(); 

    let ytdStartDate = `${currYear}-01-01`;
    let ytdEndDate = (currYear === currentRealYear) ? targetYesterdayStr : `${currYear}-12-31`;

    let cardCollected = {};
    dynamicBranches.forEach(b => cardCollected[b] = false);

    allSalesRows.forEach((row, index) => {
      if (!row.Tanggal || !row.ID_Cabang) return;

      let rawTanggal = row.Tanggal ? row.Tanggal.toString().trim() : '';
      let rawTglStr = rawTanggal.split('T')[0].split(' ')[0].replace(/\//g, '-');
      let dateParts = rawTglStr.split('-');
      if (dateParts.length < 3) return;

      let rYear = Number(dateParts[0]);
      let rMonthIdx = Number(dateParts[1]) - 1;
      let rDateStr = rawTglStr;

      let rawBranch = row.ID_Cabang.toString().toLowerCase().trim();
      let branch = dynamicBranches.includes(rawBranch) ? rawBranch : null;
      if (!branch) {
        let matched = dynamicBranches.find(b => rawBranch.includes(b));
        if (matched) branch = matched;
      }
      if (!branch) return;

      let vP = Number(row.Sales_PosX) || 0;
      let fP = Number(row.Freq_PosX) || 0;
      let vG = Number(row.Sales_Grabmart) || 0;
      let fG = Number(row.Freq_Grabmart) || 0;

      if (rDateStr === targetYesterdayStr && cardCollected.hasOwnProperty(branch) && !cardCollected[branch]) {
        monY[branch].pos = vP;
        monY[branch].grab = vG;
        cardCollected[branch] = true;
      }

      if (rYear === currYear) {
        if (activeFilterBranch === 'all' || branch === activeFilterBranch) {
          if (matrixSales.pos[branch]) {
            matrixSales.pos[branch][rMonthIdx] += vP;
            matrixSales.grab[branch][rMonthIdx] += vG;
            matrixFreq.pos[branch][rMonthIdx] += fP;
            matrixFreq.grab[branch][rMonthIdx] += fG;

            monYearTotal[branch].pos += vP;
            monYearTotal[branch].grab += vG;
          }
        }

        if (rDateStr >= ytdStartDate && rDateStr <= ytdEndDate) {
          if (activeFilterBranch === 'all' || branch === activeFilterBranch) {
            totalPos += vP;
            totalGrab += vG;
            totalFreqP += fP;
            totalFreqG += fG;
          }
        }
      }

      if (rYear === currentRealYear && rMonthIdx === activeMonthIdx) {
        if (activeFilterBranch === 'all' || branch === activeFilterBranch) {
          if (monM[branch]) {
            monM[branch].pos += vP;
            monM[branch].grab += vG;
            monM.total.pos += vP;
            monM.total.grab += vG;
            if (contribPos.hasOwnProperty(branch)) {
              contribPos[branch] += vP;
              contribGrab[branch] += vG;
            }
          }
        }
      }

      last7Days.forEach(day => {
        if (rDateStr === day.dateStr) {
          if (activeFilterBranch === 'all' || branch === activeFilterBranch) {
            day.pos += vP;
            day.grab += vG;
          }
        }
      });
    });

    // Hitung total keseluruhan untuk 5 card kemarin secara dinamis
    monY.total.pos = 0;
    monY.total.grab = 0;
    dynamicBranches.forEach(b => {
      if (monY[b]) {
        monY.total.pos += monY[b].pos;
        monY.total.grab += monY[b].grab;
      }
    });

    return {
      status: "success",
      totalPos,
      totalGrab,
      totalFreqP,
      totalFreqG,
      totalFreq: (totalFreqP + totalFreqG),
      monY,
      monM,
      monYearTotal,
      targetsM,
      targetsY,
      contribPos,
      contribGrab,
      matrixSales,
      matrixFreq,
      branches: dynamicBranches,
      cabangRows,
      lineLabels: last7Days.map(d => d.label),
      linePos: last7Days.map(d => d.pos),
      lineGrab: last7Days.map(d => d.grab)
    };
  } catch (e) {
    console.error("Error getDashboardData:", e);
    return { status: "error", message: e.toString() };
  }
}

async function updateUI() { 
  const branchFilterEl = document.getElementById('branchFilter');
  const matrixYearEl = document.getElementById('matrixYear');

  const f = branchFilterEl ? branchFilterEl.value : 'all';
  const currentRealYear = new Date().getFullYear();
  const y = matrixYearEl ? matrixYearEl.value : currentRealYear; 

  let role = (typeof session !== 'undefined' && session && session.role) ? session.role : 'OWNER';
  let bId = (typeof session !== 'undefined' && session && session.branchId) ? session.branchId : 'all';

  let data = await getDashboardData(role, bId, f, y);

  if (!data || data.status === "error") {
    console.error("Gagal memuat UI dashboard:", data?.message);
    return; 
  }

  currentData = data; 

  // --- DINAMIS PAS 5 TAHUN KEBELAKANG (Contoh: 2026 s.d. 2022) ---
  if (matrixYearEl) {
    let selectedYear = matrixYearEl.value || y;
    matrixYearEl.innerHTML = '';
    for (let yr = currentRealYear; yr >= currentRealYear - 4; yr--) {
      let opt = document.createElement('option');
      opt.value = yr;
      opt.innerText = yr;
      if (String(yr) === String(selectedYear)) opt.selected = true;
      matrixYearEl.appendChild(opt);
    }
  }

  // Inisialisasi Dropdown Filter Cabang secara Dinamis Berdasarkan Ref_Cabang
  if (branchFilterEl) {
    let currentSelectedBranch = branchFilterEl.value || f;
    branchFilterEl.innerHTML = '<option value="all">SEMUA CABANG</option>';
    data.branches.forEach(b => {
      let opt = document.createElement('option');
      opt.value = b;
      opt.innerText = b.toUpperCase();
      if (b === currentSelectedBranch) opt.selected = true;
      branchFilterEl.appendChild(opt);
    });
  }

  const vPosEl = document.getElementById('vPos');
  if (vPosEl) {
    vPosEl.innerText = "Rp " + fmt(data.totalPos); 
    document.getElementById('vGrab').innerText = "Rp " + fmt(data.totalGrab); 
    document.getElementById('vFreq').innerText = fmt(data.totalFreq); 
    document.getElementById('vFreqP').innerText = fmt(data.totalFreqP); 
    document.getElementById('vFreqG').innerText = fmt(data.totalFreqG); 
    
    let totAll = data.totalPos + data.totalGrab || 1; 
    const barPos = document.getElementById('barPos');
    const barGrab = document.getElementById('barGrab');
    if (barPos) barPos.style.width = (data.totalPos / totAll * 100) + "%"; 
    if (barGrab) barGrab.style.width = (data.totalGrab / totAll * 100) + "%"; 

    if (document.getElementById('rowY')) {
      const cls = ['border-cyan-500', 'border-purple-500', 'border-orange-500', 'border-pink-500', 'border-indigo-500', 'border-emerald-500']; 
      
      const buildCards = (source, label) => {
        let htmlCards = '';
        data.branches.forEach((b, i) => {
          let cardBrd = cls[i % cls.length];
          let posVal = source[b] ? source[b].pos : 0;
          let grabVal = source[b] ? source[b].grab : 0;
          htmlCards += `<div class="card-mon ${cardBrd} glass p-4 bg-[#21252d]"><p class="label-mini mb-3">${b.toUpperCase()} ${label}</p><div class="flex justify-between items-center mb-2"><span class="text-[8px] text-cyan-400 font-black">PosX</span><span class="val-mini text-white font-bold text-[11px]">Rp ${fmt(posVal)}</span></div><div class="flex justify-between items-center"><span class="text-[8px] text-green-400 font-black">Grab</span><span class="val-mini text-white font-bold text-[11px]">Rp ${fmt(grabVal)}</span></div></div>`;
        });
        let totPosVal = source['total'] ? source['total'].pos : 0;
        let totGrabVal = source['total'] ? source['total'].grab : 0;
        htmlCards += `<div class="card-mon border-white glass p-4 bg-[#21252d]"><p class="label-mini mb-3">TOTAL ${label}</p><div class="flex justify-between items-center mb-2"><span class="text-[8px] text-cyan-400 font-black">PosX</span><span class="val-mini text-white font-bold text-[11px]">Rp ${fmt(totPosVal)}</span></div><div class="flex justify-between items-center"><span class="text-[8px] text-green-400 font-black">Grab</span><span class="val-mini text-white font-bold text-[11px]">Rp ${fmt(totGrabVal)}</span></div></div>`;
        return htmlCards;
      };
      
      document.getElementById('rowY').innerHTML = buildCards(data.monY, 'KEMARIN'); 

      const buildTargetsWithRPS = (targetSource, currentSource, listId) => { 
        let totalGoal = 0, totalCurr = 0; 
        let h = ""; 
        data.branches.forEach((b, i) => { 
          let curr = currentSource[b] ? currentSource[b].pos : 0; 
          let goal = targetSource[b] || 0; 
          totalGoal += goal; 
          totalCurr += curr; 
          let prg = goal > 0 ? ((curr / goal) * 100).toFixed(1) : 0; 
          const bgCls = ['bg-cyan-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500', 'bg-emerald-500'];
          h += `<div><div class="flex justify-between text-[9px] font-bold mb-1"><span class="text-gray-400 uppercase">${b}</span><span class="${prg >= 100 ? 'text-green-400' : 'text-cyan-400'}">${prg}%</span></div><div class="progress-bar"><div class="progress-fill ${bgCls[i % bgCls.length]}" style="width: ${Math.min(prg, 100)}%"></div></div></div>`; 
        }); 
        let rpsPrg = totalGoal > 0 ? ((totalCurr / totalGoal) * 100).toFixed(1) : 0; 
        let rpsHtml = `<div class="mb-4 bg-white/5 p-2 rounded-lg border border-white/10 shadow-inner"><div class="flex justify-between text-[10px] font-black mb-1"><span class="text-yellow-400 tracking-wider">PERFORMANCE</span><span class="text-yellow-400">${rpsPrg}%</span></div><div class="progress-bar !h-2.5 !bg-black/40"><div class="progress-fill bg-gradient-to-r from-yellow-600 to-yellow-400" style="width: ${Math.min(rpsPrg, 100)}%"></div></div></div>`; 
        const targetEl = document.getElementById(listId);
        if (targetEl) targetEl.innerHTML = rpsHtml + h; 
      }; 

      buildTargetsWithRPS(data.targetsM, data.monM, 'targetListM'); 
      buildTargetsWithRPS(data.targetsY, data.monYearTotal, 'targetListY');
    }
  }

  renderActiveMatrix();

  if (typeof renderCharts === "function") renderCharts(data); 
}

function renderActiveMatrix() { 
  if (!currentData) return;
  let currentMode = window.matrixMode || 'pos';
  const brs = currentData.branches || [];

  const renderMatrixTable = (matrixObj, tbodyId) => {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    
    let html = '';
    let monthlyTotals = new Array(12).fill(0);
    let grandTotal = 0;

    brs.forEach(b => {
      let rowVals = matrixObj && matrixObj[b] ? matrixObj[b] : Array(12).fill(0);
      let rowTotal = rowVals.reduce((a, c) => a + c, 0);
      
      rowVals.forEach((val, idx) => { monthlyTotals[idx] += val; });
      grandTotal += rowTotal;

      html += `<tr class="border-b border-white/5 hover:bg-white/5"><td class="unit-cell font-bold uppercase">${b}</td>`;
      rowVals.forEach(val => { html += `<td class="text-center font-mono">${val === 0 ? '-' : fmt(val)}</td>`; });
      html += `<td class="total-col font-black text-cyan-400 text-right">${fmt(rowTotal)}</td></tr>`;
    });

    html += `<tr class="border-t-2 border-white/20 bg-slate-900 font-black"><td class="unit-cell uppercase !bg-slate-900 !text-yellow-400">TOTAL</td>`;
    monthlyTotals.forEach(mTotal => { html += `<td class="text-center font-mono !text-yellow-400">${mTotal === 0 ? '-' : fmt(mTotal)}</td>`; });
    html += `<td class="total-col !bg-slate-800 !text-yellow-400 text-right">${fmt(grandTotal)}</td></tr>`;

    tbody.innerHTML = html;
  };

  if (currentData.matrixSales) renderMatrixTable(currentData.matrixSales[currentMode], 'matrixBodySales');
  if (currentData.matrixFreq) renderMatrixTable(currentData.matrixFreq[currentMode], 'matrixBodyFreq');
}

function setMatrixMode(mode) {
  window.matrixMode = mode;
  document.getElementById('mBtnPos').className = mode === 'pos' ? 'matrix-btn active' : 'matrix-btn inactive';
  document.getElementById('mBtnGrab').className = mode === 'grab' ? 'matrix-btn active' : 'matrix-btn inactive';
  renderActiveMatrix();
}

let lChart = null;
let pPos = null;
let pGrab = null;

function renderCharts(data) {
  if (lChart) lChart.destroy();
  if (pPos) pPos.destroy();
  if (pGrab) pGrab.destroy();
  
  const chartCls = ['#22d3ee', '#a855f7', '#f97316', '#ec4899', '#10b981', '#3b82f6'];
  const labels = (data.branches || []).map(b => b.toUpperCase());
  
  const ctxWeekly = document.getElementById('weeklyChart') || document.getElementById('cLine');
  if (ctxWeekly) {
    lChart = new Chart(ctxWeekly, {
      type: 'line',
      data: {
        labels: data.lineLabels || [],
        datasets: [
          {
            label: 'PosX',
            data: data.linePos || [],
            borderColor: '#22d3ee',
            backgroundColor: 'rgba(34,211,238,0.1)',
            fill: true,
            tension: 0.4
          },
          {
            label: 'Grab',
            data: data.lineGrab || [],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.1)',
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#ffffff', font: { size: 10 } } },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                let val = context.parsed.y || 0;
                return `${label}: Rp ${fmt(val)}`;
              }
            }
          }
        },
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { 
            ticks: { 
              color: '#94a3b8', 
              font: { size: 9 },
              callback: function(value) {
                return kFmt(value);
              }
            }, 
            grid: { color: 'rgba(255,255,255,0.05)' } 
          }
        }
      }
    });
  }

  const createDonut = (id, source) => {
    const el = document.getElementById(id);
    if (!el) return null;

    let chartDataValues = (data.branches || []).map(b => source && source[b] ? source[b] : 0);

    return new Chart(el, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: chartDataValues,
          backgroundColor: chartCls,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '55%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.label || '';
                let val = context.raw || 0;
                let sum = context.dataset.data.reduce((a, b) => a + b, 0);
                let percentage = sum > 0 ? ((val / sum) * 100).toFixed(1) + '%' : '0%';
                return `${label}: Rp ${fmt(val)} (${percentage})`;
              }
            }
          }
        }
      },
      plugins: [{
        id: 'doughnutLabelPercentage',
        afterDatasetsDraw(chart) {
          const { ctx, data } = chart;
          chart.data.datasets.forEach((dataset, datasetIndex) => {
            const meta = chart.getDatasetMeta(datasetIndex);
            let total = dataset.data.reduce((acc, dataVal) => acc + dataVal, 0);
            
            meta.data.forEach((element, index) => {
              if (total === 0 || dataset.data[index] === 0) return;
              let percentage = ((dataset.data[index] / total) * 100).toFixed(0) + '%';
              
              const { x, y } = element.tooltipPosition();
              
              ctx.save();
              ctx.font = 'bold 10px sans-serif';
              ctx.fillStyle = '#ffffff';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(percentage, x, y);
              ctx.restore();
            });
          });
        }
      }]
    });
  };

  pPos = createDonut('piePos', data.contribPos);
  pGrab = createDonut('pieGrab', data.contribGrab);
}
// --- DEKLARASI VARIABEL GLOBAL (MENCEGAH ERROR REFERENCE) ---
let reportMode = 'hari';
let reportData = [];
let reportSums = null;


// --- 1. INISIALISASI & RENDER DROPDOWN CABANG DINAMIS ---
async function initReportBranchDropdown() {
  const branchSelect = document.getElementById('sBranch');
  if (!branchSelect) return;

  try {
    let cabangRes = await dbClient.from('Ref_Cabang').select('*').order('No', { ascending: true });
    let cabangRows = (cabangRes.data || []).filter(r => {
      let id = String(r.ID_Cabang || '').trim().toLowerCase();
      return id !== 'office' && id !== 'online';
    });

    branchSelect.innerHTML = '<option value="all">SEMUA CABANG</option>';
    cabangRows.forEach(r => {
      let bCode = r.ID_Cabang.toString().trim();
      let opt = document.createElement('option');
      opt.value = bCode; // Menggunakan nilai aslinya tanpa dipaksa lowercase/uppercase di value
      opt.innerText = bCode.toUpperCase(); // Tampilan tetap rapi huruf besar
      branchSelect.appendChild(opt);
    });
  } catch (e) {
    console.error("Gagal memuat referensi cabang untuk laporan:", e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initReportBranchDropdown();
});


// --- 2. PENGATURAN MODE LAPORAN ---
function setReportMode(m) { 
  reportMode = m; 
  
  ['btnHari', 'btnBulan', 'btnTahun', 'btnAvg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.replace('active', 'inactive');
  }); 
  
  const activeId = 'btn' + m.charAt(0).toUpperCase() + m.slice(1);
  const activeBtn = document.getElementById(activeId);
  if (activeBtn) activeBtn.classList.replace('inactive', 'active'); 
  
  if(document.getElementById('sDate').value) runSearch(); 
}


// --- 3. AMBIL DATA DARI SUPABASE (DENGAN LOOPING AGAR TIDAK TERBATAS 1000 BARIS) ---
async function runSearch() { 
  const start = document.getElementById('sDate').value;
  const end = document.getElementById('eDate').value;
  const branch = document.getElementById('sBranch').value;

  if (!start || !end) {
    Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'Pilih rentang tanggal!' });
    return;
  }

  Swal.fire({
    title: 'Memproses Data...',
    text: 'Mohon tunggu sebentar, sedang menarik seluruh data...',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    let allDataRows = [];
    let limit = 1000;
    let offset = 0;
    let hasMore = true;

    // Perulangan untuk mengambil data secara bertahap jika lebih dari 1000 baris
    while (hasMore) {
      let query = dbClient
        .from('Data_Penjualan')
        .select('*')
        .gte('Tanggal', start)
        .lte('Tanggal', end)
        .order('Tanggal', { ascending: true })
        .range(offset, offset + limit - 1); // Menggunakan range pagination Supabase

      if (branch && branch !== 'all') {
        // Menggunakan .ilike agar pencarian cabang case-insensitive (besar/kecil huruf diabaikan)
        query = query.ilike('ID_Cabang', branch); 
      }

      let { data, error } = await query;
      if (error) throw error;

      if (Array.isArray(data) && data.length > 0) {
        allDataRows = allDataRows.concat(data);
        if (data.length < limit) {
          hasMore = false; // Jika data yang didapat kurang dari limit, berarti sudah habis
        } else {
          offset += limit; // Lanjut ke batch berikutnya
        }
      } else {
        hasMore = false;
      }
    }

    Swal.close();

    let formattedData = (allDataRows || []).map(row => {
      let tglStr = row.Tanggal ? row.Tanggal.toString().split('T')[0] : '';
      let hariStr = row.Hari || '';

      let posVal = Number(row.Sales_PosX) || 0;
      let fPVal = Number(row.Freq_PosX) || 0;
      let grabVal = Number(row.Sales_Grabmart) || 0;
      let fGVal = Number(row.Freq_Grabm) || Number(row.Freq_Grabmart) || 0;
      
      let totalVal = Number(row.Total_Sales) || (posVal + grabVal);
      let totalFreq = Number(row.Total_Freq) || (fPVal + fGVal);

      return {
        tgl: tglStr,
        hari: hariStr,
        cabang: (row.ID_Cabang || '').toUpperCase(),
        pos: posVal,
        fP: fPVal,
        grab: grabVal,
        fG: fGVal,
        totalVal: totalVal,
        totalFreq: totalFreq
      };
    });

    if (reportMode === 'bulan' || reportMode === 'tahun') {
      let aggregatedMap = {};
      formattedData.forEach(item => {
        let key = reportMode === 'bulan' ? item.tgl.substring(0, 7) : item.tgl.substring(0, 4);
        let groupKey = key + "_" + item.cabang;
        if (!aggregatedMap[groupKey]) {
          aggregatedMap[groupKey] = {
            tgl: key,
            hari: '',
            cabang: item.cabang,
            pos: 0, fP: 0, grab: 0, fG: 0, totalVal: 0, totalFreq: 0
          };
        }
        aggregatedMap[groupKey].pos += item.pos;
        aggregatedMap[groupKey].fP += item.fP;
        aggregatedMap[groupKey].grab += item.grab;
        aggregatedMap[groupKey].fG += item.fG;
        aggregatedMap[groupKey].totalVal += item.totalVal;
        aggregatedMap[groupKey].totalFreq += item.totalFreq;
      });
      formattedData = Object.values(aggregatedMap);
    }

    reportData = formattedData;
    renderReportTable(formattedData);

  } catch (err) {
    Swal.close();
    Swal.fire({ icon: 'error', title: 'Gagal', text: 'Gagal memuat data dari database!' });
    console.error("Error runSearch Supabase:", err);
  }
}


// --- 4. RENDER TABEL LAPORAN (MENGUBAH RPS MENJADI SEMUA CABANG) ---
function renderReportTable(data) {
  let h = "", tP = 0, tFP = 0, tG = 0, tFG = 0, tV = 0, tFT = 0;
  const selectedBranch = document.getElementById('sBranch')?.value || 'all';

  let displayData = data;
  if (selectedBranch === "all") {
    const grouped = {};
    data.forEach(r => {
      const tgl = r.tgl;
      if (!grouped[tgl]) {
        // Diubah dari 'RPS' menjadi 'SEMUA CABANG'
        grouped[tgl] = { tgl: tgl, cabang: 'SEMUA CABANG', pos: 0, fP: 0, grab: 0, fG: 0, totalVal: 0, totalFreq: 0, hari: r.hari };
      }
      grouped[tgl].pos += (r.pos || 0);
      grouped[tgl].fP += (r.fP || 0);
      grouped[tgl].grab += (r.grab || 0);
      grouped[tgl].fG += (r.fG || 0);
      grouped[tgl].totalVal += (r.totalVal || 0);
      grouped[tgl].totalFreq += (r.totalFreq || 0);
    });
    displayData = Object.values(grouped);
  }

  displayData.forEach(r => {
    tP += (r.pos || 0); tFP += (r.fP || 0); tG += (r.grab || 0); 
    tFG += (r.fG || 0); tV += (r.totalVal || 0); tFT += (r.totalFreq || 0);

    const hari = (r.hari || "").toString().trim().toLowerCase(); 
    const isWeekend = (hari === "sabtu" || hari === "minggu");
    const weekendClass = isWeekend ? 'bg-red-500/[0.15] !bg-red-500/[0.15]' : '';
    const displayHari = (r.hari || "").toString().trim();

    h += `
    <tr class="hover:bg-white/[0.05] border-b border-white/[0.02] ${weekendClass}">
      <td class="py-2 px-2 text-white font-bold text-xs">
        <div class="flex flex-col">
          <span>${r.tgl}</span>
          <span class="text-[9px] capitalize opacity-90">${displayHari}</span>
        </div>
      </td>
      <td class="py-2 px-2 font-black ${selectedBranch === 'all' ? 'text-yellow-400' : 'text-white'} uppercase text-xs">${r.cabang}</td>
      <td class="py-2 px-2 text-cyan-400 font-semibold italic text-xs text-right">Rp ${fmt(Math.round(r.pos || 0))}</td>
      <td class="py-2 px-2 text-cyan-400/60 font-bold text-xs text-center">${fmt(Math.round(r.fP || 0))}</td>
      <td class="py-2 px-2 text-green-400 font-semibold italic text-xs text-right">Rp ${fmt(Math.round(r.grab || 0))}</td>
      <td class="py-2 px-2 text-green-400/60 font-bold text-xs text-center">${fmt(Math.round(r.fG || 0))}</td>
      <td class="py-2 px-2 text-white font-black italic text-sm text-right">Rp ${fmt(Math.round(r.totalVal || 0))}</td>
      <td class="py-2 px-2 text-gray-400 font-bold text-xs text-center">${fmt(Math.round(r.totalFreq || 0))}</td>
    </tr>`;
  });

  reportSums = { tP, tFP, tG, tFG, tV, tFT };
  document.getElementById('searchResult').innerHTML = h;

  document.getElementById('searchFooter').innerHTML = `
    <tr class="bg-white/[0.03] font-bold border-t border-white/10">
      <td colspan="2" class="py-3 px-4 text-right text-[8px] uppercase tracking-wider text-gray-500">Summary</td>
      <td class="py-3 px-2 text-cyan-400 text-sm text-right">Rp ${fmt(Math.round(tP))}</td>
      <td class="py-3 px-2 text-cyan-400/70 text-sm text-center">${fmt(Math.round(tFP))}</td>
      <td class="py-3 px-2 text-green-400 text-sm text-right">Rp ${fmt(Math.round(tG))}</td>
      <td class="py-3 px-2 text-green-400/70 text-sm text-center">${fmt(Math.round(tFG))}</td>
      <td class="py-3 px-2 text-white text-base text-right bg-white/[0.05]">Rp ${fmt(Math.round(tV))}</td>
      <td class="py-3 px-2 text-gray-400 text-sm text-center">${fmt(Math.round(tFT))}</td>
    </tr>`;
}


// --- 5. FILTER MAX / MIN & RESET ---
function filterReport(type, col) {
    if (!reportData || reportData.length === 0) return;

    const activeId = 'btn' + type.charAt(0).toUpperCase() + type.slice(1) + col.charAt(0).toUpperCase() + col.slice(1);
    
    ['btnMaxPos', 'btnMaxGrab', 'btnMinPos', 'btnMinGrab'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.remove('active');
            el.classList.add('inactive');
        }
    });

    const activeBtn = document.getElementById(activeId);
    if (activeBtn) {
        activeBtn.classList.remove('inactive');
        activeBtn.classList.add('active');
    }

    let sorted = [...reportData];
    const key = col === 'pos' ? 'pos' : 'grab';
    if (type === 'max') sorted.sort((a, b) => b[key] - a[key]);
    else sorted.sort((a, b) => a[key] - b[key]);
    
    renderReportTable([sorted[0]]);
}

function clearSearch() { 
  ["sDate", "eDate"].forEach(id => document.getElementById(id).value = ""); 
  document.getElementById('sBranch').value = "all"; 
  document.getElementById('searchResult').innerHTML = ""; 
  document.getElementById('searchFooter').innerHTML = ""; 
}


// --- 6. EKSPOR EXCEL & PDF ---
function askFileName(mode) {
  if (reportData.length === 0) {
    return Swal.fire({ icon: 'warning', title: 'Data kosong!' });
  }
  Swal.fire({
    title: 'Ekspor Data',
    input: 'text',
    inputLabel: 'Masukkan Nama File',
    inputValue: 'Laporan_Sales',
    showCancelButton: true,
    confirmButtonColor: '#22d3ee',
    confirmButtonText: 'EKSPOR SEKARANG'
  }).then((result) => {
    if (result.isConfirmed) {
      const name = result.value || 'Export_File';
      if (mode === 'excel') exportExcel(name);
      if (mode === 'pdf') exportPDF(name);
    }
  });
}

function getMeta() {
  const s = document.getElementById('sDate').value || '-';
  const e = document.getElementById('eDate').value || '-';
  const b = document.getElementById('sBranch').value.toUpperCase();
  const time = new Date().toLocaleString('id-ID');
  
  // Mengambil nama user yang konsisten dengan PDF (dari elemen halaman atau session)
  const namaUser = document.getElementById('navUserName')?.innerText || (session?.username || 'ADMIN');

  return { 
    title: "LAPORAN PENJUALAN", 
    period: `${s} s/d ${e}`, 
    branch: b, 
    user: namaUser.toUpperCase(), 
    time: time 
  };
}

function exportExcel(fileName) {
  const m = getMeta();
  const head = [
    ["JUDUL:", m.title], 
    ["PERIODE:", m.period], 
    ["CABANG:", m.branch], 
    ["USER:", m.user], 
    ["WAKTU:", m.time], 
    []
  ];

  const exportList = reportData.map(r => ({ 
    "Periode": r.tgl, 
    "Cabang": r.cabang, 
    "PosX Sales": r.pos, 
    "PosX Qty": r.fP, 
    "Grab Sales": r.grab, 
    "Grab Qty": r.fG, 
    "Total Sales": r.totalVal, 
    "Total Qty": r.totalFreq 
  }));

  if(reportSums) { 
    exportList.push({ 
      "Periode": "SUMMARY TOTAL", 
      "Cabang": "-", 
      "PosX Sales": reportSums.tP, 
      "PosX Qty": reportSums.tFP, 
      "Grab Sales": reportSums.tG, 
      "Grab Qty": reportSums.tFG, 
      "Total Sales": reportSums.tV, 
      "Total Qty": reportSums.tFT 
    }); 
  }

  const ws = XLSX.utils.aoa_to_sheet(head);
  XLSX.utils.sheet_add_json(ws, exportList, { origin: -1 });

  ws['!cols'] = [
    { wch: 20 }, { wch: 12 }, { wch: 15 }, { wch: 10 }, 
    { wch: 15 }, { wch: 10 }, { wch: 18 }, { wch: 12 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Laporan");
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}
// --- FUNGSI EKSPOR PDF DENGAN KONVERSI LOGO BASE64 SUPABASE ---
async function exportPDF(fileName) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('l');
  const m = getMeta();
  const namaUser = document.getElementById('navUserName')?.innerText || m.user;
  const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  // Ambil nama PT/profil secara dinamis dari tabel 'profil' Supabase
  let namaPtDinamis = "PT. RITEL PERKAKAS SOLUSINDO"; // Fallback default
  try {
    const profRes = await fetch(`${DB_URL}/rest/v1/profil?select=namaprofil`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });
    if (profRes.ok) {
      const dataProfil = await profRes.json();
      if (dataProfil && dataProfil.length > 0 && dataProfil[0].namaprofil) {
        namaPtDinamis = dataProfil[0].namaprofil.toString().trim();
      }
    }
  } catch (err) {
    console.warn("Gagal mengambil profil perusahaan dari Supabase:", err);
  }

  let logoBase64 = null;

  try {
    // 1. Ambil file logo langsung sebagai Blob dari Supabase Storage
    const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
    if (!error && data) {
      // 2. Konversi Blob menjadi Base64 agar dapat dibaca sempurna oleh jsPDF
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(data);
      });
    }
  } catch (e) {
    console.warn("Gagal memuat logo dari Supabase Storage:", e);
  }

  // 3. Cetak PDF (dengan atau tanpa logo, beserta nama PT dinamis)
  generatePDFContent(doc, m, namaUser, now, fileName, logoBase64, namaPtDinamis);
}

function generatePDFContent(doc, m, namaUser, now, fileName, logoBase64, namaPtDinamis) {
  // Jika logo berhasil dimuat dalam bentuk base64, masukkan ke PDF
  if (logoBase64) {
    doc.addImage(logoBase64, 'JPEG', 14, 8, 14, 16);
  }

  let body = reportData.map(r => [r.tgl, r.cabang, fmt(r.pos), r.fP, fmt(r.grab), r.fG, fmt(r.totalVal), fmt(r.totalFreq)]);
  if(reportSums) { 
    body.push([{content: 'SUMMARY TOTAL', colSpan: 2, styles: {fillColor: [200, 200, 200], fontStyle: 'bold'}}, fmt(reportSums.tP), reportSums.tFP, fmt(reportSums.tG), reportSums.tFG, fmt(reportSums.tV), fmt(reportSums.tFT)]); 
  }

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(namaPtDinamis, 32, 12);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`${m.title} (${fileName})`, 32, 17);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Periode: ${m.period} | Cabang: ${m.branch} | User: ${namaUser} | Dicetak: ${now}`, 32, 22);

  doc.setLineWidth(0.5);
  doc.line(14, 25, 283, 25);

  doc.autoTable({ 
    startY: 28, 
    head: [['Periode', 'Unit', 'PosX', 'Qty P', 'Grab', 'Qty G', 'Total Val', 'Total Qty']], 
    body: body, 
    headStyles: { fillColor: [26, 29, 35] }, 
    styles: { fontSize: 8 } 
  });

  doc.save(`${fileName}.pdf`);
}
// --- VARIABEL GLOBAL ANALISA ---
let anaData = [];
let anaSums = null;
let currentAnaTab = 'pos'; // 'pos', 'grab', 'avg'

// --- 1. PENGATURAN TAB ANALISA ---
function setAnaTab(mode) {
  currentAnaTab = mode;
  
  const tabs = ['anaBtnPos', 'anaBtnGrab', 'anaBtnAvg'];
  tabs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.replace('active', 'inactive');
    }
  });

  const activeId = 'anaBtn' + mode.charAt(0).toUpperCase() + mode.slice(1);
  const activeBtn = document.getElementById(activeId);
  if (activeBtn) {
    activeBtn.classList.replace('inactive', 'active');
  }

  if (anaData && anaData.length > 0) { 
    renderAnaTable(); 
  }
}


// --- 2. AMBIL & PROSES DATA ANALISA DARI SUPABASE (TOLERAN HURUF BESAR/KECIL & SPASI) ---
async function runAnalysis() {
  const baseStart = document.getElementById('anaBaseStart').value;
  const baseEnd = document.getElementById('anaBaseEnd').value;
  const compStart = document.getElementById('anaCompStart').value;
  const compEnd = document.getElementById('anaCompEnd').value;
  
  if (!baseStart || !baseEnd) {
    return Swal.fire({ icon: 'info', title: 'Informasi', text: 'Isi range tanggal baru (A) terlebih dahulu!' });
  }

  Swal.fire({
    title: 'Menganalisis Data...',
    text: 'Mohon tunggu, sedang menarik seluruh data dari database',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    // 1. Ambil daftar cabang aktif dari Ref_Cabang (kecuali office & online)
    let cabangRes = await dbClient.from('Ref_Cabang').select('*').order('No', { ascending: true });
    let activeBranches = (cabangRes.data || []).filter(r => {
      let id = String(r.ID_Cabang || '').trim().toLowerCase();
      return id !== 'office' && id !== 'online';
    }).map(r => String(r.ID_Cabang).trim().toUpperCase());

    let limit = 1000;

    // Helper function untuk mengambil semua data dengan looping pagination
    async function fetchAllData(startDate, endDate) {
      let allRows = [];
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        let { data, error } = await dbClient
          .from('Data_Penjualan')
          .select('*')
          .gte('Tanggal', startDate)
          .lte('Tanggal', endDate)
          .order('Tanggal', { ascending: true })
          .range(offset, offset + limit - 1);

        if (error) throw error;

        if (Array.isArray(data) && data.length > 0) {
          allRows = allRows.concat(data);
          if (data.length < limit) {
            hasMore = false;
          } else {
            offset += limit;
          }
        } else {
          hasMore = false;
        }
      }
      return allRows;
    }

    // 2. Ambil data Range Baru (A) secara utuh tanpa batasan
    let baseDataRows = await fetchAllData(baseStart, baseEnd);

    // 3. Ambil data Range Pembanding (B) secara utuh jika diisi
    let compDataRows = [];
    if (compStart && compEnd) {
      compDataRows = await fetchAllData(compStart, compEnd);
    }

    Swal.close();

    // 4. Agregasi data per cabang secara dinamis
    let branchMap = {};
    activeBranches.forEach(b => {
      branchMap[b] = {
        branch: b,
        posV: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
        posF: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
        grabV: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
        grabF: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
        totalV: { avgBaru: 0, avgLama: 0, growthAvg: 0 }
      };
    });

    // Hitung Range Baru (A) - ID_Cabang dibersihkan dengan trim() dan dijadikan uppercase
    baseDataRows.forEach(row => {
      let b = String(row.ID_Cabang || '').trim().toUpperCase();
      if (!b) return; // Lewati jika kosong
      
      if (!branchMap[b]) {
        branchMap[b] = {
          branch: b,
          posV: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          posF: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          grabV: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          grabF: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          totalV: { avgBaru: 0, avgLama: 0, growthAvg: 0 }
        };
      }
      branchMap[b].posV.valBaru += Number(row.Sales_PosX) || 0;
      branchMap[b].posF.valBaru += Number(row.Freq_PosX) || 0;
      branchMap[b].grabV.valBaru += Number(row.Sales_Grabmart) || 0;
      branchMap[b].grabF.valBaru += Number(row.Freq_Grabm) || Number(row.Freq_Grabmart) || 0;
      branchMap[b].posV.countBaru += 1;
    });

    // Hitung Range Pembanding (B) - ID_Cabang dibersihkan dengan trim() dan dijadikan uppercase
    compDataRows.forEach(row => {
      let b = String(row.ID_Cabang || '').trim().toUpperCase();
      if (!b) return; // Lewati jika kosong

      if (!branchMap[b]) {
        branchMap[b] = {
          branch: b,
          posV: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          posF: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          grabV: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          grabF: { valBaru: 0, valLama: 0, countBaru: 0, countLama: 0 },
          totalV: { avgBaru: 0, avgLama: 0, growthAvg: 0 }
        };
      }
      branchMap[b].posV.valLama += Number(row.Sales_PosX) || 0;
      branchMap[b].posF.valLama += Number(row.Freq_PosX) || 0;
      branchMap[b].grabV.valLama += Number(row.Sales_Grabmart) || 0;
      branchMap[b].grabF.valLama += Number(row.Freq_Grabm) || Number(row.Freq_Grabmart) || 0;
      branchMap[b].posV.countLama += 1;
    });

    // Hitung Diff, Growth, dan Average
    Object.values(branchMap).forEach(item => {
      // POSX
      item.posV.diff = item.posV.valBaru - item.posV.valLama;
      item.posV.growth = item.posV.valLama > 0 ? (((item.posV.valBaru - item.posV.valLama) / item.posV.valLama) * 100).toFixed(1) : (item.posV.valBaru > 0 ? 100 : 0);

      item.posF.diff = item.posF.valBaru - item.posF.valLama;
      item.posF.growth = item.posF.valLama > 0 ? (((item.posF.valBaru - item.posF.valLama) / item.posF.valLama) * 100).toFixed(1) : (item.posF.valBaru > 0 ? 100 : 0);

      // GRABMART
      item.grabV.diff = item.grabV.valBaru - item.grabV.valLama;
      item.grabV.growth = item.grabV.valLama > 0 ? (((item.grabV.valBaru - item.grabV.valLama) / item.grabV.valLama) * 100).toFixed(1) : (item.grabV.valBaru > 0 ? 100 : 0);

      item.grabF.diff = item.grabF.valBaru - item.grabF.valLama;
      item.grabF.growth = item.grabF.valLama > 0 ? (((item.grabF.valBaru - item.grabF.valLama) / item.grabF.valLama) * 100).toFixed(1) : (item.grabF.valBaru > 0 ? 100 : 0);

      // AVERAGE (Gabungan PosX + Grabmart)
      let totalBaruA = item.posV.valBaru + item.grabV.valBaru;
      let totalLamaB = item.posV.valLama + item.grabV.valLama;
      let daysBaru = item.posV.countBaru || 1;
      let daysLama = item.posV.countLama || 1;

      item.totalV.avgBaru = totalBaruA / daysBaru;
      item.totalV.avgLama = totalLamaB / daysLama;
      item.totalV.growthAvg = item.totalV.avgLama > 0 ? (((item.totalV.avgBaru - item.totalV.avgLama) / item.totalV.avgLama) * 100).toFixed(1) : (item.totalV.avgBaru > 0 ? 100 : 0);
    });

    anaData = Object.values(branchMap);
    renderAnaTable();

  } catch (err) {
    Swal.close();
    Swal.fire({ icon: 'error', title: 'Kesalahan', text: 'Gagal memproses data analisis!' });
    console.error("Error runAnalysis Supabase:", err);
  }
}

function clearAnalysis() {
  ["anaBaseStart", "anaBaseEnd", "anaCompStart", "anaCompEnd"].forEach(id => document.getElementById(id).value = "");
  anaData = []; anaSums = null;
  document.getElementById('anaResult').innerHTML = "";
  document.getElementById('anaFooter').innerHTML = "";
}


// --- 3. RENDER TABEL ANALISA ---
function renderAnaTable() {
  if (!anaData || anaData.length === 0) return;
  let h = ""; 
  
  const isPos = currentAnaTab === 'pos';
  const isAvg = currentAnaTab === 'avg';
  
  const badge = (diff, g) => {
    const val = parseFloat(g); 
    const color = val >= 0 ? 'text-green-400' : 'text-red-400'; 
    const icon = val >= 0 ? '▲' : '▼';
    let diffLabel = fmt(Math.round(Math.abs(diff))); 
    return `<div class="${color} font-black leading-tight">
              <span class="gap-val" style="font-size: 10px;">${icon} ${diffLabel}</span>
              <span class="growth-pct" style="font-size: 8px; opacity: 0.7;">${g}%</span>
            </div>`;
  };

  let labelBaru = isAvg ? "Avg Sales (A)" : (isPos ? "Sales Baru (A)" : "Grab Baru (A)");
  let labelLama = isAvg ? "Avg Sales (B)" : (isPos ? "Sales Lama (B)" : "Grab Lama (B)");
  
  document.getElementById('anaCol1').innerText = labelBaru;
  document.getElementById('anaCol2').innerText = labelLama;

  let tB = 0, tL = 0, tFB = 0, tFL = 0;

  anaData.forEach(r => {
    let valBaru, valLama, diff, growth, fBaru, fLama, fDiff, fGrowth;

    if (isAvg) {
      valBaru = r.totalV.avgBaru;
      valLama = r.totalV.avgLama;
      diff    = valBaru - valLama;
      growth  = r.totalV.growthAvg;
      
      fBaru   = (r.posF.valBaru + r.grabF.valBaru) / (r.posV.countBaru || 1); 
      fLama   = (r.posF.valLama + r.grabF.valLama) / (r.posV.countLama || 1);
      fDiff   = fBaru - fLama;
      fGrowth = fLama > 0 ? (((fBaru - fLama) / fLama) * 100).toFixed(1) : (fBaru > 0 ? 100 : 0);
    } else {
      const vSet = isPos ? r.posV : r.grabV; 
      const fSet = isPos ? r.posF : r.grabF;
      valBaru = vSet.valBaru; valLama = vSet.valLama; diff = vSet.diff; growth = vSet.growth;
      fBaru   = fSet.valBaru; fLama   = fSet.valLama; fDiff = fSet.diff; fGrowth = fSet.growth;
    }

    tB += valBaru; tL += valLama; tFB += fBaru; tFL += fLama;

    h += `
      <tr class="hover:bg-white/[0.02]">
        <td class="p-4 font-black text-cyan-400 uppercase sticky left-0 bg-[#252a33] border-r border-white/5">${r.branch}</td>
        <td class="p-4 text-center font-bold text-white">Rp ${fmt(Math.round(valBaru))}</td>
        <td class="p-4 text-center text-gray-500 italic">Rp ${fmt(Math.round(valLama))}</td>
        <td class="p-4 text-center bg-white/5">${badge(diff, growth)}</td>
        <td class="p-4 text-center font-bold text-white">${fmt(Math.round(fBaru))}</td>
        <td class="p-4 text-center text-gray-500 italic">${fmt(Math.round(fLama))}</td>
        <td class="p-4 text-center bg-white/5">${badge(fDiff, fGrowth)}</td>
      </tr>`;
  });

  const growV = tL > 0 ? (((tB - tL) / tL) * 100).toFixed(1) : (tB > 0 ? 100 : 0);
  const growF = tFL > 0 ? (((tFB - tFL) / tFL) * 100).toFixed(1) : (tFB > 0 ? 100 : 0);
  
  anaSums = { tB, tL, tFB, tFL, growV, growF };
  
  document.getElementById('anaResult').innerHTML = h;
  document.getElementById('anaFooter').innerHTML = `
    <tr class="bg-slate-900 font-black border-t-2 border-cyan-500/30">
      <td class="p-4 text-white uppercase sticky left-0 bg-slate-900">TOTAL</td>
      <td class="p-4 text-center text-cyan-400">Rp ${fmt(Math.round(tB))}</td>
      <td class="p-4 text-center text-gray-400">Rp ${fmt(Math.round(tL))}</td>
      <td class="p-4 text-center bg-black/40">${badge(tB - tL, growV)}</td>
      <td class="p-4 text-center text-cyan-400">${fmt(Math.round(tFB))}</td>
      <td class="p-4 text-center text-gray-400">${fmt(Math.round(tFL))}</td>
      <td class="p-4 text-center bg-black/40">${badge(tFB - tFL, growF)}</td>
    </tr>`;
}


// --- HELPER METADATA ANALISA ---
function getAnaMeta() {
  const baseStart = document.getElementById('anaBaseStart')?.value || '-';
  const baseEnd = document.getElementById('anaBaseEnd')?.value || '-';
  const compStart = document.getElementById('anaCompStart')?.value || '-';
  const compEnd = document.getElementById('anaCompEnd')?.value || '-';
  const branch = document.getElementById('anaBranch')?.value.toUpperCase() || 'SEMUA CABANG';
  const time = new Date().toLocaleString('id-ID');
  const namaUser = document.getElementById('navUserName')?.innerText || (session?.username || 'ADMIN');

  return {
    periodA: `${baseStart} s/d ${baseEnd}`,
    periodB: (compStart && compEnd) ? `${compStart} s/d ${compEnd}` : 'Tidak Ada Pembanding',
    branch: branch,
    user: namaUser.toUpperCase(),
    time: time
  };
}


// --- 1. EKSPOR EXCEL ANALISA ---
function exportAnaExcel(fileName) {
  const m = getAnaMeta();
  const isPos = currentAnaTab === 'pos';
  const isAvg = currentAnaTab === 'avg';
  const title = `ANALISA ${isAvg ? 'AVERAGE' : (isPos ? 'POSX' : 'GRABMART')}`;

  const head = [
    ["JUDUL:", title],
    ["PERIODE BARU (A):", m.periodA],
    ["PERIODE PEMBANDING (B):", m.periodB],
    ["CABANG:", m.branch],
    ["USER:", m.user],
    ["WAKTU:", m.time],
    []
  ];

  const exportList = anaData.map(r => {
    let valBaru, valLama, diff, growth;
    if (isAvg) {
      valBaru = r.totalV.avgBaru;
      valLama = r.totalV.avgLama;
      diff = valBaru - valLama;
      growth = r.totalV.growthAvg;
    } else {
      const v = isPos ? r.posV : r.grabV;
      valBaru = v.valBaru; valLama = v.valLama; diff = v.diff; growth = v.growth;
    }

    return {
      "Unit": r.branch,
      "Baru (A)": Math.round(valBaru),
      "Lama (B)": Math.round(valLama),
      "Gap": Math.round(diff),
      "Growth (%)": growth
    };
  });

  if (anaSums) {
    exportList.push({
      "Unit": "SUMMARY TOTAL",
      "Baru (A)": Math.round(anaSums.tB),
      "Lama (B)": Math.round(anaSums.tL),
      "Gap": Math.round(anaSums.tB - anaSums.tL),
      "Growth (%)": anaSums.growV
    });
  }

  const ws = XLSX.utils.aoa_to_sheet(head);
  XLSX.utils.sheet_add_json(ws, exportList, { origin: -1 });

  ws['!cols'] = [{ wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Analisa");
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}


// --- 2. EKSPOR PDF ANALISA ---
async function exportAnaPDF(fileName) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('l');
  const m = getAnaMeta();
  const isPos = currentAnaTab === 'pos';
  const isAvg = currentAnaTab === 'avg';
  const title = `ANALISA ${isAvg ? 'AVERAGE' : (isPos ? 'POSX' : 'GRABMART')}`;

  // Ambil nama PT/profil secara dinamis dari tabel 'profil' Supabase
  let namaPtDinamis = "PT. RITEL PERKAKAS SOLUSINDO"; // Fallback default
  try {
    const profRes = await fetch(`${DB_URL}/rest/v1/profil?select=namaprofil`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });
    if (profRes.ok) {
      const dataProfil = await profRes.json();
      if (dataProfil && dataProfil.length > 0 && dataProfil[0].namaprofil) {
        namaPtDinamis = dataProfil[0].namaprofil.toString().trim();
      }
    }
  } catch (err) {
    console.warn("Gagal mengambil profil perusahaan dari Supabase:", err);
  }

  // Ambil logo dari Supabase Storage secara asinkron
  let logoBase64 = null;
  try {
    const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
    if (!error && data) {
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(data);
      });
    }
  } catch (e) {
    console.warn("Gagal memuat logo dari Supabase:", e);
  }

  if (logoBase64) {
    doc.addImage(logoBase64, 'JPEG', 14, 8, 14, 16);
  }

  // Header Kop Laporan (Menggunakan nama PT dinamis dari tabel profil)
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(namaPtDinamis, 32, 12);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`${title} (${fileName})`, 32, 17);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Baru (A): ${m.periodA} | Pembanding (B): ${m.periodB} | Cabang: ${m.branch} | User: ${m.user} | Dicetak: ${m.time}`, 32, 22);

  doc.setLineWidth(0.5);
  doc.line(14, 25, 283, 25);

  // Body Tabel
  const body = anaData.map(r => {
    let valBaru, valLama, diff, growth, fBaru, fLama;
    if (isAvg) {
      valBaru = r.totalV.avgBaru;
      valLama = r.totalV.avgLama;
      diff = valBaru - valLama;
      growth = r.totalV.growthAvg;
      fBaru = (r.posF.valBaru + r.grabF.valBaru) / (r.posV.countBaru || 1);
      fLama = (r.posF.valLama + r.grabF.valLama) / (r.posV.countLama || 1);
    } else {
      const v = isPos ? r.posV : r.grabV;
      const f = isPos ? r.posF : r.grabF;
      valBaru = v.valBaru; valLama = v.valLama; diff = v.diff; growth = v.growth;
      fBaru = f.valBaru; fLama = f.valLama;
    }

    return [
      r.branch, 
      fmt(Math.round(valBaru)), 
      fmt(Math.round(valLama)), 
      `${fmt(Math.round(Math.abs(diff)))} (${growth}%)`, 
      fmt(Math.round(fBaru)), 
      fmt(Math.round(fLama))
    ];
  });

  if (anaSums) {
    body.push([{
      content: 'SUMMARY TOTAL', 
      colSpan: 1, 
      styles: { fillColor: [200, 200, 200], fontStyle: 'bold' }
    }, 
    fmt(Math.round(anaSums.tB)), 
    fmt(Math.round(anaSums.tL)), 
    `${fmt(Math.round(Math.abs(anaSums.tB - anaSums.tL)))} (${anaSums.growV}%)`, 
    fmt(Math.round(anaSums.tFB)), 
    fmt(Math.round(anaSums.tFL))]);
  }

  doc.autoTable({ 
    startY: 28, 
    head: [['Unit', 'Baru (A)', 'Lama (B)', 'Gap & Growth', 'Freq Baru', 'Freq Lama']], 
    body: body, 
    headStyles: { fillColor: [26, 29, 35] },
    styles: { fontSize: 8 }
  });

  doc.save(`${fileName}.pdf`);
}

function askAnaFileName(mode) {
  // Mengecek apakah anaData sudah ada isinya
  if (!anaData || anaData.length === 0) {
    return Swal.fire({ icon: 'warning', title: 'Data kosong!', text: 'Silakan hitung analisa terlebih dahulu.' });
  }
  
  Swal.fire({
    title: 'Ekspor Data Analisa',
    input: 'text',
    inputLabel: 'Masukkan Nama File',
    inputValue: 'Laporan_Analisa',
    showCancelButton: true,
    confirmButtonColor: '#22d3ee',
    confirmButtonText: 'EKSPOR SEKARANG'
  }).then((result) => {
    if (result.isConfirmed) {
      const name = result.value || 'Export_Analisa';
      if (mode === 'excel') exportAnaExcel(name);
      if (mode === 'pdf') exportAnaPDF(name);
    }
  });
}
let rawGrafik = [];

// --- 1. INISIALISASI DROPDOWN CABANG & TAHUN DINAMIS ---
async function initGrafikDropdowns() {
  try {
    const branchSelect = document.getElementById('grBranchFilter');
    if (branchSelect) {
      let cabangRes = await dbClient.from('Ref_Cabang').select('*').order('No', { ascending: true });
      let cabangRows = (cabangRes.data || []).filter(r => {
        let id = String(r.ID_Cabang || '').trim().toLowerCase();
        return id !== 'office' && id !== 'online';
      });

      branchSelect.innerHTML = '<option value="all">SEMUA CABANG</option>';
      cabangRows.forEach(r => {
        let bCode = r.ID_Cabang.toString().trim().toUpperCase();
        let opt = document.createElement('option');
        opt.value = bCode.toLowerCase();
        opt.innerText = bCode;
        branchSelect.appendChild(opt);
      });
    }

    const yearSelect = document.getElementById('grYearTo');
    if (yearSelect) {
      const currentYear = new Date().getFullYear();
      let yearHtml = '';
      for (let i = 0; i < 5; i++) {
        let y = currentYear - i;
        yearHtml += `<option value="${y}">S/D ${y}</option>`;
      }
      yearSelect.innerHTML = yearHtml;
    }
  } catch (e) {
    console.error("Gagal memuat dropdown grafik:", e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initGrafikDropdowns();
});


// --- 2. LOAD DATA DARI SUPABASE (MENGATASI LIMIT 1000 BARIS & AMAN UNTUK DATA FREQ GRABMART) ---
async function loadGrafikModule() {
  Swal.fire({
    title: 'Memuat Grafik...',
    text: 'Mengambil data dari database',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    let allData = [];
    let pageSize = 1000;
    let page = 0;
    let fetchMore = true;

    // Loop otomatis untuk mengambil semua data jika jumlahnya > 1000 baris (Tanpa Batasan Baris)
    while (fetchMore) {
      let { data, error } = await dbClient
        .from('Data_Penjualan')
        .select('*')
        .order('Tanggal', { ascending: true })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (error) throw error;

      if (data && data.length > 0) {
        allData = allData.concat(data);
        if (data.length < pageSize) {
          fetchMore = false; // Berhenti jika data kurang dari 1000 (sudah habis)
        } else {
          page++;
        }
      } else {
        fetchMore = false;
      }
    }

    Swal.close();

    console.log("TOTAL KESELURUHAN DATA DARI SUPABASE:", allData.length);

    rawGrafik = (allData || []).map(row => {
      let rawDate = row.Tanggal ? row.Tanggal.toString().trim() : '';
      let yNum = 0, mNum = 0, dNum = 1;

      if (rawDate) {
        let datePart = rawDate.split('T')[0].split(' ')[0];
        let p = datePart.split('-');
        if (p.length === 3) {
          yNum = parseInt(p[0]);
          mNum = parseInt(p[1]) - 1; 
          dNum = parseInt(p[2]);
        }
      }

      let posVal = row.Sales_PosX !== null && row.Sales_PosX !== undefined ? Number(row.Sales_PosX) : 0;
      let fPosVal = row.Freq_PosX !== null && row.Freq_PosX !== undefined ? Number(row.Freq_PosX) : 0;
      let grabVal = row.Sales_Grabmart !== null && row.Sales_Grabmart !== undefined ? Number(row.Sales_Grabmart) : 0;
      
      let fGrabVal = 0;
      if (row.Freq_Grabm !== null && row.Freq_Grabm !== undefined && !isNaN(row.Freq_Grabm)) {
        fGrabVal = Number(row.Freq_Grabm);
      } else if (row.Freq_Grabmart !== null && row.Freq_Grabmart !== undefined && !isNaN(row.Freq_Grabmart)) {
        fGrabVal = Number(row.Freq_Grabmart);
      }

      return {
        tahun: yNum,
        bulan: mNum,
        hari: dNum,
        cabang: row.ID_Cabang ? row.ID_Cabang.toString().toLowerCase().trim() : "",
        sPos: posVal,
        fPos: fPosVal,
        sGrab: grabVal,
        fGrab: fGrabVal
      };
    }).filter(item => item.tahun > 0);

    console.log("DATA SETELAH DIPERIKSA (RAWGRAFIK):", rawGrafik);

    updateGrafikDashboard();

  } catch (err) {
    Swal.close();
    console.error("Error loadGrafikModule Supabase:", err);
    Swal.fire({ icon: 'error', title: 'Gagal', text: 'Gagal memuat data grafik dari database!' });
  }
}

// --- 3. LOGIKA UTAMA DASHBOARD ---
function updateGrafikDashboard() {
  const branchElement = document.getElementById('grBranchFilter');
  const sourceElement = document.getElementById('grSourceSwitch');
  const yearElement = document.getElementById('grYearTo');

  const branch = branchElement ? branchElement.value.toLowerCase() : 'all';
  const source = sourceElement ? sourceElement.value : 'pos'; 
  const yearTo = yearElement ? parseInt(yearElement.value) || new Date().getFullYear() : new Date().getFullYear();
  
  const metricEl = document.getElementById('grMetricSwitch');
  const metric = metricEl ? metricEl.value : 'sales'; 
  
  // Acuan tanggal hari ini dikurangi 1 hari (Up to Date - 1 Hari)
  const todayMinus1 = new Date();
  todayMinus1.setDate(todayMinus1.getDate() - 1);
  
  const cM = todayMinus1.getMonth(); // Bulan (0-11) dari H-1
  const cD = todayMinus1.getDate();  // Tanggal dari H-1

  let salesNowAcc = 0; 
  let salesLastAcc = 0;
  let yearDataS = {}; 
  let yearDataF = {}; 

  // Kumpulkan data bulanan dari seluruh rawGrafik
  rawGrafik.forEach(item => {
    if (branch !== 'all' && item.cabang !== branch) return;

    const y = item.tahun;
    const m = item.bulan;
    const d = item.hari;

    if (isNaN(y) || isNaN(m) || m < 0 || m > 11) return;

    const valS = (source === 'pos') ? item.sPos : item.sGrab;
    const valF = (source === 'pos') ? item.fPos : item.fGrab;

    if (!yearDataS[y]) yearDataS[y] = Array(12).fill(0);
    if (!yearDataF[y]) yearDataF[y] = Array(12).fill(0);
    
    yearDataS[y][m] += valS;
    yearDataF[y][m] += valF;

    let activeCardVal = (metric === 'freq') ? valF : valS;
    
    // LOGIKA YTD UP-TO-DATE -1 HARI (Tahun ini & Tahun Lalu)
    if (y === yearTo && (m < cM || (m === cM && d <= cD))) {
      salesNowAcc += activeCardVal;
    }
    if (y === (yearTo - 1) && (m < cM || (m === cM && d <= cD))) {
      salesLastAcc += activeCardVal;
    }
  });

  let activeRawData = (metric === 'freq') ? yearDataF : yearDataS;

  let yearDataAcc = {};
  Object.keys(activeRawData).forEach(y => {
    yearDataAcc[y] = Array(12).fill(0);
    let runningSum = 0;
    for(let i = 0; i < 12; i++) {
      runningSum += (activeRawData[y][i] || 0);
      yearDataAcc[y][i] = runningSum;
    }
  });

  // Buat objek tanggal simulasi untuk label card berdasarkan H-1 dari tahun dropdown aktif
  const dateNowLabel = new Date(yearTo, cM, cD);
  const dateLastLabel = new Date(yearTo - 1, cM, cD);

  // Update Cards & Labels
  const isFreqMode = (metric === 'freq');
  const setCardVal = (id, v) => { 
    const el = document.getElementById(id);
    if(el) el.innerText = isFreqMode ? fmt(v) : "Rp " + fmt(v); 
  };
  
  setCardVal('grSalesNow', salesNowAcc);
  setCardVal('grSalesLast', salesLastAcc);
  
  const gap = salesNowAcc - salesLastAcc;
  const growth = salesLastAcc > 0 ? ((gap / salesLastAcc) * 100).toFixed(1) : 0;
  
  if(document.getElementById('grGap')) {
    const formattedGap = isFreqMode ? fmt(Math.abs(gap)) : "Rp " + fmt(Math.abs(gap));
    document.getElementById('grGap').innerText = (gap >= 0 ? "+ " : "- ") + formattedGap;
  }
  if(document.getElementById('grGrowth')) document.getElementById('grGrowth').innerText = growth + "%";
  
  // Label periode card kini akurat mengikuti H-1 dari tahun yang dipilih pada dropdown
  if(document.getElementById('grDateNow')) document.getElementById('grDateNow').innerText = `PERIODE: JAN - S.D ${dateNowLabel.toLocaleDateString('id-ID')}`;
  if(document.getElementById('grDateLast')) document.getElementById('grDateLast').innerText = `PERIODE: JAN - S.D ${dateLastLabel.toLocaleDateString('id-ID')}`;

  const activeTitle = document.getElementById('grActiveChartTitle');
  let chartLabelText = '';
  let chartColor = '#06b6d4';

  const monthlyTableTitle = document.getElementById('monthlyTableTitle');
  const accumTableTitle = document.getElementById('accumTableTitle');
  const statsTableTitle = document.getElementById('statsTableTitle');
  const tableHeaderMetric = document.getElementById('tableHeaderMetric');

  if (isFreqMode) {
    if (activeTitle) activeTitle.innerText = "YoY Frequency Performance";
    chartLabelText = 'Freq (Qty)';
    chartColor = '#a855f7';
    if(monthlyTableTitle) monthlyTableTitle.innerText = `Monthly Frequency Table (${yearTo})`;
    if(accumTableTitle) accumTableTitle.innerText = `YTD Accum Frequency Table (${yearTo})`;
    if(statsTableTitle) statsTableTitle.innerText = "Monthly Stats (Frequency)";
    if(tableHeaderMetric) tableHeaderMetric.innerText = "Freq";
  } else {
    if (activeTitle) activeTitle.innerText = "YoY Sales Performance";
    chartLabelText = 'Sales (Rp)';
    chartColor = '#06b6d4';
    if(monthlyTableTitle) monthlyTableTitle.innerText = `Monthly Sales Table (${yearTo})`;
    if(accumTableTitle) accumTableTitle.innerText = `YTD Accum Sales Table (${yearTo})`;
    if(statsTableTitle) statsTableTitle.innerText = "Monthly Stats (Sales)";
    if(tableHeaderMetric) tableHeaderMetric.innerText = "Sales";
  }

  const currentYearData = activeRawData[yearTo] || Array(12).fill(0);
  const currentAccData = yearDataAcc[yearTo] || Array(12).fill(0);

  renderGrafikTables(currentYearData, yearTo, metric);       
  renderAccTable(currentAccData, yearTo, metric);         
  
  renderYoYChart('cLineSalesMulti', activeRawData, chartLabelText, chartColor);             
  renderYoYChart('cLineSalesAcc', yearDataAcc, 'Accum ' + chartLabelText, chartColor);       
}

// --- 4. RENDER TABEL & GRAFIK ---
function renderGrafikTables(dataArray, year, metric = 'sales') {
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const body = document.getElementById('grMonthlyTableBody');
  if(document.getElementById('tableYearLabel')) document.getElementById('tableYearLabel').innerText = year;
  
  if(!body) return;
  if(!dataArray) { body.innerHTML = ""; return; }

  let html = "";
  let maxVal = -1; let minVal = Infinity;
  let maxIdx = 0; let minIdx = 0;
  let totalSum = 0;
  let activeCount = 0;
  const isFreq = (metric === 'freq');

  dataArray.forEach((val, i) => {
    const displayVal = isFreq ? fmt(val) : 'Rp ' + fmt(val);
    html += `<tr class="border-b border-white/5 hover:bg-white/5 transition-all">
      <td class="py-2 text-white/50">${months[i]}</td>
      <td class="py-2 text-right font-bold text-white">${displayVal}</td>
    </tr>`;

    if(val > maxVal) { maxVal = val; maxIdx = i; }
    if(val > 0 && val < minVal) { minVal = val; minIdx = i; }

    if(val > 0) {
      totalSum += val;
      activeCount++;
    }
  });

  body.innerHTML = html;
  
  let avgVal = activeCount > 0 ? Math.round(totalSum / activeCount) : 0;

  if(document.getElementById('grMaxMonth')) document.getElementById('grMaxMonth').innerText = months[maxIdx];
  if(document.getElementById('grMaxVal')) document.getElementById('grMaxVal').innerText = isFreq ? fmt(maxVal) : 'Rp ' + fmt(maxVal);
  
  if(document.getElementById('grMinMonth')) document.getElementById('grMinMonth').innerText = (minVal === Infinity) ? "-" : months[minIdx];
  if(document.getElementById('grMinVal')) document.getElementById('grMinVal').innerText = (minVal === Infinity) ? "0" : (isFreq ? fmt(minVal) : 'Rp ' + fmt(minVal));

  if(document.getElementById('grAvgVal')) document.getElementById('grAvgVal').innerText = isFreq ? fmt(avgVal) : 'Rp ' + fmt(avgVal);
  if(document.getElementById('grAvgLabel')) document.getElementById('grAvgLabel').innerText = `${activeCount} Bulan Aktif`;
}

function renderAccTable(accArray, year, metric = 'sales') {
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const body = document.getElementById('grAccMonthlyTableBody');
  const label = document.getElementById('tableYearAccLabel');
  
  if(label) label.innerText = year;
  if(!body) return;
  if(!accArray) { body.innerHTML = ""; return; }

  let html = "";
  const isFreq = (metric === 'freq');
  accArray.forEach((val, i) => {
    const displayVal = isFreq ? fmt(val) : 'Rp ' + fmt(val);
    html += `<tr class="border-b border-white/5 hover:bg-white/5 transition-all">
      <td class="py-2 text-white/50">${months[i]}</td>
      <td class="py-2 text-right font-bold text-cyan-400">${displayVal}</td>
    </tr>`;
  });
  body.innerHTML = html;
}

// --- RENDER YoY CHART DENGAN KONTROL WARNA OTOMATIS (DARK & LIGHT MODE) ---
function renderYoYChart(canvasId, yearData, labelText, defaultColor = '#06b6d4') {
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const ctx = canvas.getContext('2d');

  // Deteksi akurat apakah halaman sedang dalam mode terang (light-mode)
  const isLight = document.body.classList.contains('light-mode') || 
                  document.body.classList.contains('light') || 
                  document.documentElement.classList.contains('light') ||
                  document.documentElement.getAttribute('data-theme') === 'light';

  // Warna dinamis: Gelap kontras saat mode terang, Terang/Abu terang saat mode gelap
  const textColor = isLight ? '#0f172a' : 'rgba(255,255,255,0.9)';
  const mutedColor = isLight ? '#475569' : 'rgba(255,255,255,0.6)';
  const gridColor = isLight ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.05)';
  
  if (window['myChart' + canvasId]) window['myChart' + canvasId].destroy();

  const colors = { 
    2026: '#06b6d4', 2025: '#fb923c', 2024: '#a855f7', 2023: '#10b981', 2022: '#f43f5e'
  };

  const datasets = Object.keys(yearData).sort().map(y => ({
    label: `Th ${y}`,
    data: yearData[y],
    borderColor: colors[y] || defaultColor,
    backgroundColor: (colors[y] || defaultColor) + '15',
    borderWidth: 2,
    tension: 0.4,
    pointRadius: 2,
    pointHoverRadius: 6,
    fill: true,
    datalabels: { display: false }
  }));

  window['myChart' + canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { 
        datalabels: { display: false },
        legend: { 
          position: 'top', 
          align: 'end', 
          labels: { color: textColor, font: { size: 9, weight: 'bold' }, usePointStyle: true, boxWidth: 6 } 
        },
        tooltip: { 
          enabled: true,
          backgroundColor: isLight ? '#ffffff' : '#1a1d23', 
          titleColor: isLight ? '#0f172a' : '#ffffff', 
          bodyColor: isLight ? '#0f172a' : '#ffffff',
          borderColor: isLight ? 'rgba(148,163,184,0.3)' : 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          callbacks: {
            label: function(context) {
              let label = context.dataset.label || '';
              if (label) label += ': ';
              if (context.parsed.y !== null) {
                const isFreq = labelText.toLowerCase().includes('freq');
                label += isFreq ? fmt(context.parsed.y) : 'Rp ' + fmt(context.parsed.y);
              }
              return label;
            }
          }
        }
      },
      scales: {
        y: { 
          grid: { color: gridColor }, 
          ticks: { color: mutedColor, font: { size: 8, weight: 'bold' } } 
        },
        x: { 
          grid: { display: false }, 
          ticks: { color: mutedColor, font: { size: 8, weight: 'bold' } } 
        }
      }
    }
  });
}

// --- INISIALISASI DROPDOWN BAR CHART ---
async function initBarDropdowns() {
  try {
    const branchSelect = document.getElementById('barBranchFilter');
    if (branchSelect) {
      let cabangRes = await dbClient.from('Ref_Cabang').select('*').order('No', { ascending: true });
      let cabangRows = (cabangRes.data || []).filter(r => {
        let id = String(r.ID_Cabang || '').trim().toLowerCase();
        return id !== 'office' && id !== 'online';
      });

      branchSelect.innerHTML = '<option value="all">SEMUA CABANG</option>';
      cabangRows.forEach(r => {
        let bCode = r.ID_Cabang.toString().trim().toUpperCase();
        let opt = document.createElement('option');
        opt.value = bCode.toLowerCase();
        opt.innerText = bCode;
        branchSelect.appendChild(opt);
      });
    }

    // Set default tanggal filter (misal: 30 hari terakhir s.d hari ini)
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const formatDateInput = (d) => d.toISOString().split('T')[0];
    
    const startInput = document.getElementById('barFilterStart');
    const endInput = document.getElementById('barFilterEnd');

    if (startInput && !startInput.value) startInput.value = formatDateInput(thirtyDaysAgo);
    if (endInput && !endInput.value) endInput.value = formatDateInput(today);

  } catch (e) {
    console.error("Gagal memuat dropdown Bar Chart:", e);
  }
}

// Panggil saat DOM siap atau saat tab bar chart dibuka
document.addEventListener('DOMContentLoaded', () => {
    if (typeof initBarDropdowns === 'function') {
        initBarDropdowns();
    }
});

let barSalesChartInstance = null;
let barFreqChartInstance = null;
let lastBarRawData = null;
let lastBarFilterKey = '';

// --- 1. INISIALISASI MODULE BAR CHART ---
function initBarChartModule() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), 0, 1); // Default awal tahun ini
    const formatDateInput = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };

    const startInput = document.getElementById('barFilterStart');
    const endInput = document.getElementById('barFilterEnd');

    if (startInput && !startInput.value) startInput.value = formatDateInput(firstDay);
    if (endInput && !endInput.value) endInput.value = formatDateInput(today);

    updateBarChartDashboard();
}

// --- 2. AMBIL DATA DARI SUPABASE (MENGATASI LIMIT 1000 BARIS & TANPA POP-UP SAAT GANTI TEMA) ---
async function updateBarChartDashboard(opts = {}) {
    const startDate = document.getElementById('barFilterStart')?.value || '';
    const endDate = document.getElementById('barFilterEnd')?.value || '';
    const branch = (document.getElementById('barBranchFilter')?.value || 'all').toLowerCase().trim();
    const source = document.getElementById('barSourceSwitch')?.value || 'pos';
    const mode = document.getElementById('barModeFilter')?.value || 'harian';

    const isSilent =
        window._isThemeSwitching === true ||
        (opts && (opts.silent === true || opts.noPopup === true));

    const fetchKey = `${startDate}|${endDate}|${branch}`;
    let filteredData;

    // Jika hanya ganti mode/source/tema dengan rentang & cabang yang sama, pakai cache jika tersedia
    if (Array.isArray(lastBarRawData) && lastBarFilterKey === fetchKey && opts.forceFetch !== true) {
        filteredData = lastBarRawData;
    } else {
        if (!isSilent && typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Memuat Grafik Bar...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });
        }

        try {
            let allData = [];
            const pageSize = 1000;
            let page = 0;
            let fetchMore = true;

            while (fetchMore) {
                let query = dbClient
                    .from('Data_Penjualan')
                    .select('*')
                    .order('Tanggal', { ascending: true })
                    .range(page * pageSize, (page + 1) * pageSize - 1);

                if (startDate) query = query.gte('Tanggal', startDate);
                if (endDate) query = query.lte('Tanggal', endDate.includes('T') ? endDate : `${endDate}T23:59:59`);

                const { data, error } = await query;
                if (error) throw error;

                if (data && data.length > 0) {
                    allData = allData.concat(data);
                    if (data.length < pageSize) {
                        fetchMore = false;
                    } else {
                        page++;
                    }
                } else {
                    fetchMore = false;
                }
            }

            filteredData = allData.filter(row => {
                if (branch !== 'all') {
                    const rowBranch = row.ID_Cabang ? row.ID_Cabang.toString().toLowerCase().trim() : '';
                    if (rowBranch !== branch) return false;
                }
                return true;
            });

            lastBarRawData = filteredData;
            lastBarFilterKey = fetchKey;

            if (!isSilent && typeof Swal !== 'undefined' && Swal.isLoading()) {
                Swal.close();
            }
        } catch (err) {
            if (!isSilent && typeof Swal !== 'undefined' && Swal.isLoading()) {
                Swal.close();
            }
            console.error("Error getBarChartData Supabase:", err);
            if (!isSilent && typeof Swal !== 'undefined') {
                Swal.fire('Error', err.message || 'Gagal memuat data grafik dari database', 'error');
            }
            return;
        }
    }

    const processedData = processBarData(filteredData, source, mode);
    renderBarChartUI(processedData, startDate, endDate);
}

// --- 3. PROSES & GROUPING DATA BERDASARKAN MODE (DENGAN FIX FREQ & MAX/MIN DAY) ---
function processBarData(data, source, mode) {
    const grouped = {};
    let totalSalesAll = 0;
    let totalFreqAll = 0;
    let maxValue = -1;
    let minValue = Infinity;
    let maxLabel = '-';
    let minLabel = '-';
    let maxDay = '';
    let minDay = '';
    let maxFreq = 0;
    let minFreq = 0;

    const daysName = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const monthsName = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    (Array.isArray(data) ? data : []).forEach(row => {
        const rawDate = row.Tanggal ? row.Tanggal.toString().trim() : '';
        if (!rawDate) return;

        const datePart = rawDate.split('T')[0].split(' ')[0];
        const p = datePart.split('-');
        if (p.length !== 3) return;

        const y = parseInt(p[0], 10);
        const m = parseInt(p[1], 10) - 1;
        const d = parseInt(p[2], 10);
        if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return;

        const dateObj = new Date(y, m, d);
        let dayNameStr = daysName[dateObj.getDay()] || '';

        let groupKey = datePart;
        let sortKey = datePart;
        let displayLabel = `${d} ${monthsName[m]} ${y}`;

        if (mode === 'bulanan') {
            groupKey = `${y}-${String(m + 1).padStart(2, '0')}`;
            sortKey = groupKey;
            displayLabel = `${monthsName[m]} ${y}`;
            dayNameStr = '';
        } else if (mode === 'mingguan') {
            const startOfYear = new Date(y, 0, 1);
            const weekNum = Math.ceil((((dateObj - startOfYear) / 86400000) + startOfYear.getDay() + 1) / 7);
            groupKey = `${y}-W${String(weekNum).padStart(2, '0')}`;
            sortKey = groupKey;
            displayLabel = `Minggu ${weekNum}, ${y}`;
            dayNameStr = `${y}`;
        }

        const salesVal = source === 'pos'
            ? (row.Sales_PosX !== null && row.Sales_PosX !== undefined ? Number(row.Sales_PosX) || 0 : 0)
            : (row.Sales_Grabmart !== null && row.Sales_Grabmart !== undefined ? Number(row.Sales_Grabmart) || 0 : 0);

        let freqVal = 0;
        if (source === 'pos') {
            freqVal = row.Freq_PosX !== null && row.Freq_PosX !== undefined ? Number(row.Freq_PosX) || 0 : 0;
        } else if (row.Freq_Grabmart !== null && row.Freq_Grabmart !== undefined) {
            freqVal = Number(row.Freq_Grabmart) || 0;
        } else if (row.Freq_Grabm !== null && row.Freq_Grabm !== undefined) {
            freqVal = Number(row.Freq_Grabm) || 0;
        }

        if (!grouped[groupKey]) {
            grouped[groupKey] = {
                sortKey,
                label: displayLabel,
                day: dayNameStr,
                sales: 0,
                freq: 0
            };
        }

        grouped[groupKey].sales += salesVal;
        grouped[groupKey].freq += freqVal;
    });

    const rows = Object.values(grouped).sort((a, b) => a.sortKey.localeCompare(b.sortKey));

    rows.forEach(r => {
        totalSalesAll += r.sales;
        totalFreqAll += r.freq;

        if (r.sales > maxValue) {
            maxValue = r.sales;
            maxLabel = r.label;
            maxDay = r.day;
            maxFreq = r.freq;
        }
        if (r.sales > 0 && r.sales < minValue) {
            minValue = r.sales;
            minLabel = r.label;
            minDay = r.day;
            minFreq = r.freq;
        }
    });

    if (maxValue < 0) maxValue = 0;
    if (minValue === Infinity) minValue = 0;

    const summary = {
        totalSales: totalSalesAll,
        totalFreq: totalFreqAll,
        count: rows.length,
        maxValue,
        minValue,
        maxLabel,
        minLabel,
        maxDay,
        minDay,
        maxFreq,
        minFreq
    };

    return { summary, rows };
}

// --- 4. RENDER UI & TABEL ---
function renderBarChartUI(dataObj, startStr, endStr) {
    if (!dataObj) return;

    const summary = dataObj.summary || {};
    const rows = Array.isArray(dataObj.rows) ? dataObj.rows : [];

    const isLight = document.body.classList.contains('light-mode') ||
                    document.body.classList.contains('light') ||
                    document.documentElement.classList.contains('light') ||
                    document.documentElement.getAttribute('data-theme') === 'light';

    const primaryTextClass = isLight ? 'text-slate-900' : 'text-white';
    const secondaryTextClass = isLight ? 'text-slate-700' : 'text-white/80';
    const mutedTextClass = isLight ? 'text-slate-500' : 'text-white/40';
    const borderRowClass = isLight ? 'border-slate-200 hover:bg-slate-100/70' : 'border-white/5 hover:bg-white/5';

    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.innerText = text;
    };

    const setHtml = (id, html) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = html;
    };

    const totalSales = Number(summary.totalSales) || 0;
    const totalFreq = Number(summary.totalFreq) || 0;
    const count = Number(summary.count) || 0;

    setText('barSalesTotal', "Rp " + totalSales.toLocaleString('id-ID'));

    const avgPerDay = count > 0 ? totalSales / count : 0;
    setText('barSalesAverage', "Rp " + Math.round(avgPerDay).toLocaleString('id-ID'));

    const aovVal = totalFreq > 0 ? totalSales / totalFreq : 0;
    setText('barAovCard', "Rp " + Math.round(aovVal).toLocaleString('id-ID'));

    setText('barDateRangeLabel', (startStr || 'Awal') + " s/d " + (endStr || 'Akhir'));
    setText('barFreqTotal', totalFreq.toLocaleString('id-ID'));

    setText('barMaxValue', "Rp " + (Number(summary.maxValue) || 0).toLocaleString('id-ID'));
    setText('barMaxFreq', "Freq: " + (Number(summary.maxFreq) || 0).toLocaleString('id-ID'));
    setHtml(
        'barMaxLabel',
        `${summary.maxLabel || '-'} <span class="${mutedTextClass} text-[10px] block font-normal">${summary.maxDay || ''}</span>`
    );

    setText('barMinValue', "Rp " + (Number(summary.minValue) || 0).toLocaleString('id-ID'));
    setText('barMinFreq', "Freq: " + (Number(summary.minFreq) || 0).toLocaleString('id-ID'));
    setHtml(
        'barMinLabel',
        `${summary.minLabel || '-'} <span class="${mutedTextClass} text-[10px] block font-normal">${summary.minDay || ''}</span>`
    );

    const totalSalesRows = rows.reduce((acc, r) => acc + (Number(r.sales) || 0), 0);
    const avgSalesRows = rows.length > 0 ? Math.round(totalSalesRows / rows.length) : 0;
    setText('barAvgValue', "Rp " + avgSalesRows.toLocaleString('id-ID'));

    const tbody = document.getElementById('barMonthlyTableBody');
    if (tbody) {
        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="2" class="p-3 text-center ${mutedTextClass}">Tidak ada data</td></tr>`;
        } else {
            tbody.innerHTML = rows.map(r => {
                const salesVal = Number(r.sales) || 0;
                const freqVal = Number(r.freq) || 0;
                return `
                    <tr class="border-b ${borderRowClass}">
                        <td class="py-2 px-1 ${primaryTextClass}">
                            <div class="font-medium">${r.label || ''}</div>
                            <div class="text-[10px] ${mutedTextClass}">${r.day || ''}</div>
                        </td>
                        <td class="py-2 px-1 text-right align-top">
                            <div class="font-bold text-emerald-400">Rp ${salesVal.toLocaleString('id-ID')}</div>
                            <div class="text-[9px] text-purple-400">${freqVal.toLocaleString('id-ID')} Trx</div>
                        </td>
                    </tr>`;
            }).join('');
        }
    }

    const growthBody = document.getElementById('barGrowthTableBody');
    if (growthBody) {
        if (rows.length < 2) {
            growthBody.innerHTML = `<tr><td colspan="3" class="p-3 text-center ${mutedTextClass}">Butuh minimal 2 periode data</td></tr>`;
        } else {
            const growthRowsHtml = [];
            for (let i = 1; i < rows.length; i++) {
                const prev = rows[i - 1];
                const curr = rows[i];

                const prevSales = Number(prev.sales) || 0;
                const currSales = Number(curr.sales) || 0;
                const diffNominal = currSales - prevSales;
                const diffPercent = prevSales > 0 ? (diffNominal / prevSales) * 100 : (currSales > 0 ? 100 : 0);

                const prevFreq = Number(prev.freq) || 0;
                const currFreq = Number(curr.freq) || 0;
                const diffFreq = currFreq - prevFreq;
                const diffFreqPercent = prevFreq > 0 ? (diffFreq / prevFreq) * 100 : (currFreq > 0 ? 100 : 0);

                const sign = diffNominal > 0 ? "+" : "";
                const colorClass = diffNominal > 0
                    ? "text-emerald-400"
                    : (diffNominal < 0 ? "text-rose-400" : primaryTextClass);

                const signFreq = diffFreq > 0 ? "+" : "";
                const colorFreqClass = diffFreq > 0
                    ? "text-emerald-400"
                    : (diffFreq < 0 ? "text-rose-400" : mutedTextClass);

                growthRowsHtml.push(`
                    <tr class="border-b ${borderRowClass}">
                        <td class="py-2 px-1 ${primaryTextClass}">
                            <div class="font-medium">${curr.label || ''}</div>
                            <div class="text-[9px] ${mutedTextClass}">vs ${prev.label || ''}</div>
                        </td>
                        <td class="py-2 px-1 text-right">
                            <div class="font-bold ${colorClass}">${sign}Rp ${diffNominal.toLocaleString('id-ID')}</div>
                            <div class="text-[9px] ${colorFreqClass}">${signFreq}${diffFreq.toLocaleString('id-ID')} Trx</div>
                        </td>
                        <td class="py-2 px-1 text-right">
                            <div class="font-bold ${colorClass}">${sign}${diffPercent.toFixed(1)}%</div>
                            <div class="text-[9px] ${colorFreqClass}">${signFreq}${diffFreqPercent.toFixed(1)}%</div>
                        </td>
                    </tr>`);
            }
            growthBody.innerHTML = growthRowsHtml.join('');
        }
    }

    const avgBody = document.getElementById('barAvgTableBody');
    if (avgBody) {
        if (rows.length === 0) {
            avgBody.innerHTML = `<tr><td colspan="2" class="p-3 text-center ${mutedTextClass}">Tidak ada data</td></tr>`;
        } else {
            avgBody.innerHTML = rows.map(r => {
                const salesVal = Number(r.sales) || 0;
                const freqVal = Number(r.freq) || 0;
                return `
                    <tr class="border-b ${borderRowClass}">
                        <td class="py-2 px-1 ${secondaryTextClass}">
                            <div class="font-medium">${r.label || ''}</div>
                            <div class="text-[9px] ${mutedTextClass}">${r.day || ''}</div>
                        </td>
                        <td class="py-2 px-1 text-right">
                            <div class="font-bold text-cyan-400">Rp ${salesVal.toLocaleString('id-ID')}</div>
                            <div class="text-[9px] text-purple-400">Freq: ${freqVal.toLocaleString('id-ID')}</div>
                        </td>
                    </tr>`;
            }).join('');
        }
    }

    renderBarChartsCanvas(rows);
}

// --- 5. RENDER CHART CANVAS DENGAN KONTROL WARNA DINAMIS AKURAT ---
function renderBarChartsCanvas(rows) {
    const safeRows = Array.isArray(rows) ? rows : [];
    const labels = safeRows.map(r => r.label || '');
    const salesData = safeRows.map(r => Number(r.sales) || 0);
    const freqData = safeRows.map(r => Number(r.freq) || 0);

    const isLight = document.body.classList.contains('light-mode') ||
                    document.body.classList.contains('light') ||
                    document.documentElement.classList.contains('light') ||
                    document.documentElement.getAttribute('data-theme') === 'light';

    const textColor = isLight ? '#0f172a' : '#ffffff';
    const labelColor = isLight ? '#334155' : '#f8fafc';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.08)';

    const formatSmart = (value) => {
        const num = Number(value) || 0;
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1).replace('.', ',') + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(0) + 'K';
        }
        return num;
    };

    const createConfig = (dataValues, isCurrency = true) => ({
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                data: dataValues,
                backgroundColor: isCurrency ? 'rgba(16, 185, 129, 0.75)' : 'rgba(168, 85, 247, 0.75)',
                borderColor: isCurrency ? 'rgba(16, 185, 129, 1)' : 'rgba(168, 85, 247, 1)',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                datalabels: {
                    anchor: 'end',
                    align: 'top',
                    color: textColor,
                    font: {
                        size: 10,
                        weight: 'bold'
                    },
                    formatter: function(value) {
                        return isCurrency ? formatSmart(value) : value;
                    }
                },
                tooltip: {
                    backgroundColor: isLight ? '#ffffff' : '#1a1d23',
                    titleColor: isLight ? '#0f172a' : '#ffffff',
                    bodyColor: isLight ? '#0f172a' : '#ffffff',
                    borderColor: isLight ? 'rgba(148, 163, 184, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            const val = Number(context.raw) || 0;
                            return isCurrency ? " Sales: Rp " + val.toLocaleString('id-ID') : " Freq: " + val;
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: labelColor,
                        font: { size: 10, weight: 'bold' }
                    },
                    grid: { display: false }
                },
                y: {
                    grace: '15%',
                    ticks: {
                        color: labelColor,
                        font: { size: 10, weight: 'bold' },
                        callback: function(value) {
                            return isCurrency ? formatSmart(value) : value;
                        }
                    },
                    grid: { color: gridColor }
                }
            }
        },
        plugins: typeof ChartDataLabels !== 'undefined' ? [ChartDataLabels] : []
    });

    const salesCanvas = document.getElementById('cBarSalesMulti');
    if (salesCanvas) {
        const ctxSales = salesCanvas.getContext('2d');
        if (typeof barSalesChartInstance !== 'undefined' && barSalesChartInstance) {
            barSalesChartInstance.destroy();
        }
        barSalesChartInstance = new Chart(ctxSales, createConfig(salesData, true));
    }

    const freqCanvas = document.getElementById('cBarFreqMulti');
    if (freqCanvas) {
        const ctxFreq = freqCanvas.getContext('2d');
        if (typeof barFreqChartInstance !== 'undefined' && barFreqChartInstance) {
            barFreqChartInstance.destroy();
        }
        barFreqChartInstance = new Chart(ctxFreq, createConfig(freqData, false));
    }
}
async function printBarChartReport(fileName) {
  const title = (typeof fileName === 'string' && fileName.trim() !== '') ? fileName : 'Laporan_Analisa_Grafik_Bar';

  Swal.fire({ title: 'Menyiapkan Cetak Laporan...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); } });

  // 1. Ambil logo dari Supabase Storage (seperti pada contoh fungsi PDF Anda)
  let logoBase64 = null;
  try {
    const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
    if (!error && data) {
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(data);
      });
    }
  } catch (e) {
    console.warn("Logo tidak dimuat, melanjutkan cetak tanpa logo:", e);
  }

  const namaUser = document.getElementById('navUserName')?.innerText || 'ADMIN';
  const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  Swal.close();

  // 2. Buka jendela cetak atau manfaatkan print window
  // Jika menggunakan trik window.print() langsung dengan elemen tersembunyi, 
  // pastikan elemen kop berlogo sudah ada di dalam #tab-grafikBar atau disisipkan via JS sebelum print.
  
  window.print();
}

function generateYearOptions(preferredYear = null) {
  const selectEl = document.getElementById('filterYearLogistik');
  if (!selectEl) return;

  const { currentYear, minYear, maxYear } = LogistikApp.getYearBounds();
  const parsedPref = parseInt(preferredYear ?? LogistikApp.selectedYear ?? selectEl.value, 10);
  const selectedYear = Number.isFinite(parsedPref)
    ? Math.min(maxYear, Math.max(minYear, parsedPref))
    : currentYear;

  let optionsHtml = '';
  for (let year = maxYear; year >= minYear; year--) {
    optionsHtml += `<option value="${year}"${year === selectedYear ? ' selected' : ''}>${year}</option>`;
  }

  selectEl.innerHTML = optionsHtml;
  selectEl.value = String(selectedYear);
  LogistikApp.selectedYear = selectedYear;
}

// Inisialisasi opsi tahun logistik saat halaman dimuat (render data dijalankan oleh showTab('logistik'))
document.addEventListener("DOMContentLoaded", () => {
  generateYearOptions();
  LogistikApp.updateYearUI(LogistikApp.getSelectedYear());
});
/**
 * MODULE LOGISTIK (Auto-Pagination Penuh, Matriks Tempo, & Top Supplier Berbasis kodesupp)
 */
const LogistikApp = {
  selectedYear: null,
  cache: null,
  _initPromise: null,

  getYearBounds: function() {
    const currentYear = new Date().getFullYear();
    return {
      currentYear,
      minYear: Math.min(2023, currentYear - 4),
      maxYear: currentYear + 1
    };
  },

  getSelectedYear: function() {
    const { currentYear, minYear, maxYear } = this.getYearBounds();
    const filterEl = document.getElementById('filterYearLogistik');
    const raw = this.selectedYear ?? (filterEl ? filterEl.value : currentYear);
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return currentYear;
    return Math.min(maxYear, Math.max(minYear, parsed));
  },

  updateYearUI: function(year) {
    const { minYear, maxYear } = this.getYearBounds();
    const validYear = Math.min(maxYear, Math.max(minYear, parseInt(year, 10) || minYear));
    this.selectedYear = validYear;

    const filterEl = document.getElementById('filterYearLogistik');
    if (filterEl) {
      const hasOption = Array.from(filterEl.options).some(opt => parseInt(opt.value, 10) === validYear);
      if (!hasOption) {
        generateYearOptions(validYear);
      } else {
        filterEl.value = String(validYear);
      }
    }

    const prevBtn = document.getElementById('btnLogYearPrev');
    if (prevBtn) prevBtn.disabled = validYear <= minYear;

    const nextBtn = document.getElementById('btnLogYearNext');
    if (nextBtn) nextBtn.disabled = validYear >= maxYear;

    document.querySelectorAll('#tab-logistik .log-year-label').forEach(el => {
      el.textContent = String(validYear);
    });
  },

  setYear: function(yearInput) {
    const { currentYear, minYear, maxYear } = this.getYearBounds();
    const parsed = parseInt(yearInput, 10);
    const targetYear = Number.isFinite(parsed)
      ? Math.min(maxYear, Math.max(minYear, parsed))
      : currentYear;

    this.updateYearUI(targetYear);

    if (this.cache) {
      const processedData = this.processLogistikData(
        this.cache.dataPO,
        this.cache.dataBeli,
        this.cache.cabangList,
        targetYear
      );
      this.render(processedData, this.cache.cabangList, targetYear);
      return Promise.resolve();
    }

    return this.init({ year: targetYear });
  },

  shiftYear: function(delta) {
    const { minYear, maxYear } = this.getYearBounds();
    const current = this.getSelectedYear();
    const nextYear = Math.min(maxYear, Math.max(minYear, current + Number(delta || 0)));
    if (nextYear === current) {
      this.updateYearUI(current);
      return Promise.resolve();
    }
    return this.setYear(nextYear);
  },

  refresh: function() {
    return this.init({ force: true, year: this.getSelectedYear() });
  },

  init: async function(opts = {}) {
    const force = (opts === true) || !!(opts && opts.force);
    if (opts && typeof opts === 'object' && opts.year !== undefined) {
      this.selectedYear = parseInt(opts.year, 10);
    }

    const filterEl = document.getElementById('filterYearLogistik');
    if (filterEl && filterEl.options.length === 0) {
      generateYearOptions(this.selectedYear);
    }

    const year = this.getSelectedYear();
    this.updateYearUI(year);

    if (this.cache && !force) {
      const processedData = this.processLogistikData(
        this.cache.dataPO,
        this.cache.dataBeli,
        this.cache.cabangList,
        year
      );
      this.render(processedData, this.cache.cabangList, year);
      return;
    }

    if (this._initPromise) {
      await this._initPromise;
      const latestYear = this.getSelectedYear();
      if (this.cache) {
        const processedData = this.processLogistikData(
          this.cache.dataPO,
          this.cache.dataBeli,
          this.cache.cabangList,
          latestYear
        );
        this.render(processedData, this.cache.cabangList, latestYear);
      }
      return;
    }

    this.loader(true);
    console.log("=== LOGISTIK APP INIT (Tahun:", year, ") ===");

    this._initPromise = (async () => {
      try {
        // Helper auto-pagination untuk menarik ribuan baris tanpa terpotong
        const fetchAllRows = async (baseUrl) => {
          let allRows = [];
          let limit = 1000;
          let offset = 0;
          let hasMore = true;

          while (hasMore) {
            const sep = baseUrl.includes('?') ? '&' : '?';
            const url = `${baseUrl}${sep}limit=${limit}&offset=${offset}`;
            
            const res = await fetch(url, {
              headers: { 
                "apikey": DB_KEY, 
                "Authorization": `Bearer ${DB_KEY}`,
                "Range": `${offset}-${offset + limit - 1}`,
                "Prefer": "count=exact"
              }
            });
            const data = await res.json();

            if (Array.isArray(data) && data.length > 0) {
              allRows = allRows.concat(data);
              if (data.length < limit) {
                hasMore = false; // Berhenti jika data sudah habis
              } else {
                offset += limit;
              }
            } else {
              hasMore = false;
            }
          }
          return allRows;
        };

        // 1. Ambil data Cabang dari Ref_Cabang, Data_PO, dan Data_Beli
        const resCabang = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*&order=No.asc`, {
          headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
        });
        const cabangListRaw = await resCabang.json();

        const cabangList = (Array.isArray(cabangListRaw) ? cabangListRaw : [])
          .filter(c => {
            const namaCabang = (c.ID_Cabang || c.Nama_Cabang || "").toString();
            return namaCabang && !namaCabang.toLowerCase().includes('online');
          })
          .sort((a, b) => (a.No || 0) - (b.No || 0));

        // 2. Ambil SELURUH data Data_PO secara utuh
        const dataPO = await fetchAllRows(`${DB_URL}/rest/v1/Data_PO?select=*`);
        console.log("Total Keseluruhan Data_PO Dimuat:", dataPO.length);

        // 3. Ambil SELURUH data Data_Beli secara utuh
        const dataBeli = await fetchAllRows(`${DB_URL}/rest/v1/Data_Beli?select=*`);
        console.log("Total Keseluruhan Data_Beli Dimuat:", dataBeli.length);

        this.cache = { cabangList, dataPO, dataBeli };

        // 4. Proses Kalkulasi Matriks & Summary sesuai tahun aktif
        const activeYear = this.getSelectedYear();
        const processedData = this.processLogistikData(dataPO, dataBeli, cabangList, activeYear);
        this.render(processedData, cabangList, activeYear);

      } catch (err) {
        console.error("Gagal memuat data logistik dari Supabase:", err);
        alert("Terjadi kesalahan saat memuat data logistik dari Supabase.");
      } finally {
        this._initPromise = null;
      }
    })();

    return this._initPromise;
  },

  loader: function(s) {
    const msg = '<tr><td colspan="14" class="p-10 text-center text-gray-500 animate-pulse text-[10px]">MENGOLAH DATA...</td></tr>';
    ['bodyMatrikPO', 'bodyMatrikBeli', 'bodyMatrikHutang'].forEach(id => {
      const el = document.getElementById(id);
      if(el) el.innerHTML = msg;
    });
  },

  processLogistikData: function(poRows, beliRows, cabangObjList, year) {
    let matrixPO = {}, matrixBeli = {}, matrixTempo = {};
    let topPO = {}, topBeli = {}, topTempo = {};
    let totalPOVal = 0, totalBeliVal = 0, totalTempoVal = 0;
    let suppSet = new Set();
    let tempoMatchedCount = 0;

    const cabangKeys = cabangObjList.map(c => (c.ID_Cabang || "").trim().toUpperCase());

    cabangKeys.forEach(c => {
      matrixPO[c] = Array(12).fill(0);
      matrixBeli[c] = Array(12).fill(0);
      matrixTempo[c] = Array(12).fill(0);
    });

    // Helper presisi untuk format tanggal YYYY-MM-DD
    const parseYYYYMMDD = (dateVal) => {
      if (!dateVal) return null;
      let str = String(dateVal).trim();
      if (str.includes('T')) {
        str = str.split('T')[0];
      }
      if (str.includes(' ')) {
        str = str.split(' ')[0];
      }
      const parts = str.split(/[-/]/);
      if (parts.length === 3) {
        let y, m, d;
        if (parts[0].length === 4) {
          y = parseInt(parts[0], 10);
          m = parseInt(parts[1], 10) - 1;
          d = parseInt(parts[2], 10);
        } else {
          d = parseInt(parts[0], 10);
          m = parseInt(parts[1], 10) - 1;
          y = parseInt(parts[2], 10);
        }
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
          return { year: y, month: m };
        }
      }
      const dObj = new Date(dateVal);
      if (!isNaN(dObj.getTime())) {
        return { year: dObj.getFullYear(), month: dObj.getMonth() };
      }
      return null;
    };

    // --- 1. PROSES MATRIX PO ---
    if (Array.isArray(poRows)) {
      poRows.forEach(row => {
        const parsed = parseYYYYMMDD(row.tglpo);
        if (!parsed || parsed.year !== year) return;

        const cabang = (row.ID_Cabang || row.id_cabang || "").trim().toUpperCase();
        if (!matrixPO[cabang]) return;

        const nominal = parseFloat(row.nompo || 0);
        matrixPO[cabang][parsed.month] += nominal;
        totalPOVal += nominal;

        // Menggunakan kodesupp sebagai acuan utama
        const supplier = (row.kodesupp || row.namasupp || "").trim();
        if (supplier) {
          suppSet.add(supplier);
          topPO[supplier] = (topPO[supplier] || 0) + nominal;
        }
      });
    }

    // --- 2. PROSES MATRIX BELI & TEMPO ---
    if (Array.isArray(beliRows)) {
      beliRows.forEach(row => {
        const cabang = (row.ID_Cabang || row.id_cabang || "").trim().toUpperCase();
        if (!matrixBeli[cabang]) return;

        const nilaiBeli = parseFloat(row.nombeli || 0);
        // Menggunakan kodesupp sebagai acuan utama
        const supplier = (row.kodesupp || row.namasupp || "").trim();

        // A. Matrix Beli (Fokus murni pada kolom tglinvbeli)
        const parsedBeli = parseYYYYMMDD(row.tglinvbeli);
        if (parsedBeli && parsedBeli.year === year) {
          matrixBeli[cabang][parsedBeli.month] += nilaiBeli;
          totalBeliVal += nilaiBeli;

          if (supplier) {
            suppSet.add(supplier);
            topBeli[supplier] = (topBeli[supplier] || 0) + nilaiBeli;
          }
        }

        // B. Matrix Tempo / Hutang (Fokus murni pada kolom tgljt sesuai instruksi)
        const parsedTempo = parseYYYYMMDD(row.tgljt);

        if (parsedTempo && parsedTempo.year === year) {
          tempoMatchedCount++;
          matrixTempo[cabang][parsedTempo.month] += nilaiBeli;
          totalTempoVal += nilaiBeli;

          if (supplier) {
            suppSet.add(supplier);
            topTempo[supplier] = (topTempo[supplier] || 0) + nilaiBeli;
          }
        }
      });
    }

    console.log("Total Baris Data_Beli yang cocok untuk Tempo tahun", year, ":", tempoMatchedCount);

    return {
      summary: { po: totalPOVal, beli: totalBeliVal, hutang: totalTempoVal, suppCount: suppSet.size },
      matrixPO, matrixBeli, matrixTempo, topPO, topBeli, topTempo
    };
  },

  render: function(res, cabangObjList, year = null) {
    const activeYear = year ?? this.getSelectedYear();
    this.updateYearUI(activeYear);

    this.upEl('logTotalPO', "Rp " + this.fmt(res.summary.po));
    this.upEl('logTotalBeli', "Rp " + this.fmt(res.summary.beli));
    this.upEl('logTotalHutang', "Rp " + this.fmt(res.summary.hutang));
    this.upEl('logCountSupp', res.summary.suppCount);

    const cabangKeys = cabangObjList.map(c => (c.ID_Cabang || "").trim().toUpperCase());

    this.drawT("bodyMatrikPO", "footMatrikPO", res.matrixPO, "purple", cabangKeys);
    this.drawT("bodyMatrikBeli", "footMatrikBeli", res.matrixBeli, "cyan", cabangKeys);
    this.drawT("bodyMatrikHutang", "footMatrikHutang", res.matrixTempo, "red", cabangKeys);

    this.drawTop("listTopPO", res.topPO, "purple");
    this.drawTop("listTopBeli", res.topBeli, "cyan");
    this.drawTop("listTopHutang", res.topTempo, "red");
  },

  upEl: function(id, val) {
    const el = document.getElementById(id);
    if(el) el.innerText = val;
  },

  fmt: (v) => v ? Math.round(v).toLocaleString('id-ID') : "0",

  drawT: function(bId, fId, mtx, cls, cabangKeys) {
    let h = "", totals = Array(12).fill(0), gTotal = 0;
    const mtxData = mtx || {};

    cabangKeys.forEach(c => {
      let rT = 0;
      const rowData = mtxData[c] || Array(12).fill(0);

      h += `<tr class="border-b border-white/5"><td class="p-2 border border-white/10 sticky left-0 bg-[#121212] font-black text-gray-400 uppercase text-[9px]">${c}</td>`;
      
      rowData.forEach((v, i) => {
        h += `<td class="p-2 border border-white/10 text-right text-[9px] ${v > 0 ? 'text-white' : 'text-gray-600'}">${v > 0 ? this.fmt(v) : '-'}</td>`;
        rT += v; 
        totals[i] += v;
      });

      h += `<td class="p-2 border border-white/10 text-right font-black text-[9px] text-${cls}-400 bg-${cls}-500/10">${this.fmt(rT)}</td></tr>`;
      gTotal += rT;
    });
    
    const bodyEl = document.getElementById(bId);
    if (bodyEl) bodyEl.innerHTML = h;

    let f = `<tr><td class="p-2 border border-white/10 sticky left-0 bg-neutral-800 text-[9px]">TOTAL</td>`;
    totals.forEach(v => f += `<td class="p-2 border border-white/10 text-right text-[9px] font-bold text-white">${this.fmt(v)}</td>`);
    f += `<td class="p-2 border border-white/10 text-right bg-${cls}-600 text-white text-[9px] font-bold">${this.fmt(gTotal)}</td></tr>`;
    
    const footEl = document.getElementById(fId);
    if (footEl) footEl.innerHTML = f;
  },

  drawTop: function(id, data, cls) {
    const sorted = Object.entries(data).sort((a,b) => b[1]-a[1]).slice(0, 20);
    const el = document.getElementById(id);
    if(!el) return;
    el.innerHTML = sorted.map(([kode, v], i) => `
      <div class="flex justify-between items-center text-[9px] border-b border-white/5 pb-1">
        <span class="truncate w-24 text-gray-400"><b class="text-${cls}-500">${i+1}.</b> ${kode}</span>
        <span class="font-bold text-white">${this.fmt(v)}</span>
      </div>`).join('') || '<p class="text-center text-gray-600 italic text-[9px]">No Data</p>';
  }
};
/**
 * MODULE TABEL PO & MANAJEMEN CRUD LENGKAP (Supabase Native)
 */
let dataMasterSupp = [];
let allPOData = [];
let filteredPOData = [];
let poCurrentPage = 1;
const poPageSize = 20;

function escapePOAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatRibuanPO(angka) {
  if (angka === undefined || angka === null) return "";
  const str = typeof angka === 'object' && angka.value !== undefined
    ? String(angka.value)
    : String(angka);
  const digitsOnly = str.replace(/[^0-9]/g, '');
  if (!digitsOnly) return "";
  return new Intl.NumberFormat('id-ID').format(Number(digitsOnly));
}

function computeFilteredPO() {
  const fBulan = document.getElementById('filterPoBulan')?.value || "";
  const fCabang = document.getElementById('filterPoCabang')?.value.toLowerCase() || "";
  const fCari = document.getElementById('filterPoCari')?.value.toLowerCase() || "";
  const fStatus = document.getElementById('filterPoStatus')?.value || "";

  filteredPOData = allPOData.filter(item => {
    const itemBulan = (item.tgl || "").substring(0, 7);
    const matchBulan = !fBulan || itemBulan === fBulan;
    const matchCabang = !fCabang || (item.cabang || "").toLowerCase().includes(fCabang);
    const matchCari = !fCari ||
                      (item.namaSupp || "").toLowerCase().includes(fCari) ||
                      (item.noNota || "").toLowerCase().includes(fCari) ||
                      (item.kodeSupp || "").toLowerCase().includes(fCari);
    const matchStatus = !fStatus || item.status === fStatus;

    return matchBulan && matchCabang && matchCari && matchStatus;
  });
}

// ==========================================
// 1. FUNGSI LOAD DATA PO & URUTKAN NO DESCENDING
// ==========================================
async function loadPOTab(preservePage = false) {
  const savedPage = preservePage ? poCurrentPage : 1;
  const tableBody = document.getElementById('poTableBody');
  if (tableBody) {
    tableBody.innerHTML = '<tr><td colspan="7" class="p-5 text-center opacity-50"><i class="fa fa-spinner fa-spin"></i> Memuat data PO...</td></tr>';
  }

  try {
    const fetchAllRows = async (baseUrl) => {
      let allRows = [];
      let limit = 1000;
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const sep = baseUrl.includes('?') ? '&' : '?';
        const url = `${baseUrl}${sep}limit=${limit}&offset=${offset}`;
        
        const res = await fetch(url, {
          headers: { 
            "apikey": DB_KEY, 
            "Authorization": `Bearer ${DB_KEY}`,
            "Range": `${offset}-${offset + limit - 1}`,
            "Prefer": "count=exact"
          }
        });
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          allRows = allRows.concat(data);
          if (data.length < limit) {
            hasMore = false;
          } else {
            offset += limit;
          }
        } else {
          hasMore = false;
        }
      }
      return allRows;
    };

    const [resCabang, poRows, resSupp] = await Promise.all([
      fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*&order=No.asc`, {
        headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
      }).then(r => r.json()).catch(() => []),
      fetchAllRows(`${DB_URL}/rest/v1/Data_PO?select=*`),
      fetch(`${DB_URL}/rest/v1/Ref_Supp?select=*`, {
        headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
      }).then(r => r.json()).catch(() => [])
    ]);

    dataMasterSupp = (Array.isArray(resSupp) ? resSupp : []).map(s => ({
      kode: (s.kodesupp || s.kode || "").trim().toUpperCase(),
      nama: (s.namsupp || s.namasupp || s.nama || "").trim(),
      tempo: parseInt(s.tempo || 0, 10)
    }));

    if (dataMasterSupp.length === 0) {
      const suppMap = new Map();
      poRows.forEach(r => {
        const k = (r.kodesupp || "").trim().toUpperCase();
        if (k && !suppMap.has(k)) {
          suppMap.set(k, { kode: k, nama: r.namasupp || k, tempo: parseInt(r.tempo || 0, 10) });
        }
      });
      dataMasterSupp = Array.from(suppMap.values());
    }

    const cabangList = (Array.isArray(resCabang) ? resCabang : [])
      .filter(c => {
        const namaCabang = (c.ID_Cabang || c.Nama_Cabang || "").toString();
        return namaCabang && !namaCabang.toLowerCase().includes('online');
      });

    let hCab = '<option value="">- Cabang -</option>';
    cabangList.forEach(c => {
      const idCab = c.ID_Cabang || c.nama_cabang;
      if (idCab) hCab += `<option value="${escapePOAttr(idCab)}">${escapePOAttr(idCab)}</option>`;
    });
    const elCabang = document.getElementById('poCabang');
    if (elCabang) elCabang.innerHTML = hCab;

    let hKode = '<option value="">- Kode -</option>';
    let hNama = '<option value="">- Nama Supplier -</option>';
    dataMasterSupp.forEach(s => {
      hKode += `<option value="${escapePOAttr(s.kode)}">${escapePOAttr(s.kode)}</option>`;
      hNama += `<option value="${escapePOAttr(s.kode)}">${escapePOAttr(s.nama)}</option>`;
    });
    
    const elKode = document.getElementById('poKodeSupp');
    const elNama = document.getElementById('poNamaSupp');
    if (elKode) {
      elKode.innerHTML = hKode;
      elKode.onchange = () => syncSupplier('kode');
    }
    if (elNama) {
      elNama.innerHTML = hNama;
      elNama.onchange = () => syncSupplier('nama');
    }

    allPOData = poRows.map(row => ({
      no: parseInt(row.no || 0, 10),
      tgl: row.tglpo,
      cabang: (row.ID_Cabang || "").trim().toUpperCase(),
      noNota: String(row.invpo ?? '').trim(),
      kodeSupp: String(row.kodesupp ?? '').trim().toUpperCase(),
      namaSupp: row.namasupp || row.namsupp || "",
      tempo: parseInt(row.tempo || 0, 10),
      nilai: parseFloat(row.nompo || 0),
      tglVerif: row.tglverif,
      tglKirim: row.tglkirim,
      tglTerima: row.tglterima,
      status: (row.statuspo || 'PENDING').toUpperCase()
    })).sort((a, b) => b.no - a.no);

    if (preservePage) {
      computeFilteredPO();
      const filteredTotalPages = Math.max(1, Math.ceil(filteredPOData.length / poPageSize));
      poCurrentPage = Math.min(Math.max(1, savedPage), filteredTotalPages);
    } else {
      filteredPOData = [...allPOData];
      poCurrentPage = 1;
    }
    displayFilteredPO();

  } catch (err) {
    console.error("Gagal memuat data PO:", err);
    if (tableBody) {
      tableBody.innerHTML = `<tr><td colspan="7" class="p-5 text-center text-red-500 font-bold">Error: ${escapePOAttr(err.message)}</td></tr>`;
    }
  }
}

// ==========================================
// 2. FUNGSI RENDER TABEL & PAGINATION
// ==========================================
function displayPOPage() {
  displayFilteredPO();
}

function displayFilteredPO() {
  const totalData = filteredPOData.length;
  
  if (totalData === 0) {
    const elTotal = document.getElementById('poTotal');
    const elRange = document.getElementById('poRange');
    if (elTotal) elTotal.innerText = "0";
    if (elRange) elRange.innerText = "0-0";
    
    const btnPrev = document.getElementById('btnPOPrev');
    const btnNext = document.getElementById('btnPONext');
    if (btnPrev) btnPrev.disabled = true;
    if (btnNext) btnNext.disabled = true;

    renderPOTable([]);
    renderPOPaginationControl();
    return;
  }

  const start = (poCurrentPage - 1) * poPageSize;
  const end = Math.min(start + poPageSize, totalData);
  const dataToDisplay = filteredPOData.slice(start, end);

  const elTotal = document.getElementById('poTotal');
  const elRange = document.getElementById('poRange');
  if (elTotal) elTotal.innerText = totalData;
  if (elRange) elRange.innerText = `${start + 1}-${end}`;

  const btnPrev = document.getElementById('btnPOPrev');
  const btnNext = document.getElementById('btnPONext');
  if (btnPrev) btnPrev.disabled = (poCurrentPage === 1);
  if (btnNext) btnNext.disabled = (end >= totalData);

  renderPOTable(dataToDisplay);
  renderPOPaginationControl();

  const scrollArea = document.getElementById('poScrollContainer');
  if (scrollArea) scrollArea.scrollTop = 0;
}

function renderPOTable(data) {
  const target = document.getElementById('poTableBody');
  if (!target) return;
  let h = ""; 

  if (!data || data.length === 0) {
    target.innerHTML = '<tr><td colspan="7" class="p-5 text-center text-gray-500 italic">Belum ada data PO</td></tr>';
    return;
  }

  data.forEach((r) => {
    try {
      let sCol = 'text-orange-400 bg-orange-400/10';
      if (r.status === 'VERIFIED') sCol = 'text-purple-400 bg-purple-400/10';
      if (r.status === 'TERKIRIM') sCol = 'text-blue-400 bg-blue-400/10';
      if (r.status === 'SELESAI') sCol = 'text-green-400 bg-green-400/10';

      let tglTampilan = "Baru Dibuat";
      if (r.status === 'SELESAI') tglTampilan = r.tglTerima ? formatTglIndo(r.tglTerima) : '-';
      else if (r.status === 'TERKIRIM') tglTampilan = r.tglKirim ? formatTglIndo(r.tglKirim) : '-';
      else if (r.status === 'VERIFIED') tglTampilan = r.tglVerif ? `Verif: ${formatTglIndo(r.tglVerif)}` : 'Terverifikasi';

      let formattedTgl = formatTglIndo(r.tgl);
      let formattedNilai = (typeof fmt === 'function') ? fmt(r.nilai) : formatRibuanPO(String(Math.round(r.nilai || 0)));

      let roleSekarang = (typeof userRole !== 'undefined') ? String(userRole).toUpperCase() : 'OWNER';
      let bolehEdit = (roleSekarang === 'OWNER' || roleSekarang === 'ADMIN' || true);

      const safeNoNota = escapePOAttr(r.noNota);

      let aksiBtnHtml = '';
      if (r.status === 'PENDING') {
        aksiBtnHtml = `<button type="button" onclick="changeStatus('${safeNoNota}', 'VERIFIED')" class="bg-purple-600 hover:bg-purple-500 text-white px-2 py-1 rounded text-[8px] font-black uppercase transition-all">Verifikasi</button>`;
      } else if (r.status === 'VERIFIED') {
        aksiBtnHtml = `<button type="button" onclick="changeStatus('${safeNoNota}', 'TERKIRIM')" class="bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded text-[8px] font-black uppercase transition-all">Kirim</button>`;
      } else if (r.status === 'TERKIRIM') {
        aksiBtnHtml = `<button type="button" onclick="changeStatus('${safeNoNota}', 'SELESAI')" class="bg-green-600 hover:bg-green-500 text-white px-2 py-1 rounded text-[8px] font-black uppercase transition-all">Terima</button>`;
      }

      h += `
  <tr class="border-b border-white/[0.02] hover:bg-white/[0.02] text-[12px] h-12 transition-all">
    <td class="p-3 text-cyan-400 font-bold font-mono w-[12%] whitespace-nowrap">
      ${formattedTgl}
    </td>
    <td class="p-3 font-bold text-gray-300 w-[10%] whitespace-nowrap">${escapePOAttr(r.cabang)}</td>
    
    <td class="p-3 font-bold w-[13%] whitespace-nowrap">
      ${bolehEdit
        ? `<button type="button" class="text-cyan-400 hover:text-cyan-300 underline cursor-pointer bg-transparent border-0 p-0 font-bold text-left" onclick="editFullPO('${safeNoNota}')">${safeNoNota}</button>`
        : `<span class="text-cyan-400">${safeNoNota}</span>`
      }
    </td>

    <td class="p-3 w-[25%] min-w-[150px]">
      <div class="font-bold text-white truncate">${escapePOAttr(r.namaSupp || '-')}</div>
      <div class="text-[9px] text-orange-500 font-bold uppercase tracking-wider">${escapePOAttr(r.kodeSupp || '-')} | ${r.tempo} Hari</div>
    </td>
    <td class="px-3 py-2 text-right font-black text-white w-[15%] font-mono">
      <span>Rp ${formattedNilai}</span>
    </td>
    <td class="p-3 text-center w-[12%]">
      <span class="px-2 py-0.5 rounded text-[8px] font-black uppercase ${sCol}">${escapePOAttr(r.status)}</span>
      <div class="text-[9px] text-orange-500 mt-1 font-bold italic leading-tight">${escapePOAttr(tglTampilan)}</div>
    </td>
    <td class="p-3 text-center w-[13%]"> 
      <div class="flex justify-center items-center gap-1.5">
        ${aksiBtnHtml}
      </div>
    </td>
  </tr>`;
    } catch (err) { console.error("Error Row PO:", err); }
  });
  target.innerHTML = h;
}

// ==========================================
// 3. KONTROL NAVIGASI HALAMAN & FILTER
// ==========================================
function renderPOPaginationControl() {
  let container = document.getElementById('poPaginationContainer');
  
  if (!container) {
    const tableEl = document.getElementById('poTableBody') ? document.getElementById('poTableBody').closest('table') : null;
    if (tableEl && tableEl.parentNode) {
      container = document.createElement('div');
      container.id = 'poPaginationContainer';
      container.className = 'flex justify-between items-center px-3 py-2 text-[10px] text-gray-400 bg-black/20 rounded-xl mt-2 border border-white/5';
      tableEl.parentNode.after(container);
    } else {
      return;
    }
  }

  const totalPages = Math.ceil(filteredPOData.length / poPageSize) || 1;
  if (poCurrentPage > totalPages) poCurrentPage = totalPages;

  container.innerHTML = `
    <div class="flex gap-1.5">
      <button onclick="prevPOPage()" id="btnPOPrev" ${poCurrentPage === 1 ? 'disabled class="opacity-30 cursor-not-allowed bg-black/20 px-2.5 py-1 rounded border border-white/10 text-gray-500 text-[10px]"' : 'class="bg-neutral-800 hover:bg-neutral-700 text-white px-2.5 py-1 rounded border border-white/10 text-[10px] transition-all"'}>Prev</button>
      <button onclick="nextPOPage()" id="btnPONext" ${poCurrentPage === totalPages ? 'disabled class="opacity-30 cursor-not-allowed bg-black/20 px-2.5 py-1 rounded border border-white/10 text-gray-500 text-[10px]"' : 'class="bg-neutral-800 hover:bg-neutral-700 text-white px-2.5 py-1 rounded border border-white/10 text-[10px] transition-all"'}>Next</button>
    </div>
    <div class="text-[10px]">Menampilkan halaman <b class="text-white">${poCurrentPage}</b> dari <b class="text-white">${totalPages}</b> <span class="text-gray-500">(Total ${filteredPOData.length} data PO)</span></div>
  `;
}

function nextPOPage() {
  if ((poCurrentPage * poPageSize) < filteredPOData.length) {
    poCurrentPage++;
    displayFilteredPO();
  }
}

function prevPOPage() {
  if (poCurrentPage > 1) {
    poCurrentPage--;
    displayFilteredPO();
  }
}

function applyPoFilter() {
  computeFilteredPO();
  poCurrentPage = 1;
  displayFilteredPO();
}

function clearPoFilter() {
  if(document.getElementById('filterPoBulan')) document.getElementById('filterPoBulan').value = "";
  if(document.getElementById('filterPoCabang')) document.getElementById('filterPoCabang').value = "";
  if(document.getElementById('filterPoCari')) document.getElementById('filterPoCari').value = "";
  if(document.getElementById('filterPoStatus')) document.getElementById('filterPoStatus').value = ""; 

  filteredPOData = [...allPOData];
  poCurrentPage = 1;
  displayFilteredPO();
}

// ==========================================
// 4. FUNGSI SINKRONISASI & AUTO-TEMPO
// ==========================================
function syncSupplier(source) {
  const kodeEl = document.getElementById('poKodeSupp');
  const namaEl = document.getElementById('poNamaSupp');
  const tempoEl = document.getElementById('poTempo');
  
  if (!kodeEl || !namaEl) return;
  const val = source === 'kode' ? kodeEl.value : namaEl.value;
  
  kodeEl.value = val;
  namaEl.value = val;

  const supp = dataMasterSupp.find(s => s.kode.toUpperCase() === val.toUpperCase());
  if (tempoEl) {
    tempoEl.value = supp ? supp.tempo : 0;
  }
}

// ==========================================
// 5. FUNGSI RESET FORM PO & SIMPAN (TANPA NAMALOG DI JS)
// ==========================================
function resetFormPO() {
  try {
    if(document.getElementById('poTgl')) document.getElementById('poTgl').value = new Date().toISOString().split('T')[0];
    if(document.getElementById('poCabang')) document.getElementById('poCabang').value = '';
    if(document.getElementById('poNo')) document.getElementById('poNo').value = '';
    if(document.getElementById('poKodeSupp')) document.getElementById('poKodeSupp').value = '';
    if(document.getElementById('poNamaSupp')) document.getElementById('poNamaSupp').value = '';
    if(document.getElementById('poTempo')) document.getElementById('poTempo').value = '0';
    if(document.getElementById('poNominal')) document.getElementById('poNominal').value = '';
  } catch(e) {
    console.error("Error resetting form:", e);
  }
}

async function savePO() {
  const btn = event?.currentTarget;
  
  const tgl = document.getElementById('poTgl')?.value;
  const cabang = document.getElementById('poCabang')?.value;
  const noNota = document.getElementById('poNo')?.value.trim();
  const kodeSupp = document.getElementById('poKodeSupp')?.value.trim();
  const tempo = parseInt(document.getElementById('poTempo')?.value || 0, 10);
  const rawNominal = document.getElementById('poNominal')?.value || "0";
  const cleanNominal = parseFloat(rawNominal.replace(/[^0-9]/g, '')) || 0;

  if (!tgl || !noNota || !cabang || !kodeSupp || cleanNominal <= 0) {
    return Swal.fire("Lengkapi Data", "Tanggal, No Nota, Cabang, Supplier, dan Nominal wajib diisi dengan benar!", "warning");
  }

  const suppObj = dataMasterSupp.find(s => s.kode.toUpperCase() === kodeSupp.toUpperCase());
  const finalNamaSupp = suppObj ? suppObj.nama : '';
  const finalTempo = suppObj ? suppObj.tempo : tempo;

  // Payload murni tanpa namalog
  const payload = {
    invpo: noNota,
    tglpo: tgl,
    ID_Cabang: cabang,
    kodesupp: kodeSupp.toUpperCase(),
    namasupp: finalNamaSupp,
    tempo: finalTempo,
    nompo: cleanNominal
  };

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Menyimpan...';
  }

  try {
    const checkRes = await fetch(`${DB_URL}/rest/v1/Data_PO?invpo=eq.${encodeURIComponent(noNota)}&select=invpo`, {
      headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
    });
    const existing = await checkRes.json();

    let response;
    if (Array.isArray(existing) && existing.length > 0) {
      response = await fetch(`${DB_URL}/rest/v1/Data_PO?invpo=eq.${encodeURIComponent(noNota)}`, {
        method: 'PATCH',
        headers: {
          "apikey": DB_KEY,
          "Authorization": `Bearer ${DB_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=representation"
        },
        body: JSON.stringify(payload)
      });
    } else {
      payload.statuspo = 'PENDING';
      response = await fetch(`${DB_URL}/rest/v1/Data_PO`, {
        method: 'POST',
        headers: {
          "apikey": DB_KEY,
          "Authorization": `Bearer ${DB_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=representation"
        },
        body: JSON.stringify(payload)
      });
    }

    if (response.ok) {
      Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'Data PO berhasil disimpan!',
        timer: 1500,
        showConfirmButton: false
      });
      resetFormPO();
      loadPOTab();
    } else {
      const errJson = await response.json();
      throw new Error(errJson.message || 'Gagal menyimpan ke database');
    }

  } catch (err) {
    console.error("Gagal simpan PO:", err);
    Swal.fire("Gagal", err.message, "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa fa-save"></i> SIMPAN';
    }
  }
}

// ==========================================
// 6. IMPORT DATA PO (EXCEL / CSV)
// ==========================================
function importExcelPO() {
  Swal.fire({
    title: '<span class="text-white font-bold">Import Data PO</span>',
    background: '#0f1115',
    html: `
      <div class="text-left space-y-3 mt-3">
        <div id="dropZone" class="border-2 border-dashed border-white/20 hover:border-cyan-500 rounded-xl p-6 text-center cursor-pointer transition-all bg-black/20"
             onclick="document.getElementById('fileExcelInput').click()"
             ondragover="event.preventDefault(); this.classList.add('border-cyan-500');"
             ondragleave="this.classList.remove('border-cyan-500');"
             ondrop="handleFileDrop(event)">
          <i class="fa fa-cloud-upload text-3xl text-cyan-400 mb-2"></i>
          <p class="text-xs text-gray-300 font-semibold">Seret & letakkan file CSV/Excel di sini, atau</p>
          <span class="inline-block mt-2 px-3 py-1 bg-cyan-600 text-white text-[10px] font-bold rounded-lg hover:bg-cyan-500 transition-all">Pilih File</span>
          <input type="file" id="fileExcelInput" accept=".csv, .txt, .xlsx, .xls" class="hidden" onchange="handleFileSelect(this)">
        </div>
        <div id="fileInfo" class="text-[10px] text-gray-400 text-center italic hidden"></div>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: 'PROSES IMPORT',
    confirmButtonColor: '#059669',
    cancelButtonColor: '#374151',
    cancelButtonText: 'BATAL',
    reverseButtons: true,
    preConfirm: () => {
      const fileInput = document.getElementById('fileExcelInput');
      if (!fileInput || fileInput.files.length === 0) {
        Swal.showValidationMessage('Silakan pilih atau unggah file terlebih dahulu!');
        return false;
      }
      return fileInput.files[0];
    }
  }).then(async (result) => {
    if (result.isConfirmed && result.value) {
      parseAndUploadCSV(result.value);
    }
  });
}

function handleFileSelect(input) {
  if (input.files && input.files[0]) {
    showFileInfo(input.files[0].name);
  }
}

function handleFileDrop(event) {
  event.preventDefault();
  const dropZone = document.getElementById('dropZone');
  if(dropZone) dropZone.classList.remove('border-cyan-500');

  if (event.dataTransfer.files && event.dataTransfer.files[0]) {
    const file = event.dataTransfer.files[0];
    document.getElementById('fileExcelInput').files = event.dataTransfer.files;
    showFileInfo(file.name);
  }
}

function showFileInfo(fileName) {
  const infoEl = document.getElementById('fileInfo');
  if (infoEl) {
    infoEl.innerText = `File dipilih: ${fileName}`;
    infoEl.classList.remove('hidden');
  }
}

async function parseAndUploadCSV(file) {
  Swal.fire({
    title: 'Membaca File...',
    text: 'Mohon tunggu sebentar',
    background: '#0f1115',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  const reader = new FileReader();
  
  reader.onload = async function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array', cellDates: true });
      
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      if (!rows || rows.length === 0) {
        throw new Error("File Excel kosong atau tidak ada data.");
      }

      const batchPayloads = [];

      rows.forEach((row) => {
        const getVal = (keys) => {
          for (let k of keys) {
            if (row[k] !== undefined && row[k] !== '') return row[k];
            const foundKey = Object.keys(row).find(bk => bk.trim().toLowerCase() === k.toLowerCase());
            if (foundKey && row[foundKey] !== '') return row[foundKey];
          }
          return '';
        };

        const tglRaw = getVal(['tglpo', 'tgl', 'tanggal']);
        let formattedDate = '';
        if (tglRaw) {
          if (tglRaw instanceof Date) {
            formattedDate = tglRaw.toISOString().split('T')[0];
          } else {
            let parsed = new Date(tglRaw);
            if (!isNaN(parsed.getTime())) {
              formattedDate = parsed.toISOString().split('T')[0];
            } else {
              formattedDate = String(tglRaw).trim().substring(0, 10);
            }
          }
        }

        const invpo = String(getVal(['invpo', 'no_nota', 'nota'])).trim();
        const ID_Cabang = String(getVal(['ID_Cabang', 'id_cabang', 'cabang'])).trim();
        const kodesupp = String(getVal(['kodesupp', 'kode_supp', 'kode'])).trim().toUpperCase();
        
        const masterSupp = dataMasterSupp.find(s => s.kode === kodesupp);
        const namasupp = masterSupp ? masterSupp.nama : String(getVal(['namasupp', 'namsupp', 'nama_supp', 'nama'])).trim();
        const tempo = masterSupp ? masterSupp.tempo : parseInt(getVal(['tempo']) || 0, 10);
        
        let nompoVal = getVal(['nompo', 'nominal', 'nilai']) || 0;
        if (typeof nompoVal === 'string') {
          nompoVal = parseFloat(nompoVal.replace(/[^0-9.]/g, '')) || 0;
        }

        let statuspo = String(getVal(['statuspo', 'status']) || 'PENDING').toUpperCase();
        if (statuspo === 'SIMPAN' || statuspo === '') statuspo = 'PENDING';

        if (formattedDate && invpo) {
          batchPayloads.push({
            tglpo: formattedDate,
            invpo: invpo,
            ID_Cabang: ID_Cabang,
            kodesupp: kodesupp,
            namasupp: namasupp,
            tempo: isNaN(tempo) ? 0 : tempo,
            nompo: isNaN(nompoVal) ? 0 : nompoVal,
            statuspo: statuspo
          });
        }
      });

      if (batchPayloads.length === 0) {
        throw new Error("Tidak ada data valid yang terbaca. Pastikan header Excel: tglpo, invpo, ID_Cabang, kodesupp, tempo, nompo.");
      }

      Swal.update({ title: `Mengunggah ${batchPayloads.length} Data ke Supabase...` });

      const response = await fetch(`${DB_URL}/rest/v1/Data_PO`, {
        method: 'POST',
        headers: {
          "apikey": DB_KEY,
          "Authorization": `Bearer ${DB_KEY}`,
          "Content-Type": "application/json",
          "Prefer": "return=representation"
        },
        body: JSON.stringify(batchPayloads)
      });

      const responseText = await response.text();

      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: `${batchPayloads.length} data PO berhasil tersimpan di database!`,
          background: '#0f1115',
          timer: 1500,
          showConfirmButton: false
        });
        loadPOTab();
      } else {
        throw new Error(responseText);
      }

    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan ke Database',
        text: err.message,
        background: '#0f1115'
      });
    }
  };

  reader.onerror = function() {
    Swal.fire('Error', 'Gagal membaca file.', 'error');
  };

  reader.readAsArrayBuffer(file);
}

// ==========================================
// 7. STATUS, EDIT & HAPUS PO
// ==========================================
async function changeStatus(noNota, status) {
  const normalizedStatus = String(status || '').trim().toUpperCase();

  const statusConfig = {
    VERIFIED: {
      confirmMsg: `Verifikasi PO <b>${escapePOAttr(noNota)}</b> dan ubah status menjadi <b>VERIFIED</b>?`,
      confirmBtn: '#8b5cf6',
      loadingText: 'Memverifikasi PO...',
      successTitle: 'Terverifikasi'
    },
    TERKIRIM: {
      confirmMsg: `Ubah status PO <b>${escapePOAttr(noNota)}</b> menjadi <b>TERKIRIM</b>?`,
      confirmBtn: '#3b82f6',
      loadingText: 'Mengupdate status kirim...',
      successTitle: 'Terkirim'
    },
    SELESAI: {
      confirmMsg: `Selesaikan / terima PO <b>${escapePOAttr(noNota)}</b> (status <b>SELESAI</b>)?`,
      confirmBtn: '#10b981',
      loadingText: 'Menyelesaikan PO...',
      successTitle: 'Selesai'
    }
  };

  const cfg = statusConfig[normalizedStatus] || {
    confirmMsg: `Ubah status PO <b>${escapePOAttr(noNota)}</b> menjadi <b>${escapePOAttr(normalizedStatus)}</b>?`,
    confirmBtn: '#0891b2',
    loadingText: 'Updating...',
    successTitle: 'Updated'
  };

  const result = await Swal.fire({
    title: 'Konfirmasi Status PO',
    html: cfg.confirmMsg,
    icon: 'question',
    background: '#0f1115',
    color: '#ffffff',
    showCancelButton: true,
    confirmButtonText: 'Ya, Update',
    cancelButtonText: 'Batal',
    confirmButtonColor: cfg.confirmBtn,
    cancelButtonColor: '#374151'
  });

  if (!result.isConfirmed) return;

  Swal.fire({
    title: cfg.loadingText,
    background: '#0f1115',
    color: '#ffffff',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    const today = new Date().toISOString().split('T')[0];
    const updatePayload = { statuspo: normalizedStatus };

    if (normalizedStatus === 'VERIFIED') {
      updatePayload.tglverif = today;
    } else if (normalizedStatus === 'TERKIRIM') {
      updatePayload.tglkirim = today;
    } else if (normalizedStatus === 'SELESAI') {
      updatePayload.tglterima = today;
    }

    const response = await fetch(`${DB_URL}/rest/v1/Data_PO?invpo=eq.${encodeURIComponent(noNota)}`, {
      method: 'PATCH',
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(updatePayload)
    });

    if (response.ok) {
      await Swal.fire({
        icon: 'success',
        title: cfg.successTitle,
        text: `Status PO ${noNota} kini ${normalizedStatus}.`,
        background: '#0f1115',
        color: '#ffffff',
        timer: 900,
        showConfirmButton: false
      });
      if (typeof loadPOTab === 'function') {
        loadPOTab(true);
      }
    } else {
      const errText = await response.text();
      if (normalizedStatus === 'VERIFIED' && /tglverif/i.test(errText)) {
        const retryRes = await fetch(`${DB_URL}/rest/v1/Data_PO?invpo=eq.${encodeURIComponent(noNota)}`, {
          method: 'PATCH',
          headers: {
            "apikey": DB_KEY,
            "Authorization": `Bearer ${DB_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify({ statuspo: 'VERIFIED' })
        });
        if (retryRes.ok) {
          await Swal.fire({
            icon: 'success',
            title: cfg.successTitle,
            text: `Status PO ${noNota} kini VERIFIED.`,
            background: '#0f1115',
            color: '#ffffff',
            timer: 900,
            showConfirmButton: false
          });
          if (typeof loadPOTab === 'function') {
            loadPOTab(true);
          }
          return;
        }
      }
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: errText,
        background: '#0f1115',
        color: '#ffffff'
      });
    }
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Gagal',
      text: err.message,
      background: '#0f1115',
      color: '#ffffff'
    });
  }
}

function editFullPO(noNotaAsli) {
  const targetNota = String(noNotaAsli ?? '').trim();
  const item = allPOData.find(d => String(d.noNota ?? '').trim() === targetNota);
  if (!item) return;

  const cabangSet = new Set();
  const elCabMain = document.getElementById('poCabang');
  if (elCabMain) {
    Array.from(elCabMain.options).forEach(opt => {
      const v = String(opt.value || '').trim().toUpperCase();
      if (v) cabangSet.add(v);
    });
  }
  allPOData.forEach(d => {
    const v = String(d.cabang || '').trim().toUpperCase();
    if (v) cabangSet.add(v);
  });
  if (item.cabang) {
    cabangSet.add(String(item.cabang).trim().toUpperCase());
  }

  const opsiCabang = ['<option value="">- Pilih Cabang -</option>']
    .concat(Array.from(cabangSet).map(c => `<option value="${escapePOAttr(c)}">${escapePOAttr(c)}</option>`))
    .join('');

  const cleanKode = String(item.kodeSupp || '').trim().toUpperCase();
  const masterSupp = dataMasterSupp.find(s => String(s.kode || '').trim().toUpperCase() === cleanKode);
  
  const initialTempo = masterSupp ? masterSupp.tempo : (item.tempo !== undefined ? item.tempo : 0);
  const initialNama = masterSupp ? masterSupp.nama : (item.namaSupp || "");
  const rawNilaiAngka = Math.round(Number(item.nilai || 0));
  const initialNilaiFormatted = formatRibuanPO(String(rawNilaiAngka));

  Swal.fire({
    title: '<span class="text-xl font-black text-white">EDIT DATA PO</span>',
    background: '#12141a',
    color: '#ffffff',
    html: `
      <div class="text-left space-y-3.5 mt-4">
        <div>
          <label class="text-[11px] text-cyan-400 font-bold uppercase tracking-wider">No Nota / No PO</label>
          <input id="editNoNota" class="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-white font-medium outline-none focus:border-cyan-500 transition-all" value="${escapePOAttr(item.noNota)}">
        </div>
        <div>
          <label class="text-[11px] text-cyan-400 font-bold uppercase tracking-wider">Cabang</label>
          <select id="editCabang" class="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-white font-medium outline-none focus:border-cyan-500 transition-all">
            ${opsiCabang}
          </select>
        </div>
        <div class="flex gap-2.5">
          <div class="w-1/3">
            <label class="text-[11px] text-cyan-400 font-bold uppercase tracking-wider">Kode Supp</label>
            <input id="editKode" class="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-white font-medium outline-none focus:border-cyan-500 transition-all" value="${escapePOAttr(item.kodeSupp)}" oninput="autoFillEditSupplier(this.value)">
          </div>
          <div class="w-2/3">
            <label class="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Nama Supplier</label>
            <input id="editNama" class="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 text-gray-300 font-semibold outline-none" value="${escapePOAttr(initialNama)}" readonly>
          </div>
        </div>
        <div class="flex gap-2.5">
          <div class="w-1/2">
            <label class="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Tempo (Hari)</label>
            <input id="editTempo" class="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 text-gray-300 font-semibold outline-none" value="${escapePOAttr(initialTempo)}" readonly>
          </div>
          <div class="w-1/2">
            <label class="text-[11px] text-cyan-400 font-bold uppercase tracking-wider">Nominal PO (Rp)</label>
            <input id="editNilai" type="text" inputmode="numeric" class="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-cyan-400 font-black text-lg font-mono outline-none focus:border-cyan-500 transition-all" value="${escapePOAttr(initialNilaiFormatted)}" oninput="this.value = formatRibuanPO(this.value)">
          </div>
        </div>
      </div>
    `,
    showCancelButton: true,
    showDenyButton: true,
    confirmButtonText: 'SIMPAN PERUBAHAN',
    denyButtonText: 'HAPUS DATA',
    cancelButtonText: 'BATAL',
    confirmButtonColor: '#06b6d4',
    denyButtonColor: '#ef4444',
    cancelButtonColor: '#374151',
    reverseButtons: true,
    didOpen: () => { 
      const elCab = document.getElementById('editCabang');
      if (elCab) {
        const currentCab = String(item.cabang || '').trim().toUpperCase();
        const matchedOpt = Array.from(elCab.options).find(
          o => String(o.value || '').trim().toUpperCase() === currentCab
        );
        elCab.value = matchedOpt ? matchedOpt.value : currentCab;
      }
      const elNilai = document.getElementById('editNilai');
      if (elNilai) elNilai.value = formatRibuanPO(String(rawNilaiAngka));
    },
    preConfirm: () => {
      const editKodeVal = document.getElementById('editKode').value.trim().toUpperCase();
      const mSupp = dataMasterSupp.find(s => String(s.kode || '').trim().toUpperCase() === editKodeVal);
      const rawEditNilai = document.getElementById('editNilai').value || "0";
      const cleanEditNilai = parseFloat(rawEditNilai.replace(/[^0-9]/g, '')) || 0;

      return {
        invpo: document.getElementById('editNoNota').value.trim(),
        ID_Cabang: document.getElementById('editCabang').value.trim().toUpperCase(),
        kodesupp: editKodeVal,
        namasupp: mSupp ? mSupp.nama : document.getElementById('editNama').value.trim(),
        tempo: mSupp ? mSupp.tempo : parseInt(document.getElementById('editTempo').value || 0, 10),
        nompo: cleanEditNilai
      };
    }
  }).then(async (result) => {
    if (result.isConfirmed) {
      Swal.fire({ 
        title: 'Updating...', 
        background: '#12141a', 
        color: '#ffffff', 
        allowOutsideClick: false, 
        didOpen: () => { Swal.showLoading(); } 
      });
      try {
        const response = await fetch(`${DB_URL}/rest/v1/Data_PO?invpo=eq.${encodeURIComponent(targetNota)}`, {
          method: 'PATCH',
          headers: {
            "apikey": DB_KEY,
            "Authorization": `Bearer ${DB_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify(result.value)
        });

        if (response.ok) {
          Swal.fire({ icon: 'success', title: 'Data Berhasil Diupdate', background: '#12141a', color: '#ffffff', timer: 1000, showConfirmButton: false });
          loadPOTab(true);
        } else {
          const errText = await response.text();
          Swal.fire({ icon: 'error', title: 'Error', text: errText, background: '#12141a', color: '#ffffff' });
        }
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Error', text: err.message, background: '#12141a', color: '#ffffff' });
      }

    } else if (result.isDenied) {
      deletePORowConfirm(targetNota);
    }
  });
}

function deletePORowConfirm(noNota) {
  Swal.fire({
    title: 'HAPUS DATA?',
    text: "Data PO " + noNota + " akan dihapus permanen!",
    icon: 'warning',
    background: '#0f1115',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    confirmButtonText: 'YA, HAPUS!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      Swal.fire({ title: 'Deleting...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); } });
      try {
        const response = await fetch(`${DB_URL}/rest/v1/Data_PO?invpo=eq.${encodeURIComponent(noNota)}`, {
          method: 'DELETE',
          headers: {
            "apikey": DB_KEY,
            "Authorization": `Bearer ${DB_KEY}`,
            "Prefer": "return=minimal"
          }
        });

        if (response.ok) {
          Swal.fire({ icon: 'success', title: 'Terhapus!', timer: 1000, showConfirmButton: false });
          loadPOTab(true);
        } else {
          const errText = await response.text();
          Swal.fire('Error', errText, 'error');
        }
      } catch (err) {
        Swal.fire('Error', err.message, 'error');
      }
    }
  });
}

// ==========================================
// 8. FUNGSI PENDUKUNG INPUT & FORMAT
// ==========================================
function autoFillEditSupplier(kode) {
  const inpNama = document.getElementById('editNama');
  const inpTempo = document.getElementById('editTempo');
  const clean = String(kode || '').trim().toUpperCase();

  if (!clean) {
    if (inpNama) inpNama.value = '';
    if (inpTempo) inpTempo.value = 0;
    return;
  }

  const supp = dataMasterSupp.find(s => String(s.kode || '').trim().toUpperCase() === clean);
  if (supp) {
    if (inpNama) inpNama.value = supp.nama;
    if (inpTempo) inpTempo.value = supp.tempo || 0;
  } else {
    if (inpNama) inpNama.value = "Supplier tidak ditemukan";
    if (inpTempo) inpTempo.value = 0;
  }
}

function formatRibuanInput(angka) {
  return formatRibuanPO(angka);
}

function formatRupiahInput(el) {
  if (!el) return;
  el.value = formatRibuanPO(el.value);
}

function formatTglIndo(dateStr) {
  if (!dateStr) return '-';
  try {
    let str = String(dateStr).trim();
    if (str.includes('T')) str = str.split('T')[0];
    const parts = str.split(/[-/]/);
    if (parts.length === 3) {
      let y, m, d;
      if (parts[0].length === 4) {
        y = parts[0]; m = parts[1]; d = parts[2];
      } else {
        d = parts[0]; m = parts[1]; y = parts[2];
      }
      const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      let mIdx = parseInt(m, 10);
      return `${d} ${months[mIdx] || m} ${y}`;
    }
    return str;
  } catch (e) {
    return dateStr;
  }
}
// ==========================================
// PENGATURAN GLOBAL PURCHASE (SUPABASE NATIVE)
// ==========================================
var allBeliData = [];
var filteredBeliData = [];
var beliCurrentPage = 1;
var beliPageSize = 15;
var refCabangNotaMap = {}; // { "CK": "CDK", ... }

function normalizeDateOnlyStr(val) {
  if (!val) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getUTCFullYear();
    const m = String(val.getUTCMonth() + 1).padStart(2, '0');
    const d = String(val.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(val).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;

  const dmyMatch = s.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  if (dmyMatch) return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;

  return s.split('T')[0].split(' ')[0];
}

function addDaysDateOnly(dateStr, days) {
  const norm = normalizeDateOnlyStr(dateStr);
  const m = norm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  dt.setUTCDate(dt.getUTCDate() + (parseInt(days, 10) || 0));
  return normalizeDateOnlyStr(dt);
}

function resolveCabangFromNotaCode(notaCode) {
  const key = String(notaCode || '').trim().toUpperCase();
  if (!key) return '';
  if (refCabangNotaMap[key]) return refCabangNotaMap[key];
  const fallback = { CK: 'CDK' };
  return fallback[key] || '';
}

function cekDataBeliRow(r) {
  const inv = String(r.noInvoice || '').trim();
  const kodeSupp = String(r.kodeSupp || '').trim().toUpperCase();
  const cabang = String(r.cabang || '').trim().toUpperCase();
  const tempo = parseInt(r.tempo ?? 0, 10) || 0;
  const tglInvNorm = normalizeDateOnlyStr(r.tglInv);
  const tglJtNorm = normalizeDateOnlyStr(r.tglJT);

  const dashIdx = inv.indexOf('-');

  // 1. Prefix sebelum "-" (1-4 karakter) === kodesupp
  const invSupp = (dashIdx >= 0 ? inv.slice(0, dashIdx) : inv.slice(0, 4)).trim().toUpperCase();
  const suppLenOk = invSupp.length >= 1 && invSupp.length <= 4;
  const suppOk = Boolean(invSupp && kodeSupp && suppLenOk && invSupp === kodeSupp);

  // 2. 2 karakter setelah "-" pada invbeli (nota) -> ID_Cabang sesuai Ref_Cabang
  const notaCode = dashIdx >= 0 ? inv.slice(dashIdx + 1, dashIdx + 3).toUpperCase() : '';
  const expectedCabang = resolveCabangFromNotaCode(notaCode);
  const cabangOk = Boolean(notaCode && expectedCabang && cabang && cabang === expectedCabang);

  // 3. tgljt === tglinvbeli + tempo
  const expectedJt = tglInvNorm ? addDaysDateOnly(tglInvNorm, tempo) : '';
  const jtOk = Boolean(tglJtNorm && expectedJt && tglJtNorm === expectedJt);

  const items = [
    {
      label: `Supp (${invSupp || '-'} vs ${kodeSupp || '-'})`,
      ok: suppOk
    },
    {
      label: `Nota ${notaCode || '-'} -> ${expectedCabang || '?'} (vs ${cabang || '-'})`,
      ok: cabangOk
    },
    {
      label: `JT ${tglJtNorm || '-'} (exp ${expectedJt || '-'}, +${tempo}h)`,
      ok: jtOk
    }
  ];

  const allOk = suppOk && cabangOk && jtOk;
  return { allOk, suppOk, cabangOk, jtOk, items };
}

function renderCekBadgeHtml(r) {
  const res = cekDataBeliRow(r);
  const title = res.items.map(i => `${i.ok ? '✓' : '✕'} ${i.label}`).join(' | ');

  const rowsHtml = res.items.map(i => {
    const icon = i.ok
      ? `<i class="fa fa-check-circle text-emerald-400"></i>`
      : `<i class="fa fa-times-circle text-rose-400"></i>`;
    const txtColor = i.ok ? 'text-emerald-300' : 'text-rose-300';
    const shortTag = i.label.split(' ')[0];
    return `<span class="inline-flex items-center gap-0.5 text-[9px] font-bold ${txtColor}" title="${i.label}">${icon}${shortTag}</span>`;
  }).join('');

  const summary = res.allOk
    ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] font-black"><i class="fa fa-check"></i> OK</span>`
    : `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[9px] font-black"><i class="fa fa-times"></i> CEK</span>`;

  return `
    <div class="flex flex-col items-center gap-0.5 leading-none" title="${title}">
      ${summary}
      <div class="flex items-center justify-center gap-1.5 flex-wrap">${rowsHtml}</div>
    </div>
  `;
}

// ==========================================
// 1. FUNGSI LOAD DATA PEMBELIAN DARI SUPABASE (AMBIL TEMPO & NOTA)
// ==========================================
async function loadBeliTab() {
  const tableBody = document.getElementById('beliTableBody');
  if(!tableBody) return;

  tableBody.innerHTML = '<tr><td colspan="8" class="p-5 text-center opacity-50"><i class="fa fa-spinner fa-spin"></i> Menarik data Purchase, Ref_Supp & Ref_Cabang dari Supabase...</td></tr>';

  try {
    // 1. Ambil data Supplier terlebih dahulu untuk referensi tempo
    const suppRes = await fetch(`${DB_URL}/rest/v1/Ref_Supp?select=kodesupp,tempo`, {
      headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
    });
    const suppData = suppRes.ok ? await suppRes.json() : [];

    const tempoMap = {};
    if (Array.isArray(suppData)) {
      suppData.forEach(s => {
        const kode = (s.kodesupp || "").trim().toUpperCase();
        const tmp = parseInt(s.tempo || 0, 10);
        if (kode) tempoMap[kode] = isNaN(tmp) ? 0 : tmp;
      });
    }

    // 1b. Ambil referensi nota -> ID_Cabang dari Ref_Cabang
    const cabRes = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*`, {
      headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
    });
    const cabData = cabRes.ok ? await cabRes.json() : [];
    refCabangNotaMap = {};
    if (Array.isArray(cabData)) {
      cabData.forEach(c => {
        const idCab = String(c.ID_Cabang || c.id_cabang || c.cabang || '').trim().toUpperCase();
        const notaVal = String(c.nota || c.Nota || '').trim().toUpperCase();
        if (notaVal && idCab) {
          refCabangNotaMap[notaVal] = idCab;
        }
      });
    }

    // 2. Fungsi pembantu untuk mengambil seluruh baris data dari Supabase (pagination otomatis)
    const fetchAllRows = async (baseUrl) => {
      let allRows = [];
      let limit = 1000;
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const sep = baseUrl.includes('?') ? '&' : '?';
        const url = `${baseUrl}${sep}limit=${limit}&offset=${offset}`;

        const res = await fetch(url, {
          headers: {
            "apikey": DB_KEY,
            "Authorization": `Bearer ${DB_KEY}`,
            "Prefer": "count=exact"
          }
        });
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          allRows = allRows.concat(data);
          if (data.length < limit) {
            hasMore = false;
          } else {
            offset += limit;
          }
        } else {
          hasMore = false;
        }
      }
      return allRows;
    };

    const beliRows = await fetchAllRows(`${DB_URL}/rest/v1/Data_Beli?select=*`);

    // 3. Mapping data & gabungkan nilai tempo dari Ref_Supp berdasarkan kodesupp
    allBeliData = (Array.isArray(beliRows) ? beliRows : []).map(row => {
      const kSupp = (row.kodesupp || row.kode_supp || "").trim();
      const kSuppUpper = kSupp.toUpperCase();
      const resolvedTempo = tempoMap[kSuppUpper] !== undefined ? tempoMap[kSuppUpper] : parseInt(row.tempo || 0, 10);
      const cabangUpper = (row.ID_Cabang || row.id_cabang || row.cabang || '').trim().toUpperCase();

      return {
        tglInv: row.tglinvbeli || row.tglinv || row.tgl_inv || row.tanggal || row.tgl || '',
        noInvoice: row.invbeli || row.no_invoice || row.inv || '',
        kodeSupp: kSupp,
        namaSupp: row.namasupp || row.nama_supp || '',
        cabang: cabangUpper,
        nota: row.nota || '',
        tempo: isNaN(resolvedTempo) ? 0 : resolvedTempo,
        tglJT: row.tgljt || row.tgl_jt || '',
        nilai: parseFloat(row.nombeli || row.nom_beli || row.nilai || row.nominal || 0),
        status: (row.statusbeli || row.status || 'SIMPAN').toUpperCase(),
        tglKirim: row.tglkirim || ''
      };
    }).sort((a, b) => {
      const dateA = a.tglInv ? new Date(a.tglInv) : new Date(0);
      const dateB = b.tglInv ? new Date(b.tglInv) : new Date(0);
      return dateB - dateA;
    });

    applyBeliFilter();

  } catch (err) {
    console.error("Gagal memuat data Beli:", err);
    tableBody.innerHTML = `<tr><td colspan="8" class="p-5 text-center text-red-500 font-bold">Error: ${err.message}</td></tr>`;
  }
}

// ==========================================
// 2. FUNGSI RENDER TABEL & PAGINATION
// ==========================================
function displayBeliPage() {
  const tableBody = document.getElementById('beliTableBody');
  if(!tableBody) return;

  const total = filteredBeliData.length;
  const start = (beliCurrentPage - 1) * beliPageSize;
  const end = Math.min(start + beliPageSize, total);
  const dataToDisplay = filteredBeliData.slice(start, end);

  const elRange = document.getElementById('beliRange');
  const elTotal = document.getElementById('beliTotal');
  if (elRange) elRange.innerText = `${total > 0 ? start + 1 : 0}-${end}`;
  if (elTotal) elTotal.innerText = total;

  const btnPrev = document.getElementById('btnBeliPrev');
  const btnNext = document.getElementById('btnBeliNext');
  if (btnPrev) btnPrev.disabled = (beliCurrentPage === 1);
  if (btnNext) btnNext.disabled = (end >= total);

  let h = "";
  if (total === 0) {
    h = '<tr><td colspan="8" class="p-10 text-center text-gray-500 italic">Tidak ada data purchase yang ditemukan...</td></tr>';
  } else {
    dataToDisplay.forEach(r => {
      let stStyle = "bg-white/5 text-gray-400 border-white/10";
      const statusRaw = r.status;

      if(statusRaw === "LUNAS") {
        stStyle = "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      } else if(statusRaw === "BEREDAR" || statusRaw === "PROSES") {
        stStyle = "bg-cyan-500/10 text-cyan-400 border-cyan-500/30";
      } else if(statusRaw === "TERKIRIM" || statusRaw === "TERIMA") {
        stStyle = "bg-blue-500/10 text-blue-400 border-blue-500/30";
      } else if(statusRaw === "SIMPAN") {
        stStyle = "bg-amber-500/10 text-amber-400 border-amber-500/30";
      }

      let infoKirim = "";
      if(statusRaw === "TERKIRIM") {
        infoKirim = `<div class="text-[9px] text-orange-500 mt-1 font-bold italic leading-tight">
                       <i class="fa fa-paper-plane text-[8px]"></i> Terkirim: ${r.tglKirim || r.tglInv}
                    </div>`;
      } else if(statusRaw === "TERIMA") {
        infoKirim = `<div class="text-[9px] text-orange-500 mt-1 font-bold italic leading-tight">Diterima</div>`;
      }

      const cekHtml = renderCekBadgeHtml(r);

      h += `
      <tr class="hover:bg-white/[0.03] transition-all border-b border-white/[0.02] text-[12px] h-10">
        <td class="px-3 py-2 text-white font-bold font-mono w-[11%]">${formatTglIndo(r.tglInv)}</td>
        <td class="px-3 py-2 text-cyan-400 font-bold w-[13%] cursor-pointer hover:text-red-400 hover:underline transition-all"
            onclick="hapusBeli('${r.noInvoice}')" title="Klik untuk menghapus invoice ini">
          ${r.noInvoice}
        </td>
        <td class="px-3 py-2 w-[22%]">
          <div class="text-white font-bold truncate max-w-[180px]">${r.namaSupp}</div>
          <div class="text-[9px] text-orange-500 font-bold uppercase tracking-tighter">
            ${r.kodeSupp} | ${r.tempo || 0} Hari
          </div>
        </td>
        <td class="px-3 py-2 text-gray-300 font-medium w-[10%]">${r.cabang}</td>
        <td class="px-3 py-2 text-orange-300 font-mono w-[11%]">${formatTglIndo(r.tglJT)}</td>
        <td class="px-3 py-2 text-right font-black text-white w-[12%]">Rp ${typeof fmt === 'function' ? fmt(r.nilai) : r.nilai.toLocaleString('id-ID')}</td>
        <td class="px-3 py-2 text-center w-[9%]">
          <div class="inline-block px-2 py-0.5 rounded border text-[8px] font-black uppercase leading-none tracking-widest ${stStyle}">
            ${statusRaw}
          </div>
          ${infoKirim}
        </td>
        <td class="px-2 py-2 text-center w-[12%]">
          ${cekHtml}
        </td>
      </tr>`;
    });
  }
  tableBody.innerHTML = h;
}

function nextBeliPage() {
  if ((beliCurrentPage * beliPageSize) < filteredBeliData.length) {
    beliCurrentPage++;
    displayBeliPage();
  }
}
function prevBeliPage() {
  if (beliCurrentPage > 1) {
    beliCurrentPage--;
    displayBeliPage();
  }
}

// ==========================================
// 3. FUNGSI FILTER & PENCARIAN
// ==========================================
function applyBeliFilter() {
  try {
    const bulan = document.getElementById('filterBeliBulan')?.value || "";
    const cabang = document.getElementById('filterBeliCabang')?.value.toLowerCase() || "";
    const cari = document.getElementById('filterBeliCari')?.value.toLowerCase() || "";
    const statusFilter = document.getElementById('filterBeliStatus')?.value || "";

    let hasilFilter = allBeliData.filter(r => {
      let matchBulan = true;
      if (bulan && r.tglInv) {
        const itemBulan = String(r.tglInv).substring(0, 7);
        matchBulan = (itemBulan === bulan);
      }

      const matchCabang = (r.cabang || "").toLowerCase().includes(cabang);
      const matchCari = (r.namaSupp || "").toLowerCase().includes(cari) ||
                        (r.noInvoice || "").toLowerCase().includes(cari) ||
                        (r.kodeSupp || "").toLowerCase().includes(cari);

      const statusDataSheet = (r.status || "").toString().toUpperCase().trim();
      const matchStatus = (statusFilter === "" || statusDataSheet === statusFilter);

      return matchBulan && matchCabang && matchCari && matchStatus;
    });

    filteredBeliData = hasilFilter;
    beliCurrentPage = 1;
    displayBeliPage();

  } catch (e) {
    console.error("Filter Error: ", e);
  }
}

function clearBeliFilter() {
  ['filterBeliBulan','filterBeliCabang','filterBeliCari','filterBeliStatus'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value = "";
  });
  applyBeliFilter();
}

// ==========================================
// HAPUS SELURUH BARIS BERDASARKAN NO INVOICE
// ==========================================
function hapusBeli(noInv) {
  const targetInv = String(noInv || '').trim();
  if (!targetInv) return;

  Swal.fire({
    title: 'Hapus Invoice?',
    text: `Semua baris untuk Invoice ${targetInv} akan dihapus permanen dari database!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Ya, Hapus Semua!',
    background: '#1a1f26',
    color: '#fff',
    customClass: { container: 'z-[99999]' }
  }).then(async (result) => {
    if (!result.isConfirmed) return;

    Swal.fire({
      title: 'Menghapus...',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); },
      background: '#1a1f26',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });

    try {
      const headers = {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
      };

      // Coba hapus exact match dulu; jika 0 baris, fallback ilike (abaikan spasi/kapitalisasi)
      let response = await fetch(
        `${DB_URL}/rest/v1/Data_Beli?invbeli=eq.${encodeURIComponent(targetInv)}`,
        { method: 'DELETE', headers }
      );

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(errBody || "Gagal menghapus data dari server.");
      }

      let deletedRows = await response.json();

      if (!Array.isArray(deletedRows) || deletedRows.length === 0) {
        response = await fetch(
          `${DB_URL}/rest/v1/Data_Beli?invbeli=ilike.${encodeURIComponent(targetInv)}`,
          { method: 'DELETE', headers }
        );
        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(errBody || "Gagal menghapus data dari server.");
        }
        deletedRows = await response.json();
      }

      if (!Array.isArray(deletedRows) || deletedRows.length === 0) {
        throw new Error(
          `0 baris terhapus untuk invbeli "${targetInv}". Cek policy RLS DELETE di Data_Beli atau pastikan nilai invbeli sesuai.`
        );
      }

      const targetLower = targetInv.toLowerCase();
      allBeliData = allBeliData.filter(item => {
        const invA = String(item.noInvoice || '').trim().toLowerCase();
        const invB = String(item.invbeli || '').trim().toLowerCase();
        return invA !== targetLower && invB !== targetLower;
      });

      applyBeliFilter();

      Swal.fire({
        icon: 'success',
        title: 'Terhapus!',
        text: `${deletedRows.length} baris invoice berhasil dihapus.`,
        background: '#1a1f26',
        color: '#fff',
        timer: 1500,
        showConfirmButton: false,
        customClass: { container: 'z-[99999]' }
      });

      if (typeof loadBeliTab === 'function') {
        loadBeliTab();
      }
    } catch (err) {
      console.error("Delete Error:", err);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus',
        text: err.message,
        background: '#1a1f26',
        color: '#fff',
        customClass: { container: 'z-[99999]' }
      });
    }
  });
}

// ==========================================
// IMPORT EXCEL / CSV KE DATABASE SUPABASE (AMAN & HANDAL)
// ==========================================
function openImportBeli() {
  const modal = document.getElementById('modalImportBeli');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeImportBeli() {
  const modal = document.getElementById('modalImportBeli');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleFileSelect(input) {
  if (input.files.length > 0) {
    const disp = document.getElementById('fileNameDisplay');
    if (disp) disp.innerText = input.files[0].name;
  }
}

function resetImportFile() {
  Swal.fire({
    title: 'Kosongkan Input?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Ya, Reset',
    background: '#1a1f26', color: '#fff',
    customClass: { container: 'z-[99999]' }
  }).then((result) => {
    if (result.isConfirmed) {
      const fileInput = document.getElementById('fileImportBeli');
      if (fileInput) fileInput.value = "";
      const disp = document.getElementById('fileNameDisplay');
      if (disp) disp.innerText = "Klik untuk pilih file Excel";
    }
  });
}

function parseExcelDateCustom(val) {
  if (!val) return null;
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.toISOString().split('T')[0];
  }

  const monthMap = {
    'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'Mei': 4, 'May': 4,
    'Jun': 5, 'Jul': 6, 'Agu': 7, 'Aug': 7, 'Sep': 8, 'Okt': 9,
    'Oct': 9, 'Nov': 10, 'Des': 11, 'Dec': 11
  };

  let s = String(val).trim();
  if (s.length > 9) s = s.substring(0, 9);

  if (s.includes('-')) {
    const p = s.split('-');
    if (p.length === 3) {
      const day = parseInt(p[0], 10);
      const mStr = p[1];
      let year = parseInt(p[2], 10);
      const mIdx = monthMap[mStr];
      if (mIdx !== undefined) {
        year = year < 100 ? 2000 + year : year;
        const dObj = new Date(year, mIdx, day, 7, 0, 0);
        return dObj.toISOString().split('T')[0];
      }
    }
  }

  let parsed = new Date(val);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  return null;
}

async function prosesImportBeli() {
  const fileInput = document.getElementById('fileImportBeli');
  if (!fileInput.files || fileInput.files.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'File Belum Dipilih',
      text: 'Silakan pilih file Excel terlebih dahulu!',
      confirmButtonColor: '#3085d6',
      customClass: { container: 'z-[99999]' }
    });
    return;
  }

  Swal.fire({
    title: 'Sedang Memproses & Mengunggah...',
    text: 'Harap tunggu, sistem sedang mensinkronisasi data ke Supabase.',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); },
    customClass: { container: 'z-[99999]' }
  });

  const file = fileInput.files[0];
  const reader = new FileReader();

  reader.onload = async function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, {type: 'array', cellDates: true});
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, {defval: ""});

      if (!rows || rows.length === 0) {
        throw new Error("File kosong atau tidak ada data ditemukan.");
      }

      const suppRes = await fetch(`${DB_URL}/rest/v1/supp?select=kodesupp,namalog`, {
        headers: {
          "apikey": DB_KEY,
          "Authorization": `Bearer ${DB_KEY}`,
          "Content-Type": "application/json"
        }
      });
      const suppData = suppRes.ok ? await suppRes.json() : [];
      const suppLogMap = {};
      suppData.forEach(s => {
        if (s.kodesupp) {
          suppLogMap[s.kodesupp.trim().toUpperCase()] = s.namalog || '';
        }
      });

      const refSuppRes = await fetch(`${DB_URL}/rest/v1/Ref_Supp?select=kodesupp,tempo`, {
        headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
      });
      const refSuppData = refSuppRes.ok ? await refSuppRes.json() : [];
      const refTempoMap = {};
      refSuppData.forEach(s => {
        if (s.kodesupp) {
          refTempoMap[String(s.kodesupp).trim().toUpperCase()] = parseInt(s.tempo || 0, 10) || 0;
        }
      });

      const refCabRes = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*`, {
        headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
      });
      const refCabData = refCabRes.ok ? await refCabRes.json() : [];
      const cabNotaMap = {};
      refCabData.forEach(c => {
        const idCab = String(c.ID_Cabang || c.id_cabang || c.cabang || '').trim().toUpperCase();
        const notaVal = String(c.nota || c.Nota || '').trim();
        if (idCab) cabNotaMap[idCab] = notaVal;
      });

      const fetchAllExistingRows = async (baseUrl) => {
        let allRows = [];
        let limit = 1000;
        let offset = 0;
        let hasMore = true;

        while (hasMore) {
          const sep = baseUrl.includes('?') ? '&' : '?';
          const url = `${baseUrl}${sep}select=invbeli,statusbeli&limit=${limit}&offset=${offset}`;
          const res = await fetch(url, {
            headers: { "apikey": DB_KEY, "Authorization": `Bearer ${DB_KEY}` }
          });
          const data = await res.json();

          if (Array.isArray(data) && data.length > 0) {
            allRows = allRows.concat(data);
            if (data.length < limit) hasMore = false;
            else offset += limit;
          } else {
            hasMore = false;
          }
        }
        return allRows;
      };

      const existingData = await fetchAllExistingRows(`${DB_URL}/rest/v1/Data_Beli`);
      const existingStatusMap = {};
      existingData.forEach(item => {
        if (item.invbeli) {
          existingStatusMap[String(item.invbeli).trim().toUpperCase()] = item.statusbeli || 'SIMPAN';
        }
      });

      const insertPayloads = [];
      const updatePayloads = [];
      let newCount = 0;
      let updateCount = 0;

      for (let row of rows) {
        const normalizedRow = {};
        Object.keys(row).forEach(k => {
          normalizedRow[k.trim().toLowerCase()] = row[k];
        });

        const getVal = (keys) => {
          for (let k of keys) {
            const cleanKey = k.trim().toLowerCase();
            if (normalizedRow[cleanKey] !== undefined && normalizedRow[cleanKey] !== '') {
              return normalizedRow[cleanKey];
            }
          }
          return '';
        };

        const invbeli = String(getVal(['invbeli', 'noinv', 'no_invoice', 'invoice'])).trim();
        if (!invbeli) continue;

        const kodesupp = String(getVal(['kodesupp', 'kode_supp', 'kode'])).trim();
        const namasupp = String(getVal(['namasupp', 'nama_supp', 'nama'])).trim();
        const ID_Cabang = String(getVal(['id_cabang', 'cabang'])).trim().toUpperCase();

        const tglInvRaw = getVal(['tglinvbeli', 'tglinv', 'tgl_inv', 'tanggal', 'tgl']);
        const formattedDate = parseExcelDateCustom(tglInvRaw);

        const tglJTRaw = getVal(['tgljt', 'tgl_jt', 'jatuh_tempo']);
        const formattedJT = parseExcelDateCustom(tglJTRaw);

        let nomBeliVal = getVal(['nombeli', 'nom_beli', 'nilai', 'nominal']) || 0;
        if (typeof nomBeliVal === 'string') {
          nomBeliVal = parseFloat(nomBeliVal.replace(/\./g, '').replace(',', '.')) || 0;
        } else {
          nomBeliVal = Number(nomBeliVal) || 0;
        }

        const kodeKey = kodesupp.toUpperCase();
        const matchedNamaLog = suppLogMap[kodeKey] || '';
        const resolvedTempo = refTempoMap[kodeKey] ?? null;
        const resolvedNota = cabNotaMap[ID_Cabang] || null;

        const invKey = invbeli.toUpperCase();
        const isExist = existingStatusMap.hasOwnProperty(invKey);

        const basePayload = {
          invbeli: invbeli,
          ID_Cabang: ID_Cabang,
          kodesupp: kodesupp,
          namasupp: namasupp,
          nombeli: nomBeliVal,
          tglinvbeli: formattedDate || null,
          tgljt: formattedJT || null,
          tempo: resolvedTempo,
          nota: resolvedNota,
          namalog: matchedNamaLog
        };

        if (isExist) {
          updateCount++;
          updatePayloads.push({
            ...basePayload,
            statusbeli: existingStatusMap[invKey]
          });
        } else {
          newCount++;
          insertPayloads.push({
            ...basePayload,
            statusbeli: 'SIMPAN'
          });
        }
      }

      if (insertPayloads.length === 0 && updatePayloads.length === 0) {
        throw new Error("Tidak ada data valid yang dapat diproses dari file Excel.");
      }

      if (insertPayloads.length > 0) {
        const insertRes = await fetch(`${DB_URL}/rest/v1/Data_Beli`, {
          method: 'POST',
          headers: {
            "apikey": DB_KEY,
            "Authorization": `Bearer ${DB_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify(insertPayloads)
        });
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          throw new Error(`Gagal Insert Data Baru: ${errText}`);
        }
      }

      for (let item of updatePayloads) {
        const updateRes = await fetch(`${DB_URL}/rest/v1/Data_Beli?invbeli=eq.${encodeURIComponent(item.invbeli)}`, {
          method: 'PATCH',
          headers: {
            "apikey": DB_KEY,
            "Authorization": `Bearer ${DB_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify({
            ID_Cabang: item.ID_Cabang,
            kodesupp: item.kodesupp,
            namasupp: item.namasupp,
            nombeli: item.nombeli,
            tglinvbeli: item.tglinvbeli,
            tgljt: item.tgljt,
            tempo: item.tempo,
            nota: item.nota,
            namalog: item.namalog,
            statusbeli: item.statusbeli
          })
        });

        if (!updateRes.ok) {
          console.warn(`Gagal memperbarui invbeli: ${item.invbeli}`);
        }
      }

      closeImportBeli();
      Swal.fire({
        icon: 'success',
        title: 'Import & Sinkronisasi Berhasil!',
        html: `<div class="text-left text-xs space-y-1">
                 <div>• Total Data Diproses: <b>${newCount + updateCount}</b> baris</div>
                 <div class="text-emerald-400">• Data Baru Ditambahkan: <b>${newCount}</b> baris</div>
                 <div class="text-cyan-400">• Data Lama Diperbarui: <b>${updateCount}</b> baris</div>
               </div>`,
        background: '#1e252e',
        color: '#fff',
        confirmButtonColor: '#10b981',
        customClass: { container: 'z-[99999]' }
      });

      if (typeof loadBeliTab === "function") {
        loadBeliTab();
      }

    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Import',
        text: err.message,
        background: '#1e252e',
        color: '#fff',
        customClass: { container: 'z-[99999]' }
      });
    }
  };

  reader.onerror = function() {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Gagal membaca file Excel.',
      customClass: { container: 'z-[99999]' }
    });
  };

  reader.readAsArrayBuffer(file);
}

// ==========================================
// 6. HELPER FORMAT TANGGAL & RIBUAN
// ==========================================
function formatTglIndo(tglStr) {
  if (!tglStr || tglStr === "-") return "-";

  try {
    let cleanStr = String(tglStr).split('T')[0].split(' ')[0];
    let p = cleanStr.split(/[-/]/);

    if (p.length !== 3) return cleanStr;

    const namaBulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    let y, m, d;

    if (p[0].length === 4) {
      y = p[0];
      m = p[1];
      d = p[2];
    } else {
      d = p[0];
      m = p[1];
      y = p[2];
    }

    let tgl = String(d).padStart(2, '0');
    let blnIdx = parseInt(m, 10) - 1;
    let bln = isNaN(blnIdx) ? m.substring(0, 3) : (namaBulan[blnIdx] || m);
    let thn = String(y).slice(-2);

    return `${tgl}-${bln}-${thn}`;
  } catch (e) {
    return tglStr;
  }
}

function formatRibuanInput(input) {
  let cursorPosition = input.selectionStart;
  let rawValue = input.value.replace(/[^0-9]/g, "");

  if (rawValue === "") {
    input.value = "";
    return;
  }

  let formattedValue = Number(rawValue).toLocaleString('id-ID');
  let lengthDiff = formattedValue.length - input.value.length;

  input.value = formattedValue;

  try {
    input.setSelectionRange(cursorPosition + lengthDiff, cursorPosition + lengthDiff);
  } catch (e) {}
}
async function SicronBeli() {
  const confirm = await Swal.fire({
    title: 'Sinkron Tempo & Nota?',
    text: 'Hanya baris Data_Beli yang tempo atau nota-nya masih kosong yang akan diisi.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Ya, Sinkronkan',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#d97706',
    background: '#1a1f26',
    color: '#fff',
    customClass: { container: 'z-[99999]' }
  });

  if (!confirm.isConfirmed) return;

  Swal.fire({
    title: 'Menyinkronkan...',
    text: 'Mengambil referensi Ref_Supp & Ref_Cabang...',
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
    background: '#1a1f26',
    color: '#fff',
    customClass: { container: 'z-[99999]' }
  });

  try {
    const headers = {
      "apikey": DB_KEY,
      "Authorization": `Bearer ${DB_KEY}`,
      "Content-Type": "application/json"
    };

    // 1. Referensi tempo dari Ref_Supp
    const suppRes = await fetch(`${DB_URL}/rest/v1/Ref_Supp?select=kodesupp,tempo`, { headers });
    const suppRows = suppRes.ok ? await suppRes.json() : [];
    const tempoMap = {};
    suppRows.forEach(s => {
      const k = String(s.kodesupp || '').trim().toUpperCase();
      const t = parseInt(s.tempo, 10);
      if (k && !Number.isNaN(t)) tempoMap[k] = t;
    });

    // 2. Referensi nota dari Ref_Cabang
    const cabRes = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*`, { headers });
    const cabRows = cabRes.ok ? await cabRes.json() : [];
    const notaMap = {};
    cabRows.forEach(c => {
      const cabKey = String(c.ID_Cabang || c.id_cabang || c.cabang || '').trim().toUpperCase();
      const notaVal = String(c.nota || c.Nota || '').trim();
      if (cabKey && notaVal) notaMap[cabKey] = notaVal;
    });

    // 3. Ambil seluruh baris Data_Beli (pagination 1000)
    let beliRows = [];
    let offset = 0;
    const limit = 1000;
    while (true) {
      const res = await fetch(
        `${DB_URL}/rest/v1/Data_Beli?select=invbeli,kodesupp,"ID_Cabang",tempo,nota&limit=${limit}&offset=${offset}`,
        { headers }
      );
      if (!res.ok) throw new Error(await res.text());
      const chunk = await res.json();
      if (!Array.isArray(chunk) || chunk.length === 0) break;
      beliRows = beliRows.concat(chunk);
      if (chunk.length < limit) break;
      offset += limit;
    }

    // 4. Filter hanya baris yang tempo atau nota-nya kosong dan punya padanan referensi
    const targets = [];
    for (const row of beliRows) {
      const inv = String(row.invbeli || '').trim();
      if (!inv) continue;

      const kSupp = String(row.kodesupp || '').trim().toUpperCase();
      const cabKey = String(row.ID_Cabang || row.id_cabang || '').trim().toUpperCase();

      const tempoEmpty = row.tempo === null || row.tempo === undefined || String(row.tempo).trim() === '';
      const notaEmpty = row.nota === null || row.nota === undefined || String(row.nota).trim() === '';

      const patchBody = {};
      if (tempoEmpty && tempoMap[kSupp] !== undefined) {
        patchBody.tempo = tempoMap[kSupp];
      }
      if (notaEmpty && notaMap[cabKey]) {
        patchBody.nota = notaMap[cabKey];
      }

      if (Object.keys(patchBody).length > 0) {
        targets.push({ invbeli: inv, patchBody });
      }
    }

    // 5. Patch ke Supabase
    let updatedCount = 0;
    for (const item of targets) {
      const res = await fetch(
        `${DB_URL}/rest/v1/Data_Beli?invbeli=eq.${encodeURIComponent(item.invbeli)}`,
        {
          method: 'PATCH',
          headers: { ...headers, "Prefer": "return=minimal" },
          body: JSON.stringify(item.patchBody)
        }
      );
      if (res.ok) updatedCount++;
    }

    await Swal.fire({
      icon: 'success',
      title: 'SicronBeli Selesai',
      text: `${updatedCount} dari ${targets.length} baris kosong berhasil diperbarui.`,
      background: '#1a1f26',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });

    if (typeof loadBeliTab === 'function') loadBeliTab();
  } catch (err) {
    console.error('SicronBeli Error:', err);
    Swal.fire({
      icon: 'error',
      title: 'Gagal Sinkron',
      text: err.message || 'Terjadi kesalahan saat sinkronisasi.',
      background: '#1a1f26',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });
  }
}
// ==========================================
// 7. MODAL TAMBAH INVOICE & SIMPAN
// ==========================================
async function openModalTambahInvoice() {
  const modal = document.getElementById('modalTambahInvoice');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  try {
    const cabRes = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });

    const selCab = document.getElementById('f_inv_cabang');
    if (selCab) {
      selCab.innerHTML = '<option value="">Pilih...</option>';
      if (cabRes.ok) {
        const branches = await cabRes.json();
        branches.forEach(b => {
          const valCab = typeof b === 'string' ? b : (b.cabang || b.nama_cabang || b.id_cabang || b.ID_Cabang || Object.values(b)[0]);
          if (valCab) {
            let opt = document.createElement('option');
            opt.value = valCab;
            opt.text = valCab;
            selCab.add(opt);
          }
        });
      }
    }
  } catch (err) {
    console.error("Gagal memuat cabang:", err);
  }

  try {
    const suppRes = await fetch(`${DB_URL}/rest/v1/Ref_Supp?select=kodesupp,namsupp,tempo`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });

    const selSupp = document.getElementById('f_inv_kode_supp');
    if (selSupp) {
      selSupp.innerHTML = '<option value="">Pilih...</option>';

      if (suppRes.ok) {
        const suppliers = await suppRes.json();
        if (suppliers && suppliers.length > 0) {
          suppliers.forEach(s => {
            const kodeVal = s.kodesupp || "";
            const namaVal = s.namsupp || "";
            const tempoVal = s.tempo !== undefined ? s.tempo : 0;

            if (kodeVal) {
              let opt = document.createElement('option');
              opt.value = kodeVal;
              opt.text = kodeVal;
              opt.dataset.nama = namaVal;
              opt.dataset.tempo = tempoVal;
              selSupp.add(opt);
            }
          });
        }
      }
    }
  } catch (err) {
    console.error("Error fetch Ref_Supp:", err);
  }
}

function closeModalTambahInvoice() {
  const modal = document.getElementById('modalTambahInvoice');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  const fields = ['f_inv_no', 'f_inv_kode_supp', 'f_inv_nama_supp', 'f_inv_cabang', 'f_inv_nilai', 'f_inv_tgl', 'f_inv_tempo', 'f_inv_tempo_hari'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
}

function autoFillSupplier() {
  const sel = document.getElementById('f_inv_kode_supp');
  if (!sel || sel.selectedIndex < 0) return;
  const opt = sel.options[sel.selectedIndex];

  const namaSuppEl = document.getElementById('f_inv_nama_supp');
  const tempoHariEl = document.getElementById('f_inv_tempo_hari');

  if (opt && opt.value) {
    if (namaSuppEl) namaSuppEl.value = opt.dataset.nama || "";
    if (tempoHariEl) tempoHariEl.value = opt.dataset.tempo || 0;
    hitungTempo();
  } else {
    if (namaSuppEl) namaSuppEl.value = "";
    if (tempoHariEl) tempoHariEl.value = "";
    const tglTempoEl = document.getElementById('f_inv_tempo');
    if (tglTempoEl) tglTempoEl.value = "";
  }
}

function hitungTempo() {
  const tglInvEl = document.getElementById('f_inv_tgl');
  const hariEl = document.getElementById('f_inv_tempo_hari');
  const tglTempoEl = document.getElementById('f_inv_tempo');

  if (!tglInvEl || !hariEl || !tglTempoEl) return;

  const tglInv = tglInvEl.value;
  const hari = parseInt(hariEl.value || 0, 10);

  if (tglInv && !isNaN(hari)) {
    let d = new Date(tglInv);
    if (!isNaN(d.getTime())) {
      d.setDate(d.getDate() + hari);
      tglTempoEl.value = d.toISOString().split('T')[0];
    }
  }
}

async function simpanInvoice() {
  const valNoInv = document.getElementById('f_inv_no')?.value.trim();
  const valKode = document.getElementById('f_inv_kode_supp')?.value.trim();
  const valNama = document.getElementById('f_inv_nama_supp')?.value.trim();
  const valCabang = document.getElementById('f_inv_cabang')?.value.trim();
  const valNilai = document.getElementById('f_inv_nilai')?.value;
  const valTgl = document.getElementById('f_inv_tgl')?.value;
  const valTempoJt = document.getElementById('f_inv_tempo')?.value;

  if (!valNoInv || !valKode || !valTgl || !valNilai) {
    Swal.fire({
      icon: 'warning',
      title: 'Data Belum Lengkap',
      text: 'Pastikan No Invoice, Cabang, Kode Supplier, Tanggal, dan Nilai sudah terisi.',
      background: '#0f1115',
      color: '#fff',
      confirmButtonColor: '#06b6d4',
      customClass: { container: 'z-[99999]' }
    });
    return;
  }

  const nilaiNumber = Number(String(valNilai).replace(/[^0-9]/g, "")) || 0;

  Swal.fire({
    title: 'Menyimpan...',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); },
    background: '#0f1115',
    color: '#fff',
    customClass: { container: 'z-[99999]' }
  });

  const payload = {
    invbeli: valNoInv,
    ID_Cabang: valCabang || null,
    kodesupp: valKode,
    namasupp: valNama,
    nombeli: nilaiNumber,
    tglinvbeli: valTgl,
    tgljt: valTempoJt || null,
    statusbeli: 'SIMPAN'
  };

  try {
    const response = await fetch(`${DB_URL}/rest/v1/Data_Beli`, {
      method: 'POST',
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
      },
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();

    if (response.ok) {
      Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: 'Invoice baru berhasil disimpan.',
        background: '#0f1115',
        color: '#fff',
        timer: 1500,
        showConfirmButton: false,
        customClass: { container: 'z-[99999]' }
      });

      closeModalTambahInvoice();
      loadBeliTab();
    } else {
      let detailMsg = responseText;
      try {
        const parsed = JSON.parse(responseText);
        detailMsg = parsed.message || parsed.details || parsed.hint || responseText;
      } catch (_) {}
      throw new Error(detailMsg || `HTTP ${response.status}`);
    }
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Gagal Simpan',
      text: err.message,
      background: '#0f1115',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });
  }
}

// ==========================================
// 1. HELPER & DROPDOWN CABANG DINAMIS (URUT BERDASARKAN NO REF_CABANG)
// ==========================================
async function loadPurBranchDropdown() {
  try {
    const response = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*&order=No.asc`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) return;
    const data = await response.json();

    const select = document.getElementById('purBranchSelect');
    if (!select) return;

    const currentVal = select.value || 'ALL';
    select.innerHTML = `<option value="ALL">SEMUA CABANG</option>`;

    let validBranches = [];
    data.forEach(c => {
      const bName = (c.ID_Cabang || c.cabang || c.nama || Object.values(c)[0]).toString().trim().toUpperCase();
      if (bName && !validBranches.includes(bName)) {
        validBranches.push(bName);
      }
    });

    validBranches.forEach(branch => {
      const opt = document.createElement('option');
      opt.value = branch;
      opt.textContent = branch;
      select.appendChild(opt);
    });

    select.value = currentVal;
  } catch (err) {
    console.error("Gagal memuat dropdown cabang:", err);
  }
}

function getSelectedPurBranch() {
  const select = document.getElementById('purBranchSelect');
  return select ? select.value : 'ALL';
}

function clearPurchaseAnalysis() {
  document.getElementById('purBaseStart').value = '';
  document.getElementById('purBaseEnd').value = '';
  document.getElementById('purCompStart').value = '';
  document.getElementById('purCompEnd').value = '';
  const branchSelect = document.getElementById('purBranchSelect');
  if (branchSelect) branchSelect.value = 'ALL';

  document.getElementById('purResult').innerHTML = '';
  document.getElementById('purFooter').innerHTML = '';
}

// ==========================================
// 2. PROSES UTAMA PERHITUNGAN PURCHASE ANALYSIS (URUTAN SESUAI KOLOM NO REF_CABANG)
// ==========================================
async function runPurchaseAnalysis() {
  const baseStart = document.getElementById('purBaseStart').value;
  const baseEnd = document.getElementById('purBaseEnd').value;
  const compStart = document.getElementById('purCompStart').value;
  const compEnd = document.getElementById('purCompEnd').value;
  const selectedBranch = getSelectedPurBranch();

  if (!baseStart || !baseEnd) {
    Swal.fire({
      icon: 'warning',
      title: 'Range Belum Lengkap',
      text: 'Harap tentukan Range Pembelian Baru (A) terlebih dahulu.',
      background: '#1a1d23',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });
    return;
  }

  Swal.fire({
    title: 'Menghitung Analisa...',
    text: 'Mengambil seluruh data transaksi secara penuh dari Supabase...',
    background: '#1a1d23',
    color: '#fff',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); },
    customClass: { container: 'z-[99999]' }
  });

  try {
    const cabangRes = await fetch(`${DB_URL}/rest/v1/Ref_Cabang?select=*&order=No.asc`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });
    const cabangList = cabangRes.ok ? await cabangRes.json() : [];

    let validBranches = [];
    cabangList.forEach(c => {
      const bName = (c.ID_Cabang || c.cabang || c.nama || Object.values(c)[0]).toString().trim().toUpperCase();
      if (bName && !validBranches.includes(bName)) {
        validBranches.push(bName);
      }
    });

    if (validBranches.length === 0) {
      validBranches = ['KGD', 'CDK', 'PKP', 'CPY', 'OFFICE', 'ONLINE', 'DPK'];
    }

    let rawData = [];
    let step = 1000;
    let from = 0;
    let fetchMore = true;

    while (fetchMore) {
      const response = await fetch(`${DB_URL}/rest/v1/Data_Beli?select=ID_Cabang,nombeli,tglinvbeli`, {
        headers: {
          "apikey": DB_KEY,
          "Authorization": `Bearer ${DB_KEY}`,
          "Content-Type": "application/json",
          "Range": `${from}-${from + step - 1}`
        }
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil data transaksi dari Supabase.");
      }

      const chunk = await response.json();
      if (chunk.length > 0) {
        rawData = rawData.concat(chunk);
        from += step;
        if (chunk.length < step) {
          fetchMore = false;
        }
      } else {
        fetchMore = false;
      }
    }

    const branchMap = {};
    validBranches.forEach(b => {
      branchMap[b] = { branch: b, valBase: 0, valComp: 0 };
    });

    rawData.forEach(item => {
      const branch = (item.ID_Cabang || 'UNKNOWN').trim().toUpperCase();
      const tglRaw = item.tglinvbeli;
      const nominal = parseFloat(item.nombeli) || 0;

      if (!tglRaw) return;

      const tglStr = String(tglRaw).split('T')[0].trim();

      if (!branchMap[branch]) {
        branchMap[branch] = { branch: branch, valBase: 0, valComp: 0 };
        if (!validBranches.includes(branch)) {
          validBranches.push(branch);
        }
      }

      if (tglStr >= baseStart && tglStr <= baseEnd) {
        branchMap[branch].valBase += nominal;
      }

      if (compStart && compEnd && tglStr >= compStart && tglStr <= compEnd) {
        branchMap[branch].valComp += nominal;
      }
    });

    let rows = validBranches.map(b => branchMap[b]).filter(Boolean);

    if (selectedBranch !== 'ALL') {
      rows = rows.filter(r => r.branch === selectedBranch);
    }

    Swal.close();
    renderPurchaseResult({ rows });

  } catch (err) {
    console.error("Purchase Analysis Error:", err);
    Swal.fire({
      icon: 'error',
      title: 'Gagal Analisa',
      text: err.message,
      background: '#1a1d23',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });
  }
}

// ==========================================
// 3. RENDER HASIL KE TABEL & FOOTER
// ==========================================
function renderPurchaseResult(res) {
  const tbody = document.getElementById('purResult');
  const tfoot = document.getElementById('purFooter');
  tbody.innerHTML = '';
  tfoot.innerHTML = '';

  if (!res || !res.rows || res.rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-gray-500 italic">Tidak ada data cabang ditemukan.</td></tr>`;
    return;
  }

  let totalBase = 0;
  let totalComp = 0;

  res.rows.forEach(r => {
    totalBase += r.valBase;
    totalComp += r.valComp;

    let gap = r.valBase - r.valComp;
    let growth = r.valComp > 0 ? (gap / r.valComp) * 100 : (r.valBase > 0 ? 100 : 0);

    let growthColor = growth >= 0 ? 'text-emerald-400' : 'text-rose-400';
    let growthSign = growth >= 0 ? '+' : '';

    let tr = document.createElement('tr');
    tr.className = "hover:bg-white/5 transition-colors";
    tr.innerHTML = `
      <td class="p-3 sticky left-0 bg-[#1a1d23] font-bold text-white">${r.branch}</td>
      <td class="p-3 text-center font-semibold text-cyan-400">Rp ${r.valBase.toLocaleString('id-ID')}</td>
      <td class="p-3 text-center text-gray-300">Rp ${r.valComp.toLocaleString('id-ID')}</td>
      <td class="p-3 text-center">
        <span class="font-bold text-white">Rp ${gap.toLocaleString('id-ID')}</span>
        <span class="ml-1 text-[9px] ${growthColor}">(${growthSign}${growth.toFixed(1)}%)</span>
      </td>
    `;
    tbody.appendChild(tr);
  });

  let totalGap = totalBase - totalComp;
  let totalGrowth = totalComp > 0 ? (totalGap / totalComp) * 100 : (totalBase > 0 ? 100 : 0);
  let totGrowthColor = totalGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400';
  let totGrowthSign = totalGrowth >= 0 ? '+' : '';

  tfoot.innerHTML = `
    <tr class="font-black uppercase text-white bg-[#161920]">
      <td class="p-3 sticky left-0 bg-[#161920] w-24">TOTAL</td>
      <td class="p-3 text-center text-cyan-400">Rp ${totalBase.toLocaleString('id-ID')}</td>
      <td class="p-3 text-center text-gray-300">Rp ${totalComp.toLocaleString('id-ID')}</td>
      <td class="p-3 text-center">
        <span>Rp ${totalGap.toLocaleString('id-ID')}</span>
        <span class="ml-1 text-[9px] ${totGrowthColor}">(${totGrowthSign}${totalGrowth.toFixed(1)}%)</span>
      </td>
    </tr>
  `;
}
// Inisialisasi otomatis dropdown cabang saat halaman siap
document.addEventListener("DOMContentLoaded", () => {
  loadPurBranchDropdown();
});
// ==========================================================
// MODUL GRAB MERCHANT (FULL SUPABASE INTEGRATED - SAFE LOAD)
// ==========================================================

var targetBranch = window.targetBranch || "GM_KGD";
var targetSyncBranch = window.targetSyncBranch || "GM_KGD";
var gmSortDirection = window.gmSortDirection || {};

const PREFERRED_GM_COLUMNS = [
  '*ItemID',
  '*ItemName',
  '*Price',
  '*CategoryName',
  '*GrabCategoryName',
  'AvailabilitySchedule',
  '*AvailableStatus',
  'BarcodeNumber',
  'SKUNumber',
  'Description',
  'Photo1',
  'Photo2',
  'Photo3',
  'Photo4',
  'NoOfUnitsPerItem',
  'SizeOf1Unit',
  'ItemSizeVariesSlightly',
  'OptionGroup1',
  'StoreID'
];

// Helper ambil semua baris tabel di Supabase tanpa batasan 1.000 baris per request
async function fetchAllGMRows(tableName, pageSize = 1000) {
  let allRows = [];
  let from = 0;

  while (true) {
    const to = from + pageSize - 1;
    const { data, error } = await dbClient
      .from(tableName)
      .select('*')
      .range(from, to);

    if (error) throw error;
    if (!data || data.length === 0) break;

    allRows = allRows.concat(data);

    if (data.length < pageSize) break;
    from += pageSize;
  }

  return allRows;
}

// Helper format waktu sesuai pola pada tabel LOG_GM (DD/MM/YYYY HH:mm:ss)
function formatGMLogTime(dateObj = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const dd = pad(dateObj.getDate());
  const mm = pad(dateObj.getMonth() + 1);
  const yyyy = dateObj.getFullYear();
  const hh = pad(dateObj.getHours());
  const min = pad(dateObj.getMinutes());
  const ss = pad(dateObj.getSeconds());
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
}

// Helper tulis log ke tabel LOG_GM di Supabase sesuai kolom asli
async function writeGMLog({ cabang, aksi, keterangan, user }) {
  const payload = {
    Waktu: formatGMLogTime(new Date()),
    Cabang: cabang || '-',
    Aksi: aksi || '-',
    Keterangan: keterangan || '-',
    User: user || 'Admin'
  };

  const { error } = await dbClient.from('LOG_GM').insert([payload]);
  if (error) {
    console.warn("Gagal menulis ke LOG_GM:", error.message);
  }
}

function isGrabInstructionRow(objOrText) {
  const raw = typeof objOrText === 'string'
    ? objOrText
    : Object.values(objOrText || {}).join(' ');

  const upper = String(raw || '').toUpperCase();
  const instructionKeywords = [
    'JANGAN MENGHAPUS ATAU MENGEDIT',
    'JANGAN UBAH ID HIDANGAN',
    'ID UNIK UNTUK HIDANGAN',
    'KOLOM INI WAJIB DIISI',
    'KOLOM INI TIDAK BOLEH KOSONG',
    'NAMA DARI HIDANGAN TERSEBUT',
    'HARGA HIDANGAN DALAM MATA UANG LOKAL',
    'KATEGORI HIDANGAN INI',
    'LIHAT RESOURCES/DEPARTMENT_LIST.CSV',
    'SALIN NAMA DEPARTEMEN',
    'IMPORTANT: DO NOT MAKE CHANGES TO ANY STORE IDS'
  ];

  return instructionKeywords.some(kw => upper.includes(kw));
}

function isValidGMProductRow(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (isGrabInstructionRow(obj)) return false;

  const itemId = String(obj['*ItemID'] ?? obj.ItemID ?? '').trim();
  const itemName = String(obj['*ItemName'] ?? obj.ItemName ?? '').trim();

  if (!itemId || itemId.startsWith('-') || itemId.length < 6 || itemId.length > 60 || /\s/.test(itemId)) {
    return false;
  }

  const unitOnly = itemId.toLowerCase();
  if (['-ml', '-l', '-g', '-kg', 'ml', 'l', 'g', 'kg'].includes(unitOnly)) {
    return false;
  }

  if (!itemName) {
    return false;
  }

  return true;
}

const GM_BATCH_KEY = 'GM_LAST_BATCH_BY_BRANCH';

function escapeHtmlGM(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLastGMBatch(branch) {
  try {
    const map = JSON.parse(localStorage.getItem(GM_BATCH_KEY) || '{}');
    return String(map[branch] || '').trim();
  } catch {
    return '';
  }
}

function setLastGMBatch(branch, batchId) {
  try {
    const map = JSON.parse(localStorage.getItem(GM_BATCH_KEY) || '{}');
    map[branch] = String(batchId || '').trim();
    localStorage.setItem(GM_BATCH_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('Gagal simpan batch GM:', e);
  }
}

function isGMUpdatedValue(val) {
  const s = String(val ?? '').trim().toUpperCase();
  return s === 'UPDATED' || s.startsWith('BATCH_');
}

async function clearGMUpdatedFlagsForRows(branch, rows) {
  if (!Array.isArray(rows) || rows.length === 0) return;

  const sample = rows[0] || {};
  const keyCol = Object.prototype.hasOwnProperty.call(sample, 'BarcodeNumber')
    ? 'BarcodeNumber'
    : (Object.prototype.hasOwnProperty.call(sample, '*ItemID') ? '*ItemID' : null);

  if (!keyCol) return;

  const keys = Array.from(
    new Set(
      rows
        .map(r => String(r[keyCol] ?? '').trim())
        .filter(v => v !== '')
    )
  );

  const chunkSize = 100;
  for (let i = 0; i < keys.length; i += chunkSize) {
    const chunk = keys.slice(i, i + chunkSize);
    const { error } = await dbClient
      .from(branch)
      .update({ IS_UPDATED: null })
      .in(keyCol, chunk);

    if (error) {
      throw new Error(`Gagal mereset IS_UPDATED: ${error.message}`);
    }
  }
}

async function loadGMData() {
  const tbody = document.getElementById('gmTableBody');
  const thead = document.getElementById('tableHeader');
  const branchSelectEl = document.getElementById('branchSelect');
  const selectedBranch = branchSelectEl ? branchSelectEl.value : targetBranch;

  if (!tbody || !thead) return;

  thead.innerHTML = `<th class="p-3 text-cyan-400 italic">Mengambil semua data ${escapeHtmlGM(selectedBranch)} dari Supabase...</th>`;
  tbody.innerHTML = '';

  try {
    const data = await fetchAllGMRows(selectedBranch);

    if (!data || data.length === 0) {
      thead.innerHTML = '<th class="p-3 text-yellow-400 font-bold">Informasi: Tabel Kosong</th>';
      tbody.innerHTML = `<tr><td class="p-4 text-center text-yellow-300 italic">Tidak ada data ditemukan pada tabel <b>${escapeHtmlGM(selectedBranch)}</b>.</td></tr>`;
      updateStatistics();
      return;
    }

    const filteredData = data.filter(item => isValidGMProductRow(item));

    if (filteredData.length === 0) {
      thead.innerHTML = '<th class="p-3 text-yellow-400 font-bold">Informasi: Tabel Kosong</th>';
      tbody.innerHTML = `<tr><td class="p-4 text-center text-yellow-300 italic">Tidak ada data produk valid pada tabel <b>${escapeHtmlGM(selectedBranch)}</b>.</td></tr>`;
      updateStatistics();
      return;
    }

    const rawKeys = Object.keys(filteredData[0]).filter(k => k.toUpperCase() !== 'IS_UPDATED');
    const orderedKeys = [
      ...PREFERRED_GM_COLUMNS.filter(col => rawKeys.includes(col)),
      ...rawKeys.filter(col => !PREFERRED_GM_COLUMNS.includes(col))
    ];

    let headerHtml = "";
    orderedKeys.forEach((h, index) => {
      headerHtml += `<th onclick="sortTable(${index})" class="px-3 py-2.5 whitespace-nowrap uppercase text-[11px] font-bold tracking-wider text-slate-300 cursor-pointer hover:text-cyan-400 transition select-none" title="Klik untuk mengurutkan">
        ${escapeHtmlGM(h)} <span class="text-slate-500 ml-0.5">↕</span>
      </th>`;
    });
    thead.innerHTML = headerHtml;

    let rowsHtml = "";
    filteredData.forEach(item => {
      const isUpdated = isGMUpdatedValue(item.IS_UPDATED);
      const rowBgClass = isUpdated
        ? 'bg-amber-500/10 hover:bg-amber-500/20'
        : 'hover:bg-white/[0.04]';

      rowsHtml += `<tr class="border-b border-white/5 ${rowBgClass} transition">`;

      orderedKeys.forEach((colKey, cellIndex) => {
        const rawVal = item[colKey];
        const cellVal = (rawVal !== null && rawVal !== undefined) ? String(rawVal) : '';
        const upperVal = cellVal.trim().toUpperCase();

        const isPerm = upperVal === 'UNAVAILABLE_PERMANENTLY';
        const isAvail = upperVal === 'AVAILABLE';

        let cellClass = 'px-3 py-2.5 whitespace-nowrap text-xs text-white';

        if (colKey === '*ItemID') {
          cellClass = 'px-3 py-2.5 whitespace-nowrap text-[11px] font-mono text-slate-300';
        } else if (colKey === '*ItemName') {
          cellClass = 'px-3 py-2.5 whitespace-nowrap text-xs font-medium text-white';
        } else if (colKey === '*Price') {
          cellClass = 'px-3 py-2.5 whitespace-nowrap text-xs font-mono text-slate-200';
        }

        if (isPerm) {
          cellClass = 'px-3 py-2.5 whitespace-nowrap text-xs font-bold text-red-400 bg-red-600/20 border border-red-500/30 rounded';
        } else if (isAvail) {
          cellClass = 'px-3 py-2.5 whitespace-nowrap text-xs font-bold text-emerald-400';
        }

        if (isUpdated) {
          cellClass += ' border-l border-r border-amber-500/30';
          if (cellIndex === 0) cellClass += ' border-l-2 border-l-amber-400';
        }

        rowsHtml += `<td class="${cellClass}">${escapeHtmlGM(cellVal)}</td>`;
      });

      rowsHtml += `</tr>`;
    });

    tbody.innerHTML = rowsHtml;
    updateStatistics();

  } catch (err) {
    console.error("Gagal memuat data GM dari Supabase:", err);
    thead.innerHTML = '<th class="p-3 text-rose-400">Error Supabase</th>';
    tbody.innerHTML = `<tr><td class="p-4 text-center text-rose-400 italic">Gagal memuat data: ${escapeHtmlGM(err.message)}</td></tr>`;
    updateStatistics();
  }
}

function filterTable() {
  const inputEl = document.getElementById("searchInput");
  const input = (inputEl ? inputEl.value : "").toUpperCase();
  const tbody = document.getElementById("gmTableBody");
  if (!tbody) return;

  const tr = tbody.getElementsByTagName("tr");
  for (let i = 0; i < tr.length; i++) {
    const text = tr[i].textContent || tr[i].innerText || "";
    tr[i].style.display = text.toUpperCase().indexOf(input) > -1 ? "" : "none";
  }

  updateStatistics();
}

function updateStatistics() {
  const tbody = document.getElementById('gmTableBody');
  if (!tbody) return;

  const rows = Array.from(tbody.getElementsByTagName('tr'));
  const visibleRows = rows.filter(row => row.style.display !== 'none');

  let total = 0;
  let available = 0;
  let unavailable = 0;

  visibleRows.forEach(row => {
    const cells = Array.from(row.querySelectorAll('td'));
    if (cells.length > 0 && !row.querySelector('.italic')) {
      total++;
      const statusTexts = cells.map(td => (td.textContent || '').trim().toUpperCase());

      if (cells.some(td => td.classList.contains('text-red-400')) || statusTexts.includes('UNAVAILABLE_PERMANENTLY')) {
        unavailable++;
      } else if (statusTexts.includes('AVAILABLE')) {
        available++;
      }
    }
  });

  const elTotal = document.getElementById('statTotal');
  const elAvailable = document.getElementById('statAvailable');
  const elUnavailable = document.getElementById('statUnavailable');

  if (elTotal) elTotal.innerText = total;
  if (elAvailable) elAvailable.innerText = available;
  if (elUnavailable) elUnavailable.innerText = unavailable;
}

async function promptImportCSV() {
  const { value: branch } = await Swal.fire({
    title: '<span class="text-white font-bold">Pilih Cabang Import</span>',
    text: 'Data lama pada cabang ini akan dihapus dan ditimpa file CSV baru:',
    input: 'select',
    inputOptions: {
      'GM_KGD': 'CABANG KGD (GM_KGD)',
      'GM_CDK': 'CABANG CDK (GM_CDK)',
      'GM_PKP': 'CABANG PKP (GM_PKP)',
      'GM_CPY': 'CABANG CPY (GM_CPY)'
    },
    inputPlaceholder: '-- Pilih Tabel Tujuan --',
    showCancelButton: true,
    background: '#1a1d23',
    color: '#ffffff',
    confirmButtonColor: '#0891b2',
    cancelButtonColor: '#374151',
    confirmButtonText: 'Lanjutkan',
    cancelButtonText: 'Batal',
    inputAttributes: {
      style: 'background-color: #0f1115; color: #ffffff; border: 1px solid rgba(255,255,255,0.2); padding: 10px; border-radius: 8px;'
    },
    customClass: {
      popup: 'border border-white/10 shadow-2xl rounded-2xl',
      input: 'custom-swal-select'
    }
  });

  if (branch) {
    targetBranch = branch;
    const fileInput = document.getElementById('csvMasterInput');
    if (fileInput) fileInput.click();
  }
}

function parseCSVToObjects(text) {
  const cleanText = String(text || '').replace(/^\uFEFF/, '');
  const lines = cleanText.split(/\r?\n/);
  if (lines.length < 2) return [];

  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    if (lines[i].includes('*ItemID') || lines[i].includes('ItemID')) {
      headerRowIndex = i;
      break;
    }
  }

  const splitCSVLine = (line) => {
    const row = [];
    let inQuotes = false;
    let currentVal = '';

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          currentVal += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentVal.trim());
        currentVal = '';
      } else {
        currentVal += char;
      }
    }
    row.push(currentVal.trim());
    return row;
  };

  const rawHeaders = splitCSVLine(lines[headerRowIndex]).map(h => h.replace(/^"*|"*$/g, '').trim());
  const result = [];

  for (let i = headerRowIndex + 1; i < lines.length; i++) {
    const lineStr = lines[i];
    if (!lineStr || !lineStr.trim()) continue;
    if (isGrabInstructionRow(lineStr)) continue;

    const row = splitCSVLine(lineStr);
    const obj = {};
    let hasValue = false;

    rawHeaders.forEach((header, index) => {
      if (!header) return;
      const val = row[index] !== undefined && row[index] !== '' ? row[index] : null;
      if (val !== null) hasValue = true;
      obj[header] = val;
    });

    if (!hasValue) continue;
    if (!isValidGMProductRow(obj)) continue;

    obj['IS_UPDATED'] = null;
    result.push(obj);
  }

  return result;
}

async function validateStoreIDAgainstBranch(branchTable, parsedData) {
  const csvStoreIds = Array.from(
    new Set(
      parsedData
        .map(item => String(item.StoreID || '').trim())
        .filter(val => val !== '')
    )
  );

  if (csvStoreIds.length === 0) {
    throw new Error("Kolom StoreID tidak ditemukan atau kosong pada file CSV.");
  }

  if (csvStoreIds.length > 1) {
    throw new Error(`File CSV mengandung lebih dari satu StoreID (${csvStoreIds.join(', ')}). Satu file harus sesuai satu cabang.`);
  }

  const csvStoreId = csvStoreIds[0];

  const { data: existingRows, error: fetchError } = await dbClient
    .from(branchTable)
    .select('StoreID')
    .not('StoreID', 'is', null)
    .limit(50);

  if (fetchError) {
    throw new Error(`Gagal memeriksa StoreID pada tabel ${branchTable}: ${fetchError.message}`);
  }

  const existingStoreIds = Array.from(
    new Set(
      (existingRows || [])
        .map(r => String(r.StoreID || '').trim())
        .filter(val => val !== '' && !val.toUpperCase().startsWith('IMPORTANT:'))
    )
  );

  if (existingStoreIds.length > 0) {
    if (existingStoreIds.length > 1 || existingStoreIds[0] !== csvStoreId) {
      throw new Error(
        `Import ditolak! StoreID pada CSV (${csvStoreId}) tidak sesuai dengan StoreID pada tabel ${branchTable} (${existingStoreIds.join(', ')}).`
      );
    }
  }

  return csvStoreId;
}

async function sanitizeRowsForTable(branchTable, rows) {
  if (!Array.isArray(rows) || rows.length === 0) return rows;

  const { data: sampleRows, error } = await dbClient
    .from(branchTable)
    .select('*')
    .limit(1);

  if (error || !sampleRows || sampleRows.length === 0) {
    return rows;
  }

  const allowedColumns = new Set(Object.keys(sampleRows[0]));
  return rows.map(row => {
    const cleanRow = {};
    Object.keys(row).forEach(key => {
      if (allowedColumns.has(key)) {
        cleanRow[key] = row[key];
      }
    });
    return cleanRow;
  });
}

function processFileSelected(event) {
  const file = event.target.files[0];
  if (!file) return;

  const nameEl = document.getElementById('navUserName');
  const roleEl = document.getElementById('navUserRole');
  const currentActiveUser = (nameEl && roleEl) ? `${nameEl.innerText.trim()} - ${roleEl.innerText.trim()}` : "Admin";

  const reader = new FileReader();
  reader.onload = async function(e) {
    const csvText = e.target.result;

    Swal.fire({
      title: 'Mengganti Data Tabel...',
      text: `Memvalidasi StoreID & me-replace isi tabel ${targetBranch}`,
      background: '#1a1d23',
      color: '#fff',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    try {
      const parsedData = parseCSVToObjects(csvText);
      if (parsedData.length === 0) {
        throw new Error("File CSV kosong atau header kolom (*ItemID/*ItemName) tidak ditemukan.");
      }

      const verifiedStoreId = await validateStoreIDAgainstBranch(targetBranch, parsedData);
      const sanitizedData = await sanitizeRowsForTable(targetBranch, parsedData);
      if (sanitizedData.length === 0) {
        throw new Error("Tidak ada kolom CSV yang cocok dengan struktur kolom tabel di Supabase.");
      }

      const { error: deleteError } = await dbClient
        .from(targetBranch)
        .delete()
        .eq('StoreID', verifiedStoreId);

      if (deleteError) throw new Error(`Gagal menghapus data lama: ${deleteError.message}`);

      const batchSize = 500;
      for (let i = 0; i < sanitizedData.length; i += batchSize) {
        const batch = sanitizedData.slice(i, i + batchSize);
        const { error: insertError } = await dbClient
          .from(targetBranch)
          .insert(batch);

        if (insertError) throw new Error(`Gagal memasukkan data baru: ${insertError.message}`);
      }

      setLastGMBatch(targetBranch, '');

      await writeGMLog({
        cabang: targetBranch,
        aksi: 'IMPORT_REPLACE_CSV',
        keterangan: `Replace penuh tabel ${targetBranch} (StoreID: ${verifiedStoreId}) dengan ${sanitizedData.length} item baru (${file.name})`,
        user: currentActiveUser
      });

      const fileInputEl = document.getElementById('csvMasterInput');
      if (fileInputEl) fileInputEl.value = '';

      const branchSelectEl = document.getElementById('branchSelect');
      if (branchSelectEl) branchSelectEl.value = targetBranch;
      await loadGMData();

      Swal.fire({
        icon: 'success',
        title: 'Import & Timpa Berhasil!',
        text: `${sanitizedData.length} baris data baru (StoreID: ${verifiedStoreId}) berhasil menggantikan data lama di ${targetBranch}.`,
        background: '#1a1d23',
        color: '#fff',
        confirmButtonColor: '#0891b2',
        timer: 3000
      });

    } catch (err) {
      console.error("Error Import CSV:", err);
      Swal.fire({
        icon: 'error',
        title: 'Import Ditolak / Gagal',
        text: err.message,
        background: '#1a1d23',
        color: '#fff',
        confirmButtonColor: '#e11d48'
      });
      const fileInputEl = document.getElementById('csvMasterInput');
      if (fileInputEl) fileInputEl.value = '';
    }
  };

  reader.readAsText(file);
}

async function promptSyncExcel() {
  const { value: branch } = await Swal.fire({
    title: '<span class="text-white font-bold">Sinkronkan Stock Cabang</span>',
    text: 'Pilih tabel cabang tujuan sinkronisasi Excel:',
    input: 'select',
    inputOptions: {
      'GM_KGD': 'CABANG KGD',
      'GM_CDK': 'CABANG CDK',
      'GM_PKP': 'CABANG PKP',
      'GM_CPY': 'CABANG CPY'
    },
    inputPlaceholder: '-- Pilih Cabang Tujuan --',
    showCancelButton: true,
    background: '#1a1d23',
    color: '#ffffff',
    confirmButtonColor: '#d97706',
    cancelButtonColor: '#374151',
    confirmButtonText: 'Lanjutkan',
    cancelButtonText: 'Batal',
    inputAttributes: {
      style: 'background-color: #0f1115; color: #ffffff; border: 1px solid rgba(255,255,255,0.2); padding: 10px; border-radius: 8px;'
    },
    customClass: {
      popup: 'border border-white/10 shadow-2xl rounded-2xl',
      input: 'custom-swal-select'
    }
  });

  if (branch) {
    targetSyncBranch = branch;
    const excelInput = document.getElementById('excelSyncInput');
    if (excelInput) excelInput.click();
  }
}

function resolveAvailableStatusFromQty(qtyValue) {
  const cleaned = String(qtyValue ?? '').trim();
  if (cleaned === '') return null;

  const numQty = Number(cleaned.replace(/[^0-9.-]+/g, ''));
  if (!Number.isFinite(numQty)) return null;

  return numQty >= 2 ? 'AVAILABLE' : 'UNAVAILABLE_PERMANENTLY';
}

function processExcelSync(event) {
  const file = event.target.files[0];
  if (!file) return;

  const nameEl = document.getElementById('navUserName');
  const roleEl = document.getElementById('navUserRole');
  const currentActiveUser = (nameEl && roleEl)
    ? `${nameEl.innerText.trim()} - ${roleEl.innerText.trim()}`
    : "Admin";

  const reader = new FileReader();
  reader.onload = async function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array', cellText: true, raw: false });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: "" });

      if (!jsonData || jsonData.length < 2) {
        throw new Error("File Excel kosong atau tidak memiliki baris data.");
      }

      Swal.fire({
        title: 'Menyinkronkan Stock...',
        text: `Memproses BarcodeNumber, Qty & Harga ke ${targetSyncBranch}`,
        background: '#1a1d23',
        color: '#fff',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });

      const existingRows = await fetchAllGMRows(targetSyncBranch);

      if (!existingRows || existingRows.length === 0) {
        throw new Error(`Tabel ${targetSyncBranch} masih kosong. Silakan lakukan Import Master CSV terlebih dahulu.`);
      }

      const allowedColumns = new Set(Object.keys(existingRows[0]));
      const barcodeColumn = allowedColumns.has('BarcodeNumber') ? 'BarcodeNumber' : null;
      const priceColumn = allowedColumns.has('*Price')
        ? '*Price'
        : (allowedColumns.has('Price') ? 'Price' : null);
      const statusColumn = allowedColumns.has('*AvailableStatus')
        ? '*AvailableStatus'
        : (allowedColumns.has('AvailableStatus') ? 'AvailableStatus' : null);

      if (!barcodeColumn) {
        throw new Error(`Kolom 'BarcodeNumber' tidak ditemukan pada tabel ${targetSyncBranch}.`);
      }

      const existingByBarcode = new Map();
      existingRows.forEach(row => {
        const bc = String(row[barcodeColumn] ?? '').trim();
        if (bc && !existingByBarcode.has(bc)) {
          existingByBarcode.set(bc, row);
        }
      });

      let headerRowIndex = 0;
      for (let i = 0; i < Math.min(8, jsonData.length); i++) {
        const upperCells = (jsonData[i] || []).map(c => String(c || '').trim().toUpperCase());
        if (
          upperCells.includes('BARCODE') ||
          upperCells.includes('BARCODENUMBER') ||
          upperCells.includes('QTY') ||
          upperCells.includes('HARGA')
        ) {
          headerRowIndex = i;
          break;
        }
      }

      const headers = (jsonData[headerRowIndex] || []).map(h => String(h || '').trim());
      const rows = jsonData.slice(headerRowIndex + 1);

      const getColIndex = (names) => {
        const upperTargets = names.map(n => n.toUpperCase());
        return headers.findIndex(h => upperTargets.includes(h.toUpperCase()));
      };

      const idxBarcode = getColIndex(['Barcode', 'BarcodeNumber', '*BarcodeNumber', 'Kode Barcode']);
      const idxQty = getColIndex(['Qty', 'Stock', 'Stok', 'Jumlah', '*Qty']);
      const idxHarga = getColIndex(['Harga', 'Price', '*Price', 'Harga Jual']);

      if (idxBarcode === -1) {
        throw new Error("Kolom 'Barcode' atau 'BarcodeNumber' tidak ditemukan pada file Excel.");
      }

      const syncBatchId = `BATCH_${Date.now()}`;
      const updatesToApply = [];

      for (const r of rows) {
        if (!Array.isArray(r) || r.every(cell => String(cell ?? '').trim() === '')) continue;

        const excelBarcode = String(r[idxBarcode] ?? '').trim();
        if (!excelBarcode) continue;

        const matchedRow = existingByBarcode.get(excelBarcode);
        if (!matchedRow) continue;

        const barcodeKeyVal = matchedRow[barcodeColumn];
        if (barcodeKeyVal === null || barcodeKeyVal === undefined || String(barcodeKeyVal).trim() === '') continue;

        const excelQtyRaw = idxQty !== -1 ? String(r[idxQty] ?? '').trim() : '';
        const excelHargaRaw = idxHarga !== -1 ? String(r[idxHarga] ?? '').trim() : '';

        const payload = {};
        let hasChange = false;

        if (excelQtyRaw !== '' && statusColumn) {
          const nextStatus = resolveAvailableStatusFromQty(excelQtyRaw);
          const prevStatus = String(matchedRow[statusColumn] ?? '').trim().toUpperCase();
          if (nextStatus && nextStatus !== prevStatus) {
            payload[statusColumn] = nextStatus;
            hasChange = true;
          }
        }

        if (excelHargaRaw !== '' && priceColumn) {
          const cleanHarga = excelHargaRaw.replace(/[^0-9.-]+/g, '');
          const numHarga = Number(cleanHarga);
          if (cleanHarga !== '' && Number.isFinite(numHarga) && numHarga > 0) {
            const nextHarga = String(numHarga);
            const prevHarga = String(matchedRow[priceColumn] ?? '').trim();
            if (nextHarga !== prevHarga) {
              payload[priceColumn] = nextHarga;
              hasChange = true;
            }
          }
        }

        if (hasChange) {
          if (allowedColumns.has('IS_UPDATED')) {
            payload['IS_UPDATED'] = syncBatchId;
          }
          updatesToApply.push({ barcodeKeyVal, payload });
        }
      }

      if (updatesToApply.length === 0) {
        throw new Error("Tidak ada data yang cocok atau memiliki perubahan untuk disinkronkan.");
      }

      const concurrency = 25;
      let updatedCount = 0;

      for (let i = 0; i < updatesToApply.length; i += concurrency) {
        const chunk = updatesToApply.slice(i, i + concurrency);
        await Promise.all(
          chunk.map(async ({ barcodeKeyVal, payload }) => {
            const { error: updErr } = await dbClient
              .from(targetSyncBranch)
              .update(payload)
              .eq(barcodeColumn, barcodeKeyVal);

            if (updErr) {
              throw new Error(`Gagal update BarcodeNumber ${barcodeKeyVal}: ${updErr.message}`);
            }
          })
        );
        updatedCount += chunk.length;
      }

      setLastGMBatch(targetSyncBranch, syncBatchId);

      await writeGMLog({
        cabang: targetSyncBranch,
        aksi: 'SYNC_EXCEL',
        keterangan: `Sinkronisasi berhasil: ${updatedCount} SKU update (${syncBatchId}, acuan BarcodeNumber) dari ${file.name}`,
        user: currentActiveUser
      });

      const excelInputEl = document.getElementById('excelSyncInput');
      if (excelInputEl) excelInputEl.value = '';

      const branchSelectEl = document.getElementById('branchSelect');
      if (branchSelectEl) branchSelectEl.value = targetSyncBranch;
      await loadGMData();

      Swal.fire({
        icon: 'success',
        title: 'Sinkronisasi Berhasil!',
        text: `${updatedCount} item (${syncBatchId}) untuk ${targetSyncBranch} berhasil diperbarui oleh ${currentActiveUser}.`,
        background: '#1a1d23',
        color: '#fff',
        confirmButtonColor: '#d97706',
        timer: 3000
      });

    } catch (error) {
      console.error("Error Sync Excel:", error);
      Swal.fire({
        icon: 'error',
        title: 'Gagal Sinkronisasi',
        text: error.message,
        background: '#1a1d23',
        color: '#fff',
        confirmButtonColor: '#e11d48'
      });
      const excelInputEl = document.getElementById('excelSyncInput');
      if (excelInputEl) excelInputEl.value = '';
    }
  };
  reader.readAsArrayBuffer(file);
}

// Tampilkan Modal Log Aktivitas dari Tabel LOG_GM di Supabase (urut refno terbesar di atas)
function showLogActivity() {
  Swal.fire({
    title: '<span class="text-sm font-bold">Log Aktivitas Terakhir</span>',
    html: '<div id="logContainer" class="text-left text-xs"><div class="animate-pulse text-cyan-400 py-2">Memuat data log...</div></div>',
    width: '680px',
    background: '#1a1d23',
    color: '#fff',
    confirmButtonColor: '#4f46e5',
    confirmButtonText: 'Tutup',
    didOpen: async () => {
      const container = document.getElementById('logContainer');
      if (!container) return;

      try {
        const { data: logs, error } = await dbClient
          .from('LOG_GM')
          .select('*')
          .order('refno', { ascending: false, nullsFirst: false })
          .limit(50);

        if (error) throw error;

        if (!logs || logs.length === 0) {
          container.innerHTML = '<p class="text-gray-400 italic text-center py-3">Belum ada data log.</p>';
          return;
        }

        const getRefNo = (row) => {
          const raw = row?.refno ?? row?.RefNo ?? row?.REFNO;
          const num = Number(raw);
          return Number.isFinite(num) ? num : -Infinity;
        };

        const sortedLogs = [...logs].sort((a, b) => getRefNo(b) - getRefNo(a));

        let tableHtml = `
          <div class="max-h-[340px] overflow-y-auto rounded-lg border border-white/10">
            <table class="w-full border-collapse text-[11px] text-white text-left">
              <thead class="bg-white/10 text-cyan-400 sticky top-0">
                <tr>
                  <th class="p-2 whitespace-nowrap">Ref</th>
                  <th class="p-2 whitespace-nowrap">Waktu</th>
                  <th class="p-2 whitespace-nowrap">Cabang</th>
                  <th class="p-2 whitespace-nowrap">Aksi</th>
                  <th class="p-2">Keterangan</th>
                  <th class="p-2 whitespace-nowrap">User</th>
                </tr>
              </thead>
              <tbody>`;

        sortedLogs.forEach(row => {
          if (!row) return;

          const refno = row.refno ?? row.RefNo ?? row.REFNO ?? '-';
          const waktu = row.Waktu || row.waktu || '-';
          const cabang = row.Cabang || row.cabang || '-';
          const aksi = row.Aksi || row.aksi || '-';
          const keterangan = row.Keterangan || row.keterangan || '-';
          const user = row.User || row.user || 'Admin';

          tableHtml += `
            <tr class="border-t border-white/5 hover:bg-white/5">
              <td class="p-2 whitespace-nowrap font-mono text-cyan-300">#${escapeHtmlGM(refno)}</td>
              <td class="p-2 whitespace-nowrap text-gray-300">${escapeHtmlGM(waktu)}</td>
              <td class="p-2 whitespace-nowrap">${escapeHtmlGM(cabang)}</td>
              <td class="p-2 whitespace-nowrap text-amber-400 font-semibold">${escapeHtmlGM(aksi)}</td>
              <td class="p-2 text-slate-200">${escapeHtmlGM(keterangan)}</td>
              <td class="p-2 whitespace-nowrap font-bold text-emerald-400">${escapeHtmlGM(user)}</td>
            </tr>`;
        });

        tableHtml += '</tbody></table></div>';
        container.innerHTML = tableHtml;

      } catch (err) {
        console.error("Gagal memuat log:", err);
        container.innerHTML = `<p class="text-rose-400 italic text-center py-2">Gagal memuat log: ${escapeHtmlGM(err.message)}</p>`;
      }
    }
  });
}

async function promptDownloadCSV() {
  const { value: branch } = await Swal.fire({
    title: '<span class="text-white font-bold">Download CSV Cabang</span>',
    text: 'Pilih tabel cabang mana yang ingin Anda unduh:',
    input: 'select',
    inputOptions: {
      'GM_KGD': 'CABANG KGD (GM_KGD)',
      'GM_CDK': 'CABANG CDK (GM_CDK)',
      'GM_PKP': 'CABANG PKP (GM_PKP)',
      'GM_CPY': 'CABANG CPY (GM_CPY)'
    },
    inputPlaceholder: '-- Pilih Tabel --',
    showCancelButton: true,
    background: '#1a1d23',
    color: '#ffffff',
    confirmButtonColor: '#059669',
    cancelButtonColor: '#374151',
    confirmButtonText: 'Lanjut',
    cancelButtonText: 'Batal',
    inputAttributes: {
      style: 'background-color: #0f1115; color: #ffffff; border: 1px solid rgba(255,255,255,0.2); padding: 10px; border-radius: 8px;'
    },
    customClass: {
      popup: 'border border-white/10 shadow-2xl rounded-2xl',
      input: 'custom-swal-select'
    }
  });

  if (!branch) return;

  const lastBatchId = getLastGMBatch(branch);

  const { value: modeDownload } = await Swal.fire({
    title: '<span class="text-white font-bold">Pilih Metode Download</span>',
    text: `Cabang terpilih: ${branch}${lastBatchId ? ` (Batch terakhir: ${lastBatchId})` : ''}. Apa yang ingin Anda unduh?`,
    input: 'select',
    inputValue: 'LATEST_BATCH',
    inputOptions: {
      'LATEST_BATCH': '🆕 Batch Sync Terakhir (BATCH_ terbaru)',
      'UPDATED': '⚡ Semua Baris Ber-flag (UPDATED / BATCH_)',
      'ALL': '📦 Unduh Semua Data (Full)'
    },
    inputPlaceholder: '-- Pilih Metode --',
    showCancelButton: true,
    background: '#1a1d23',
    color: '#ffffff',
    confirmButtonColor: '#0891b2',
    cancelButtonColor: '#374151',
    confirmButtonText: 'Download CSV',
    cancelButtonText: 'Kembali',
    inputAttributes: {
      style: 'background-color: #0f1115; color: #ffffff; border: 1px solid rgba(255,255,255,0.2); padding: 10px; border-radius: 8px;'
    },
    customClass: {
      popup: 'border border-white/10 shadow-2xl rounded-2xl',
      input: 'custom-swal-select'
    }
  });

  if (!modeDownload) return;

  Swal.fire({
    title: 'Menyiapkan Data...',
    text: `Mengambil data dari ${branch} (${modeDownload})`,
    background: '#1a1d23',
    color: '#fff',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    const data = await fetchAllGMRows(branch);

    Swal.close();

    if (!data || data.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Kosong',
        text: 'Tidak ada data ditemukan pada tabel tersebut.',
        background: '#1a1d23',
        color: '#fff'
      });
      return;
    }

    const validRows = data.filter(item => isValidGMProductRow(item));

    if (validRows.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Kosong',
        text: 'Tidak ada data produk valid ditemukan pada tabel tersebut.',
        background: '#1a1d23',
        color: '#fff'
      });
      return;
    }

    let rowsToProcess = validRows;

    if (modeDownload === 'LATEST_BATCH') {
      if (!lastBatchId) {
        Swal.fire({
          icon: 'info',
          title: 'Belum Ada Batch Sync',
          text: `Belum ada batch sync terakhir tercatat untuk ${branch}. Gunakan mode UPDATED atau ALL.`,
          background: '#1a1d23',
          color: '#fff'
        });
        return;
      }

      rowsToProcess = validRows.filter(item =>
        String(item.IS_UPDATED ?? '').trim() === lastBatchId
      );

      if (rowsToProcess.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'NIHIL PERUBAHAN',
          text: `Tidak ada baris dengan batch terakhir (${lastBatchId}) pada ${branch}.`,
          background: '#1a1d23',
          color: '#fff'
        });
        return;
      }
    } else if (modeDownload === 'UPDATED') {
      rowsToProcess = validRows.filter(item => isGMUpdatedValue(item.IS_UPDATED));

      if (rowsToProcess.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'NIHIL PERUBAHAN',
          text: 'Tidak ada baris data dengan status UPDATED / BATCH saat ini.',
          background: '#1a1d23',
          color: '#fff'
        });
        return;
      }
    }

    const rawKeys = Object.keys(validRows[0]).filter(k => k.toUpperCase() !== 'IS_UPDATED');
    const cleanHeaders = [
      ...PREFERRED_GM_COLUMNS.filter(col => rawKeys.includes(col)),
      ...rawKeys.filter(col => !PREFERRED_GM_COLUMNS.includes(col))
    ];

    const csvContent = [];
    csvContent.push(cleanHeaders.join(","));

    const instruksiGrab = "[Jangan menghapus atau mengedit baris pertama dan kedua]ID Hidangan";
    const dummyRow2 = cleanHeaders.map((_, index) => index === 0 ? `"${instruksiGrab}"` : '""');
    csvContent.push(dummyRow2.join(","));

    rowsToProcess.forEach(item => {
      const line = cleanHeaders.map(col => {
        const val = item[col] !== null && item[col] !== undefined ? String(item[col]) : '';
        return `"${val.replace(/"/g, '""')}"`;
      }).join(",");
      csvContent.push(line);
    });

    const suffix = modeDownload === 'LATEST_BATCH'
      ? 'Latest_Batch'
      : (modeDownload === 'UPDATED' ? 'Updated_Only' : 'Full');

    const blob = new Blob([csvContent.join("\n")], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", `Data_Stok_${branch}_${suffix}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    let resetDone = false;
    if (modeDownload === 'LATEST_BATCH' || modeDownload === 'UPDATED') {
      const confirmReset = await Swal.fire({
        icon: 'success',
        title: 'Berhasil Diunduh!',
        html: `Total SKU/Baris: <b>${rowsToProcess.length}</b> baris.<br><br>Bersihkan flag <code>IS_UPDATED</code> untuk baris yang baru diunduh agar tidak ikut lagi di export berikutnya?`,
        showCancelButton: true,
        background: '#1a1d23',
        color: '#fff',
        confirmButtonColor: '#059669',
        cancelButtonColor: '#374151',
        confirmButtonText: 'Ya, Bersihkan Flag',
        cancelButtonText: 'Biarkan'
      });

      if (confirmReset.isConfirmed) {
        Swal.fire({
          title: 'Membersihkan Flag...',
          background: '#1a1d23',
          color: '#fff',
          allowOutsideClick: false,
          didOpen: () => { Swal.showLoading(); }
        });
        await clearGMUpdatedFlagsForRows(branch, rowsToProcess);
        if (modeDownload === 'LATEST_BATCH') {
          setLastGMBatch(branch, '');
        }
        resetDone = true;
        Swal.close();
      }
    } else {
      await Swal.fire({
        icon: 'success',
        title: 'Berhasil Diunduh!',
        text: `File CSV berhasil disimpan.\nTotal SKU/Baris yang diunduh: ${rowsToProcess.length} baris (Kolom keterangan update disembunyikan).`,
        background: '#1a1d23',
        color: '#fff',
        confirmButtonColor: '#059669'
      });
    }

    const branchSelectEl = document.getElementById('branchSelect');
    if (branchSelectEl && branchSelectEl.value === branch && resetDone) {
      await loadGMData();
    }

  } catch (err) {
    console.error("Error Download CSV:", err);
    Swal.fire({
      icon: 'error',
      title: 'Gagal Mengunduh',
      text: err.message,
      background: '#1a1d23',
      color: '#fff'
    });
  }
}

function sortTable(colIndex) {
  const tbody = document.getElementById('gmTableBody');
  if (!tbody) return;
  const rows = Array.from(tbody.getElementsByTagName('tr'));

  if (rows.length === 0 || rows[0].querySelector('.italic')) return;

  if (gmSortDirection[colIndex] === undefined) {
    gmSortDirection[colIndex] = true;
  } else {
    gmSortDirection[colIndex] = !gmSortDirection[colIndex];
  }

  const ascending = gmSortDirection[colIndex];

  rows.sort((rowA, rowB) => {
    const cellA = rowA.getElementsByTagName('td')[colIndex];
    const cellB = rowB.getElementsByTagName('td')[colIndex];

    if (!cellA || !cellB) return 0;

    const valA = cellA.textContent.trim();
    const valB = cellB.textContent.trim();

    const numA = Number(valA.replace(/[^0-9.-]+/g, ""));
    const numB = Number(valB.replace(/[^0-9.-]+/g, ""));

    const isNumeric = !isNaN(numA) && !isNaN(numB) && valA !== "" && valB !== "";

    if (isNumeric) {
      return ascending ? numA - numB : numB - numA;
    } else {
      return ascending
        ? valA.localeCompare(valB, 'id', { numeric: true })
        : valB.localeCompare(valA, 'id', { numeric: true });
    }
  });

  tbody.innerHTML = "";
  rows.forEach(row => tbody.appendChild(row));

  updateStatistics();
}
// =========================================================================
// MODUL ANALISA PEMBELIAN (CABANG & SUPPLIER) - SUPABASE (TABEL: Data_Beli)
// Acuan rentang tanggal: kolom "tglinvbeli"
// =========================================================================

let currentSuppLimit = 10; // Default Top 10
let masterSupplierRows = []; // Menyimpan data hasil fetch untuk filter lokal
let currentSuppTotals = null; // Menyimpan total global

function normalizeSuppLimit(limit) {
  if (limit === undefined || limit === null || limit === '') return 10;
  const str = String(limit).trim().toUpperCase();
  return str === 'ALL' ? 'ALL' : (Number(str) || 10);
}

function normalizeDateYMD(val) {
  if (!val) return '';
  return String(val).trim().slice(0, 10);
}

// Helper: Ambil seluruh data dari Data_Beli berdasarkan rentang "tglinvbeli"
async function fetchAllDataBeliByRange(startDate, endDate) {
  const startClean = normalizeDateYMD(startDate);
  const endClean = normalizeDateYMD(endDate);
  const pageSize = 1000;
  let from = 0;
  let allRows = [];

  while (true) {
    const { data, error } = await dbClient
      .from('Data_Beli')
      .select('invbeli, ID_Cabang, kodesupp, namasupp, nombeli, tglinvbeli, tgljt')
      .gte('tglinvbeli', startClean)
      .lte('tglinvbeli', endClean)
      .order('tglinvbeli', { ascending: true })
      .order('invbeli', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) throw error;
    if (!data || data.length === 0) break;

    allRows = allRows.concat(data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return allRows;
}

// =========================================================================
// 1. ANALISA PERBANDINGAN PEMBELIAN PER CABANG (SUPABASE)
// =========================================================================
async function runBranchPurchaseAnalysis() {
  const baseStart = normalizeDateYMD(document.getElementById('branchBaseStart')?.value);
  const baseEnd = normalizeDateYMD(document.getElementById('branchBaseEnd')?.value);
  const compStart = normalizeDateYMD(document.getElementById('branchCompStart')?.value);
  const compEnd = normalizeDateYMD(document.getElementById('branchCompEnd')?.value);

  const tbody = document.getElementById('branchResult');
  const tfoot = document.getElementById('branchFooter');

  if (!baseStart || !baseEnd) {
    if (typeof Swal !== 'undefined') {
      Swal.fire({ icon: 'warning', title: 'Perhatian', text: 'Rentang Pembelian Baru (A) wajib diisi lengkap!' });
    } else {
      alert('Rentang Pembelian Baru (A) wajib diisi lengkap!');
    }
    return;
  }

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-cyan-400 animate-pulse">Memuat data pembelian cabang dari Supabase...</td></tr>`;
  }
  if (tfoot) tfoot.innerHTML = '';

  try {
    const hasComp = Boolean(compStart && compEnd);
    const [baseRecords, compRecords] = await Promise.all([
      fetchAllDataBeliByRange(baseStart, baseEnd),
      hasComp ? fetchAllDataBeliByRange(compStart, compEnd) : Promise.resolve([])
    ]);

    const branchMap = {};

    baseRecords.forEach(row => {
      const branch = String(row.ID_Cabang || 'LAINNYA').trim().toUpperCase();
      if (!branchMap[branch]) branchMap[branch] = { branch, valBase: 0, valComp: 0 };
      branchMap[branch].valBase += Number(row.nombeli || 0);
    });

    compRecords.forEach(row => {
      const branch = String(row.ID_Cabang || 'LAINNYA').trim().toUpperCase();
      if (!branchMap[branch]) branchMap[branch] = { branch, valBase: 0, valComp: 0 };
      branchMap[branch].valComp += Number(row.nombeli || 0);
    });

    const rows = Object.values(branchMap).sort((a, b) => b.valBase - a.valBase);

    if (!tbody || !tfoot) return;

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-white/40 italic">Tidak ada data pembelian pada rentang tanggal tersebut.</td></tr>`;
      return;
    }

    tbody.innerHTML = '';
    let totalBase = 0;
    let totalComp = 0;

    rows.forEach(r => {
      totalBase += r.valBase;
      totalComp += r.valComp;

      const gap = r.valBase - r.valComp;
      const growth = r.valComp > 0 ? (gap / r.valComp) * 100 : (r.valBase > 0 ? 100 : 0);

      const growthColor = growth >= 0 ? 'text-emerald-400' : 'text-rose-400';
      const growthSign = growth >= 0 ? '+' : '';

      const tr = document.createElement('tr');
      tr.className = "hover:bg-white/5 transition-colors";
      tr.innerHTML = `
        <td class="p-3 sticky left-0 bg-[#1a1d23] font-bold text-white">${r.branch}</td>
        <td class="p-3 text-center font-semibold text-cyan-400">Rp ${Math.round(r.valBase).toLocaleString('id-ID')}</td>
        <td class="p-3 text-center text-gray-300">Rp ${Math.round(r.valComp).toLocaleString('id-ID')}</td>
        <td class="p-3 text-center">
          <span class="font-bold text-white">Rp ${Math.round(gap).toLocaleString('id-ID')}</span> 
          <span class="ml-1 text-[9px] ${growthColor}">(${growthSign}${growth.toFixed(1)}%)</span>
        </td>
      `;
      tbody.appendChild(tr);
    });

    const totalGap = totalBase - totalComp;
    const totalGrowth = totalComp > 0 ? (totalGap / totalComp) * 100 : (totalBase > 0 ? 100 : 0);
    const totGrowthColor = totalGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400';
    const totGrowthSign = totalGrowth >= 0 ? '+' : '';

    tfoot.innerHTML = `
      <tr class="font-black uppercase text-white bg-[#161920]">
        <td class="p-3 sticky left-0 bg-[#161920] w-24">TOTAL</td>
        <td class="p-3 text-center text-cyan-400">Rp ${Math.round(totalBase).toLocaleString('id-ID')}</td>
        <td class="p-3 text-center text-gray-300">Rp ${Math.round(totalComp).toLocaleString('id-ID')}</td>
        <td class="p-3 text-center">
          <span>Rp ${Math.round(totalGap).toLocaleString('id-ID')}</span> 
          <span class="ml-1 text-[9px] ${totGrowthColor}">(${totGrowthSign}${totalGrowth.toFixed(1)}%)</span>
        </td>
      </tr>
    `;
  } catch (err) {
    console.error("Gagal memuat analisa cabang:", err);
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-red-400">Terjadi kesalahan sistem: ${err.message}</td></tr>`;
    }
  }
}

// =========================================================================
// 2. ANALISA PERBANDINGAN PEMBELIAN PER SUPPLIER (SUPABASE)
// =========================================================================
function setSuppLimit(limit) {
  currentSuppLimit = normalizeSuppLimit(limit);

  ['10', '25', '50', 'ALL'].forEach(l => {
    const btn = document.getElementById('suppBtn' + (l === 'ALL' ? 'All' : l));
    if (btn) {
      if (String(currentSuppLimit) === l) {
        btn.classList.add('active');
        btn.classList.remove('inactive');
      } else {
        btn.classList.remove('active');
        btn.classList.add('inactive');
      }
    }
  });

  const baseStart = normalizeDateYMD(document.getElementById('suppBaseStart')?.value);
  const baseEnd = normalizeDateYMD(document.getElementById('suppBaseEnd')?.value);
  if (baseStart && baseEnd) {
    runSupplierAnalysis();
  }
}

function clearSupplierAnalysis() {
  const baseStart = document.getElementById('suppBaseStart');
  const baseEnd = document.getElementById('suppBaseEnd');
  const compStart = document.getElementById('suppCompStart');
  const compEnd = document.getElementById('suppCompEnd');
  const searchInput = document.getElementById('suppSearchKey');

  if (baseStart) baseStart.value = '';
  if (baseEnd) baseEnd.value = '';
  if (compStart) compStart.value = '';
  if (compEnd) compEnd.value = '';
  if (searchInput) searchInput.value = '';

  masterSupplierRows = [];
  currentSuppTotals = null;

  const tbody = document.getElementById('suppResult');
  const tfoot = document.getElementById('suppFooter');
  if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-white/40 italic">Silakan tentukan rentang tanggal lalu klik Hitung Supplier.</td></tr>`;
  if (tfoot) tfoot.innerHTML = '';
}

async function runSupplierAnalysis() {
  const baseStart = normalizeDateYMD(document.getElementById('suppBaseStart')?.value);
  const baseEnd = normalizeDateYMD(document.getElementById('suppBaseEnd')?.value);
  const compStart = normalizeDateYMD(document.getElementById('suppCompStart')?.value);
  const compEnd = normalizeDateYMD(document.getElementById('suppCompEnd')?.value);

  if (!baseStart || !baseEnd) {
    if (typeof Swal !== 'undefined') {
      Swal.fire({ icon: 'warning', title: 'Perhatian', text: 'Rentang Pembelian Baru (A) wajib diisi lengkap!' });
    } else {
      alert('Rentang Pembelian Baru (A) wajib diisi lengkap!');
    }
    return;
  }

  const tbody = document.getElementById('suppResult');
  const tfoot = document.getElementById('suppFooter');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-cyan-400 animate-pulse">Memuat data akumulasi supplier dari Supabase...</td></tr>`;
  }
  if (tfoot) tfoot.innerHTML = '';

  try {
    const hasComp = Boolean(compStart && compEnd);
    const [baseRecords, compRecords] = await Promise.all([
      fetchAllDataBeliByRange(baseStart, baseEnd),
      hasComp ? fetchAllDataBeliByRange(compStart, compEnd) : Promise.resolve([])
    ]);

    const suppMap = {};
    let grandBase = 0;
    let grandComp = 0;

    baseRecords.forEach(row => {
      const code = String(row.kodesupp || '-').trim().toUpperCase();
      const name = String(row.namasupp || 'Tanpa Nama').trim();
      const val = Number(row.nombeli || 0);

      grandBase += val;

      if (!suppMap[code]) {
        suppMap[code] = { code, name, baseVal: 0, compVal: 0 };
      } else if ((!suppMap[code].name || suppMap[code].name === 'Tanpa Nama') && name) {
        suppMap[code].name = name;
      }
      suppMap[code].baseVal += val;
    });

    compRecords.forEach(row => {
      const code = String(row.kodesupp || '-').trim().toUpperCase();
      const name = String(row.namasupp || 'Tanpa Nama').trim();
      const val = Number(row.nombeli || 0);

      grandComp += val;

      if (!suppMap[code]) {
        suppMap[code] = { code, name, baseVal: 0, compVal: 0 };
      } else if ((!suppMap[code].name || suppMap[code].name === 'Tanpa Nama') && name) {
        suppMap[code].name = name;
      }
      suppMap[code].compVal += val;
    });

    let sortedRows = Object.values(suppMap)
      .sort((a, b) => b.baseVal - a.baseVal)
      .map(item => {
        const diff = item.baseVal - item.compVal;
        const pct = item.compVal > 0 ? (diff / item.compVal) * 100 : (item.baseVal > 0 ? 100 : 0);
        return {
          ...item,
          diff,
          pct
        };
      });

    if (currentSuppLimit !== 'ALL') {
      sortedRows = sortedRows.slice(0, Number(currentSuppLimit) || 10);
    }

    const grandGrowthVal = grandBase - grandComp;
    const grandGrowthPct = grandComp > 0 ? (grandGrowthVal / grandComp) * 100 : (grandBase > 0 ? 100 : 0);

    masterSupplierRows = sortedRows;
    currentSuppTotals = {
      base: grandBase,
      comp: grandComp,
      growthVal: grandGrowthVal,
      growthPct: grandGrowthPct
    };

    filterSupplierTableLocally();

  } catch (err) {
    console.error("Gagal memuat analisa supplier:", err);
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-red-400">Terjadi kesalahan sistem: ${err.message}</td></tr>`;
    }
  }
}

function filterSupplierTableLocally() {
  const keyword = (document.getElementById('suppSearchKey')?.value || '').toLowerCase().trim();

  if (!masterSupplierRows || masterSupplierRows.length === 0) {
    const tbody = document.getElementById('suppResult');
    if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-white/40 italic">Tidak ada data untuk ditampilkan.</td></tr>`;
    return;
  }

  const filtered = masterSupplierRows.filter(r => {
    const code = String(r.code || "").toLowerCase();
    const name = String(r.name || "").toLowerCase();
    return code.includes(keyword) || name.includes(keyword);
  });

  renderSupplierAnalysisTable(filtered, currentSuppTotals);
}

function renderSupplierAnalysisTable(rows, totals) {
  const tbody = document.getElementById('suppResult');
  const tfoot = document.getElementById('suppFooter');

  if (!tbody || !tfoot) return;

  if (!rows || rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-white/40 italic">Supplier tidak ditemukan dalam hasil filter.</td></tr>`;
    tfoot.innerHTML = '';
    return;
  }

  let html = '';
  rows.forEach((r, index) => {
    const badgeColor = r.diff >= 0 ? 'text-green-400' : 'text-red-400';
    const bgRow = index % 2 === 0 ? 'bg-transparent' : 'bg-white/[0.01]';

    html += `
      <tr class="${bgRow} hover:bg-white/5 transition">
        <td class="p-3 sticky left-0 bg-[#161920] z-10 font-medium text-white text-left">
          <div class="text-[9px] text-cyan-400 font-bold">${r.code || '-'}</div>
          <div class="truncate max-w-[200px]" title="${r.name}">${r.name || 'Tanpa Nama'}</div>
        </td>
        <td class="p-3 text-center font-semibold text-white">
          Rp ${Math.round(Number(r.baseVal)).toLocaleString('id-ID')}
        </td>
        <td class="p-3 text-center text-white/70">
          Rp ${Math.round(Number(r.compVal)).toLocaleString('id-ID')}
        </td>
        <td class="p-3 text-center">
          <div class="font-bold ${badgeColor}">Rp ${Math.round(Number(r.diff)).toLocaleString('id-ID')}</div>
          <div class="text-[9px] ${badgeColor}">${Number(r.pct).toFixed(2)}%</div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;

  const grandBadge = totals && totals.growthVal >= 0 ? 'text-green-400' : 'text-red-400';
  const baseTotal = totals ? totals.base : 0;
  const compTotal = totals ? totals.comp : 0;
  const growthVal = totals ? totals.growthVal : 0;
  const growthPct = totals ? totals.growthPct : 0;

  tfoot.innerHTML = `
    <tr class="font-black uppercase bg-[#1a1d23] text-white border-t border-[#343b47]">
      <td class="p-3 sticky left-0 bg-[#1a1d23] z-10 text-left">TOTAL AKUMULASI</td>
      <td class="p-3 text-center text-cyan-300">Rp ${Math.round(Number(baseTotal)).toLocaleString('id-ID')}</td>
      <td class="p-3 text-center text-white/80">Rp ${Math.round(Number(compTotal)).toLocaleString('id-ID')}</td>
      <td class="p-3 text-center">
        <div class="${grandBadge}">Rp ${Math.round(Number(growthVal)).toLocaleString('id-ID')}</div>
        <div class="text-[9px] ${grandBadge}">${Number(growthPct).toFixed(2)}%</div>
      </td>
    </tr>
  `;
}
let rawLogistikAnalysis = { po: [], beli: [], pos: [] };
let currentLogAnalysisSortField = 'supplier';
let currentLogAnalysisSortAsc = true;

function getActiveLogistikYear() {
  if (typeof window.tahunAktif !== 'undefined' && String(window.tahunAktif).trim() !== '') {
    return String(window.tahunAktif).trim().slice(0, 4);
  }
  return String(new Date().getFullYear());
}

function isCurrentYearDateYYYYMMDD(dateVal, targetYear = getActiveLogistikYear()) {
  if (dateVal === undefined || dateVal === null) return false;
  const s = String(dateVal).trim();
  // Format diharapkan YYYY-MM-DD (atau timestamp ISO yang diawali YYYY-MM-)
  return /^\d{4}-\d{2}-\d{2}/.test(s) && s.startsWith(`${targetYear}-`);
}

function pickNumber(row, keys = []) {
  for (const k of keys) {
    if (row && row[k] !== undefined && row[k] !== null && row[k] !== '') {
      const cleaned = typeof row[k] === 'string'
        ? Number(String(row[k]).replace(/[^0-9.-]/g, ''))
        : Number(row[k]);
      if (!Number.isNaN(cleaned)) return cleaned;
    }
  }
  return 0;
}

// Helper tarik semua baris dari tabel Supabase tanpa terpotong limit default 1000
async function fetchAllSupabaseTable(tableName) {
  let allRows = [];
  let from = 0;
  const step = 1000;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await dbClient
      .from(tableName)
      .select('*')
      .range(from, from + step - 1);

    if (error) throw error;

    if (Array.isArray(data) && data.length > 0) {
      allRows = allRows.concat(data);
      if (data.length < step) {
        hasMore = false;
      } else {
        from += step;
      }
    } else {
      hasMore = false;
    }
  }

  return allRows;
}

// Panggil fungsi ini saat menu/tab Logistik Analysis dibuka
async function loadLogistikAnalysisModule() {
  const activeYear = getActiveLogistikYear();
  const tbody = document.getElementById('logistikAnalysisTableBody');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center p-6 text-cyan-400 italic">Mengambil data dari Supabase (Tahun ${activeYear})...</td></tr>`;
  }

  try {
    // 1. Ambil seluruh isi tabel datapos dari Supabase
    const posRows = await fetchAllSupabaseTable('datapos');

    // 2. Ambil Data_PO dan Data_Beli dari Supabase (opsional/aman jika tabel tersedia)
    let poRows = [];
    let beliRows = [];

    try {
      poRows = await fetchAllSupabaseTable('Data_PO');
    } catch (e) {
      console.warn('Tabel Data_PO tidak dimuat / tidak ditemukan:', e.message);
    }

    try {
      beliRows = await fetchAllSupabaseTable('Data_Beli');
    } catch (e) {
      console.warn('Tabel Data_Beli tidak dimuat / tidak ditemukan:', e.message);
    }

    // 3. Filter Data_PO berdasarkan tglpo tahun berjalan (YYYY-MM-DD)
    const filteredPoRows = (poRows || []).filter(r => isCurrentYearDateYYYYMMDD(r.tglpo, activeYear));

    // 4. Filter Data_Beli berdasarkan tglinvbeli tahun berjalan (YYYY-MM-DD)
    const filteredBeliRows = (beliRows || []).filter(r => isCurrentYearDateYYYYMMDD(r.tglinvbeli, activeYear));

    if (posRows.length > 0) console.log('Sample row datapos:', posRows[0]);
    if (filteredPoRows.length > 0) console.log(`Sample row Data_PO (${activeYear}):`, filteredPoRows[0]);
    if (filteredBeliRows.length > 0) console.log(`Sample row Data_Beli (${activeYear}):`, filteredBeliRows[0]);

    rawLogistikAnalysis = {
      po: filteredPoRows.map(r => ({
        supplier: r.namalog || r.supplier || r.nama_supp || '',
        tglpo: r.tglpo || '',
        nilai: pickNumber(r, ['nompo', 'total_po', 'nilai', 'nominal', 'jumlah'])
      })),
      beli: filteredBeliRows.map(r => ({
        supplier: r.namalog || r.supplier || r.nama_supp || '',
        tglinvbeli: r.tglinvbeli || '',
        totalBeli: pickNumber(r, ['nombeli', 'total_beli', 'nilaibeli', 'nominal', 'jumlah'])
      })),
      pos: (posRows || []).map(r => ({
        supplier: r.namalog || '',
        qty: pickNumber(r, ['Qty', 'qty']),
        posC: pickNumber(r, ['nilaibeli', 'nilai_beli', 'beli']),
        posD: pickNumber(r, ['nilaipos', 'nilai_pos', 'pos'])
      }))
    };

    window.rawLogistikAnalysis = rawLogistikAnalysis;
    renderLogistikAnalysisTable();

  } catch (err) {
    console.error('Gagal memuat datapos dari Supabase:', err);
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center p-6 text-rose-400 italic">Gagal memuat data: ${err.message || 'Unknown error'}</td></tr>`;
    }
  }
}

// Fungsi Sorting saat Header Tabel diklik
function sortLogistikAnalysisTable(field) {
  if (currentLogAnalysisSortField === field) {
    currentLogAnalysisSortAsc = !currentLogAnalysisSortAsc;
  } else {
    currentLogAnalysisSortField = field;
    currentLogAnalysisSortAsc = true;
  }
  renderLogistikAnalysisTable();
}

function renderLogistikAnalysisTable() {
  const keyword = document.getElementById('logAnalysisSearch')
    ? document.getElementById('logAnalysisSearch').value.toLowerCase().trim()
    : '';
  const tbody = document.getElementById('logistikAnalysisTableBody');
  if (!tbody) return;

  // Kunci acuan karakter persis berdasarkan namalog (tanpa substring/mengandung)
  const exactNamalogKey = (name) => {
    if (name === undefined || name === null) return '';
    return String(name).replace(/\s+/g, ' ').trim().toLowerCase();
  };

  const formatNamalogLabel = (name) => {
    return String(name ?? '').replace(/\s+/g, ' ').trim();
  };

  let supplierMap = {};

  const ensureSupplierByNamalog = (rawNamalog) => {
    const cleanName = formatNamalogLabel(rawNamalog);
    const key = exactNamalogKey(cleanName);
    if (!key) return null;

    if (!supplierMap[key]) {
      supplierMap[key] = {
        supplier: cleanName,
        totalPO: 0,
        totalBeli: 0,      // Akumulasi Data_Beli -> nombeli (tahun berjalan)
        totalQtyPOS: 0,    // datapos -> Qty
        totalPOS_Beli: 0,  // datapos -> nilaibeli
        totalPOS_Jual: 0   // datapos -> nilaipos
      };
    }
    return supplierMap[key];
  };

  // 1. Acuan namalog dari `datapos` -> hitung Qty, nilaibeli, nilaipos
  (rawLogistikAnalysis.pos || []).forEach(item => {
    const entry = ensureSupplierByNamalog(item.supplier);
    if (!entry) return;
    entry.totalQtyPOS += pickNumber(item, ['qty', 'Qty']);
    entry.totalPOS_Beli += pickNumber(item, ['posC', 'nilaibeli']);
    entry.totalPOS_Jual += pickNumber(item, ['posD', 'nilaipos']);
  });

  // 2. Acuan namalog dari `Data_Beli` -> akumulasi nombeli (tahun berjalan)
  (rawLogistikAnalysis.beli || []).forEach(item => {
    const entry = ensureSupplierByNamalog(item.supplier);
    if (!entry) return;
    entry.totalBeli += pickNumber(item, ['totalBeli', 'nombeli', 'total_beli', 'nilaibeli']);
  });

  // 3. Acuan namalog dari `Data_PO` -> akumulasi nompo (tahun berjalan)
  (rawLogistikAnalysis.po || []).forEach(item => {
    const entry = ensureSupplierByNamalog(item.supplier);
    if (!entry) return;
    entry.totalPO += pickNumber(item, ['nilai', 'nompo', 'total_po']);
  });

  // 4. Hitung Rasio & Margin per namalog:
  // Rasio = (datapos.nilaibeli / akumulasi Data_Beli.nombeli) * 100%
  // Margin = ((datapos.nilaipos - datapos.nilaibeli) / datapos.nilaipos) * 100%
  let rowsArray = Object.values(supplierMap).map(r => {
    const ratioPenjualan = r.totalBeli > 0
      ? (r.totalPOS_Beli / r.totalBeli) * 100
      : 0;

    const estimasiMargin = r.totalPOS_Jual > 0
      ? ((r.totalPOS_Jual - r.totalPOS_Beli) / r.totalPOS_Jual) * 100
      : 0;

    return {
      ...r,
      ratioPenjualan,
      estimasiMargin
    };
  });

  // Filter Pencarian
  if (keyword) {
    rowsArray = rowsArray.filter(r => exactNamalogKey(r.supplier).includes(keyword));
  }

  // Sorting Header
  rowsArray.sort((a, b) => {
    let valA, valB;
    if (currentLogAnalysisSortField === 'supplier') {
      valA = a.supplier.toLowerCase();
      valB = b.supplier.toLowerCase();
      return currentLogAnalysisSortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    } else {
      if (currentLogAnalysisSortField === 'totalPO') { valA = a.totalPO; valB = b.totalPO; }
      else if (currentLogAnalysisSortField === 'totalBeli') { valA = a.totalBeli; valB = b.totalBeli; }
      else if (currentLogAnalysisSortField === 'totalPOS') { valA = a.totalPOS_Jual; valB = b.totalPOS_Jual; }
      else if (currentLogAnalysisSortField === 'ratio') { valA = a.ratioPenjualan; valB = b.ratioPenjualan; }
      else if (currentLogAnalysisSortField === 'margin') { valA = a.estimasiMargin; valB = b.estimasiMargin; }
      else { valA = 0; valB = 0; }
      return currentLogAnalysisSortAsc ? valA - valB : valB - valA;
    }
  });

  if (rowsArray.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center p-6 text-gray-500 italic">Tidak ada data supplier yang ditemukan</td></tr>';
    return;
  }

  let html = '';
  rowsArray.forEach((r, index) => {
    const marginColor = r.estimasiMargin >= 0 ? 'text-emerald-400' : 'text-rose-400';

    const fmtPosBeli = typeof fmt === 'function' ? fmt(r.totalPOS_Beli) : r.totalPOS_Beli.toLocaleString('id-ID');
    const fmtPosJual = typeof fmt === 'function' ? fmt(r.totalPOS_Jual) : r.totalPOS_Jual.toLocaleString('id-ID');

    html += `
      <tr class="border-b border-white/5 hover:bg-white/5 transition group cursor-pointer" data-pos-c="Rp ${fmtPosBeli}" data-pos-d="Rp ${fmtPosJual}" data-pos-qty="${r.totalQtyPOS.toLocaleString('id-ID')}">
        <td class="py-2 px-2 text-center text-white/60 font-mono text-xs w-10">${index + 1}</td>
        <td class="py-2 px-3 font-bold text-white max-w-[120px] truncate shadow-[2px_0_5px_rgba(0,0,0,0.3)]" title="${r.supplier}">
          ${r.supplier}
        </td>
        <td class="py-2 px-3 text-right font-mono text-cyan-300">Rp ${typeof fmt === 'function' ? fmt(r.totalPO) : r.totalPO.toLocaleString('id-ID')}</td>
        <td class="py-2 px-3 text-right font-mono text-amber-300">Rp ${typeof fmt === 'function' ? fmt(r.totalBeli) : r.totalBeli.toLocaleString('id-ID')}</td>
        <td class="py-2 px-3 text-right font-mono text-purple-300">Rp ${fmtPosJual}</td>
        <td class="py-2 px-3 text-right font-bold font-mono">
          <span class="text-cyan-300">${r.ratioPenjualan.toFixed(1)}%</span> 
          <span class="text-white/40 mx-1">|</span> 
          <span class="${marginColor}">${r.estimasiMargin.toFixed(1)}%</span>
        </td>
      </tr>`;
  });

  tbody.innerHTML = html;
}

// --- FITUR DETAIL SUPPLIER (COMPACT VERSION) ---
function showRowDetail(trElement) {
  const tds = trElement.querySelectorAll('td');
  if (tds.length < 6) return;

  const no = tds[0].innerText.trim();
  const supplier = tds[1].getAttribute('title') || tds[1].innerText.trim() || '-';
  const totalPO = tds[2].innerText.trim();
  const totalBeli = tds[3].innerText.trim();
  const totalPosD = tds[4].innerText.trim();
  const totalPosC = trElement.getAttribute('data-pos-c') || '-';
  const totalPosQty = trElement.getAttribute('data-pos-qty') || '0';
  const rasioMargin = tds[5].innerText.trim();

  let detailHtml = `
    <div style="text-align: left; font-size: 11px; line-height: 1.3;">
      <div style="background: rgba(255,255,255,0.05); padding: 6px 8px; border-radius: 4px; margin-bottom: 6px;">
        <span style="color: #94a3b8; font-size: 10px;">Supplier [${no}]:</span><br>
        <strong style="color: #38bdf8; font-size: 12px; word-break: break-all;">${supplier}</strong>
      </div>
      <table style="width: 100%; font-size: 11px; border-collapse: collapse;">
        <tr>
          <td style="padding: 3px 0; color: #94a3b8; border: none !important;">Total PO</td>
          <td style="padding: 3px 0; text-align: right; font-family: monospace; color: #fff; border: none !important;">${totalPO}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #94a3b8; border: none !important;">Total Beli</td>
          <td style="padding: 3px 0; text-align: right; font-family: monospace; color: #fff; border: none !important;">${totalBeli}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #94a3b8; border: none !important;">Qty POS</td>
          <td style="padding: 3px 0; text-align: right; font-family: monospace; color: #cbd5e1; border: none !important;">${totalPosQty}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #94a3b8; border: none !important;">Nilai Beli POS (C)</td>
          <td style="padding: 3px 0; text-align: right; font-family: monospace; color: #c084fc; border: none !important;">${totalPosC}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #94a3b8; border: none !important;">Nilai POS (D)</td>
          <td style="padding: 3px 0; text-align: right; font-family: monospace; color: #c084fc; border: none !important;">${totalPosD}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0; color: #94a3b8; border: none !important;">Rasio & Margin</td>
          <td style="padding: 3px 0; text-align: right; font-family: monospace; color: #fff; border: none !important;">${rasioMargin}</td>
        </tr>
      </table>
    </div>
  `;

  Swal.fire({
    title: '<span style="font-size: 13px;">Detail Supplier</span>',
    html: detailHtml,
    background: '#1e252e',
    color: '#fff',
    confirmButtonText: 'Tutup',
    confirmButtonColor: '#38bdf8',
    width: '280px',
    padding: '10px'
  });
}

document.getElementById('logistikAnalysisTableBody')?.addEventListener('click', function(e) {
  const tr = e.target.closest('tr');
  if (tr && !tr.querySelector('td[colspan]')) {
    showRowDetail(tr);
  }
});

// ==========================================
// IMPORT EXCEL KE SUPABASE TABEL `datapos` (BERSIHKAN LAMA & REPLACE BARU)
// ==========================================
let selectedFilePos = null;

function handleFileSelectPos(input) {
  if (input.files && input.files[0]) {
    selectedFilePos = input.files[0];
    const displayEl = document.getElementById('fileNameDisplayPos');
    if (displayEl) displayEl.innerText = selectedFilePos.name;
  }
}

function resetImportFilePos() {
  selectedFilePos = null;
  const fileEl = document.getElementById('fileImportPos');
  const displayEl = document.getElementById('fileNameDisplayPos');
  if (fileEl) fileEl.value = '';
  if (displayEl) displayEl.innerText = 'Klik untuk pilih file Excel (Kolom A-D)';
}

function closeImportPos() {
  document.getElementById('modalImportPos')?.classList.add('hidden');
  resetImportFilePos();
}

function openImportPos() {
  document.getElementById('modalImportPos')?.classList.remove('hidden');
}

function prosesImportPos() {
  const fileInput = document.getElementById('fileImportPos');
  if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'File Belum Dipilih',
      text: 'Silakan pilih file Excel terlebih dahulu!',
      confirmButtonColor: '#3085d6',
      background: '#1e252e',
      color: '#fff'
    });
    return;
  }

  Swal.fire({
    title: 'Sedang Memproses...',
    text: 'Harap tunggu, sistem sedang membersihkan data lama dan mengganti dengan data POS terbaru.',
    allowOutsideClick: false,
    background: '#1e252e',
    color: '#fff',
    didOpen: () => { Swal.showLoading(); }
  });

  const file = fileInput.files[0];
  const reader = new FileReader();

  reader.onload = async function(e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1 });

      // Agregasi baris Excel berdasarkan namalog agar tidak ada duplikat dalam file import
      const aggregatedMap = {};
      rows.slice(1).forEach(row => {
        const rawSupp = row[0] ? String(row[0]).replace(/\s+/g, ' ').trim() : '';
        if (!rawSupp) return;

        const key = rawSupp.toLowerCase();
        const qtyVal = Number(row[1]) || 0;
        const beliVal = Number(row[2]) || 0;
        const posVal = Number(row[3]) || 0;

        if (!aggregatedMap[key]) {
          aggregatedMap[key] = {
            namalog: rawSupp,
            Qty: 0,
            nilaibeli: 0,
            nilaipos: 0
          };
        }
        aggregatedMap[key].Qty += qtyVal;
        aggregatedMap[key].nilaibeli += beliVal;
        aggregatedMap[key].nilaipos += posVal;
      });

      const payloadRows = Object.values(aggregatedMap);

      if (payloadRows.length === 0) {
        throw new Error('Tidak ada baris data supplier yang valid di file Excel.');
      }

      // 1. Bersihkan seluruh data lama di tabel `datapos` sebelum insert baru
      const { error: delAllErr } = await dbClient
        .from('datapos')
        .delete()
        .not('namalog', 'is', null);

      if (delAllErr) throw delAllErr;

      // 2. Insert seluruh data baru per chunk
      const chunkSize = 200;
      for (let i = 0; i < payloadRows.length; i += chunkSize) {
        const insertChunk = payloadRows.slice(i, i + chunkSize);
        const { error: insErr } = await dbClient
          .from('datapos')
          .insert(insertChunk);

        if (insErr) throw insErr;
      }

      closeImportPos();

      Swal.fire({
        icon: 'success',
        title: 'Import Berhasil',
        html: `<div class="text-left text-sm">Data lama <code>datapos</code> berhasil dibersihkan dan diganti dengan <b>${payloadRows.length}</b> supplier baru (tanpa akumulasi/duplikat).</div>`,
        background: '#1e252e',
        color: '#fff',
        confirmButtonColor: '#10b981',
        timer: 4000
      });

      await loadLogistikAnalysisModule();

    } catch (err) {
      console.error('Gagal Import POS ke Supabase:', err);
      Swal.fire({
        icon: 'error',
        title: 'Import Gagal',
        text: err.message,
        background: '#1e252e',
        color: '#fff'
      });
    }
  };

  reader.readAsArrayBuffer(file);
}

// ==========================================
// EXPORT PDF / CETAK (HEADER DINAMIS PROFIL & LOGO BASE64)
// ==========================================
async function exportPdfLogistikAnalysis() {
  const elementTable = document.getElementById('tab-logistikAnalysis');
  if (!elementTable) return;

  let printWindow = window.open('', '_blank');
  if (!printWindow) {
    Swal.fire({
      icon: 'warning',
      title: 'Pop-up Diblokir',
      text: 'Izinkan pop-up browser untuk mencetak laporan PDF.',
      background: '#1e252e',
      color: '#fff'
    });
    return;
  }

  let clone = elementTable.cloneNode(true);
  let searchInput = clone.querySelector('#logAnalysisSearch');
  let buttons = clone.querySelectorAll('button');
  if (searchInput) searchInput.remove();
  buttons.forEach(btn => btn.remove());

  // 1. Ambil nama PT/profil secara dinamis dari tabel 'profil' Supabase
  let namaPtDinamis = "PT. RITEL PERKAKAS SOLUSINDO";
  try {
    if (typeof DB_URL !== 'undefined' && typeof DB_KEY !== 'undefined') {
      const profRes = await fetch(`${DB_URL}/rest/v1/profil?select=namaprofil`, {
        headers: {
          "apikey": DB_KEY,
          "Authorization": `Bearer ${DB_KEY}`,
          "Content-Type": "application/json"
        }
      });
      if (profRes.ok) {
        const dataProfil = await profRes.json();
        if (dataProfil && dataProfil.length > 0 && dataProfil[0].namaprofil) {
          namaPtDinamis = dataProfil[0].namaprofil.toString().trim();
        }
      }
    }
  } catch (err) {
    console.warn("Gagal mengambil profil perusahaan dari Supabase:", err);
  }

  // 2. Ambil file logo dari Supabase Storage ('logo/logo.jpg') lalu konversi ke Base64
  let logoBase64 = null;
  try {
    if (typeof dbClient !== 'undefined' && dbClient?.storage) {
      const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
      if (!error && data) {
        logoBase64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(data);
        });
      }
    }
  } catch (e) {
    console.warn("Gagal memuat logo dari Supabase Storage:", e);
  }

  // Fallback logo jika download Storage gagal
  if (!logoBase64) {
    const existingLogoEl = document.querySelector('img[alt*="Logo" i], #appLogo, .brand-logo img');
    if (existingLogoEl && existingLogoEl.src) {
      logoBase64 = existingLogoEl.src;
    }
  }

  const activeYear = typeof getActiveLogistikYear === 'function'
    ? getActiveLogistikYear()
    : String(new Date().getFullYear());

  let titleText = `LOGISTIK ANALYSIS (${activeYear})`;
  let userText = document.getElementById('navUserName')?.innerText?.trim()
    || (typeof namaUser !== 'undefined' ? namaUser : 'Admin');
  let nowText = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${titleText}</title>
        <style>
          @page { size: landscape; margin: 6mm; }
          body { font-family: Arial, sans-serif; color: #000; font-size: 9px; margin: 0; padding: 4px; background: #fff; }
          .header-print-wrapper { display: flex; align-items: center; border-bottom: 4px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
          .header-logo { width: 46px; margin-right: 14px; flex-shrink: 0; }
          .header-text { flex: 1; display: flex; flex-direction: column; justify-content: center; }
          .pt-name { margin: 0 0 2px 0; font-size: 15px; font-weight: 900; text-transform: uppercase; line-height: 1.1; color: #000; }
          .report-title { margin: 0 0 3px 0; font-size: 11px; font-weight: bold; text-transform: uppercase; line-height: 1.1; color: #333; }
          .meta-info { margin: 0; font-size: 11px; font-weight: normal; color: #333; }
          p, span, div, th, td, label { color: #000 !important; font-weight: normal; }
          table { width: 100%; border-collapse: collapse; font-size: 8.5px; margin-top: 4px; }
          thead { display: table-header-group !important; background: #eee !important; }
          th, td { border: 1px solid #000 !important; padding: 4px 6px !important; text-align: left; }
          th { background-color: #eee !important; font-weight: bold; text-transform: uppercase; }
          .text-right { text-align: right; }
          div[class*="max-h-"] { max-height: none !important; overflow: visible !important; }
        </style>
      </head>
      <body>
        <div class="header-print-wrapper">
          ${logoBase64 ? `<div class="header-logo"><img src="${logoBase64}" style="width:100%;"></div>` : ''}
          <div class="header-text">
            <h1 class="pt-name">${namaPtDinamis}</h1>
            <div class="report-title">${titleText}</div>
            <div class="meta-info">Periode: ${activeYear} | User: ${userText} | Dicetak: ${nowText}</div>
          </div>
        </div>
        <div>${clone.innerHTML}</div>
      </body>
    </html>
  `);

  printWindow.document.close();
  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 600);
}

// ==========================================
// EXPORT EXCEL
// ==========================================
function exportExcelLogistikAnalysis() {
  try {
    if (typeof XLSX === 'undefined') {
      Swal.fire({
        icon: 'error',
        title: 'Pustaka Belum Siap',
        text: 'Library SheetJS (XLSX) belum dimuat di halaman ini.',
        background: '#1e252e',
        color: '#fff'
      });
      return;
    }

    let dataRows = [];
    const trs = document.querySelectorAll('#logistikAnalysisTableBody tr');

    if (trs.length > 0) {
      trs.forEach(tr => {
        const tds = tr.querySelectorAll('td');
        if (tds.length >= 6) {
          let parseCleanNum = (text) => {
            let digits = text.replace(/\D/g, '');
            return digits ? parseInt(digits, 10) : 0;
          };

          let fullText = tds[5].innerText.trim();
          let rasioVal = 0;
          let marginVal = 0;

          let matches = fullText.match(/(-?\d+[.,]?\d*)\s*%/g);
          if (matches && matches.length >= 1) {
            rasioVal = parseFloat(matches[0].replace('%', '').replace(',', '.'));
          }
          if (matches && matches.length >= 2) {
            marginVal = parseFloat(matches[1].replace('%', '').replace(',', '.'));
          } else if (tds[6]) {
            let matchMargin = tds[6].innerText.match(/(-?\d+[.,]?\d*)\s*%/);
            if (matchMargin) {
              marginVal = parseFloat(matchMargin[1].replace(',', '.'));
            }
          }

          dataRows.push({
            supplier: tds[1].getAttribute('title') || tds[1].innerText.trim(),
            qty: parseCleanNum(tds[2].innerText),
            nilaiBeli: parseCleanNum(tds[3].innerText),
            nilaiPos: parseCleanNum(tds[4].innerText),
            rasio: rasioVal,
            margin: marginVal
          });
        }
      });
    }

    if (dataRows.length === 0 && window.rawLogistikAnalysis && window.rawLogistikAnalysis.pos) {
      const beliBySupp = {};
      (window.rawLogistikAnalysis.beli || []).forEach(b => {
        const k = String(b.supplier || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!k) return;
        beliBySupp[k] = (beliBySupp[k] || 0) + Number(b.totalBeli || 0);
      });

      window.rawLogistikAnalysis.pos.forEach(r => {
        const k = String(r.supplier || '').replace(/\s+/g, ' ').trim().toLowerCase();
        const totalBeli = beliBySupp[k] || 0;
        const nilaiBeliPos = Number(r.posC || r.nilaiBeli || 0);
        const nilaiPos = Number(r.posD || r.nilaiPos || 0);
        const rasio = totalBeli > 0 ? Number(((nilaiBeliPos / totalBeli) * 100).toFixed(1)) : 0;
        const margin = nilaiPos > 0 ? Number((((nilaiPos - nilaiBeliPos) / nilaiPos) * 100).toFixed(1)) : 0;

        dataRows.push({
          supplier: r.supplier || '-',
          qty: Number(r.qty || 0),
          nilaiBeli: nilaiBeliPos,
          nilaiPos: nilaiPos,
          rasio: rasio,
          margin: margin
        });
      });
    }

    if (dataRows.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Data Kosong',
        text: 'Tidak ada data logistik yang dapat diexport saat ini.',
        background: '#1e252e',
        color: '#fff'
      });
      return;
    }

    const activeYear = getActiveLogistikYear();
    let excelData = [
      ["PT. RITEL PERKAKAS SOLUSINDO"],
      [`LAPORAN LOGISTIK ANALYSIS (TAHUN ${activeYear})`],
      [`Dicetak oleh: ${typeof namaUser !== 'undefined' ? namaUser : 'Admin'} | Tanggal: ${new Date().toLocaleString('id-ID')}`],
      [],
      ["NO", "SUPPLIER", "TOTAL PO", "TOTAL BELI", "TOTAL POS", "RASIO PENJUALAN (%)", "MARGIN (%)"]
    ];

    dataRows.forEach((r, index) => {
      excelData.push([
        index + 1,
        r.supplier,
        r.qty,
        r.nilaiBeli,
        r.nilaiPos,
        r.rasio,
        r.margin
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(excelData);

    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let R = 5; R <= range.e.r; ++R) {
      for (let C = 2; C <= 4; ++C) {
        let cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
        if (ws[cellAddr]) {
          ws[cellAddr].z = '0';
          ws[cellAddr].t = 'n';
        }
      }
      for (let C = 5; C <= 6; ++C) {
        let cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
        if (ws[cellAddr]) {
          ws[cellAddr].z = '0.0';
          ws[cellAddr].t = 'n';
        }
      }
    }

    ws['!cols'] = [
      { wch: 5 },
      { wch: 30 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 20 },
      { wch: 15 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Logistik Analysis");

    XLSX.writeFile(wb, `Logistik_Analysis_${activeYear}_${new Date().toISOString().slice(0, 10)}.xlsx`);

    Swal.fire({
      icon: 'success',
      title: 'Export Berhasil',
      text: 'File Excel berhasil diunduh dengan rasio & margin yang akurat.',
      background: '#1e252e',
      color: '#fff',
      timer: 2000,
      showConfirmButton: false
    });

  } catch (err) {
    console.error("Gagal Export Excel:", err);
    Swal.fire({
      icon: 'error',
      title: 'Terjadi Kesalahan',
      text: 'Gagal membuat file Excel: ' + err.message,
      background: '#1e252e',
      color: '#fff'
    });
  }
}

function pilihMenuExport() {
  Swal.fire({
    title: 'Pilih Format Export',
    text: 'Silakan pilih format file laporan yang ingin diunduh:',
    icon: 'question',
    showDenyButton: true,
    showCancelButton: true,
    confirmButtonText: '<i class="fa fa-file-excel"></i> Export Excel',
    denyButtonText: '<i class="fa fa-file-pdf"></i> Export PDF / Cetak',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#10b981',
    denyButtonColor: '#3b82f6',
    background: '#1e252e',
    color: '#fff'
  }).then((result) => {
    if (result.isConfirmed) {
      exportExcelLogistikAnalysis();
    } else if (result.isDenied) {
      exportPdfLogistikAnalysis();
    }
  });
}

async function syncNamalogLogistik() {
  Swal.fire({
    title: 'Menyinkronkan Namalog...',
    text: 'Mengisi hanya baris kosong pada Data_Beli, Data_PO, dan Data_Bayar...',
    allowOutsideClick: false,
    background: '#1e252e',
    color: '#fff',
    didOpen: () => { Swal.showLoading(); }
  });

  const normText = (val) => String(val ?? '').replace(/\s+/g, ' ').trim();
  const isEmptyNamalog = (val) => {
    const t = normText(val).toUpperCase();
    return t === '' || t === 'EMPTY' || t === 'NULL' || t === '-';
  };

  const getKodeByTable = (row, tableName) => {
    if (!row) return '';
    if (tableName === 'Data_Bayar') {
      return normText(row.kode_supp ?? row.kodesupp ?? row.kode).toUpperCase();
    }
    return normText(row.kodesupp ?? row.kode_supp ?? row.kode).toUpperCase();
  };

  try {
    // Cek sesi auth sekali di awal untuk diagnostik silent 0-row update akibat RLS
    let authUserId = null;
    try {
      const { data: sessData } = await dbClient.auth.getSession();
      authUserId = sessData?.session?.user?.id || null;
    } catch (_) {
      authUserId = null;
    }

    const [beliRows, poRows, bayarRows, posRows] = await Promise.all([
      fetchAllSupabaseTable('Data_Beli').catch(() => []),
      fetchAllSupabaseTable('Data_PO').catch(() => []),
      fetchAllSupabaseTable('Data_Bayar').catch(() => []),
      fetchAllSupabaseTable('datapos').catch(() => [])
    ]);

    const emptyBeliRows = (beliRows || []).filter(r => isEmptyNamalog(r.namalog));
    const emptyPoRows = (poRows || []).filter(r => isEmptyNamalog(r.namalog));
    const emptyBayarRows = (bayarRows || []).filter(r => isEmptyNamalog(r.namalog));

    if (emptyBeliRows.length === 0 && emptyPoRows.length === 0 && emptyBayarRows.length === 0) {
      await loadLogistikAnalysisModule();
      Swal.fire({
        icon: 'info',
        title: 'Tidak Ada Baris Kosong',
        text: 'Semua namalog pada Data_Beli, Data_PO, dan Data_Bayar sudah terisi.',
        background: '#1e252e',
        color: '#fff',
        timer: 2500,
        showConfirmButton: false
      });
      return;
    }

    // Ambil referensi supp / Ref_Supp hanya jika memang ada baris kosong
    let suppRows = [];
    try {
      suppRows = await fetchAllSupabaseTable('supp');
    } catch (e) {
      console.warn('Gagal baca tabel supp, coba Ref_Supp:', e.message);
    }

    if (!Array.isArray(suppRows) || suppRows.length === 0) {
      try {
        suppRows = await fetchAllSupabaseTable('Ref_Supp');
      } catch (e) {
        console.warn('Gagal baca tabel Ref_Supp:', e.message);
      }
    }

    const kodeToNamaMap = new Map();
    const namaLookupMap = new Map();

    const registerPair = (kodeRaw, namaRaw) => {
      const kode = normText(kodeRaw).toUpperCase();
      const nama = normText(namaRaw);
      if (!nama || isEmptyNamalog(nama)) return;
      const lowerNama = nama.toLowerCase();
      if (!namaLookupMap.has(lowerNama)) {
        namaLookupMap.set(lowerNama, nama);
      }
      if (kode && !kodeToNamaMap.has(kode)) {
        kodeToNamaMap.set(kode, nama);
      }
    };

    // 1. Referensi utama dari supp / Ref_Supp
    (suppRows || []).forEach(s => {
      registerPair(
        s.kodesupp ?? s.kode_supp ?? s.kode,
        s.namalog ?? s.namsupp ?? s.namasupp ?? s.nama_supp ?? s.nama
      );
    });

    // 2. Fallback dari baris terisi sesuai acuan masing-masing tabel
    (beliRows || []).forEach(r => {
      if (!isEmptyNamalog(r.namalog)) registerPair(getKodeByTable(r, 'Data_Beli'), r.namalog);
    });
    (poRows || []).forEach(r => {
      if (!isEmptyNamalog(r.namalog)) registerPair(getKodeByTable(r, 'Data_PO'), r.namalog);
    });
    (bayarRows || []).forEach(r => {
      if (!isEmptyNamalog(r.namalog)) registerPair(getKodeByTable(r, 'Data_Bayar'), r.namalog);
    });

    // 3. Fallback dari datapos
    (posRows || []).forEach(p => {
      if (!isEmptyNamalog(p.namalog)) {
        registerPair('', p.namalog);
      }
    });

    const resolveExpectedNamalog = (r, tableName) => {
      const kode = getKodeByTable(r, tableName);
      if (kode && kodeToNamaMap.has(kode)) {
        return kodeToNamaMap.get(kode);
      }

      const candidates = [
        normText(r.namasupp),
        normText(r.namsupp),
        normText(r.supplier),
        normText(r.nama_supp)
      ].filter(Boolean);

      for (const cand of candidates) {
        const found = namaLookupMap.get(cand.toLowerCase());
        if (found) return found;
      }

      return null;
    };

    const resolveRowKey = (r) => {
      if (r.id !== undefined && r.id !== null && String(r.id).trim() !== '') {
        return { col: 'id', val: r.id };
      }
      if (r.no !== undefined && r.no !== null && String(r.no).trim() !== '') {
        return { col: 'no', val: r.no };
      }
      if (r.invpo !== undefined && r.invpo !== null && String(r.invpo).trim() !== '') {
        return { col: 'invpo', val: r.invpo };
      }
      if (r.invbeli !== undefined && r.invbeli !== null && String(r.invbeli).trim() !== '') {
        return { col: 'invbeli', val: r.invbeli };
      }
      if (r.no_bayar !== undefined && r.no_bayar !== null && String(r.no_bayar).trim() !== '') {
        return { col: 'no_bayar', val: r.no_bayar };
      }
      if (r.id_bayar !== undefined && r.id_bayar !== null && String(r.id_bayar).trim() !== '') {
        return { col: 'id_bayar', val: r.id_bayar };
      }
      if (r.refno !== undefined && r.refno !== null && String(r.refno).trim() !== '') {
        return { col: 'refno', val: r.refno };
      }
      return null;
    };

    const updateEmptyRowsOnly = async (tableName, emptyRows) => {
      const groupedByTarget = new Map();
      let matchedCount = 0;
      let skippedNoMatch = 0;

      emptyRows.forEach(r => {
        const expectedNama = resolveExpectedNamalog(r, tableName);
        const keyObj = resolveRowKey(r);
        if (!expectedNama || !keyObj) {
          skippedNoMatch++;
          return;
        }

        matchedCount++;
        const groupKey = `${keyObj.col}::${expectedNama}`;
        if (!groupedByTarget.has(groupKey)) {
          groupedByTarget.set(groupKey, {
            keyCol: keyObj.col,
            namalog: expectedNama,
            keys: []
          });
        }
        groupedByTarget.get(groupKey).keys.push(keyObj.val);
      });

      let actualUpdated = 0;
      const chunkSize = 200;

      for (const group of groupedByTarget.values()) {
        for (let i = 0; i < group.keys.length; i += chunkSize) {
          const keyChunk = group.keys.slice(i, i + chunkSize);
          const { data, error } = await dbClient
            .from(tableName)
            .update({ namalog: group.namalog })
            .in(group.keyCol, keyChunk)
            .select(group.keyCol);

          if (error) throw error;
          actualUpdated += Array.isArray(data) ? data.length : 0;
        }
      }

      if (matchedCount > 0 && actualUpdated === 0) {
        console.warn(
          `[syncNamalogLogistik] ${tableName}: ${matchedCount} baris match tapi 0 ter-update (authUserId=${authUserId || 'NONE'}). Cek RLS UPDATE/policy.`
        );
      }

      return {
        emptyTotal: emptyRows.length,
        matched: matchedCount,
        skipped: skippedNoMatch,
        updated: actualUpdated
      };
    };

    const [resBeli, resPO, resBayar] = await Promise.all([
      updateEmptyRowsOnly('Data_Beli', emptyBeliRows),
      updateEmptyRowsOnly('Data_PO', emptyPoRows),
      updateEmptyRowsOnly('Data_Bayar', emptyBayarRows)
    ]);

    await loadLogistikAnalysisModule();

    const rlsWarning =
      (resBeli.matched > 0 && resBeli.updated === 0) ||
      (resPO.matched > 0 && resPO.updated === 0) ||
      (resBayar.matched > 0 && resBayar.updated === 0)
        ? `<div class="mt-2 text-amber-300">Peringatan: ada baris match tetapi 0 ter-update (session=${authUserId ? 'authenticated' : 'NO_AUTH'}). Periksa RLS UPDATE.</div>`
        : '';

    Swal.fire({
      icon: 'success',
      title: 'Sinkronisasi Selesai',
      html: `
        <div class="text-left text-xs space-y-1">
          <div>• <b>Data_Beli</b>: update <b>${resBeli.updated}</b> / match ${resBeli.matched} (kosong ${resBeli.emptyTotal}, skip ${resBeli.skipped})</div>
          <div>• <b>Data_PO</b>: update <b>${resPO.updated}</b> / match ${resPO.matched} (kosong ${resPO.emptyTotal}, skip ${resPO.skipped})</div>
          <div>• <b>Data_Bayar</b>: update <b>${resBayar.updated}</b> / match ${resBayar.matched} (kosong ${resBayar.emptyTotal}, skip ${resBayar.skipped})</div>
          ${rlsWarning}
        </div>
      `,
      background: '#1e252e',
      color: '#fff',
      confirmButtonColor: '#10b981'
    });
  } catch (err) {
    console.error('Gagal sinkronisasi namalog:', err);
    Swal.fire({
      icon: 'error',
      title: 'Sinkronisasi Gagal',
      text: err.message || 'Terjadi kesalahan saat menyinkronkan namalog.',
      background: '#1e252e',
      color: '#fff'
    });
  }
}

// === MERGED FROM assets/js/finance.js ===

// =========================================================================
// MODUL PEMBAYARAN TERPADU (BULK SYNC, NETTO, EDIT FULL, & REALTIME UPDATE)
// =========================================================================

let fullPaymentData = [];
let currentFilteredData = [];
let currentSort = { col: '', asc: false }; // Ubah col menjadi string kosong ('') agar saat load pertama menggunakan urutan terbaru
let currentRevId = ""; // Penampung ID Global untuk Modal Revisi/Edit

// Variabel Pagination
let paymentCurrentPage = 1;
let paymentPageSize = 25;

// Helper ambil seluruh baris Data_Bayar tanpa terpotong limit default 1000
async function fetchAllDataBayarRows() {
  let allRows = [];
  let from = 0;
  const step = 1000;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await dbClient
      .from('Data_Bayar')
      .select('*')
      .order('tanggal', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + step - 1);

    if (error) throw error;

    if (Array.isArray(data) && data.length > 0) {
      allRows = allRows.concat(data);
      if (data.length < step) {
        hasMore = false;
      } else {
        from += step;
      }
    } else {
      hasMore = false;
    }
  }

  return allRows;
}

// --- A. INISIALISASI & LOAD DARI SUPABASE (GROUPING ID_BAYAR PRESISI) ---
document.addEventListener('DOMContentLoaded', function() {
  loadDaftarPembayaran();
});

async function loadDaftarPembayaran() {
  const tbody = document.getElementById('pembayaranTableBody');
  if (!tbody) return;

  if (fullPaymentData.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="p-8 text-center text-cyan-400 animate-pulse font-black">MEMUAT SELURUH DATA DARI SUPABASE...</td></tr>`;
  }

  try {
    const data = await fetchAllDataBayarRows();
    const groupedMap = {};

    (data || []).forEach(r => {
      const payId = String(r.id_bayar || 'UNKNOWN').trim();
      const nominal = Number(r.nominal || 0);
      const noInv = String(r.no_invoice || '').trim();

      if (!groupedMap[payId]) {
        groupedMap[payId] = {
          dbId: r.id,
          id: payId,
          tanggal: r.tanggal ? String(r.tanggal).substring(0, 10) : '',
          tglInvoice: r.tgl_invoice ? String(r.tgl_invoice).substring(0, 10) : '',
          kodeSupp: r.kode_supp || '',
          namalog: r.namalog || '',
          jenis: r.jenis || '',
          bankRekAn: r.bank_rek_an || '',
          status: r.status || 'Draft',
          estimasi: r.estimasi_bayar ? String(r.estimasi_bayar).substring(0, 10) : (r.tgl_jth_tempo ? String(r.tgl_jth_tempo).substring(0, 10) : ''),
          tglEdar: r.tanggal_edar ? String(r.tanggal_edar).substring(0, 10) : '',
          tglLunas: r.tanggal_lunas ? String(r.tanggal_lunas).substring(0, 10) : '',
          tglProses: r.tanggal_proses ? String(r.tanggal_proses).substring(0, 10) : '',
          tglDraft: r.tanggal ? String(r.tanggal).substring(0, 10) : '',
          username: r.username || '',
          cabang: r.cabang || '',
          catatan: r.catatan || '',
          sumberRek: r.sumber_rek || '',
          potongan: Number(r.potongan || 0),
          admin: Number(r.admin || 0),
          subtotalBruto: 0,
          noInvoiceList: [],
          detailInvoices: []
        };
      } else {
        if (!groupedMap[payId].namalog && r.namalog) groupedMap[payId].namalog = r.namalog;
        if (!groupedMap[payId].bankRekAn && r.bank_rek_an) groupedMap[payId].bankRekAn = r.bank_rek_an;
        if (!groupedMap[payId].kodeSupp && r.kode_supp) groupedMap[payId].kodeSupp = r.kode_supp;
        if (Number(r.potongan || 0) > groupedMap[payId].potongan) {
          groupedMap[payId].potongan = Number(r.potongan || 0);
        }
        if (Number(r.admin || 0) > groupedMap[payId].admin) {
          groupedMap[payId].admin = Number(r.admin || 0);
        }
      }

      if (noInv && !groupedMap[payId].noInvoiceList.includes(noInv)) {
        groupedMap[payId].noInvoiceList.push(noInv);
      }

      groupedMap[payId].subtotalBruto += nominal;

      groupedMap[payId].detailInvoices.push({
        noInvoice: noInv || '-',
        nominal: nominal,
        cabang: r.cabang || '-',
        catatan: r.catatan || '-'
      });
    });

    fullPaymentData = Object.values(groupedMap).map(item => {
      item.nominal = item.subtotalBruto;
      item.totalBersih = item.subtotalBruto - item.potongan + item.admin;
      return item;
    });

    currentFilteredData = [...fullPaymentData];
    paymentCurrentPage = 1;
    renderTable(currentFilteredData);

  } catch (err) {
    console.error("Gagal memuat Data_Bayar dari Supabase:", err);
    tbody.innerHTML = `<tr><td colspan="10" class="p-8 text-center text-rose-400 font-bold uppercase text-[10px]">Gagal Memuat Data: ${err.message || ''}</td></tr>`;
  }
}

// --- B. RENDERING BARIS TABEL & PAGINATION ---
function generateRowHTML(r) {
  const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const status = (r.status || 'Draft');

  const aksiBtn = status === 'Draft' ? `<button onclick="updateStatus('${r.id}', 'proses')" class="bg-slate-500/20 text-slate-300 border border-slate-500/40 px-3 py-1 rounded text-[9px] font-black hover:bg-slate-500 transition uppercase">Proses</button>` :
                  status === 'Proses' ? `<button onclick="updateStatus('${r.id}', 'edar')" class="bg-amber-500/20 text-amber-400 border border-amber-500/40 px-3 py-1 rounded text-[9px] font-black hover:bg-amber-500 transition uppercase">Edar</button>` :
                  status === 'Beredar' ? `<button onclick="updateStatus('${r.id}', 'lunas')" class="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-3 py-1 rounded text-[9px] font-black hover:bg-emerald-500 transition uppercase">Lunas</button>` : '';

  const statusStyles = { 'Draft': 'bg-slate-500/10 text-slate-400', 'Proses': 'bg-amber-500/10 text-amber-500', 'Beredar': 'bg-cyan-500/10 text-cyan-400', 'Lunas': 'bg-emerald-500/10 text-emerald-400' };

  const cleanDate = (d) => d ? String(d).substring(0, 10) : '';

  let infoTgl = "";
  if (r.status === 'Lunas' && r.tglLunas)
    infoTgl = `<div onclick="editStatusDate('${r.id}', 'Lunas', '${cleanDate(r.tglLunas)}')" class="text-[8px] text-emerald-500 mt-1 italic font-bold leading-none cursor-pointer hover:underline" title="Klik untuk edit tanggal">${cleanDate(r.tglLunas)}</div>`;
  else if (r.status === 'Beredar' && r.tglEdar)
    infoTgl = `<div onclick="editStatusDate('${r.id}', 'Beredar', '${cleanDate(r.tglEdar)}')" class="text-[8px] text-cyan-500 mt-1 italic font-bold leading-none cursor-pointer hover:underline" title="Klik untuk edit tanggal">${cleanDate(r.tglEdar)}</div>`;
  else if (r.status === 'Proses' && r.tglProses)
    infoTgl = `<div onclick="editStatusDate('${r.id}', 'Proses', '${cleanDate(r.tglProses)}')" class="text-[8px] text-amber-500 mt-1 italic font-bold leading-none cursor-pointer hover:underline" title="Klik untuk edit tanggal">${cleanDate(r.tglProses)}</div>`;
  else if (r.status === 'Draft' && r.tglDraft)
    infoTgl = `<div onclick="editStatusDate('${r.id}', 'Draft', '${cleanDate(r.tglDraft)}')" class="text-[8px] text-slate-500 mt-1 italic font-bold leading-none cursor-pointer hover:underline" title="Klik untuk edit tanggal">${cleanDate(r.tglDraft)}</div>`;

  return `
  <tr id="row-${r.id}" class="hover:bg-white/5 transition border-b border-white/5 text-xs">
    <td class="p-2.5 text-white/90 text-[10px]">${cleanDate(r.tanggal) || '-'}</td>
    <td class="p-2.5 font-bold text-cyan-400 uppercase text-[10px] cursor-pointer hover:text-white" onclick="showDetailInvoice('${r.id}')">${r.id}</td>
    <td class="p-2.5 text-white/100 font-medium text-[10px] w-1 whitespace-nowrap">${r.kodeSupp || '-'}</td>
    <td class="p-2.5 text-white/100 text-[9px]">${r.bankRekAn || '-'}</td>
    
    <td class="p-2.5 text-[9px] text-white/100 uppercase">
      <div>${r.jenis || '-'}</div>
      <div class="cursor-pointer hover:bg-white/5 transition mt-0.5" ondblclick="makeEditableCatatan(this, '${r.id}')">
        ${r.catatan ?
            `<div class="text-[8px] text-blue-400 italic leading-tight">${r.catatan}</div>` :
            `<div class="text-[8px] text-slate-500 italic leading-tight">klik isi catatan</div>`
        }
      </div>
    </td>

    <td class="p-2.5 text-white/100 text-[9px]">${r.sumberRek || '-'}</td>
    
    <td class="p-2.5 text-right font-mono text-[11px]">
      <div class="font-bold text-emerald-400">${fmt(r.totalBersih)}</div>
      ${Number(r.potongan || 0) > 0 ? `<div class="text-[9px] text-red-500 font-medium italic">-Rp ${Number(r.potongan).toLocaleString('id-ID')}</div>` : ''}
      ${Number(r.admin || 0) > 0 ? `<div class="text-[9px] text-blue-400 font-medium italic">+Rp ${Number(r.admin).toLocaleString('id-ID')}</div>` : ''}
    </td>
    
    <td class="p-2.5 text-orange-400/80 italic text-[9px]">${cleanDate(r.estimasi) || '-'}</td>
    
    <td class="p-2.5 text-center">
      <span class="px-2 py-0.5 rounded text-[8px] font-black border ${statusStyles[r.status] || 'bg-gray-500/10 text-gray-400'} uppercase">${r.status}</span>
      ${infoTgl}
    </td>
    
    <td class="p-2.5 flex gap-1 justify-end items-center">
      ${aksiBtn} 
      <button onclick="editPaymentPro('${r.id}')" class="bg-amber-500 hover:bg-amber-600 w-7 h-7 rounded flex items-center justify-center text-white transition-colors" title="Revisi / Edit Full">
        <i class="fa fa-pen text-[10px]"></i>
      </button>
      <button onclick="triggerUndo('${r.id}')" class="bg-emerald-600 hover:bg-emerald-700 w-7 h-7 rounded flex items-center justify-center text-white transition-colors" title="Undo Status">
        <i class="fa fa-undo text-[10px]"></i>
      </button>
    </td>
  </tr>`;
}

// ==========================================
// FUNGSI SORTING KOLOM TABEL
// ==========================================
function sortData(column) {
  if (currentSort.col === column) {
    currentSort.asc = !currentSort.asc;
  } else {
    currentSort.col = column;
    currentSort.asc = true;
  }

  renderTable(currentFilteredData);
}

// --- B. RENDERING BARIS TABEL & PAGINATION (TETAP PER HALAMAN, KECUALI SAAT MENCARI) ---
function renderTable(data) {
  const tbody = document.getElementById('pembayaranTableBody');
  if (!tbody) return;

  const sortedData = [...data];

  if (currentSort.col !== "") {
    sortedData.sort((a, b) => {
      let valA = a[currentSort.col] || "";
      let valB = b[currentSort.col] || "";

      if (currentSort.col === 'tanggal' || currentSort.col === 'estimasi') {
        valA = String(valA).replace(/-/g, '');
        valB = String(valB).replace(/-/g, '');
      } else if (currentSort.col === 'id') {
        valA = String(valA);
        valB = String(valB);
      }

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return currentSort.asc ? -1 : 1;
      if (valA > valB) return currentSort.asc ? 1 : -1;
      return 0;
    });
  } else {
    sortedData.sort((a, b) => {
      const rawDateA = (a.tanggal || '').replace(/-/g, '');
      const rawDateB = (b.tanggal || '').replace(/-/g, '');
      const numDateA = parseInt(rawDateA) || 0;
      const numDateB = parseInt(rawDateB) || 0;

      if (numDateB !== numDateA) return numDateB - numDateA;
      return (b.dbId || b.id || 0) - (a.dbId || a.id || 0);
    });
  }

  // Khusus saat pencarian (#paySearch) diisi, tampilkan semua hasil tanpa batasan halaman
  const sText = document.getElementById('paySearch')?.value.toLowerCase().trim() || "";
  const isSearching = sText !== "";

  const total = sortedData.length;

  const start = isSearching ? 0 : (paymentCurrentPage - 1) * paymentPageSize;
  const end = isSearching ? total : Math.min(start + paymentPageSize, total);
  const dataToDisplay = sortedData.slice(start, end);

  const elRange = document.getElementById('paymentRange');
  const elTotal = document.getElementById('paymentTotal');
  const elPageInfo = document.getElementById('paymentPageInfo');

  if (elRange) elRange.innerText = `${total > 0 ? start + 1 : 0}-${end}`;
  if (elTotal) elTotal.innerText = total;

  const totalPages = isSearching ? 1 : (Math.ceil(total / paymentPageSize) || 1);
  if (elPageInfo) elPageInfo.innerText = isSearching ? `1 / 1 (Hasil Pencarian)` : `${paymentCurrentPage} / ${totalPages}`;

  const btnPrev = document.getElementById('btnPaymentPrev');
  const btnNext = document.getElementById('btnPaymentNext');
  if (btnPrev) btnPrev.disabled = isSearching || (paymentCurrentPage === 1);
  if (btnNext) btnNext.disabled = isSearching || (end >= total || total === 0);

  if (!dataToDisplay || dataToDisplay.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" class="p-8 text-center text-rose-400 font-bold uppercase text-[10px]">Data Tidak Ditemukan</td></tr>';
    return;
  }

  tbody.innerHTML = dataToDisplay.map((r) => {
    return generateRowHTML(r);
  }).join('');
}

function prevPaymentPage() {
  if (paymentCurrentPage > 1) {
    paymentCurrentPage--;
    renderTable(currentFilteredData);
  }
}

function nextPaymentPage() {
  const totalPages = Math.ceil(currentFilteredData.length / paymentPageSize);
  if (paymentCurrentPage < totalPages) {
    paymentCurrentPage++;
    renderTable(currentFilteredData);
  }
}

// --- C. FILTER & PENCARIAN GLOBAL (NO NOTA, ID PAY, & SUPPLIER LINTAS SELURUH DATA) ---
function applyFilters() {
  const sText = document.getElementById('paySearch')?.value.toLowerCase().trim() || "";
  const fBul  = document.getElementById('fBulan')?.value || "";
  const fSup  = document.getElementById('fSuppCode')?.value.toLowerCase().trim() || "";
  const fJen  = document.getElementById('fJenis')?.value || "";
  const fSta  = document.getElementById('fStatus')?.value || "";

  currentFilteredData = fullPaymentData.filter(r => {
    const rId = String(r.id || "").toLowerCase();
    const rKodeSupp = String(r.kodeSupp || "").toLowerCase();
    const rNamaSupp = String(r.namalog || "").toLowerCase();
    const rBankRek = String(r.bankRekAn || "").toLowerCase();
    const rNoNota = [
      ...(Array.isArray(r.noInvoiceList) ? r.noInvoiceList : []),
      ...(Array.isArray(r.detailInvoices) ? r.detailInvoices.map(d => d.noInvoice) : [])
    ].join(" ").toLowerCase();

    const searchMatch =
      sText === "" ||
      rId.includes(sText) ||
      rNoNota.includes(sText) ||
      rKodeSupp.includes(sText) ||
      rNamaSupp.includes(sText) ||
      rBankRek.includes(sText);

    const bulMatch = (fBul === "" || (r.tanggal && r.tanggal.split('-')[1] === fBul));
    const supMatch = (
      fSup === "" ||
      rKodeSupp.includes(fSup) ||
      rNamaSupp.includes(fSup) ||
      rBankRek.includes(fSup)
    );
    const jenMatch = (fJen === "" || r.jenis === fJen);
    const staMatch = (fSta === "" || r.status === fSta);

    return searchMatch && bulMatch && supMatch && jenMatch && staMatch;
  });

  paymentCurrentPage = 1;
  renderTable(currentFilteredData);
}

function resetAllFilters() {
  ['paySearch', 'fBulan', 'fSuppCode', 'fJenis', 'fStatus'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  applyFilters();
}

// --- C. FUNGSI MODAL & FORM (SUPABASE NATIVE) ---
function getRekTujuanDropdown() {
  return document.getElementById('f_rek_tujuan_sup') || document.getElementById('f_rek_tujuan');
}

function openModalBayar() {
  const id = "PAY-NEW-" + new Date().getTime().toString().slice(-6);
  const mDisplay = document.getElementById('m_id_display');
  const fNoBayar = document.getElementById('f_no_bayar');
  const fTglBayar = document.getElementById('f_tgl_bayar');

  if (mDisplay) mDisplay.innerText = "ID: " + id;
  if (fNoBayar) fNoBayar.value = id;
  if (fTglBayar) fTglBayar.value = new Date().toISOString().split('T')[0];

  const modal = document.getElementById('modalBayar');
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }

  loadInitialDataPro();
  renderHistory();
}

function generatePayId(kodeSupp) {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const randomNum = Math.floor(1000 + Math.random() * 9000);

  return `PAY-${kodeSupp}${yy}${mm}${dd}${randomNum}`;
}

// Helper: Memecah data bank, norek, dan namarek yang dipisah koma (,) menjadi opsi terpisah
function buildRekOptionsFromSupplier(sup) {
  if (!sup) return [];

  const banks = String(sup.bank || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);

  const noreks = String(sup.norek || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);

  const namareks = String(sup.namarek || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);

  const maxLen = Math.max(banks.length, noreks.length, namareks.length);
  const options = [];

  for (let i = 0; i < maxLen; i++) {
    const b = banks[i] || banks[0] || '';
    const r = noreks[i] || '';
    const an = namareks[i] || namareks[0] || '';

    if (!b && !r && !an) continue;

    const label = `${b || 'BANK'}${r ? ' - ' + r : ''}${an ? ' (a/n ' + an + ')' : ''}`;
    const value = `${b} | ${r} | ${an}`;

    options.push({ value, label, bank: b, norek: r, namarek: an });
  }

  return options;
}

function populateRekTujuanDropdown(supData) {
  const rekTujuanEl = getRekTujuanDropdown();
  if (!rekTujuanEl) return;

  rekTujuanEl.multiple = false;

  const listRek = buildRekOptionsFromSupplier(supData);

  if (listRek.length === 0) {
    rekTujuanEl.innerHTML = '<option value="-">Tanpa Rekening Terdaftar</option>';
    return;
  }

  rekTujuanEl.innerHTML =
    '<option value="">-- PILIH REKENING TUJUAN --</option>' +
    listRek.map((item, idx) => `
      <option value="${item.value}" ${idx === 0 ? 'selected' : ''}>
        ${item.label}
      </option>
    `).join('');
}

async function loadInitialDataPro() {
  try {
    const { data: suppliers, error: supError } = await dbClient
      .from('Ref_Supp')
      .select('kodesupp, namsupp, bank, norek, namarek')
      .order('kodesupp', { ascending: true });

    if (supError) throw supError;

    const el = document.getElementById('f_sup_select');
    if (el && suppliers) {
      el.innerHTML = '<option value="">-- PILIH KODE SUPPLIER --</option>' +
        suppliers.map(s => `
          <option value="${s.kodesupp}"
            data-bank="${s.bank || ''}"
            data-rek="${s.norek || ''}"
            data-an="${s.namarek || ''}">
            ${s.kodesupp}
          </option>
        `).join("");

      el.onchange = function () {
        handleSupplierChangePro();
      };

      if (el.value) {
        handleSupplierChangePro();
      } else {
        populateRekTujuanDropdown(null);
      }
    }
  } catch (supErr) {
    console.error("Gagal memuat Ref_Supp:", supErr);
  }

  try {
    const { data: reks, error: rekError } = await dbClient
      .from('Ref_Rek')
      .select('rekbank');

    if (rekError) throw rekError;

    const elRek = document.getElementById('f_rek_asal');
    if (elRek) {
      if (reks && reks.length > 0) {
        elRek.innerHTML = '<option value="">-- PILIH REK SUMBER --</option>' +
          reks.map(r => `
            <option value="${r.rekbank}">${r.rekbank}</option>
          `).join("");
      } else {
        elRek.innerHTML = '<option value="">-- Data Rekening Kosong --</option>';
      }
    }
  } catch (rekErr) {
    console.error("Gagal memuat Ref_Rek dari Supabase:", rekErr);
  }
}

function openSupplierDropdown() {
  filterSupplierDropdown('');
}

function filterSupplierDropdown(keyword) {
  const selectEl = document.getElementById('f_sup_select');
  const dropdown = document.getElementById('supplierCustomDropdown');
  if (!dropdown || !selectEl) return;

  dropdown.innerHTML = '';
  dropdown.classList.remove('hidden');

  const term = keyword.toLowerCase();
  let count = 0;

  for (let i = 1; i < selectEl.options.length; i++) {
    const optText = selectEl.options[i].text.trim();
    const optVal = selectEl.options[i].value;

    if (optText.toLowerCase().includes(term)) {
      count++;
      const item = document.createElement('div');
      item.className = "px-3 py-2 text-xs text-white hover:bg-cyan-500/20 cursor-pointer border-b border-gray-800 transition-colors";
      item.innerText = optText;

      item.onclick = function () {
        const searchInput = document.getElementById('f_sup_search');
        if (searchInput) searchInput.value = optText;
        selectEl.value = optVal;
        dropdown.classList.add('hidden');
        handleSupplierChangePro();
      };

      dropdown.appendChild(item);
    }
  }

  if (count === 0) {
    dropdown.innerHTML = '<div class="px-3 py-2 text-xs text-gray-400 text-center">Kode tidak ditemukan</div>';
  }
}

document.addEventListener('click', function (e) {
  const container = document.getElementById('f_sup_search')?.closest('div');
  const dropdown = document.getElementById('supplierCustomDropdown');
  if (container && !container.contains(e.target)) {
    if (dropdown) dropdown.classList.add('hidden');
  }
});

function handleSupplierChangePro() {
  const sel = document.getElementById('f_sup_select');
  if (!sel || !sel.value) {
    populateRekTujuanDropdown(null);
    return;
  }

  const kodeSupp = sel.value;
  const newPayId = generatePayId(kodeSupp);
  const fNoBayar = document.getElementById('f_no_bayar');
  const mDisplay = document.getElementById('m_id_display');

  if (fNoBayar) fNoBayar.value = newPayId;
  if (mDisplay) mDisplay.innerText = "ID: " + newPayId;

  const opt = sel.options[sel.selectedIndex];
  populateRekTujuanDropdown({
    bank: opt?.dataset.bank || '',
    norek: opt?.dataset.rek || '',
    namarek: opt?.dataset.an || ''
  });

  fetchHutangDetailsPro(kodeSupp);
}

async function fetchHutangDetailsPro(supId) {
  const tbody = document.getElementById('invTableBodyPro');
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-white/20 uppercase text-[9px]">Mencari data tagihan dari Supabase...</td></tr>`;

  try {
    // Pastikan peta nota -> ID_Cabang tersedia untuk cek cabang (fallback CK -> CDK di cekDataBeliRow)
    if (typeof refCabangNotaMap === 'undefined' || Object.keys(refCabangNotaMap).length === 0) {
      const { data: cabRows } = await dbClient.from('Ref_Cabang').select('*');
      if (Array.isArray(cabRows)) {
        const nextMap = {};
        cabRows.forEach(c => {
          const idCab = String(c.ID_Cabang || c.id_cabang || c.cabang || '').trim().toUpperCase();
          const notaVal = String(c.nota || c.Nota || '').trim().toUpperCase();
          if (notaVal && idCab) nextMap[notaVal] = idCab;
        });
        if (typeof refCabangNotaMap !== 'undefined') {
          Object.assign(refCabangNotaMap, nextMap);
        }
      }
    }

    // Ambil tempo supplier untuk cek tgljt === tglinvbeli + tempo (tanpa tulis ke Supabase)
    let suppTempo = 0;
    const { data: suppRows } = await dbClient
      .from('Ref_Supp')
      .select('tempo')
      .ilike('kodesupp', String(supId || '').trim())
      .limit(1);
    if (suppRows && suppRows[0] !== undefined) {
      suppTempo = parseInt(suppRows[0].tempo ?? 0, 10) || 0;
    }

    let { data: invs, error } = await dbClient
      .from('Data_Beli')
      .select('*')
      .eq('kodesupp', supId)
      .in('statusbeli', ['SIMPAN', 'Simpan']);

    if (error) throw error;

    if (!invs || invs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-rose-500 uppercase text-[9px]">Tidak ada hutang aktif dengan status Simpan</td></tr>`;
      return;
    }

    tbody.innerHTML = invs.map(i => {
      const nom = Number(i.nombeli || 0);
      const invNo = i.invbeli || '-';
      const cabangVal = i.ID_Cabang || '-';
      const tglInvVal = i.tglinvbeli || '-';
      const tglJtVal = i.tgljt || i.tgljthtempo || i.tglinvbeli || '-';
      const tempoVal = (i.tempo !== null && i.tempo !== undefined && String(i.tempo).trim() !== '')
        ? (parseInt(i.tempo, 10) || 0)
        : suppTempo;

      const cekHtml = typeof renderCekBadgeHtml === 'function'
        ? renderCekBadgeHtml({
            noInvoice: invNo,
            kodeSupp: i.kodesupp || supId,
            cabang: cabangVal,
            tempo: tempoVal,
            tglInv: tglInvVal,
            tglJT: tglJtVal
          })
        : '-';

      return `
      <tr class="border-b border-white/5">
        <td class="p-3 text-center">
          <input type="checkbox" class="inv-chk-pro"
            data-id="${invNo}"
            data-tglinv="${tglInvVal}"
            data-tempo="${tglJtVal}"
            data-cabang="${cabangVal}"
            onchange="calcNettoPro(); hitungJadwalOtomatis();">
        </td>
        <td class="p-3 text-white font-bold">${invNo}</td>
        <td class="p-3 text-white/60">${cabangVal}</td>
        <td class="p-3 text-white/40">${tglInvVal}</td>
        <td class="p-3 text-orange-400 font-mono text-[11px]">${tglJtVal}</td>
        <td class="p-3 text-right text-white/60">Rp ${nom.toLocaleString('id-ID')}</td>
        <td class="p-3 text-right">
          <input type="text"
            class="pay-input-pro bg-black/40 border border-white/10 text-right w-28 text-cyan-400 font-bold outline-none font-mono text-[12px] py-1 px-2 focus:border-cyan-500/50"
            value="${nom.toLocaleString('id-ID')}"
            oninput="formatRupiahInput(this); calcNettoPro();">
        </td>
        <td class="p-2 text-center whitespace-nowrap">${cekHtml}</td>
      </tr>`;
    }).join('');

  } catch (err) {
    console.error("Gagal mengambil detail tagihan dari Supabase:", err);
    tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-rose-400 uppercase text-[9px]">Gagal memuat data hutang: ${err.message}</td></tr>`;
  }
}

function formatRupiahInput(input) {
  let val = input.value.replace(/[^0-9,]/g, "");
  let parts = val.split(",");
  let integerPart = parts[0].replace(/\./g, "");
  
  if (integerPart) {
    integerPart = Number(integerPart).toLocaleString('id-ID');
  }
  
  input.value = parts.length > 1 ? integerPart + "," + parts[1] : integerPart;
  
  if (typeof calcNettoPro === "function") {
    calcNettoPro();
  }
}

function calcNettoPro() {
  let subTotal = 0;
  
  document.querySelectorAll('.inv-chk-pro:checked').forEach(chk => {
     const row = chk.closest('tr');
     const inputEl = row.querySelector('.pay-input-pro');
     if (!inputEl) return;
     
     let cleanVal = inputEl.value.replace(/\./g, "").replace(",", ".");
     subTotal += parseFloat(cleanVal) || 0;
  });
  
  const rawPotongan = document.getElementById('f_disc_pro')?.value || "0";
  const potongan = parseFloat(rawPotongan.replace(/\./g, "").replace(",", ".")) || 0;
  
  const rawAdmin = document.getElementById('f_admin_pro')?.value || "0";
  const admin = parseFloat(rawAdmin.replace(/\./g, "").replace(",", ".")) || 0;
  
  const netto = subTotal - potongan + admin;
  
  const txtTotal = document.getElementById('txt_total_pro');
  const txtNetto = document.getElementById('netto_val_pro');

  if (txtTotal) txtTotal.innerText = "Rp " + subTotal.toLocaleString('id-ID', {minimumFractionDigits: 2});
  if (txtNetto) txtNetto.innerText = "Rp " + Math.max(0, netto).toLocaleString('id-ID', {minimumFractionDigits: 2});
}

async function renderHistory() {
  const container = document.getElementById('historyListPro');
  if (!container) return;
  
  container.innerHTML = '<div class="text-white/20 p-2 text-center text-[9px]">Memuat riwayat...</div>';

  try {
    const { data: historyData, error } = await dbClient
      .from('Data_Bayar')
      .select('id_bayar, nominal, tanggal')
      .order('id', { ascending: false })
      .limit(10);

    if (error) throw error;

    if (!historyData || historyData.length === 0) {
      container.innerHTML = '<div class="text-white/20 p-2 text-center text-[9px]">Belum ada riwayat</div>';
      return;
    }

    container.innerHTML = historyData.map(item => `
      <div class="flex justify-between border-b border-white/5 pb-1 text-[9px]">
        <span class="font-mono text-white/50">${item.id_bayar}</span>
        <span class="text-emerald-400 font-bold">Rp ${Number(item.nominal || 0).toLocaleString('id-ID')}</span>
      </div>
    `).join('');

  } catch (err) {
    console.error("Gagal memuat riwayat pembayaran:", err);
    container.innerHTML = '<div class="text-red-400 p-2 text-center text-[9px]">Gagal memuat riwayat</div>';
  }
}

function parseLocalDateOnly(val) {
  if (!val || val === '-') return null;
  const s = String(val).trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function getMondayOfCycle(dateObj) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = d.getDay(); // 0=Min, 1=Sen, 2=Sel, 3=Rab, 4=Kam, 5=Jum, 6=Sab
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return d;
}

function getUpdateDateRef(overrideDate) {
  if (overrideDate) {
    const parsed = parseLocalDateOnly(overrideDate);
    if (parsed) return parsed;
  }
  const inputIds = ['f_tgl_bayar', 'tgl_bayar', 'filterTglBayar'];
  for (const id of inputIds) {
    const el = document.getElementById(id);
    if (el && el.value) {
      const parsed = parseLocalDateOnly(el.value);
      if (parsed) return parsed;
    }
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function hitungJadwalOtomatis(options = {}) {
  const enforceToday = options.enforceToday !== undefined ? Boolean(options.enforceToday) : true;
  const cbs = document.querySelectorAll('.inv-chk-pro:checked');
  const info = document.getElementById('info_jadwal');
  if (!info) return;

  if (cbs.length === 0) {
    info.innerText = "-";
    info.dataset.iso = "";
    return;
  }

  const validTimes = Array.from(cbs)
    .map(c => parseLocalDateOnly(c.dataset.tempo))
    .filter(Boolean)
    .map(d => d.getTime());

  if (validTimes.length === 0) {
    info.innerText = "-";
    info.dataset.iso = "";
    return;
  }

  const tglMax = new Date(Math.max(...validTimes));
  const jenis = (document.getElementById('f_jenis_bayar')?.value || "Transfer").trim().toLowerCase();
  const dayOffset = jenis === "transfer" ? 0 : 1; // 0 = Senin (Transfer), 1 = Selasa (Giro / non-transfer)

  const dayMax = tglMax.getDay(); // 0=Min, 1=Sen, 2=Sel, 3=Rab, 4=Kam, 5=Jum, 6=Sab
  const isNextWeek = dayMax === 0 || dayMax >= 4; // Kamis-Minggu -> minggu depan

  const monday = getMondayOfCycle(tglMax);
  if (isNextWeek) {
    monday.setDate(monday.getDate() + 7);
  }

  let tglBayar = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + dayOffset);

  if (enforceToday) {
    const tglUpdate = getUpdateDateRef(options.updateDate);
    if (tglMax < tglUpdate || tglBayar < tglUpdate) {
      const mondayUpdate = getMondayOfCycle(tglUpdate);
      mondayUpdate.setDate(mondayUpdate.getDate() + 7);
      tglBayar = new Date(mondayUpdate.getFullYear(), mondayUpdate.getMonth(), mondayUpdate.getDate() + dayOffset);
    }
  }

  const yyyy = tglBayar.getFullYear();
  const mm = String(tglBayar.getMonth() + 1).padStart(2, '0');
  const dd = String(tglBayar.getDate()).padStart(2, '0');

  info.dataset.iso = `${yyyy}-${mm}-${dd} 07:00:00`;
  info.innerText = "Estimasi Bayar: " + tglBayar.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}
// --- A. FUNGSI SIMPAN (SAVEONLY) ---
async function saveOnly() {
  const btn = document.getElementById('btnSimpan');
  const selectedInvs = Array.from(document.querySelectorAll('.inv-chk-pro:checked'));
  
  if(selectedInvs.length === 0) { 
    showUINotif("Pilih minimal satu nota!", "warning"); 
    return; 
  }

  const checkDuplicate = selectedInvs.map(chk => chk.dataset.id);
  const isDuplicate = checkDuplicate.some((item, index) => checkDuplicate.indexOf(item) !== index);
  
  if(isDuplicate) {
    showUINotif("Ada nomor invoice yang sama terpilih! Periksa kembali.", "error");
    return;
  }

  const rawPotongan = document.getElementById('f_disc_pro')?.value || "0"; 
  const potonganClean = Number(rawPotongan.replace(/\./g, "").replace(",", ".")) || 0; 
  const rawAdmin = document.getElementById('f_admin_pro')?.value || "0";
  const adminClean = Number(rawAdmin.replace(/\./g, "").replace(",", ".")) || 0;
  
  const userName = document.getElementById('navUserName')?.innerText || "UNKNOWN";
  const idBayarVal = document.getElementById('f_no_bayar').value;
  const tglBayarVal = document.getElementById('f_tgl_bayar').value;
  const kodeSuppVal = document.getElementById('f_sup_select').value;
  const jenisVal = document.getElementById('f_jenis_bayar').value;
  const sumberRekVal = document.getElementById('f_rek_asal')?.value || "";
  const bankRekAnVal = document.getElementById('f_rek_tujuan_sup')?.value || "";
  const catatanVal = document.getElementById('f_note_bayar')?.value || "";
  const statusBayarVal = 'Draft';
  
  const estimasiIso = document.getElementById('info_jadwal').dataset.iso || null;
  const tglEstimasiSaja = estimasiIso ? estimasiIso.split(' ')[0] : null;
  
  if (btn) {
    btn.disabled = true; 
    btn.classList.add('opacity-50', 'cursor-not-allowed'); 
    btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';
  }

  try {
    const rowsToInsert = selectedInvs.map(chk => {
      const row = chk.closest('tr');
      const inputEl = row.querySelector('.pay-input-pro');
      let rawVal = inputEl ? inputEl.value : "0";
      let cleanAmt = Math.round(parseFloat(rawVal.replace(/\./g, "").replace(",", "."))) || 0;
      
      const invNo = chk.dataset.id;
      const tglInv = chk.dataset.tglinv || null;
      const cabangVal = chk.dataset.cabang || "-"; 

      return {
        id_bayar: idBayarVal,
        tanggal: tglBayarVal,
        tgl_invoice: tglInv || null,
        kode_supp: kodeSuppVal,
        jenis: jenisVal,
        sumber_rek: sumberRekVal,
        bank_rek_an: bankRekAnVal,
        catatan: catatanVal,
        cabang: cabangVal,
        potongan: potonganClean,
        admin: adminClean,
        username: userName,
        estimasi_bayar: estimasiIso || null,
        tgl_jth_tempo: tglEstimasiSaja,
        status: statusBayarVal,
        nominal: cleanAmt,
        no_invoice: invNo
      };
    });

    // 1. Insert ke Data_Bayar
    const { error: insertError } = await dbClient
      .from('Data_Bayar')
      .insert(rowsToInsert);

    if (insertError) throw insertError;

    // 2. Sinkronisasi langsung ke Data_Beli (Status 'Draft', estimasi terisi, tanggal proses NULL)
    const listInvNo = rowsToInsert.map(r => r.no_invoice).filter(Boolean);
    if (listInvNo.length > 0) {
      const { error: beliErr } = await dbClient
        .from('Data_Beli')
        .update({
          statusbeli: 'Draft',
          estimasi_bayar: tglEstimasiSaja || null,
          tanggal_proses: null,
          tanggal_edar: null,
          tanggal_lunas: null
        })
        .in('invbeli', listInvNo);

      if (beliErr) {
        console.error("Gagal sinkronisasi Data_Beli saat Save:", beliErr.message);
      }
    }

    showUINotif("Data pembayaran berhasil disimpan & Data_Beli diperbarui!", "success");
    
    if (typeof loadDaftarPembayaran === "function") {
      await loadDaftarPembayaran();
    }
    renderHistory();

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-check-circle mr-2"></i>DATA TERSIMPAN';
      btn.className = "p-4 bg-gray-600 text-white rounded-lg text-[10px] font-black w-full cursor-not-allowed";
    }

    document.querySelectorAll('#invTableBodyPro tr').forEach(row => {
      const chk = row.querySelector('.inv-chk-pro');
      if (chk && chk.checked) {
        chk.disabled = true;
        row.classList.add('bg-green-900/20', 'opacity-70');
        const input = row.querySelector('.pay-input-pro');
        if(input) input.disabled = true;
      } else if (chk) {
        row.remove(); 
      }
    });

    if(document.getElementById('f_note_bayar')) document.getElementById('f_note_bayar').value = "";
    if(document.getElementById('f_disc_pro')) document.getElementById('f_disc_pro').value = "0";
    if(document.getElementById('f_admin_pro')) document.getElementById('f_admin_pro').value = "0";
    
    calcNettoPro();

  } catch (err) {
    console.error("Gagal menyimpan ke Supabase:", err);
    if (btn) {
      btn.disabled = false; 
      btn.classList.remove('opacity-50', 'cursor-not-allowed');
      btn.innerHTML = '<i class="fas fa-save mr-2"></i>SIMPAN DATA';
    }
    showUINotif("Gagal menyimpan: " + (err.message || 'Terjadi kesalahan sistem'), "error");
  }
}

const PAYMENT_CHECK_FIELDS = [
  'tanggal',
  'jenis',
  'bank_rek_an',
  'status',
  'tanggal_proses',
  'tanggal_edar',
  'tanggal_lunas',
  'tgl_jth_tempo',
  'catatan',
  'sumber_rek',
  'potongan',
  'admin'
];

window.paymentRevisionSnapshotById = window.paymentRevisionSnapshotById || {};

function normalizePaymentFieldValue(field, val) {
  if (val === undefined || val === null) return '';
  if (field === 'potongan' || field === 'admin') {
    const cleaned = typeof val === 'string'
      ? Number(String(val).replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, ''))
      : Number(val);
    return Number.isFinite(cleaned) ? cleaned : 0;
  }
  if (field.startsWith('tanggal') || field === 'tgl_jth_tempo') {
    return String(val).trim().split('T')[0].split(' ')[0];
  }
  return String(val).replace(/\s+/g, ' ').trim();
}

function isEmptyPaymentFieldValue(field, normVal) {
  if (field === 'potongan' || field === 'admin') return normVal === 0;
  return normVal === '';
}

function escapeHtmlPick(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPaymentConsistencyStatus(containerId, htmlText, isOk = false) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] ${
      isOk
        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
        : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
    }">
      <span class="font-black">${isOk ? '✅' : '⚠️'}</span>
      <span>${htmlText}</span>
    </div>
  `;
}

async function verifyAndSyncPaymentConsistency(payId, statusContainerId = 'rev_consistency_status') {
  if (!payId) return { consistent: true, updatedFields: [] };

  renderPaymentConsistencyStatus(
    statusContainerId,
    `Memeriksa 12 kolom Data_Bayar untuk <b>${escapeHtmlPick(payId)}</b>...`,
    false
  );

  const { data: rows, error } = await dbClient
    .from('Data_Bayar')
    .select('*')
    .eq('id_bayar', payId);

  if (error) throw error;
  if (!rows || rows.length === 0) {
    renderPaymentConsistencyStatus(
      statusContainerId,
      `Cek ulang: data <b>${escapeHtmlPick(payId)}</b> tidak ditemukan.`,
      false
    );
    return { consistent: false, updatedFields: [] };
  }

  const mismatches = [];

  for (const field of PAYMENT_CHECK_FIELDS) {
    const isNumericField = field === 'potongan' || field === 'admin';
    const rawVals = rows.map(r => r[field]);

    // Cek apakah semua baris benar-benar kosong (null, undefined, '', atau 0 untuk numeric)
    const allBlank = rawVals.every(v => {
      if (v === undefined || v === null || String(v).trim() === '') return true;
      if (isNumericField) {
        const n = normalizePaymentFieldValue(field, v);
        return n === 0;
      }
      return false;
    });

    if (allBlank) continue;

    const normVals = rawVals.map(v => {
      if (v === undefined || v === null || String(v).trim() === '') return '__EMPTY__';
      return String(normalizePaymentFieldValue(field, v));
    });

    const uniqueNorm = new Set(normVals);
    if (uniqueNorm.size > 1) {
      const optionMap = new Map();
      rows.forEach((r, idx) => {
        const key = normVals[idx];
        if (!optionMap.has(key)) {
          optionMap.set(key, {
            key,
            label: key === '__EMPTY__' ? '(kosong)' : key,
            rawValue: key === '__EMPTY__'
              ? (isNumericField ? 0 : null)
              : (isNumericField ? normalizePaymentFieldValue(field, r[field]) : normalizePaymentFieldValue(field, r[field]))
          });
        }
      });

      mismatches.push({
        field,
        options: Array.from(optionMap.values())
      });
    }
  }

  if (mismatches.length === 0) {
    renderPaymentConsistencyStatus(
      statusContainerId,
      `✅ Cek ulang selesai (${rows.length} baris): 12 kolom aktif pada <b>${escapeHtmlPick(payId)}</b> sudah sama & sesuai.`,
      true
    );
    return { consistent: true, updatedFields: [] };
  }

  renderPaymentConsistencyStatus(
    statusContainerId,
    `⚠️ Ditemukan <b>${mismatches.length}</b> kolom berbeda pada <b>${escapeHtmlPick(payId)}</b>. Pilih nilai yang akan dipakai.`,
    false
  );

  const pickerHtml = `
    <div style="text-align:left; font-size:12px; max-height:380px; overflow-y:auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; color:#cbd5e1;">
        <div>
          ID Bayar: <b style="color:#38bdf8;">${escapeHtmlPick(payId)}</b> (${rows.length} baris)<br>
          Centang kolom & pilih nilai yang akan dipakai:
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" id="btnCheckAllSync" style="padding:3px 8px; font-size:10px; border-radius:5px; background:#334155; color:#fff; border:none; cursor:pointer;">Semua</button>
          <button type="button" id="btnUncheckAllSync" style="padding:3px 8px; font-size:10px; border-radius:5px; background:#1e293b; color:#cbd5e1; border:1px solid #475569; cursor:pointer;">Kosongkan</button>
        </div>
      </div>
      ${mismatches.map((m, idx) => {
        const defaultOpt = m.options.find(o => o.key !== '__EMPTY__') || m.options[0];
        return `
          <div style="padding:8px 10px; margin-bottom:8px; border:1px solid rgba(255,255,255,0.14); border-radius:8px; background:rgba(255,255,255,0.03);">
            <label style="display:flex; align-items:center; gap:8px; font-weight:700; color:#fbbf24; margin-bottom:6px; cursor:pointer;">
              <input type="checkbox" class="swal-field-enable" data-field="${escapeHtmlPick(m.field)}" checked>
              <span>${escapeHtmlPick(m.field)}</span>
            </label>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
              ${m.options.map((opt, oIdx) => `
                <label style="display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:6px; border:1px solid rgba(56,189,248,0.35); background:rgba(56,189,248,0.08); font-size:11px; color:#e2e8f0; cursor:pointer;">
                  <input
                    type="radio"
                    name="swal_radio_${idx}"
                    class="swal-field-radio"
                    data-field="${escapeHtmlPick(m.field)}"
                    value="${encodeURIComponent(JSON.stringify(opt.rawValue))}"
                    ${opt.key === defaultOpt.key && oIdx === m.options.indexOf(defaultOpt) ? 'checked' : ''}
                  >
                  <span>${escapeHtmlPick(opt.label)}</span>
                </label>
              `).join('')}
            </div>
            <input
              type="text"
              class="swal-field-custom"
              data-field="${escapeHtmlPick(m.field)}"
              placeholder="Atau ketik nilai manual (opsional, menimpa pilihan di atas)"
              style="width:100%; padding:5px 8px; font-size:11px; border-radius:6px; border:1px solid rgba(255,255,255,0.15); background:#0f172a; color:#fff; box-sizing:border-box;"
            >
          </div>
        `;
      }).join('')}
    </div>
  `;

  const result = await Swal.fire({
    title: 'Pilih Nilai untuk Kolom Berbeda',
    html: pickerHtml,
    width: '580px',
    background: '#1a1a1a',
    color: '#fff',
    showCancelButton: true,
    confirmButtonText: 'Terapkan Pilihan',
    cancelButtonText: 'Abaikan',
    confirmButtonColor: '#10b981',
    didOpen: () => {
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';

      document.getElementById('btnCheckAllSync')?.addEventListener('click', () => {
        document.querySelectorAll('.swal-field-enable').forEach(cb => { cb.checked = true; });
      });
      document.getElementById('btnUncheckAllSync')?.addEventListener('click', () => {
        document.querySelectorAll('.swal-field-enable').forEach(cb => { cb.checked = false; });
      });
    },
    preConfirm: () => {
      const selected = {};
      const checks = Array.from(document.querySelectorAll('.swal-field-enable'));

      for (const chk of checks) {
        if (!chk.checked) continue;
        const field = chk.dataset.field;
        const safeField = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(field) : field;

        const customInput = document.querySelector(`.swal-field-custom[data-field="${safeField}"]`);
        const customVal = customInput ? customInput.value.trim() : '';

        if (customVal !== '') {
          selected[field] = normalizePaymentFieldValue(field, customVal);
          continue;
        }

        const checkedRadio = document.querySelector(`.swal-field-radio[data-field="${safeField}"]:checked`);
        if (checkedRadio) {
          try {
            selected[field] = JSON.parse(decodeURIComponent(checkedRadio.value));
          } catch (_) {
            selected[field] = checkedRadio.value;
          }
        }
      }
      return selected;
    }
  });

  if (!result.isConfirmed) {
    renderPaymentConsistencyStatus(
      statusContainerId,
      `⚠️ Cek ulang selesai: <b>${mismatches.length}</b> kolom masih berbeda pada <b>${escapeHtmlPick(payId)}</b> (diabaikan).`,
      false
    );
    return { consistent: false, updatedFields: [] };
  }

  const updatePayload = result.value || {};
  const fieldsToUpdate = Object.keys(updatePayload);

  if (fieldsToUpdate.length === 0) {
    renderPaymentConsistencyStatus(
      statusContainerId,
      `⚠️ Tidak ada kolom yang dicentang untuk diseragamkan pada <b>${escapeHtmlPick(payId)}</b>.`,
      false
    );
    return { consistent: false, updatedFields: [] };
  }

  const { error: updErr } = await dbClient
    .from('Data_Bayar')
    .update(updatePayload)
    .eq('id_bayar', payId);

  if (updErr) throw updErr;

  window.paymentRevisionSnapshotById[payId] = {
    ...(window.paymentRevisionSnapshotById[payId] || {}),
    ...updatePayload
  };

  renderPaymentConsistencyStatus(
    statusContainerId,
    `✅ Cek ulang & tulis ulang selesai untuk <b>${escapeHtmlPick(payId)}</b> (${escapeHtmlPick(fieldsToUpdate.join(', '))}).`,
    true
  );

  await Swal.fire({
    icon: 'success',
    title: 'Pilihan Diterapkan',
    html: `<div style="font-size:12px; text-align:left;">✅ Kolom diperbarui:<br><b>${escapeHtmlPick(fieldsToUpdate.join(', '))}</b></div>`,
    background: '#1a1a1a',
    color: '#fff',
    timer: 1800,
    showConfirmButton: false,
    didOpen: () => {
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';
    }
  });

  return { consistent: true, updatedFields: fieldsToUpdate };
}

// --- B. FUNGSI UPDATE STATUS (Proses, Edar, Lunas) LANGSUNG TANPA RPC ---
async function updateStatus(idPay, action) {
  const config = {
    'proses': { title: 'Konfirmasi Proses', text: `Ubah status ID ${idPay} menjadi PROSES?`, color: '#3b82f6', newStatus: 'Proses' },
    'edar': { title: 'Konfirmasi Edar', text: `Apakah Anda yakin ingin mengubah status ID ${idPay} menjadi BEREDAR?`, color: '#f59e0b', newStatus: 'Beredar' },
    'lunas': { title: 'Konfirmasi Cair', text: `Apakah dana untuk ID ${idPay} sudah CAIR/LUNAS?`, color: '#10b981', newStatus: 'Lunas' }
  };

  const cfg = config[action.toLowerCase()];
  if (!cfg) { showUINotif("Action tidak dikenali", "error"); return; }

  Swal.fire({
    title: cfg.title, text: cfg.text, icon: 'question', showCancelButton: true,
    confirmButtonColor: cfg.color, cancelButtonColor: '#374151',
    confirmButtonText: 'Ya, Update!', cancelButtonText: 'Batal',
    background: '#1a1a1a', color: '#fff', iconColor: cfg.color,
    didOpen: () => {
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';
    }
  }).then(async (result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: 'Updating...', allowOutsideClick: false, showConfirmButton: false,
        background: '#1a1a1a', color: '#fff',
        didOpen: () => {
          Swal.showLoading();
          const swalContainer = document.querySelector('.swal2-container');
          if (swalContainer) swalContainer.style.zIndex = '999999';
        }
      });

      try {
        const tglNow = new Date().toISOString().split('T')[0];
        let updatePayload = { status: cfg.newStatus };
        let beliPayload = { statusbeli: cfg.newStatus };

        if (action === 'proses') {
          updatePayload.tanggal_proses = tglNow;
          beliPayload.tanggal_proses = tglNow;
        }
        if (action === 'edar') {
          updatePayload.tanggal_edar = tglNow;
          beliPayload.tanggal_edar = tglNow;
        }
        if (action === 'lunas') {
          updatePayload.tanggal_lunas = tglNow;
          beliPayload.tanggal_lunas = tglNow;
        }

        // 1. Update Data_Bayar
        const { error } = await dbClient
          .from('Data_Bayar')
          .update(updatePayload)
          .eq('id_bayar', idPay);

        if (error) throw error;

        // 2. Ambil no_invoice terkait lalu Update langsung Data_Beli
        const { data: relatedRows } = await dbClient
          .from('Data_Bayar')
          .select('no_invoice')
          .eq('id_bayar', idPay);

        if (relatedRows && relatedRows.length > 0) {
          const listInvNo = relatedRows.map(r => r.no_invoice).filter(Boolean);
          if (listInvNo.length > 0) {
            await dbClient
              .from('Data_Beli')
              .update(beliPayload)
              .in('invbeli', listInvNo);
          }
        }

        Swal.close();

        // 3. Cek ulang konsistensi 12 kolom Data_Bayar berdasarkan id_bayar
        const prevSnap = window.paymentRevisionSnapshotById[idPay] || {};
        window.paymentRevisionSnapshotById[idPay] = { ...prevSnap, ...updatePayload };
        await verifyAndSyncPaymentConsistency(idPay, 'rev_consistency_status');

        const masterItem = fullPaymentData.find(x => x.id === idPay);
        if (masterItem) {
          masterItem.status = cfg.newStatus;
          if (action === 'proses') masterItem.tglProses = tglNow;
          if (action === 'edar')   masterItem.tglEdar = tglNow;
          if (action === 'lunas')  masterItem.tglLunas = tglNow;
        }

        Swal.fire({
          icon: 'success', title: 'Updated', timer: 800, showConfirmButton: false,
          background: '#1a1a1a', color: '#fff',
          didOpen: () => {
            const swalContainer = document.querySelector('.swal2-container');
            if (swalContainer) swalContainer.style.zIndex = '999999';
          }
        });
        updateSingleRowUI(idPay);

      } catch (err) {
        Swal.close();
        console.error("Gagal update status:", err);
        Swal.fire("Gagal", err.message || 'Terjadi kesalahan sistem', "error");
      }
    }
  });
}

// --- C. BULK UNDO STATUS ---
async function triggerUndo(idPay) {
  const masterItem = fullPaymentData.find(x => x.id === idPay);
  if (!masterItem) return;

  let prevStatus = 'Draft';
  if (masterItem.status === 'Lunas') prevStatus = 'Beredar';
  else if (masterItem.status === 'Beredar') prevStatus = 'Proses';
  else if (masterItem.status === 'Proses') prevStatus = 'Draft';
  else {
    showUINotif("Status sudah berada di posisi paling awal (Draft)", "info");
    return;
  }

  Swal.fire({
    title: 'Undo Status?',
    text: `Status akan dimundurkan dari ${masterItem.status} menjadi ${prevStatus}.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#374151',
    confirmButtonText: 'Ya, Undo!',
    cancelButtonText: 'Batal',
    background: '#1a1a1a',
    color: '#fff',
    didOpen: () => {
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';
    }
  }).then(async (result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: 'Memproses...',
        allowOutsideClick: false,
        showConfirmButton: false,
        background: '#1a1a1a',
        color: '#fff',
        didOpen: () => {
          Swal.showLoading();
          const swalContainer = document.querySelector('.swal2-container');
          if (swalContainer) swalContainer.style.zIndex = '999999';
        }
      });

      try {
        let updatePayload = { status: prevStatus };
        let beliPayload = { statusbeli: prevStatus };

        if (prevStatus === 'Proses') {
          updatePayload.tanggal_edar = null; updatePayload.tanggal_lunas = null;
          beliPayload.tanggal_edar = null; beliPayload.tanggal_lunas = null;
        }
        if (prevStatus === 'Beredar') {
          updatePayload.tanggal_lunas = null;
          beliPayload.tanggal_lunas = null;
        }
        if (prevStatus === 'Draft') {
          updatePayload.tanggal_proses = null; updatePayload.tanggal_edar = null; updatePayload.tanggal_lunas = null;
          beliPayload.tanggal_proses = null; beliPayload.tanggal_edar = null; beliPayload.tanggal_lunas = null;
        }

        const { error } = await dbClient
          .from('Data_Bayar')
          .update(updatePayload)
          .eq('id_bayar', idPay);

        if (error) throw error;

        const { data: relatedRows } = await dbClient
          .from('Data_Bayar')
          .select('no_invoice')
          .eq('id_bayar', idPay);

        if (relatedRows && relatedRows.length > 0) {
          const listInvNo = relatedRows.map(r => r.no_invoice).filter(Boolean);
          if (listInvNo.length > 0) {
            await dbClient
              .from('Data_Beli')
              .update(beliPayload)
              .in('invbeli', listInvNo);
          }
        }

        Swal.close();

        // Cek ulang konsistensi 12 kolom Data_Bayar berdasarkan id_bayar
        const prevSnap = window.paymentRevisionSnapshotById[idPay] || {};
        window.paymentRevisionSnapshotById[idPay] = { ...prevSnap, ...updatePayload };
        await verifyAndSyncPaymentConsistency(idPay, 'rev_consistency_status');

        masterItem.status = prevStatus;
        if (prevStatus === 'Proses') { masterItem.tglEdar = ""; masterItem.tglLunas = ""; }
        if (prevStatus === 'Beredar') { masterItem.tglLunas = ""; }
        if (prevStatus === 'Draft') { masterItem.tglProses = ""; masterItem.tglEdar = ""; masterItem.tglLunas = ""; }

        Swal.fire({
          icon: 'success', title: 'Berhasil di-undo', timer: 800, showConfirmButton: false,
          background: '#1a1a1a', color: '#fff',
          didOpen: () => {
            const swalContainer = document.querySelector('.swal2-container');
            if (swalContainer) swalContainer.style.zIndex = '999999';
          }
        });
        updateSingleRowUI(idPay);

      } catch (err) {
        Swal.close();
        console.error("Gagal Undo status:", err);
        Swal.fire("Gagal", err.message || 'Terjadi kesalahan sistem', "error");
      }
    }
  });
}

// --- D. HELPER UI ---
function toggleAllCheckboxes(source) {
  const checkboxes = document.querySelectorAll('.inv-chk-pro');
  checkboxes.forEach(checkbox => {
    if (!checkbox.disabled) {
      checkbox.checked = source.checked;
    }
  });
  calcNettoPro();
  hitungJadwalOtomatis();
}

function resetFormBaru() {
  const fNoBayar = document.getElementById('f_no_bayar');
  const mIdDisp = document.getElementById('m_id_display');
  if (fNoBayar) fNoBayar.value = "";
  if (mIdDisp) mIdDisp.innerText = "ID: PAY-NEW";

  const fSupSearch = document.getElementById('f_sup_search');
  const fSupSelect = document.getElementById('f_sup_select');
  const fRekAsal = document.getElementById('f_rek_asal');
  const fJenisBayar = document.getElementById('f_jenis_bayar');

  if (fSupSearch) fSupSearch.value = "";
  if (fSupSelect) fSupSelect.value = "";
  if (fRekAsal) fRekAsal.value = "";
  if (fJenisBayar) fJenisBayar.value = "Transfer";

  const rekTujuan = document.getElementById('f_rek_tujuan_sup');
  if (rekTujuan) rekTujuan.innerHTML = '<option value="">-- Pilih Rekening --</option>';

  const idsToZero = ['f_potongan', 'f_potongan_bayar', 'f_disc_pro', 'f_admin_pro'];
  idsToZero.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = 0;
  });

  const noteBayar = document.getElementById('f_note_bayar');
  if (noteBayar) noteBayar.value = "";

  const infoJadwal = document.getElementById('info_jadwal');
  if (infoJadwal) {
    infoJadwal.innerText = "-";
    infoJadwal.dataset.iso = "";
  }

  const today = new Date().toISOString().split('T')[0];
  const fTglBayar = document.getElementById('f_tgl_bayar');
  if (fTglBayar) fTglBayar.value = today;

  const tableBody = document.getElementById('invTableBodyPro');
  if (tableBody) {
    tableBody.innerHTML = '<tr><td colspan="7" class="p-8 text-center text-white/20 uppercase text-[9px]">Pilih supplier untuk memuat tagihan</td></tr>';
  }

  const labelsToZero = [
    'total_selected_display',
    'label_total_potongan',
    'label_netto_bayar',
    'm_total_bayar',
    'txt_total_pro',
    'netto_val_pro'
  ];

  labelsToZero.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerText = "Rp 0";
  });

  if (typeof calcNettoPro === "function") calcNettoPro();

  const btn = document.getElementById('btnSimpan');
  if (btn) {
    btn.disabled = false;
    btn.removeAttribute('disabled');
    btn.onclick = saveOnly;
    btn.className = "p-4 bg-emerald-600 text-white rounded-lg text-[10px] font-black hover:bg-emerald-500 transition-all uppercase tracking-widest shadow-lg shadow-emerald-900/20 w-full cursor-pointer opacity-100";
    btn.innerHTML = '<i class="fas fa-save mr-2"></i>SIMPAN DATA';
    btn.style.pointerEvents = "auto";
    btn.style.opacity = "1";
  }

  if (typeof openModalBayar === "function") openModalBayar();
}

function closeModalBayar() {
  const modal = document.getElementById('modalBayar');
  if (modal) {
    modal.classList.add('hidden');
    modal.style.display = 'none';
  }
}

function updateSingleRowUI(idPay) {
  const item = fullPaymentData.find(x => x.id === idPay);
  if (!item) return;

  let rowElement = document.getElementById(`row-${idPay}`);
  if (rowElement) {
    rowElement.outerHTML = generateRowHTML(item);
  } else {
    applyFilters();
  }
}

// --- E. EDIT FULL / REVISI PAYMENT (MODAL EDIT) ---
async function editPaymentPro(payId) {
  if (!payId) return;
  currentRevId = payId;

  Swal.fire({
    title: 'Memuat Data...',
    background: '#1a1a1a',
    color: '#fff',
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';
    }
  });

  try {
    let { data: rows, error } = await dbClient
      .from('Data_Bayar')
      .select('*')
      .eq('id_bayar', payId);

    Swal.close();

    if (error) throw error;
    if (!rows || rows.length === 0) {
      return Swal.fire('Error', 'Data pembayaran tidak ditemukan', 'error');
    }

    const firstRow = rows[0];
    window.paymentRevisionSnapshotById[payId] = { ...firstRow };
    renderPaymentConsistencyStatus(
      'rev_consistency_status',
      `Siap dicek ulang setelah simpan untuk <b>${payId}</b> (${rows.length} baris).`,
      true
    );

    document.getElementById('rev_id_display').innerText = "PAYMENT ID: " + payId;
    document.getElementById('rev_rek_tujuan').innerText = "REK. TUJUAN: " + (firstRow.bank_rek_an || '-');
    document.getElementById('f_rev_id_edit').value = payId;
    document.getElementById('f_rev_jenis').value = firstRow.jenis || 'Transfer';

    const selectSumber = document.getElementById('f_rev_sumber_rek');
    if (selectSumber && firstRow.sumber_rek) {
      selectSumber.value = firstRow.sumber_rek;
      if (selectSumber.value !== firstRow.sumber_rek) {
        const newOption = document.createElement('option');
        newOption.value = firstRow.sumber_rek;
        newOption.textContent = firstRow.sumber_rek;
        selectSumber.appendChild(newOption);
        selectSumber.value = firstRow.sumber_rek;
      }
    } else if (selectSumber) {
      selectSumber.value = "";
    }

    if (firstRow.estimasi_bayar) {
      document.getElementById('f_rev_tgl_est').value = String(firstRow.estimasi_bayar).split('T')[0].split(' ')[0];
    } else if (firstRow.tgl_jth_tempo) {
      document.getElementById('f_rev_tgl_est').value = String(firstRow.tgl_jth_tempo).split('T')[0].split(' ')[0];
    } else {
      document.getElementById('f_rev_tgl_est').value = new Date().toISOString().split('T')[0];
    }

    document.getElementById('f_rev_catatan').value = firstRow.catatan || '';
    document.getElementById('f_rev_potongan').value = (firstRow.potongan && firstRow.potongan > 0) ? Number(firstRow.potongan).toLocaleString('id-ID') : '';
    document.getElementById('f_rev_admin').value = (firstRow.admin && firstRow.admin > 0) ? Number(firstRow.admin).toLocaleString('id-ID') : '';

    const tbody = document.getElementById('rev_table_body');
    if (tbody) {
      tbody.innerHTML = rows.map(r => `
        <tr class="border-b border-white/5">
          <td class="py-1 text-left font-mono text-xs">${r.no_invoice || '-'}</td>
          <td class="py-1 text-right text-xs">Rp ${Number(r.nominal || 0).toLocaleString('id-ID')}</td>
        </tr>
      `).join('');
    }

    let totalBruto = rows.reduce((acc, curr) => acc + Number(curr.nominal || 0), 0);
    const tfoot = document.getElementById('rev_table_foot');
    if (tfoot) {
      tfoot.innerHTML = `
        <tr class="text-orange-400 text-sm">
          <td class="pt-1 italic font-black uppercase text-xs">Total Akhir</td>
          <td class="text-right pt-1 font-black text-xs">Rp ${totalBruto.toLocaleString('id-ID')}</td>
        </tr>`;
    }

    const modal = document.getElementById('modalRevisiCepat');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

  } catch (err) {
    Swal.close();
    console.error("Gagal mengambil data revisi:", err);
    Swal.fire('Error', 'Gagal memuat data dari Supabase: ' + err.message, 'error');
  }
}

function closeRevisiCepat() {
  const modal = document.getElementById('modalRevisiCepat');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

async function prosesUpdateEstimasi() {
  const prevId = currentRevId;
  const idBaru = document.getElementById('f_rev_id_edit').value.trim();
  const sumberRekBaru = document.getElementById('f_rev_sumber_rek').value;
  const jenisBaru = document.getElementById('f_rev_jenis').value;
  const dateInput = document.getElementById('f_rev_tgl_est').value;
  const catatanBaru = document.getElementById('f_rev_catatan').value;

  const potonganBaru = normalizePaymentFieldValue('potongan', document.getElementById('f_rev_potongan').value);
  const adminBaru = normalizePaymentFieldValue('admin', document.getElementById('f_rev_admin').value);

  if (!dateInput) return Swal.fire('Peringatan', 'Tanggal tidak boleh kosong!', 'warning');
  if (!idBaru) return Swal.fire('Peringatan', 'ID Pembayaran tidak boleh kosong!', 'warning');

  const result = await Swal.fire({
    title: 'Simpan Perubahan?',
    text: `Update data untuk ID ${prevId}`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#0891b2',
    background: '#1a1a1a',
    color: '#fff',
    didOpen: () => {
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';
    }
  });

  if (!result.isConfirmed) return;

  Swal.fire({
    title: 'Menyimpan...',
    allowOutsideClick: false,
    background: '#1a1a1a',
    color: '#fff',
    didOpen: () => {
      Swal.showLoading();
      const swalContainer = document.querySelector('.swal2-container');
      if (swalContainer) swalContainer.style.zIndex = '999999';
    }
  });

  try {
    const updatePayload = {
      id_bayar: idBaru,
      sumber_rek: sumberRekBaru,
      jenis: jenisBaru,
      tgl_jth_tempo: dateInput,
      estimasi_bayar: dateInput + ' 07:00:00',
      catatan: catatanBaru,
      potongan: potonganBaru,
      admin: adminBaru
    };

    const { error } = await dbClient
      .from('Data_Bayar')
      .update(updatePayload)
      .eq('id_bayar', prevId);

    if (error) throw error;

    const { data: relatedRows } = await dbClient
      .from('Data_Bayar')
      .select('no_invoice')
      .eq('id_bayar', idBaru);

    if (relatedRows && relatedRows.length > 0) {
      const listInvNo = relatedRows.map(r => r.no_invoice).filter(Boolean);
      if (listInvNo.length > 0) {
        await dbClient
          .from('Data_Beli')
          .update({ estimasi_bayar: dateInput })
          .in('invbeli', listInvNo);
      }
    }

    Swal.close();

    const prevSnap = window.paymentRevisionSnapshotById[prevId] || {};
    window.paymentRevisionSnapshotById[idBaru] = { ...prevSnap, ...updatePayload };
    if (idBaru !== prevId) delete window.paymentRevisionSnapshotById[prevId];

    const checkRes = await verifyAndSyncPaymentConsistency(idBaru, 'rev_consistency_status');

    if (typeof showUINotif === "function") {
      showUINotif(
        checkRes.consistent
          ? "Data pembayaran diperbarui & 12 kolom konsisten (✅)."
          : "Data diperbarui; cek ulang menemukan perbedaan.",
        checkRes.consistent ? "success" : "warning"
      );
    }

    closeRevisiCepat();

    const masterItem = fullPaymentData.find(item => item.id === prevId);
    if (masterItem) {
      masterItem.id = idBaru;
      masterItem.sumberRek = sumberRekBaru;
      masterItem.jenis = jenisBaru;
      masterItem.estimasi = dateInput;
      masterItem.catatan = catatanBaru;
      masterItem.potongan = potonganBaru;
      masterItem.admin = adminBaru;
      masterItem.totalBersih = masterItem.subtotalBruto - potonganBaru + adminBaru;
    }

    currentRevId = idBaru;
    applyFilters();

  } catch (err) {
    Swal.close();
    console.error("Gagal update pembayaran:", err);
    Swal.fire('Error', 'Gagal memperbarui data: ' + err.message, 'error');
  }
}
// --- F. HAPUS PAYMENT & RESET Data_Beli MENJADI 'SIMPAN' ---
async function hapusSeluruhPayment() {
  if (!currentRevId) return;

  Swal.fire({
    title: 'Hapus Payment?',
    text: `ID ${currentRevId} akan dihapus permanen dari database.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'YA, HAPUS!',
    cancelButtonText: 'Batal',
    background: '#1a1a1a',
    color: '#fff'
  }).then(async (result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: 'Menghapus...',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });

      try {
        const { data: relatedRows, error: fetchErr } = await dbClient
          .from('Data_Bayar')
          .select('no_invoice')
          .eq('id_bayar', currentRevId);

        if (fetchErr) throw fetchErr;

        // 1. Hapus dari Data_Bayar
        const { error: deleteError } = await dbClient
          .from('Data_Bayar')
          .delete()
          .eq('id_bayar', currentRevId);

        if (deleteError) throw deleteError;

        // 2. Reset Data_Beli ke 'SIMPAN' secara langsung tanpa RPC
        if (relatedRows && relatedRows.length > 0) {
          const listInvNo = relatedRows.map(r => r.no_invoice).filter(Boolean);
          if (listInvNo.length > 0) {
            await dbClient
              .from('Data_Beli')
              .update({
                statusbeli: 'SIMPAN',
                estimasi_bayar: null,
                tanggal_proses: null,
                tanggal_edar: null,
                tanggal_lunas: null
              })
              .in('invbeli', listInvNo);
          }
        }

        Swal.close();
        if (typeof showUINotif === "function") showUINotif("Data pembayaran berhasil dihapus", "success");
        closeRevisiCepat();
        
        fullPaymentData = fullPaymentData.filter(item => item.id !== currentRevId);
        applyFilters();

      } catch (err) {
        Swal.close();
        console.error("Gagal menghapus pembayaran:", err);
        Swal.fire('Error', 'Gagal menghapus data: ' + err.message, 'error');
      }
    }
  });
}

function makeEditableCatatan(div, id) {
  if (div.querySelector('input')) return;

  const val = div.innerText.includes('klik isi') ? '' : div.innerText.trim();
  
  div.innerHTML = `<input type="text" value="${val}" 
                    class="bg-black text-white w-full border border-blue-500 p-1 rounded text-[10px]" 
                    onblur="saveCatatanGiro(this, '${id}')" 
                    onkeydown="if(event.key==='Enter') this.blur()">`;
  
  const input = div.querySelector('input');
  input.defaultValue = val;
  input.focus();
  input.select();
}

async function saveCatatanGiro(input, id) {
  const newValue = input.value.trim();
  const div = input.parentElement;
  div.style.backgroundColor = "rgba(59, 130, 246, 0.1)";

  try {
    const { error } = await dbClient
      .from('Data_Bayar')
      .update({ catatan: newValue })
      .eq('id_bayar', id);

    div.style.backgroundColor = "transparent";
    if (error) throw error;

    const item = fullPaymentData.find(x => x.id === id);
    if (item) item.catatan = newValue;

    div.innerHTML = newValue ? 
      `<div class="text-[8px] text-blue-400 italic leading-tight">${newValue}</div>` : 
      `<div class="text-[8px] text-slate-500 italic leading-tight">klik isi catatan</div>`;
    
    div.setAttribute('onclick', `makeEditableCatatan(this, '${id}')`);
    showUINotif("Catatan berhasil disimpan", "success");

  } catch (err) {
    div.style.backgroundColor = "transparent";
    console.error("Gagal menyimpan catatan:", err);
    showUINotif("Gagal menyimpan catatan", "error");
    
    const fallbackVal = input.defaultValue;
    div.innerHTML = fallbackVal ? 
      `<div class="text-[8px] text-blue-400 italic leading-tight">${fallbackVal}</div>` : 
      `<div class="text-[8px] text-slate-500 italic leading-tight">klik isi catatan</div>`;
    
    div.setAttribute('onclick', `makeEditableCatatan(this, '${id}')`);
  }
}

function showDetailInvoice(idBayar) {
  const target = fullPaymentData.find(item => item.id === idBayar);
  if (!target) return;

  const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  
  // Deteksi mode terang atau gelap secara akurat
  const isLight = document.body.classList.contains('light-mode') || 
                  document.body.classList.contains('light') || 
                  document.documentElement.classList.contains('light');

  // Warna dinamis: Hitam/Gelap saat mode malam, Putih saat mode terang
  const bgColor = isLight ? '#ffffff' : '#111622'; 
  const textColor = isLight ? '#0f172a' : '#f1f5f9';
  const mutedColor = isLight ? '#64748b' : '#94a3b8';
  const borderColor = isLight ? '#e2e8f0' : 'rgba(255, 255, 255, 0.1)';
  const tableHeadBg = isLight ? '#f1f5f9' : 'rgba(0, 0, 0, 0.2)';

  let detailRows = "";
  target.detailInvoices.forEach((inv, i) => {
    detailRows += `
      <tr style="border-bottom: 1px solid ${borderColor};" class="text-left text-xs hover:bg-white/5">
        <td class="p-2 text-cyan-500 font-bold">${i + 1}</td>
        <td class="p-2 font-bold" style="color: ${textColor};">${inv.noInvoice || '-'}</td>
        <td class="p-2 italic text-[10px]" style="color: ${mutedColor};">${inv.cabang || '-'}</td>
        <td class="p-2 text-emerald-400 font-mono font-bold text-right">${fmt(inv.nominal)}</td>
        <td class="p-2 italic" style="color: ${mutedColor};">${inv.catatan || '-'}</td>
      </tr>`;
  });

  const potongan = target.potongan || 0;
  const admin = target.admin || 0;
  const totalNet = target.totalBersih;

  Swal.fire({
    title: `<span class="font-black tracking-wider uppercase text-[15px]" style="color: ${textColor};">Detail ID: ${target.id}</span>`,
    background: bgColor, // <-- Mengatur background popup secara langsung di sini
    color: textColor,    // <-- Mengatur warna teks utama popup
    width: '700px',
    showCloseButton: true,
    closeButtonHtml: '<span class="bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold px-3 py-1.5 rounded shadow-lg transition-all flex items-center justify-center mt-3 mr-4">X</span>',
    html: `
      <div class="text-left text-xs space-y-1 pb-3 mb-3 font-mono mt-2" style="border-bottom: 1px solid ${borderColor};">
        <div class="flex gap-2">
          <span class="w-24" style="color: ${mutedColor};">SUPPLIER:</span>
          <span class="font-bold flex-1" style="color: ${textColor};">${target.kodeSupp}</span>
          <span class="w-24" style="color: ${mutedColor};">BANK:</span>
          <span class="font-bold flex-1" style="color: ${textColor};">${target.bankRekAn || '-'}</span>
        </div>
        <div class="flex gap-2">
          <span class="w-24" style="color: ${mutedColor};">ESTIMASI:</span>
          <span class="font-bold flex-1" style="color: ${textColor};">${target.estimasi || '-'}</span>
          <span class="w-24" style="color: ${mutedColor};">JENIS:</span>
          <span class="font-bold flex-1" style="color: ${textColor};">${target.jenis}</span>
        </div>
      </div>
      
      <div class="max-h-[250px] overflow-y-auto custom-scrollbar">
        <table class="w-full border-collapse">
          <thead>
            <tr class="uppercase text-[9px]" style="background-color: ${tableHeadBg}; color: ${mutedColor};">
              <th class="p-2 text-left">No</th>
              <th class="p-2 text-left">No. Invoice</th>
              <th class="p-2 text-left">Cabang</th>
              <th class="p-2 text-right">Nominal</th>
              <th class="p-2 text-left">Catatan</th>
            </tr>
          </thead>
          <tbody>${detailRows}</tbody>
        </table>
      </div>
      
      <div class="text-right pt-3 mt-2 space-y-1" style="border-top: 1px solid ${borderColor};">
        ${potongan > 0 ? `<div><span class="text-[10px] mr-3" style="color: ${mutedColor};">Potongan</span><span class="text-rose-500 font-mono">- ${fmt(potongan)}</span></div>` : ''}
        ${admin > 0 ? `<div><span class="text-[10px] mr-3" style="color: ${mutedColor};">Admin</span><span class="text-blue-500 font-mono">+ ${fmt(admin)}</span></div>` : ''}
        <div class="pt-2" style="border-top: 1px solid ${borderColor};">
          <span class="text-[10px] uppercase font-bold mr-3" style="color: ${textColor};">Total Bersih (Nett)</span>
          <span class="text-emerald-400 font-black text-lg font-mono">${fmt(totalNet)}</span>
        </div>
      </div>
    `,
    confirmButtonText: '<i class="fas fa-print mr-1.5"></i> CETAK NOTA',
    confirmButtonColor: '#0891b2'
  }).then((result) => {
    if (result.isConfirmed) {
      cetakNotaSatuanLangsung(target.id);
    }
  });
}
async function cetakNotaSatuanLangsung(idBayar) {
  if (!idBayar) {
    return Swal.fire({ 
      icon: 'warning', 
      title: 'ID Tidak Valid', 
      text: 'ID Pembayaran tidak ditemukan.', 
      background: '#1e293b', 
      color: '#f1f5f9' 
    });
  }

  Swal.fire({ 
    title: 'Menyiapkan Nota...', 
    allowOutsideClick: false, 
    background: '#1e293b',
    color: '#f1f5f9',
    didOpen: () => { Swal.showLoading(); } 
  });

  try {
    const filterParams = {
      id_list: [idBayar],
      id_payment: "",
      kode_supplier: "",
      tgl_mulai: "",
      tgl_selesai: ""
    };

    const [dataListFinal, companyInfo] = await Promise.all([
      fetchCetakDataFromSupabase(filterParams),
      getCompanyProfileAndLogo()
    ]);

    if (!dataListFinal || dataListFinal.length === 0) {
      Swal.close();
      return Swal.fire({ 
        icon: 'info', 
        title: 'Tidak Ditemukan', 
        text: `Data nota untuk ID ${idBayar} tidak ditemukan di database.`, 
        background: '#1e293b', 
        color: '#f1f5f9' 
      });
    }

    Swal.close();
    const contentHtml = generateTemplateHTML(dataListFinal, companyInfo.profil, companyInfo.logoBase64);
    bukaJendelaPreview(contentHtml);

  } catch (err) {
    console.error("Gagal mencetak nota instan:", err);
    Swal.fire({ 
      icon: 'error', 
      title: 'Gagal', 
      text: err.message || 'Terjadi kesalahan saat menyiapkan nota.', 
      background: '#1e293b', 
      color: '#f1f5f9' 
    });
  }
}

function showUINotif(msg, type) {
  Swal.fire({
    title: type === 'success' ? 'Berhasil!' : 'Perhatian',
    text: msg,
    icon: type,
    timer: 2500,
    showConfirmButton: false,
    background: '#1a1a1a',
    color: '#fff',
    toast: true,
    position: 'top-end',
    iconColor: type === 'success' ? '#10b981' : '#ef4444',
    customClass: { popup: 'glass-toast' }
  });
}

// ==========================================
// MODUL CETAK & PREVIEW NATIVE SUPABASE (TERBARU & BERSIH)
// ==========================================

// 1. Fungsi Terbilang Aman & Akurat untuk Semua Nilai
function terbilang(nilai) {
  let angka = Math.floor(Math.abs(Number(nilai) || 0));
  if (angka === 0) return "Nol";

  const satuan = [
    "", "Satu", "Dua", "Tiga", "Empat", "Lima",
    "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"
  ];

  function konversiRatusan(n) {
    n = Math.floor(Number(n) || 0);
    if (n === 0) return "";
    if (n < 12) return satuan[n];
    if (n < 20) return `${satuan[n - 10]} Belas`;
    if (n < 100) {
      const puluh = Math.floor(n / 10);
      const sisa = n % 10;
      return `${satuan[puluh]} Puluh${sisa > 0 ? " " + satuan[sisa] : ""}`;
    }
    if (n < 200) {
      const sisa = n % 100;
      return `Seratus${sisa > 0 ? " " + konversiRatusan(sisa) : ""}`;
    }
    const ratus = Math.floor(n / 100);
    const sisa = n % 100;
    return `${satuan[ratus]} Ratus${sisa > 0 ? " " + konversiRatusan(sisa) : ""}`;
  }

  const bagian = [];

  const triliun = Math.floor(angka / 1_000_000_000_000);
  angka %= 1_000_000_000_000;

  const milyar = Math.floor(angka / 1_000_000_000);
  angka %= 1_000_000_000;

  const juta = Math.floor(angka / 1_000_000);
  angka %= 1_000_000;

  const ribu = Math.floor(angka / 1_000);
  const sisaSatuan = angka % 1_000;

  if (triliun > 0) {
    bagian.push(`${konversiRatusan(triliun)} Triliun`);
  }
  if (milyar > 0) {
    bagian.push(`${konversiRatusan(milyar)} Milyar`);
  }
  if (juta > 0) {
    bagian.push(`${konversiRatusan(juta)} Juta`);
  }
  if (ribu > 0) {
    if (ribu === 1) {
      bagian.push("Seribu");
    } else {
      bagian.push(`${konversiRatusan(ribu)} Ribu`);
    }
  }
  if (sisaSatuan > 0) {
    bagian.push(konversiRatusan(sisaSatuan));
  }

  return bagian.join(" ").trim();
}

// 2. Format Tanggal
function formatTglIndo(tglStr) {
  if (!tglStr) return "-";
  const d = new Date(tglStr);
  if (isNaN(d.getTime())) return String(tglStr).split(' ')[0] || "-";
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTglSingkat(tglStr) {
  if (!tglStr) return "-";
  const d = new Date(tglStr);
  if (isNaN(d.getTime())) return String(tglStr).split(' ')[0] || "-";
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = String(d.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

// 3. Ambil Profil & Logo Base64 dari Supabase Storage (Dijamin Tampil Sempurna)
async function getCompanyProfileAndLogo() {
  let profil = {
    namaprofil: "PT. RITEL PERKAKAS SOLUSINDO",
    alamat: "JL. BOULEVARD RAYA BLOK WD2 NO. 21-22, KELAPA GADING TIMUR",
    alamat2: "JAKUT",
    kontak: "0852 8783 1833",
    kontak2: "0813 9981 1042"
  };

  try {
    const { data: profData, error: profErr } = await dbClient.from('profil').select('*').limit(1);
    if (!profErr && profData && profData.length > 0) {
      profil = { ...profil, ...profData[0] };
    }
  } catch (e) {
    console.warn("Gagal mengambil profil perusahaan:", e);
  }

  let logoBase64 = "";
  try {
    const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
    if (!error && data) {
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(data);
      });
    }
  } catch (e) {
    console.warn("Gagal memuat logo dari Supabase Storage:", e);
  }

  return { profil, logoBase64 };
}

// 4. Ambil Data Cetak dari Supabase
async function fetchCetakDataFromSupabase(f) {
  try {
    let query = dbClient.from('Data_Bayar').select('*');

    if (f.id_list && f.id_list.length > 0) {
      query = query.in('id_bayar', f.id_list);
    } else {
      if (f.id_payment) query = query.ilike('id_bayar', `%${f.id_payment.trim()}%`);
      if (f.kode_supplier) query = query.ilike('kode_supp', `%${f.kode_supplier.trim()}%`);
      if (f.tgl_mulai && f.tgl_selesai) {
        query = query.gte('tanggal', f.tgl_mulai).lte('tanggal', f.tgl_selesai);
      }
    }

    const { data: records, error } = await query.order('id', { ascending: false });
    if (error) throw error;
    if (!records || records.length === 0) return [];

    const resultMap = {};

    records.forEach(row => {
      const id = row.id_bayar ? row.id_bayar.trim() : "";
      if (!id) return;

      const invData = {
        no: row.no_invoice || "-",
        tgl: formatTglSingkat(row.tgl_invoice || row.tanggal),
        val: Number(row.nominal || 0),
        cabang: row.cabang || "-",
        jthTempo: row.tgl_jth_tempo || (row.estimasi_bayar ? row.estimasi_bayar.split(' ')[0] : "-")
      };

      if (resultMap[id]) {
        resultMap[id].invoices.push(invData);
        resultMap[id].total += invData.val;
      } else {
        resultMap[id] = {
          id: id,
          supplier: row.kode_supp || "-",
          admin_name: row.username || "ADMIN",
          jenis: row.jenis || "-",
          bank: row.bank_rek_an || "-",
          rekSumber: row.sumber_rek || "-",
          tglBuat: row.tanggal || "-",
          estimasi: row.estimasi_bayar || row.tgl_jth_tempo || "-",
          invoices: [invData],
          total: invData.val,
          catatan: row.catatan || "",
          potongan: Number(row.potongan || 0),
          admin: Number(row.admin || 0)
        };
      }
    });

    return Object.values(resultMap).map(item => {
      item.nett = Math.max(0, item.total - item.potongan + item.admin);
      return item;
    });

  } catch (err) {
    console.error("Gagal mengambil data cetak:", err);
    throw err;
  }
}

// 5. Kontrol Modal
function openModalCetak() {
  const modal = document.getElementById('modalCetakAdvanced');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeModalCetak() {
  const modal = document.getElementById('modalCetakAdvanced');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  ['printID', 'printSupplier', 'printDateStart', 'printDateEnd'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  const chkMaster = document.getElementById('checkAllInvoice');
  if (chkMaster) chkMaster.checked = false;

  const tBody = document.getElementById('bodyChecklistPrint');
  if (tBody) {
    tBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center p-10 text-gray-500 italic text-[10px] tracking-widest">
          BELUM ADA DATA. SILAKAN CARI...
        </td>
      </tr>`;
  }
}

// 6. Proses Cetak Utama
async function prosesCetak(mode) {
  const checkboxes = document.querySelectorAll('.chk-print-item:checked');
  let listID = [];
  checkboxes.forEach(chk => listID.push(chk.value));

  const filterParams = {
    id_list: listID,
    id_payment: document.getElementById('printID') ? document.getElementById('printID').value.trim() : "",
    kode_supplier: document.getElementById('printSupplier') ? document.getElementById('printSupplier').value.trim() : "",
    tgl_mulai: document.getElementById('printDateStart') ? document.getElementById('printDateStart').value : "",
    tgl_selesai: document.getElementById('printDateEnd') ? document.getElementById('printDateEnd').value : ""
  };

  if (listID.length === 0 && !filterParams.id_payment && !filterParams.kode_supplier && !filterParams.tgl_mulai) {
    Swal.fire({ icon: 'warning', title: 'Data Belum Dipilih', text: 'Pilih data melalui checkbox atau masukkan kriteria pencarian!' });
    return;
  }

  Swal.fire({
    title: 'Memproses Data & Profil...',
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  try {
    const [dataListFinal, companyInfo] = await Promise.all([
      fetchCetakDataFromSupabase(filterParams),
      getCompanyProfileAndLogo()
    ]);

    if (!dataListFinal || dataListFinal.length === 0) {
      return Swal.fire('Tidak Ditemukan', 'Tidak ada data yang sesuai dengan kriteria Anda.', 'info');
    }

    Swal.fire({
      icon: 'success',
      title: 'Berhasil!',
      text: `Ditemukan ${dataListFinal.length} nota.`,
      timer: 1500,
      showConfirmButton: false
    });

    const contentHtml = generateTemplateHTML(dataListFinal, companyInfo.profil, companyInfo.logoBase64);

    if (mode === 'preview') {
      bukaJendelaPreview(contentHtml);
    } else {
      downloadPDFLangsung(contentHtml, dataListFinal.length);
    }

  } catch (err) {
    console.error("Gagal proses cetak:", err);
    Swal.fire('Error', 'Terjadi kesalahan saat memproses data cetak: ' + err.message, 'error');
  }
}

function bukaJendelaPreview(contentHtml) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    Swal.fire('Perhatian', 'Popup diblokir oleh browser Anda. Izinkan popup untuk mencetak.', 'warning');
    return;
  }
  printWindow.document.write(contentHtml);
  printWindow.document.close();
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
}

async function downloadPDFLangsung(contentHtml, totalNota) {
  Swal.fire({
    title: `Mengekspor ${totalNota} Nota ke PDF...`,
    allowOutsideClick: false,
    didOpen: () => { Swal.showLoading(); }
  });

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = contentHtml;
  document.body.appendChild(tempDiv);

  const opt = {
    margin: 10,
    filename: `Nota_Bayar_${new Date().getTime()}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  try {
    await html2pdf().set(opt).from(tempDiv).save();
    Swal.close();
  } catch (e) {
    console.error(e);
    Swal.fire('Gagal Export', 'Terjadi kesalahan saat membuat PDF.', 'error');
  } finally {
    document.body.removeChild(tempDiv);
  }
}

// 7. Pencarian Checklist
async function cariDataUntukChecklist() {
  const printIDVal = document.getElementById('printID')?.value.trim() || '';
  const printSupplierVal = document.getElementById('printSupplier')?.value.trim() || '';
  const printDateStartVal = document.getElementById('printDateStart')?.value || '';
  const printDateEndVal = document.getElementById('printDateEnd')?.value || '';

  const tBody = document.getElementById('bodyChecklistPrint');
  if (!tBody) return;

  tBody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center p-12">
        <div class="inline-block animate-spin rounded-full h-4 w-4 border-2 border-cyan-500 border-t-transparent mb-1"></div>
        <div class="text-cyan-400 font-bold text-[9px] tracking-widest uppercase">Membaca Database Supabase...</div>
      </td>
    </tr>`;

  try {
    let query = dbClient.from('Data_Bayar').select('*');

    if (printIDVal) query = query.ilike('id_bayar', `%${printIDVal}%`);
    if (printSupplierVal) query = query.ilike('kode_supp', `%${printSupplierVal}%`);
    if (printDateStartVal && printDateEndVal) {
      query = query.gte('tanggal', printDateStartVal).lte('tanggal', printDateEndVal);
    }

    const { data: records, error } = await query.order('id', { ascending: false });
    if (error) throw error;

    if (!records || records.length === 0) {
      tBody.innerHTML = `<tr><td colspan="6" class="text-center p-10 text-rose-400 font-bold text-[9px] uppercase tracking-wider">TIDAK ADA DATA DITEMUKAN</td></tr>`;
      return;
    }

    const resultMap = {};
    records.forEach(row => {
      const id = row.id_bayar ? row.id_bayar.trim() : "";
      if (!id) return;

      const nominal = Number(row.nominal || 0);
      const potongan = Number(row.potongan || 0);
      const admin = Number(row.admin || 0);

      if (resultMap[id]) {
        resultMap[id].totalBruto += nominal;
      } else {
        resultMap[id] = {
          id: id,
          supplier: row.kode_supp || "-",
          tglBuat: row.tanggal || "-",
          jenis: row.jenis || "-",
          estimasi: row.estimasi_bayar || row.tgl_jth_tempo || "-",
          totalBruto: nominal,
          potongan: potongan,
          admin: admin
        };
      }
    });

    const dataList = Object.values(resultMap).map(item => {
      item.total = item.totalBruto - item.potongan + item.admin;
      return item;
    });

    const chkMaster = document.getElementById('checkAllInvoice');
    if (chkMaster) chkMaster.checked = true;

    let html = '';
    dataList.forEach(item => {
      const totalFmt = Math.round(item.total).toLocaleString('id-ID');
      const tglBuat = item.tglBuat || '-';
      const jenisBeli = item.jenis || '-';
      const estBayar = item.estimasi ? item.estimasi.split(' ')[0] : '-';

      html += `
        <tr class="border-b border-white/5 hover:bg-white/5 transition-all text-[10px] group">
          <td class="p-2 text-center">
            <input type="checkbox" class="chk-print-item accent-cyan-500 w-3.5 h-3.5 cursor-pointer" value="${item.id}" checked>
          </td>
          <td class="p-2 text-gray-400 whitespace-nowrap text-[9px]">${tglBuat}</td>
          <td class="p-2 group-hover:text-cyan-400 transition-colors truncate">
            <span class="font-bold text-white block tracking-wider">${item.id}</span>
            <span class="text-[9px] text-gray-500 block truncate">${item.supplier}</span>
          </td>
          <td class="p-2 text-gray-300 font-medium truncate text-[9px]">${jenisBeli}</td>
          <td class="p-2 text-right font-black text-cyan-400 whitespace-nowrap">Rp ${totalFmt}</td>
          <td class="p-2 text-right text-amber-400 font-medium whitespace-nowrap text-[9px]">${estBayar}</td>
        </tr>`;
    });

    tBody.innerHTML = html;

  } catch (err) {
    console.error("Gagal memuat data checklist:", err);
    tBody.innerHTML = `<tr><td colspan="6" class="text-center p-10 text-rose-500 text-[9px]">Error: ${err.message}</td></tr>`;
  }
}

// 8. Utility Checkbox & Reset
function toggleSelectAllInvoice(masterCheckbox) {
  const checkboxes = document.querySelectorAll('.chk-print-item');
  checkboxes.forEach(chk => {
    chk.checked = masterCheckbox.checked;
  });
}

function resetModalCetak() {
  ['printID', 'printSupplier', 'printDateStart', 'printDateEnd'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  const chkMaster = document.getElementById('checkAllInvoice');
  if (chkMaster) chkMaster.checked = false;

  const tBody = document.getElementById('bodyChecklistPrint');
  if (tBody) {
    tBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center p-10 text-gray-500 italic text-[10px] tracking-widest">
          BELUM ADA DATA. SILAKAN CARI...
        </td>
      </tr>`;
  }

  if (typeof Swal !== 'undefined') {
    const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
    Toast.fire({ icon: 'info', title: 'Tampilan telah dikosongkan' });
  }
}

// ==========================================
// 9. TEMPLATE HTML CETAK NOTA (LOGO BASE64 & TANPA KOTAK ID KANAN ATAS)
// ==========================================

function generateTemplateHTML(dataList, profil = {}, logoBase64 = "") {
  let html = `<html><head><style>
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 10px;
      color: #000 !important;
      font-size: 9px;
      line-height: 1.2;
      background: #fff !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    * { color: #000; }

    .payment-block { page-break-inside: avoid !important; break-inside: avoid; border-bottom: 2px dashed #000; padding-bottom: 10px; margin-bottom: 15px; background: #fff; }

    /* Header Perusahaan Bersih */
    .header-table { width: 100%; border-collapse: collapse; border-bottom: 1.5px solid #000; padding-bottom: 5px; margin-bottom: 8px; }
    .header-logo { width: 50px; vertical-align: middle; }
    .header-info { vertical-align: middle; padding-left: 8px; }
    .header-info h2 { margin: 0; font-size: 13px; font-weight: bold; text-transform: uppercase; color: #000 !important; }
    .header-info p { margin: 2px 0; font-size: 7.5px; color: #000 !important; }

    /* Judul Form & Info Detail */
    .judul-form { text-align: center; margin: 6px 0; }
    .judul-form h3 { margin: 2px 0; font-size: 11px; text-decoration: underline; font-weight: bold; color: #000 !important; }
    .judul-form p { margin: 2px 0; font-size: 9px; font-weight: bold; color: #000 !important; }
    .info-bar { font-size: 9px; margin-bottom: 6px; font-weight: bold; color: #000 !important; }

    /* Tabel Invoice */
    table.data-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    table.data-table th { border-bottom: 1px solid #000; padding: 3px; font-size: 8px; text-align: left; background-color: #eee !important; color: #000 !important; text-transform: uppercase; }
    table.data-table td { padding: 3px; font-size: 8px; border-bottom: 0.5px solid #ddd; color: #000 !important; }
    .text-cabang { font-weight: bold; color: #d32f2f !important; text-transform: uppercase; }

    /* Bagian Bawah / Summary */
    .footer-section { margin-top: 6px; border-top: 1px dashed #ccc; padding-top: 4px; font-size: 8.5px; color: #000 !important; }
    .summary-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .summary-table td { border: none; padding: 1px 0; font-size: 9px; color: #000 !important; }

    .estimasi-box { display: inline-block; background-color: #ffff00 !important; font-weight: bold; padding: 2px 6px; font-size: 8.5px; margin-top: 6px; border: 1px solid #ccc; color: #000 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }

    /* Tanda Tangan */
    .sign-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .sign-table td { border: none; text-align: center; font-size: 8.5px; width: 50%; vertical-align: top; color: #000 !important; }
    .sign-space { height: 35px; }
    .sign-name { border-top: 1px solid #000; display: inline-block; min-width: 100px; font-weight: bold; padding-top: 2px; color: #000 !important; }
  </style></head><body>`;

  if (!dataList || dataList.length === 0) {
    return "<html><body><p>Tidak ada data untuk dicetak.</p></body></html>";
  }

  const namaPt = profil.namaprofil || "PT. RITEL PERKAKAS SOLUSINDO";
  const alamat1 = profil.alamat || "JL. BOULEVARD RAYA BLOK WD2 NO. 21-22, KELAPA GADING TIMUR";
  const alamat2 = profil.alamat2 || "JAKUT";
  const kontak1 = profil.kontak || "0852 8783 1833";
  const kontak2 = profil.kontak2 || "0813 9981 1042";

  for (let i = 0; i < dataList.length; i++) {
    const d = dataList[i];
    const estimasiFormatted = formatTglIndo(d.estimasi);
    const rawTglBuat = d.tglBuat || d.tanggal;
    const tglJakartaFormatted = formatTglIndo(rawTglBuat);

    html += `<div class="payment-block">`;

    // Header Tabel (Logo Base64 & Profil Perusahaan Saja)
    html += `<table class="header-table"><tr>`;
    if (logoBase64) {
      html += `<td class="header-logo"><img src="${logoBase64}" style="width:45px;"></td>`;
    }
    html += `<td class="header-info">
              <h2>${namaPt}</h2>
              <p>${alamat1}${alamat2 ? ", " + alamat2 : ""}</p>
              <p>WA: ${kontak1}${kontak2 ? " / " + kontak2 : ""}</p>
             </td>
             </tr></table>`;

    // Judul & Info Supplier
    html += `<div class="judul-form">
               <h3>FORM PEMBAYARAN</h3>
               <p>ID: ${d.id}</p>
             </div>`;
    html += `<div class="info-bar">Supplier: ${d.supplier} | Metode: ${d.jenis} | Rek: ${d.bank}</div>`;

    // Tabel Invoice
    html += `<table class="data-table"><thead>
               <tr>
                 <th>NO. INVOICE</th>
                 <th>CABANG</th>
                 <th>TGL INV</th>
                 <th>JATUH TEMPO</th>
                 <th style="text-align:right;">NOMINAL</th>
               </tr>
             </thead><tbody>`;

    let akumulasiTotalInvoice = 0;
    if (d.invoices && Array.isArray(d.invoices)) {
      for (let j = 0; j < d.invoices.length; j++) {
        const inv = d.invoices[j];
        const nominal = Number(inv.val || 0);
        akumulasiTotalInvoice += nominal;
        html += `<tr>
                   <td>${inv.no}</td>
                   <td class="text-cabang">${inv.cabang || "-"}</td>
                   <td>${inv.tgl}</td>
                   <td>${inv.jthTempo || "-"}</td>
                   <td style="text-align:right; font-weight:bold;">${nominal.toLocaleString('id-ID')}</td>
                 </tr>`;
      }
    }
    html += `</tbody></table>`;

    // Catatan & Sumber Rekening
    html += `<div class="footer-section">`;
    if (d.catatan) html += `<div><strong>Catatan:</strong> ${d.catatan}</div>`;
    if (d.rekSumber) html += `<div><strong>Sumber Rek:</strong> ${d.rekSumber}</div>`;

    const nominalPotongan = Number(d.potongan || 0);
    const nominalAdmin = Number(d.admin || 0);
    const nettPayment = Math.max(0, akumulasiTotalInvoice - nominalPotongan + nominalAdmin);

    const rawTerbilang = terbilang(nettPayment);
    const teksFinal = rawTerbilang
      ? (rawTerbilang.charAt(0).toUpperCase() + rawTerbilang.slice(1) + " Rupiah")
      : "Nol Rupiah";

    html += `<div><strong>Terbilang:</strong> ${teksFinal}</div>`;
    html += `</div>`;

    // Ringkasan Total & Nett
    html += `<table class="summary-table">
               <tr>
                 <td style="text-align:right; font-weight:bold;">TOTAL:</td>
                 <td style="text-align:right; font-weight:bold; width:120px;">Rp ${akumulasiTotalInvoice.toLocaleString('id-ID')}</td>
               </tr>`;
    if (nominalPotongan > 0) {
      html += `<tr>
                 <td style="text-align:right; color:#d32f2f;">POT:</td>
                 <td style="text-align:right; color:#d32f2f;">- Rp ${nominalPotongan.toLocaleString('id-ID')}</td>
               </tr>`;
    }
    if (nominalAdmin > 0) {
      html += `<tr>
                 <td style="text-align:right; color:#1976d2;">ADM:</td>
                 <td style="text-align:right; color:#1976d2;">+ Rp ${nominalAdmin.toLocaleString('id-ID')}</td>
               </tr>`;
    }
    html += `<tr>
               <td style="text-align:right; font-weight:bold; border-top:1px solid #000;">NETT:</td>
               <td style="text-align:right; font-weight:bold; border-top:1px solid #000; color:#2e7d32;">Rp ${nettPayment.toLocaleString('id-ID')}</td>
             </tr></table>`;

    // Estimasi & Tanggal Pembuatan
    html += `<div class="estimasi-box">Estimasi Pembayaran: ${estimasiFormatted}</div>`;
    html += `<div style="font-size: 8.5px; margin-top: 4px;">Jakarta, ${tglJakartaFormatted}</div>`;

    // Tanda Tangan
    html += `<table class="sign-table"><tr>
               <td>
                 <div>Dibuat Oleh,</div>
                 <div class="sign-space"></div>
                 <div><span class="sign-name">${d.admin_name || "ADMIN"}</span></div>
               </td>
               <td>
                 <div>Penerima,</div>
                 <div class="sign-space"></div>
                 <div><span class="sign-name">${d.supplier ? d.supplier.substring(0, 10) : "-"}</span></div>
               </td>
             </tr></table>`;

    html += `</div>`; // Tutup payment-block
  }

  html += `</body></html>`;
  return html;
}
// =========================================================================
// MODUL DASHBOARD FINANCE & GIRO (NATIVE SUPABASE & MATRIKS MINGGUAN AKURAT & NETTO)
// =========================================================================

let cacheGiroData = [];
let currentSortField = 'estimasiBayar';
let currentSortOrder = 'terbaru';

// 1. Helper: Tarik Seluruh Data Tanpa Batas (Bypass Limit 1000 Baris Supabase)
async function fetchAllData(tableName, selectQuery = '*') {
  let allData = [];
  let pageSize = 1000;
  let page = 0;
  let hasMore = true;

  while (hasMore) {
    const start = page * pageSize;
    const end = start + pageSize - 1;

    const { data, error } = await dbClient
      .from(tableName)
      .select(selectQuery)
      .range(start, end);

    if (error) {
      console.error(`Gagal mengambil data dari ${tableName}:`, error);
      throw error;
    }

    if (data && data.length > 0) {
      allData = allData.concat(data);
      if (data.length < pageSize) {
        hasMore = false;
      } else {
        page++;
      }
    } else {
      hasMore = false;
    }
  }

  return allData;
}

// 2. Helper: Tentukan Rentang 5 Minggu (Senin s.d. Minggu Murni Tanpa Jam)
function getWeeklyDateRanges() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayOfWeek = today.getDay(); // 0 = Minggu, 1 = Senin, dst.
  
  const diffToMonday = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  const currentMonday = new Date(today.getFullYear(), today.getMonth(), diffToMonday);
  currentMonday.setHours(0, 0, 0, 0);

  const weeks = [];
  
  for (let i = -2; i <= 2; i++) {
    const start = new Date(currentMonday);
    start.setDate(currentMonday.getDate() + (i * 7));
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(0, 0, 0, 0);

    const labelNames = ["Minggu -2", "Minggu -1", "Minggu Ini", "Minggu +1", "Minggu +2"];
    const formatDateStr = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

    weeks.push({
      index: i,
      title: labelNames[i + 2],
      rangeTeks: `${formatDateStr(start)} s.d ${formatDateStr(end)}`,
      start: start,
      end: end,
      draftTransfer: 0,
      draftGiro: 0,
      transfer: 0,
      giro_proses: 0,
      giro_beredar: 0,
      giro_cair: 0
    });
  }

  return weeks;
}

// Helper Internal: Agregasi Data_Bayar per ID agar Potongan & Admin Tidak Double
function aggregateDataBayar(dataBayar) {
  const mapId = {};

  dataBayar.forEach(row => {
    const id = row.id_bayar || row.id || ('ROW-' + Math.random());
    const nominal = Number(row.nominal || 0);
    
    if (!mapId[id]) {
      mapId[id] = {
        ...row,
        totalNominalBruto: nominal,
        // Potongan dan admin diambil dari baris pertama (atau diakumulasi jika diperlukan, di sini diambil nilai max/first unik per ID)
        potongan: Number(row.potongan || 0),
        admin: Number(row.admin || 0),
        // Hitung Netto Bersih per ID: Bruto Total - Potongan + Admin
        netto: 0 // nanti dikalkulasi setelah total bruto terkumpul
      };
    } else {
      mapId[id].totalNominalBruto += nominal;
      // Jika potongan/admin tersimpan di baris terpisah, ambil nilai non-zero
      if (Number(row.potongan || 0) > mapId[id].potongan) mapId[id].potongan = Number(row.potongan || 0);
      if (Number(row.admin || 0) > mapId[id].admin) mapId[id].admin = Number(row.admin || 0);
    }
  });

  // Hitung nilai netto final untuk setiap ID unik
  Object.values(mapId).forEach(item => {
    item.netto = item.totalNominalBruto - item.potongan + item.admin;
  });

  return Object.values(mapId);
}

// 3. Fungsi Utama Memuat Saldo, 5 Card, & Matriks Mingguan dari Supabase
async function loadOwnerDashboardData() {
  const container = document.getElementById("bodyMatriksFinance");
  if (container) {
    container.innerHTML = `
      <tr>
        <td colspan="6" class="p-8 text-center text-gray-400 font-sans animate-pulse">
          <i class="fas fa-sync fa-spin text-cyan-400"></i> Memuat Seluruh Data Tanpa Batas dari Supabase...
        </td>
      </tr>`;
  }

  try {
    const [rawBayar, dataMutasi] = await Promise.all([
      fetchAllData('Data_Bayar'),
      fetchAllData('Data_Mutasi')
    ]);

    // Agregasi Data_Bayar agar Netto akurat dan Potongan/Admin tidak double per ID
    const dataBayar = aggregateDataBayar(rawBayar);

    const kolomDanaMasuk = [
      'kgd_tunai', 'kgd_db_bca', 'kgd_cr_bca', 'kgd_cicilan_bca', 'kgd_qr_bca', 
      'cdk_tunai', 'grabmart_kgd', 'grabmart_cdk', 'grabmart_pkp', 'grabmart_cpy', 
      'transfer_kgd', 'transfer_cdk', 'transfer_pkp', 'transfer_cpy', 'office'
    ];

    // --- A. KALKULASI SALDO REKENING UTAMA ---
    function hitungSaldo(namaRekening, tipePembayaran) {
      let danaMasuk = 0;
      let danaKeluarOfficeDebit = 0;
      let danaKeluarBayar = 0;

      dataMutasi.forEach(row => {
        const rekBank = String(row.rek_bank || "").trim().toUpperCase();
        if (rekBank === namaRekening.toUpperCase()) {
          kolomDanaMasuk.forEach(col => {
            danaMasuk += Number(row[col] || 0);
          });
          danaKeluarOfficeDebit += Number(row.office_debit || 0);
        }
      });

      dataBayar.forEach(row => {
        const status = String(row.status || "").trim().toUpperCase();
        const jenis = String(row.jenis || "").trim().toUpperCase();
        const sumberRek = String(row.sumber_rek || "").trim().toUpperCase();

        if (sumberRek === namaRekening.toUpperCase() && (status === 'LUNAS' || status.includes('LUNAS'))) {
          if (tipePembayaran === 'GIRO') {
            if (jenis.includes('GIRO')) {
              danaKeluarBayar += row.netto; // Menggunakan nilai Netto
            }
          } else {
            if (!jenis.includes('GIRO')) {
              danaKeluarBayar += row.netto; // Menggunakan nilai Netto
            }
          }
        }
      });

      return danaMasuk - danaKeluarOfficeDebit - danaKeluarBayar;
    }

    const saldoBca2212 = hitungSaldo("BCA 2212", "GIRO");
    const saldoBca6702 = hitungSaldo("BCA 6702", "TRANSFER");
    const saldoMandiri = hitungSaldo("MANDIRI", "TRANSFER");
    const saldoBni = hitungSaldo("BNI", "TRANSFER");

    let kasMasuk = 0, kasOfficeDebit = 0, kasBayar = 0;
    dataMutasi.forEach(row => {
      const rek = String(row.rek_bank || "").trim().toUpperCase();
      if (!rek.includes("BCA") && !rek.includes("MANDIRI") && !rek.includes("BNI")) {
        kolomDanaMasuk.forEach(col => { kasMasuk += Number(row[col] || 0); });
        kasOfficeDebit += Number(row.office_debit || 0);
      }
    });
    dataBayar.forEach(row => {
      const status = String(row.status || "").trim().toUpperCase();
      const jenis = String(row.jenis || "").trim().toUpperCase();
      const sumberRek = String(row.sumber_rek || "").trim().toUpperCase();
      if ((!sumberRek.includes("BCA") && !sumberRek.includes("MANDIRI") && !sumberRek.includes("BNI")) && (status === 'LUNAS' || status.includes('LUNAS')) && !jenis.includes('GIRO')) {
        kasBayar += row.netto; // Menggunakan nilai Netto
      }
    });
    const kasBesar = kasMasuk - kasOfficeDebit - kasBayar;

    // --- B. KALKULASI 5 CARD RINGKASAN BAWAH ---
    let totalDraft = 0;
    let totalGiroProses = 0;
    let totalGiroBeredar = 0;
    let totalGiroCair = 0;

    dataBayar.forEach(row => {
      const netVal = row.netto; // Menggunakan nilai Netto unik per ID
      const jenis = String(row.jenis || "").trim().toUpperCase();
      const status = String(row.status || "").trim().toUpperCase();

      if ((jenis.includes('GIRO') || jenis.includes('TRANSFER')) && status.includes('DRAFT')) {
        totalDraft += netVal;
      }

      if (jenis.includes('GIRO')) {
        if (status.includes('PROSES')) {
          totalGiroProses += netVal;
        } else if (status.includes('BEREDAR') || status.includes('EDAR')) {
          totalGiroBeredar += netVal;
        } else if (status.includes('CAIR') || status.includes('LUNAS')) {
          totalGiroCair += netVal;
        }
      }
    });

    const estRealBca = saldoBca2212 - (totalGiroProses + totalGiroBeredar);

    window.DATA_SALDO_GLOBAL = {
      bca2212: saldoBca2212,
      bca6702: saldoBca6702,
      mandiri: saldoMandiri,
      bni: saldoBni,
      kasBesar: kasBesar,
      totalDraft: totalDraft,
      giroProses: totalGiroProses,
      giroBeredar: totalGiroBeredar,
      giroCair: totalGiroCair,
      estRealBca: estRealBca
    };

    const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID');

    if (document.getElementById("dashBca2212")) document.getElementById("dashBca2212").innerText = fmt(saldoBca2212);
    if (document.getElementById("dashBca6702")) document.getElementById("dashBca6702").innerText = fmt(saldoBca6702);
    if (document.getElementById("dashMandiri")) document.getElementById("dashMandiri").innerText = fmt(saldoMandiri);
    if (document.getElementById("dashBni")) document.getElementById("dashBni").innerText = fmt(saldoBni);
    if (document.getElementById("dashKasBesar")) document.getElementById("dashKasBesar").innerText = fmt(kasBesar);

    if (document.getElementById("dashTotalDraft")) document.getElementById("dashTotalDraft").innerText = fmt(totalDraft);
    if (document.getElementById("dashGiroProses")) document.getElementById("dashGiroProses").innerText = fmt(totalGiroProses);
    if (document.getElementById("dashGiroBeredar")) document.getElementById("dashGiroBeredar").innerText = fmt(totalGiroBeredar);
    if (document.getElementById("dashGiroCair")) document.getElementById("dashGiroCair").innerText = fmt(totalGiroCair);
    if (document.getElementById("dashEstBca")) document.getElementById("dashEstBca").innerText = fmt(estRealBca);

    // --- C. RENDER MATRIKS KEUANGAN MINGGUAN ---
    const matriksMingguan = generateWeeklyMatrix(dataBayar, dataMutasi);
    const m = matriksMingguan.slice(0, 5);

    m.forEach((mng, idx) => {
      const elHeader = document.getElementById("hMng" + idx);
      if (elHeader) {
        const labelCustom = ["Minggu -2", "Minggu -1", "Minggu Ini", "Minggu +1", "Minggu +2"];
        elHeader.className = `p-3 text-center border-b border-r border-white/15 bg-[#1c1f26] sticky top-0 z-20 ${idx === 2 ? 'bg-cyan-500/30 text-cyan-300 font-extrabold' : ''}`;
        elHeader.innerHTML = `
          <div class="font-black">${labelCustom[idx]}</div>
          <div class="text-[8px] text-gray-400 font-normal mt-0.5">${mng.rangeTeks}</div>
        `;
      }
    });

    let htmlRows = "";
    const rowsConfig = [
      { icon: "fa-file-invoice", label: "DRAFT TRANSFER", val: "draftTransfer", color: "blue" },
      { icon: "fa-file-contract", label: "DRAFT GIRO", val: "draftGiro", color: "yellow" },
      { icon: "fa-money-bill-transfer", label: "TOTAL TRANSFER", val: "transfer", color: "cyan" },
      { icon: "fa-lock", label: "GIRO PROSES", val: "giro_proses", color: "purple" },
      { icon: "fa-rocket", label: "GIRO BEREDAR", val: "giro_beredar", color: "orange" },
      { icon: "fa-check-circle", label: "GIRO CAIR / LUNAS", val: "giro_cair", color: "emerald" }
    ];

    rowsConfig.forEach(r => {
      const isEmerald = r.val === "giro_cair";
      htmlRows += `
        <tr class="border-b border-white/5 ${isEmerald ? 'bg-emerald-950/20' : ''}">
          <td class="p-3 text-left font-sans font-bold text-${r.color}-400 border-r border-white/5 sticky left-0 z-30 bg-[#131720] shadow-[2px_0_5px_rgba(0,0,0,0.6)] w-[170px] min-w-[170px] whitespace-nowrap">
            <i class="fas ${r.icon} mr-2"></i> ${r.label}
          </td>
          ${m.map((week, idx) => `
            <td class="p-3 text-center border-r border-white/5 font-bold whitespace-nowrap ${idx === 2 ? 'bg-' + r.color + '-500/10' : ''}">
              ${fmt(week[r.val] || 0)}
            </td>
          `).join('')}
        </tr>`;
    });

    if (container) container.innerHTML = htmlRows;

  } catch (err) {
    console.error("Gagal memuat data dashboard finance:", err);
    if (container) container.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-rose-400">Gagal memuat data: ${err.message}</td></tr>`;
  }
}

// 4. Kalkulasi Data Matriks Mingguan Menggunakan Nilai Netto Teragregasi
function generateWeeklyMatrix(dataBayarAgregasi, dataMutasi) {
  const weeks = Array.isArray(getWeeklyDateRanges()) ? getWeeklyDateRanges() : [];
  if (!Array.isArray(dataBayarAgregasi) || weeks.length === 0) {
    return weeks;
  }

  // Pastikan setiap bucket minggu memiliki properti numerik yang aman
  weeks.forEach(w => {
    w.draftTransfer = Number(w.draftTransfer) || 0;
    w.draftGiro = Number(w.draftGiro) || 0;
    w.transfer = Number(w.transfer) || 0;
    w.giro_proses = Number(w.giro_proses) || 0;
    w.giro_beredar = Number(w.giro_beredar) || 0;
    w.giro_cair = Number(w.giro_cair) || 0;
  });

  dataBayarAgregasi.forEach(row => {
    if (!row || typeof row !== 'object') return;

    const netVal = Number(row.netto);
    if (!Number.isFinite(netVal)) return;

    const jenis = String(row.jenis || "").trim().toLowerCase();
    const status = String(row.status || "").trim().toLowerCase();

    const rawTgl = row.estimasi_bayar;
    if (!rawTgl) return;

    const cleanDateStr = String(rawTgl).substring(0, 10).trim();
    const parts = cleanDateStr.split(/[\/\-\s]/);
    if (parts.length < 3) return;

    let year, month, day;
    if (parts[0].length === 4) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      day = parseInt(parts[2], 10);
    } else {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      year = parseInt(parts[2], 10);
    }

    if ([year, month, day].some(Number.isNaN)) return;

    const tglItem = new Date(year, month, day);
    tglItem.setHours(0, 0, 0, 0);

    // Validasi agar tanggal tidak otomatis bergeser oleh overflow kalender (mis. 31 Feb)
    if (
      isNaN(tglItem.getTime()) ||
      tglItem.getFullYear() !== year ||
      tglItem.getMonth() !== month ||
      tglItem.getDate() !== day
    ) {
      return;
    }

    const targetWeek = weeks.find(w => {
      if (!w || !w.start || !w.end) return false;
      const startDate = new Date(w.start);
      const endDate = new Date(w.end);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
      return tglItem >= startDate && tglItem <= endDate;
    });

    if (!targetWeek) return;

    // Filter Matriks Menggunakan Netto
    if (jenis.includes('transfer') && status === 'draft') {
      targetWeek.draftTransfer += netVal;
    }
    if (jenis.includes('giro') && status === 'draft') {
      targetWeek.draftGiro += netVal;
    }
    if (
      jenis.includes('transfer') &&
      (status === 'proses' || status === 'lunas' || status === 'beredar' || status === 'edar')
    ) {
      targetWeek.transfer += netVal;
    }
    if (jenis.includes('giro') && status === 'proses') {
      targetWeek.giro_proses += netVal;
    }
    if (jenis.includes('giro') && (status === 'beredar' || status === 'edar')) {
      targetWeek.giro_beredar += netVal;
    }
    if (jenis.includes('giro') && (status === 'lunas' || status === 'cair')) {
      targetWeek.giro_cair += netVal;
    }
  });

  return weeks;
}
// =========================================================================
// 5. LOAD TABEL GIRO KHUSUS (PROSES & BEREDAR)
// =========================================================================
async function loadGiroOnly() {
  const tbody = document.getElementById('tbodyGiroData');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="9" class="p-4 text-center text-gray-400">Memuat data giro dari Supabase...</td></tr>';
  
  try {
    const rawData = await fetchAllData('Data_Bayar', '*');
    const filteredGiro = (rawData || []).filter(item => {
      const jenis = String(item.jenis || "").trim().toUpperCase();
      const st = String(item.status || "").trim().toUpperCase();
      return jenis.includes('GIRO') && (st.includes('PROSES') || st.includes('BEREDAR') || st.includes('EDAR'));
    });

    // Agregasi Giro per ID agar Potongan & Admin tidak double
    const groupedData = {};
    filteredGiro.forEach(item => {
      const id = item.id_bayar || item.id;
      const nominal = Number(item.nominal || 0);
      
      if (!groupedData[id]) {
        groupedData[id] = { 
          id: id,
          supplier: item.kode_supp || '-',
          rekAn: item.bank_rek_an || '-',
          bilyet: item.catatan || '-', 
          tglProses: item.tanggal_proses || item.tanggal || '-',
          tglEdar: item.tanggal_edar || '-',
          estimasiBayar: item.estimasi_bayar || '-',
          status: item.status || 'Proses',
          totalBruto: nominal,
          potongan: Number(item.potongan || 0), 
          admin: Number(item.admin || 0) 
        };
      } else {
        groupedData[id].totalBruto += nominal;
        if (Number(item.potongan || 0) > groupedData[id].potongan) groupedData[id].potongan = Number(item.potongan || 0);
        if (Number(item.admin || 0) > groupedData[id].admin) groupedData[id].admin = Number(item.admin || 0);
      }
    });

    cacheGiroData = Object.values(groupedData);
    renderGiroTable();

  } catch (err) {
    console.error("Gagal memuat data giro:", err);
    tbody.innerHTML = `<tr><td colspan="9" class="p-4 text-center text-rose-400">Gagal memuat giro: ${err.message}</td></tr>`;
  }
}

// 6. Fungsi Sorting Lokal Giro
function sortGiroLocal(sortField) {
  if (currentSortField === sortField) {
    currentSortOrder = currentSortOrder === 'terbaru' ? 'terlama' : 'terbaru';
  } else {
    currentSortField = sortField;
    currentSortOrder = 'terbaru';
  }
  renderGiroTable();
}

// 7. Render Tabel Giro ke HTML Menggunakan Netto Teragregasi
function renderGiroTable() {
  const tbody = document.getElementById('tbodyGiroData');
  if (!tbody) return;

  let finalData = [...cacheGiroData];

  finalData.sort((a, b) => {
    let valA = a[currentSortField] !== undefined ? a[currentSortField] : '';
    let valB = b[currentSortField] !== undefined ? b[currentSortField] : '';

    if (currentSortField === 'totalNominal') {
      const numA = Number(a.totalBruto - a.potongan + a.admin);
      const numB = Number(b.totalBruto - b.potongan + b.admin);
      return currentSortOrder === 'terlama' ? (numA - numB) : (numB - numA);
    }

    valA = String(valA).toLowerCase();
    valB = String(valB).toLowerCase();

    return currentSortOrder === 'terlama' ? valA.localeCompare(valB) : valB.localeCompare(valA);
  });

  tbody.innerHTML = finalData.map(item => {
    // Perhitungan Netto: Bruto - Potongan + Admin (hanya dikurang/tambah sekali per ID)
    const netGiro = item.totalBruto - item.potongan + item.admin;
    return `
      <tr class="hover:bg-white/5 transition-colors border-b border-white/5">
        <td class="p-3 text-cyan-400 font-bold text-left sticky left-0 z-35 bg-[#131720] shadow-[2px_0_5px_rgba(0,0,0,0.4)] w-[130px] whitespace-nowrap">${item.id || ''}</td>
        <td class="p-3 text-left whitespace-nowrap">${item.supplier || ''}</td>
        <td class="p-3 text-left whitespace-nowrap">${item.rekAn || ''}</td>
        <td class="p-3 text-center cursor-pointer hover:bg-white/5 transition whitespace-nowrap" ondblclick="makeEditableGiro(this, '${item.id}')">
            ${item.bilyet || '<span class="text-[9px] text-slate-500 italic">klik isi</span>'}
        </td>
        <td class="p-3 text-center whitespace-nowrap">${item.tglProses || ''}</td>
        <td class="p-3 text-center whitespace-nowrap">${item.tglEdar || ''}</td>
        <td class="p-3 text-center whitespace-nowrap">${item.estimasiBayar || ''}</td>
        <td class="p-3 text-right font-bold text-white whitespace-nowrap">${Number(netGiro || 0).toLocaleString('id-ID')}</td>
        <td class="p-3 text-center whitespace-nowrap">
            <span class="px-2 py-0.5 rounded-full ${item.status === 'Cair' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'} text-[9px] uppercase font-bold">
                ${item.status || ''}
            </span>
        </td>
      </tr>`;
  }).join('');
}

// 8. Edit Bilyet Giro Inline Langsung ke Supabase
function makeEditableGiro(td, id) {
  if (td.querySelector('input')) return;
  const val = td.innerText.replace('klik isi', '').trim();
  td.innerHTML = `<input type="text" value="${val}" class="bg-black text-white w-full border border-cyan-500 p-1 rounded text-[10px]" onblur="saveGiroBilyet(this, '${id}')" onkeydown="if(event.key==='Enter') this.blur()">`;
  td.querySelector('input').focus();
}

async function saveGiroBilyet(input, id) {
  const newValue = input.value.trim();
  const td = input.parentElement;
  td.style.backgroundColor = "rgba(6, 182, 212, 0.2)";

  try {
    const { error } = await dbClient.from('Data_Bayar').update({ catatan: newValue }).eq('id_bayar', id);
    td.style.backgroundColor = "transparent";
    if (error) throw error;
    td.innerHTML = newValue || '<span class="text-[9px] text-slate-500 italic font-normal">klik isi</span>';
    if (typeof showUINotif === 'function') showUINotif("Bilyet berhasil disimpan ke Supabase", "success");
  } catch (err) {
    td.style.backgroundColor = "transparent";
    td.innerHTML = input.defaultValue || '<span class="text-[9px] text-slate-500 italic font-normal">klik isi</span>';
    if (typeof showUINotif === 'function') showUINotif("Gagal: " + err.message, "error");
  }
}

// Inisialisasi saat Halaman Dimuat
document.addEventListener('DOMContentLoaded', () => {
  loadOwnerDashboardData();
  loadGiroOnly();
});

function toggleSubmenu(element) {
  const group = element.parentElement;
  if (group) group.classList.toggle('collapsed');
}
// =========================================================================
// 9. FUNGSI CETAK & PREVIEW LAPORAN (DIPISAH DI BAGIAN BAWAH)
// =========================================================================
function bukaPreviewLaporan() {
  Swal.fire({
    title: 'Laporan Keuangan',
    text: 'Konfirmasi untuk mencetak laporan:',
    showCancelButton: true,
    confirmButtonText: 'Cetak Laporan',
    cancelButtonText: 'Batal',
    background: '#1a1d23',
    color: '#fff',
    input: 'text',
    inputLabel: 'Nama File:',
    inputValue: 'Laporan_Finance_' + new Date().toISOString().slice(0, 10),
    inputAttributes: { style: 'background:#1a1d23; color:white; border:1px solid #343b47; padding: 10px; border-radius: 5px;' }
  }).then((result) => {
    if (result.isConfirmed) {
      jalankanProsesCetak(result.value, false);
    }
  });
}

function jalankanProsesCetak(fileName, isPdf) {
  const title = (typeof fileName === 'string' && fileName.trim() !== '') ? fileName : 'Laporan_Finance';

  Swal.fire({ title: 'Menyiapkan Data...', allowOutsideClick: false, didOpen: () => { Swal.showLoading(); } });

  getCompanyProfileAndLogo().then(({ logoBase64 }) => {
    const container = document.getElementById('tab-dashboardFinance');
    if (!container) {
      Swal.close();
      return;
    }
    const clone = container.cloneNode(true);
    
    const dilarang = ['BCA 6702', 'MANDIRI', 'BNI', 'KAS BESAR'];
    clone.querySelectorAll('.card').forEach(card => {
      const text = card.innerText.toUpperCase();
      if (dilarang.some(item => text.includes(item))) {
        card.remove(); 
      }
    });

    clone.querySelectorAll('button, .no-print').forEach(btn => btn.remove());
    clone.querySelectorAll('.header-print').forEach(el => el.remove());

    const cardContainer = clone.querySelector('.card-container');
    if (cardContainer) {
      cardContainer.style.cssText = "display: flex !important; flex-wrap: nowrap !important; gap: 4px !important; width: 100% !important; justify-content: flex-start !important;";
      cardContainer.classList.remove('grid', 'grid-cols-1', 'sm:grid-cols-2', 'lg:grid-cols-5');

      const titleDiv = document.createElement('div');
      titleDiv.innerHTML = '<h3 style="font-size: 10px; font-weight: 800; margin: 4px 0 3px 0;">Saldo Rekening</h3>';
      cardContainer.parentNode.insertBefore(titleDiv, cardContainer);
    }

    if(document.getElementById('bodyMatriksFinance')) clone.querySelector('#bodyMatriksFinance').innerHTML = document.getElementById('bodyMatriksFinance').innerHTML;
    if(document.getElementById('tbodyGiroData')) clone.querySelector('#tbodyGiroData').innerHTML = document.getElementById('tbodyGiroData').innerHTML;

    const namaUser = document.getElementById('navUserName')?.innerText || 'ADMIN';
    const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    printWindow.document.title = title;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            @page { size: landscape; margin: 6mm; }
            body { font-family: Arial, sans-serif; color: #000; font-size: 10px; margin: 2px; padding: 2px; }
            .header-print-wrapper { display: flex; align-items: center; border-bottom: 4px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
            .header-logo { width: 46px; margin-right: 14px; flex-shrink: 0; }
            .header-text { flex: 1; display: flex; flex-direction: column; justify-content: center; }
            .pt-name { margin: 0 0 2px 0; font-size: 15px; font-weight: 900; text-transform: uppercase; line-height: 1.1; }
            .report-title { margin: 0 0 3px 0; font-size: 11px; font-weight: bold; text-transform: uppercase; line-height: 1.1; color: #333; }
            .meta-info { margin: 0; font-size: 12px; font-weight: normal; }
            .card { flex: 1 !important; border: 1px solid #000 !important; padding: 2px 4px !important; font-size: 7px !important; text-align: center; white-space: nowrap !important; }
            table { width: 100%; border-collapse: collapse; font-size: 9px; margin-bottom: 5px; }
            thead { display: table-header-group !important; background: #eee !important; }
            th, td { border: 1px solid #000 !important; padding: 2px 4px !important; white-space: nowrap !important; }
          </style>
        </head>
        <body>
          <div class="header-print-wrapper">
            <div class="header-logo"><img src="${logoBase64}" style="width:100%;"></div>
            <div class="header-text">
              <h1 class="pt-name">PT. RITEL PERKAKAS SOLUSINDO</h1>
              <div class="report-title">${title}</div>
              <div class="meta-info">User: ${namaUser} | Dicetak: ${now}</div>
            </div>
          </div>
          <div style="padding: 0 5px;">${clone.innerHTML}</div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    setTimeout(() => { Swal.close(); printWindow.focus(); printWindow.print(); }, 1500);
  });
}
let financeRealtimeChannel = null;
let financeReloadTimer = null;

function setFinanceUpdateBanner({ source = 'SYSTEM', eventType = 'SYNC', detail = '', status = '' }) {
  const textEl = document.getElementById('financeRealtimeText');
  const sourceEl = document.getElementById('financeRealtimeSource');
  const timeEl = document.getElementById('financeRealtimeTime');
  const dotEl = document.getElementById('financeRealtimeDot');

  const now = new Date();
  const hariTanggal = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const jamMenitDetik = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  const timestampLengkap = `${hariTanggal} • ${jamMenitDetik}`;

  const statusSuffix = status ? ` • Status: ${status}` : '';
  if (textEl) {
    textEl.textContent = detail || `Perubahan ${eventType} pada ${source}${statusSuffix}`;
  }
  if (sourceEl) {
    sourceEl.textContent = `${source}:${eventType}`;
  }
  if (timeEl) {
    timeEl.textContent = timestampLengkap;
  }
  if (dotEl) {
    dotEl.classList.remove('bg-amber-400', 'bg-rose-400');
    dotEl.classList.add('bg-emerald-400');
  }
}

function scheduleFinanceDashboardReload() {
  clearTimeout(financeReloadTimer);
  financeReloadTimer = setTimeout(() => {
    if (typeof loadDashboardFinance === 'function') {
      loadDashboardFinance();
    } else if (typeof loadFinanceDashboard === 'function') {
      loadFinanceDashboard();
    }
  }, 250);
}

function initFinanceRealtimeUpdates() {
  if (typeof dbClient === 'undefined' || !dbClient?.channel) {
    console.warn('Supabase Realtime channel belum tersedia.');
    return;
  }

  if (financeRealtimeChannel) {
    dbClient.removeChannel(financeRealtimeChannel);
    financeRealtimeChannel = null;
  }

  const formatPayloadDetail = (tableName, payload) => {
    const ev = payload.eventType || 'UPDATE';
    const row = payload.new && Object.keys(payload.new).length ? payload.new : (payload.old || {});
    const statusVal = row.status || row.Status || row.status_giro || row.status_bayar || '';
    const refVal = row.no_giro || row.no_inv || row.keterangan || row.uraian || row.id || '';
    const refPart = refVal ? ` (${refVal})` : '';
    const statusPart = statusVal ? ` → Status: ${statusVal}` : '';
    return `${tableName} ${ev}${refPart}${statusPart}`;
  };

  financeRealtimeChannel = dbClient
    .channel('finance-dashboard-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'Data_Mutasi' },
      (payload) => {
        const row = payload.new || payload.old || {};
        setFinanceUpdateBanner({
          source: 'Data_Mutasi',
          eventType: payload.eventType,
          status: row.status || row.Status || '',
          detail: formatPayloadDetail('Data_Mutasi', payload)
        });
        scheduleFinanceDashboardReload();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'Data_Bayar' },
      (payload) => {
        const row = payload.new || payload.old || {};
        const statusVal = row.status || row.Status || row.status_giro || row.status_bayar || '';
        setFinanceUpdateBanner({
          source: 'Data_Bayar',
          eventType: payload.eventType,
          status: statusVal,
          detail: formatPayloadDetail('Data_Bayar', payload)
        });
        scheduleFinanceDashboardReload();
      }
    )
    .subscribe((status) => {
      const dotEl = document.getElementById('financeRealtimeDot');
      if (!dotEl) return;
      if (status === 'SUBSCRIBED') {
        dotEl.className = 'inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0';
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        dotEl.className = 'inline-block w-2 h-2 rounded-full bg-rose-400 shrink-0';
      }
    });
}

// Panggil saat tab Dashboard Finance dibuka / diinisialisasi
initFinanceRealtimeUpdates();
// =========================================================================
// 1. HELPER: FORMAT PEMISAH RIBUAN & ATTACH EVENT
// =========================================================================
function formatInputRibuan(el) {
    let cursorPosition = el.selectionStart;
    let oldLength = el.value.length;
    let val = el.value.replace(/\D/g, "");
    el.value = val ? parseInt(val, 10).toLocaleString('id-ID') : "";
    let newLength = el.value.length;
    cursorPosition = cursorPosition + (newLength - oldLength);
    try { el.setSelectionRange(cursorPosition, cursorPosition); } catch (e) {}
}

function attachCalculationEvents() {
    const ids = ['cKgdTunai', 'cKgdDbBca', 'cKgdCrBca', 'cKgdCic', 'cKgdQr', 'cCdkTunai', 
                 'gKgd', 'gCdk', 'gPkp', 'gCpy', 'tKgd', 'tCdk', 'tPkp', 'tCpy', 
                 'cOffice', 'dOffice'];

    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            // Hapus event lama agar tidak menumpuk, lalu pasang yang baru
            el.removeEventListener('input', handleInputRibuan);
            el.addEventListener('input', handleInputRibuan);
        }
    });
}

function handleInputRibuan() {
    formatInputRibuan(this);
    hitungTotalFinanceDebitCredit();
}

function getValue(id) {
    const el = document.getElementById(id);
    return el ? parseFloat(el.value.replace(/\./g, "").replace(/,/g, "")) || 0 : 0;
}

function hitungTotalFinanceDebitCredit() {
    const creditIds = ['cKgdTunai', 'cKgdDbBca', 'cKgdCrBca', 'cKgdCic', 'cKgdQr', 'cCdkTunai', 
                       'gKgd', 'gCdk', 'gPkp', 'gCpy', 'tKgd', 'tCdk', 'tPkp', 'tCpy', 'cOffice'];
    
    let creditTotal = creditIds.reduce((sum, id) => sum + getValue(id), 0);
    let debitTotal = getValue('dOffice');

    const elTotCredit = document.getElementById("totFinCredit");
    const elTotDebit = document.getElementById("totFinDebit");
    
    if (elTotCredit) elTotCredit.innerText = "Rp " + creditTotal.toLocaleString('id-ID');
    if (elTotDebit) elTotDebit.innerText = "Rp " + debitTotal.toLocaleString('id-ID');
}


// =========================================================================
// 2. LOAD DROPDOWN REKENING DARI REF_REK
// =========================================================================
async function loadRefRekeningDropdown() {
    const selectRek = document.getElementById('finMainRekening');
    if (!selectRek) return;

    selectRek.innerHTML = '<option value="">Memuat Rekening...</option>';

    try {
        const { data, error } = await dbClient.from('Ref_Rek').select('*');
        if (error) throw error;

        selectRek.innerHTML = '<option value="">-- Pilih Rekening --</option>';
        
        if (data && data.length > 0) {
            data.forEach(row => {
                const namaRek = row.rekbank || row.nama_rekening || row.rekening;
                if (namaRek) {
                    let opt = document.createElement('option');
                    opt.value = namaRek; 
                    opt.textContent = namaRek;
                    selectRek.appendChild(opt);
                }
            });
        } else {
            const fallbackRek = ["BCA 2212", "BCA 6702", "Kas Besar", "Mandiri", "BNI"];
            fallbackRek.forEach(rek => {
                let opt = document.createElement('option');
                opt.value = rek; opt.textContent = rek;
                selectRek.appendChild(opt);
            });
        }
    } catch (err) {
        console.error("Gagal memuat Ref_Rek, menggunakan default:", err);
        const fallbackRek = ["BCA 2212", "BCA 6702", "Kas Besar", "Mandiri", "BNI"];
        selectRek.innerHTML = '<option value="">-- Pilih Rekening --</option>';
        fallbackRek.forEach(rek => {
            let opt = document.createElement('option');
            opt.value = rek; opt.textContent = rek;
            selectRek.appendChild(opt);
        });
    }
}


// =========================================================================
// 3. FUNGSI RESET FORM & PASANG KEMBALI EVENT LISTENER
// =========================================================================
function resetFinanceForm() {
    const idInputEl = document.getElementById("currentIdInput");
    const tglEl = document.getElementById("finMainTanggal");
    const rekEl = document.getElementById("finMainRekening");
    const cKetEl = document.getElementById('cKet');
    const dKetEl = document.getElementById('dKet');

    if (idInputEl) idInputEl.value = "";
    if (tglEl) tglEl.value = "";
    if (rekEl) rekEl.value = "";
    if (cKetEl) cKetEl.value = "";
    if (dKetEl) dKetEl.value = "";
    
    // Kembalikan tombol ke mode SIMPAN normal
    const btn = document.getElementById("btnSimpanFinance");
    const btnText = document.getElementById("btnSimpanText");
    
    if (btnText) btnText.innerText = "SIMPAN";
    if (btn) {
        btn.classList.remove('bg-blue-600', 'hover:bg-blue-700');
        btn.classList.add('bg-amber-600', 'hover:bg-amber-700');
    }
    
    // Kosongkan seluruh input nominal angka
    const resetIds = ['cKgdTunai', 'cKgdDbBca', 'cKgdCrBca', 'cKgdCic', 'cKgdQr', 'cCdkTunai', 
                       'gKgd', 'gCdk', 'gPkp', 'gCpy', 'tKgd', 'tCdk', 'tPkp', 'tCpy', 
                       'cOffice', 'dOffice'];
                       
    resetIds.forEach(id => { 
        const el = document.getElementById(id);
        if(el) el.value = ""; 
    });

    hitungTotalFinanceDebitCredit();
    
    // Muat ulang dropdown rekening agar tetap siap dipilih setelah reset
    loadRefRekeningDropdown();
    // Pasang kembali event listener pemisah ribuan
    attachCalculationEvents();
}


// =========================================================================
// NAVIGASI KEYBOARD (ENTER & PANAH) UNTUK INPUT FINANCE
// =========================================================================
(function initFinanceKeyboardNavigation() {
    const FINANCE_FIELD_ORDER = [
        'finMainTanggal',
        'finMainRekening',
        'cKgdTunai',
        'cKgdDbBca',
        'cKgdCrBca',
        'cKgdCic',
        'cKgdQr',
        'cCdkTunai',
        'gKgd',
        'gCdk',
        'gPkp',
        'gCpy',
        'tKgd',
        'tCdk',
        'tPkp',
        'tCpy',
        'cOffice',
        'cKet',
        'dOffice',
        'dKet'
    ];

    function getFocusableFinanceInputs() {
        return FINANCE_FIELD_ORDER
            .map(id => document.getElementById(id))
            .filter(el => el && !el.disabled && el.offsetParent !== null);
    }

    function focusInputElement(el) {
        if (!el) return;
        el.focus();
        if (typeof el.select === 'function' && el.type !== 'date' && el.tagName !== 'SELECT') {
            try { el.select(); } catch (_) {}
        }
    }

    document.addEventListener('keydown', function (e) {
        const target = e.target;
        if (!target || !target.id || !FINANCE_FIELD_ORDER.includes(target.id)) return;

        // Jangan cegah navigasi saat dropdown <select> sedang terbuka dengan Alt+Arrow
        if (e.altKey) return;

        const inputs = getFocusableFinanceInputs();
        const currentIndex = inputs.indexOf(target);
        if (currentIndex === -1) return;

        // Abaikan jika SweetAlert2 sedang terbuka
        if (document.querySelector('.swal2-container')) return;

        if (e.key === 'Enter') {
            // Shift+Enter tetap bisa dipakai di textarea/keterangan bila perlu; Enter biasa pindah ke bawah/berikutnya
            if (e.shiftKey && target.tagName === 'TEXTAREA') return;
            e.preventDefault();

            if (currentIndex < inputs.length - 1) {
                focusInputElement(inputs[currentIndex + 1]);
            } else if (typeof simpanBatchFinance === 'function') {
                simpanBatchFinance();
            }
        } else if (e.key === 'ArrowDown') {
            // Untuk input number/date, cegah perubahan nilai angka saat tekan panah bawah
            if (target.type === 'number' || target.type === 'date') {
                e.preventDefault();
            }
            if (currentIndex < inputs.length - 1) {
                e.preventDefault();
                focusInputElement(inputs[currentIndex + 1]);
            }
        } else if (e.key === 'ArrowUp') {
            if (target.type === 'number' || target.type === 'date') {
                e.preventDefault();
            }
            if (currentIndex > 0) {
                e.preventDefault();
                focusInputElement(inputs[currentIndex - 1]);
            }
        }
    });
})();

// =========================================================================
// 4. MODUL SIMPAN & UPDATE FINANCE KE SUPABASE (TABEL: Data_Mutasi)
// =========================================================================
async function simpanBatchFinance() {
    const idInputan = document.getElementById("currentIdInput").value.trim();
    const isUpdate = idInputan !== "";
    const tgl = document.getElementById("finMainTanggal").value;
    const rek = document.getElementById("finMainRekening").value;

    if (!tgl || !rek) {
        Swal.fire({ icon: 'warning', title: 'Data Belum Lengkap', text: 'Tanggal & Rekening wajib diisi!', background: '#1a1d23', color: '#fff' });
        return;
    }

    const creditIds = ['cKgdTunai', 'cKgdDbBca', 'cKgdCrBca', 'cKgdCic', 'cKgdQr', 'cCdkTunai',
                       'gKgd', 'gCdk', 'gPkp', 'gCpy', 'tKgd', 'tCdk', 'tPkp', 'tCpy', 'cOffice'];
    let totalCreditCheck = creditIds.reduce((sum, id) => sum + getValue(id), 0);
    let totalDebitCheck = getValue('dOffice');

    let finalIdRef = idInputan;
    if (!isUpdate) {
        let dateObj = new Date(tgl);
        if (isNaN(dateObj.getTime())) dateObj = new Date();

        let yy = String(dateObj.getFullYear()).slice(-2);
        let mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        let random4Digits = Math.floor(1000 + Math.random() * 9000);

        let prefix = (totalDebitCheck > 0 && totalCreditCheck === 0) ? "DB" : "CR";
        finalIdRef = `${prefix}${yy}${mm}${random4Digits}`;
    }

    const payloadSupabase = {
        id_mutasi: finalIdRef,
        tanggal: tgl,
        rek_bank: rek,
        kgd_tunai: getValue('cKgdTunai'),
        kgd_db_bca: getValue('cKgdDbBca'),
        kgd_cr_bca: getValue('cKgdCrBca'),
        kgd_cicilan_bca: getValue('cKgdCic'),
        kgd_qr_bca: getValue('cKgdQr'),
        cdk_tunai: getValue('cCdkTunai'),
        grabmart_kgd: getValue('gKgd'),
        grabmart_cdk: getValue('gCdk'),
        grabmart_pkp: getValue('gPkp'),
        grabmart_cpy: getValue('gCpy'),
        transfer_kgd: getValue('tKgd'),
        transfer_cdk: getValue('tCdk'),
        transfer_pkp: getValue('tPkp'),
        transfer_cpy: getValue('tCpy'),
        office: getValue('cOffice'),
        keterangan: document.getElementById('cKet').value,
        office_debit: getValue('dOffice'),
        keterangan_debit: document.getElementById('dKet').value
    };

    Swal.fire({
        title: isUpdate ? 'Update Data?' : 'Simpan Data?',
        text: `Menyimpan ke Data_Mutasi (${finalIdRef})`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Ya, Simpan',
        cancelButtonText: 'Batal',
        background: '#1a1d23',
        color: '#ffffff'
    }).then(async (result) => {
        if (result.isConfirmed) {
            Swal.fire({ title: 'Menyimpan ke Supabase...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

            try {
                let error;
                if (isUpdate) {
                    const { err } = await dbClient
                        .from('Data_Mutasi')
                        .update(payloadSupabase)
                        .eq('id_mutasi', finalIdRef);
                    error = err;
                } else {
                    const { err } = await dbClient
                        .from('Data_Mutasi')
                        .insert([payloadSupabase]);
                    error = err;
                }

                if (error) throw error;

                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil',
                    text: isUpdate ? 'Data mutasi berhasil diperbarui' : 'Data mutasi berhasil disimpan ke Supabase',
                    timer: 1500,
                    showConfirmButton: false,
                    background: '#1a1d23',
                    color: '#ffffff'
                });

                resetFinanceForm();

                if (typeof loadFinanceHistoryTable === 'function') loadFinanceHistoryTable();
                if (typeof loadOwnerDashboardData === 'function') loadOwnerDashboardData();

            } catch (err) {
                console.error("Gagal menyimpan ke Supabase:", err);
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal Menyimpan',
                    text: err.message || 'Terjadi kesalahan pada database Supabase.',
                    background: '#1a1d23',
                    color: '#ffffff'
                });
            }
        }
    });
}

// =========================================================================
// 5. MODUL RUCD TABLE: loadFinanceHistoryTable, Detail, Edit, & Hapus dari Supabase
// =========================================================================
window._financeHistoryMap = window._financeHistoryMap || {};

function onFailure(error) {
    Swal.fire({
        icon: 'error',
        title: 'Terjadi Kesalahan',
        text: error.message || "Gagal menghubungi server database."
    });
    console.error("Error Detail:", error);
}

async function loadFinanceHistoryTable() {
    const tbody = document.getElementById('bodyBatchFinance');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-cyan-400 animate-pulse font-bold">Memuat 25 history mutasi terakhir...</td></tr>';

    try {
        // Ambil data diurutkan dari yang terbaru, dibatasi hanya 25 baris terakhir
        const { data, error } = await dbClient
            .from('Data_Mutasi')
            .select('*')
            .order('tanggal', { ascending: false })
            .limit(25);

        if (error) throw error;

        tbody.innerHTML = '';
        window._financeHistoryMap = {};

        if (!data || data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-gray-500">Data kosong</td></tr>';
            return;
        }

        data.forEach(row => {
            const mutasiId = String(row.id_mutasi || '').trim();
            if (mutasiId) {
                window._financeHistoryMap[mutasiId] = row;
            }

            const creditTot = (Number(row.kgd_tunai) || 0) + (Number(row.kgd_db_bca) || 0) + (Number(row.kgd_cr_bca) || 0) +
                              (Number(row.kgd_cicilan_bca) || 0) + (Number(row.kgd_qr_bca) || 0) + (Number(row.cdk_tunai) || 0) +
                              (Number(row.grabmart_kgd) || 0) + (Number(row.grabmart_cdk) || 0) + (Number(row.grabmart_pkp) || 0) + (Number(row.grabmart_cpy) || 0) +
                              (Number(row.transfer_kgd) || 0) + (Number(row.transfer_cdk) || 0) + (Number(row.transfer_pkp) || 0) + (Number(row.transfer_cpy) || 0) +
                              (Number(row.office) || 0);

            const debitTot = Number(row.office_debit) || 0;

            const safeId = mutasiId.replace(/'/g, "\\'");

            tbody.innerHTML += `
                <tr class="hover:bg-white/5 border-b border-white/5">
                    <td class="p-3 text-[10px] text-slate-300">${row.tanggal || ''}</td>
                    <td class="p-3 text-[10px] font-mono">
                        <button onclick="showFinanceDetail('${safeId}')" class="text-cyan-400 hover:text-cyan-300 hover:underline font-bold text-left transition-all flex items-center gap-1">
                            <i class="fas fa-info-circle text-[9px]"></i> ${mutasiId}
                        </button>
                    </td>
                    <td class="p-3 text-right text-emerald-400 font-bold font-mono">Rp ${creditTot.toLocaleString('id-ID')}</td>
                    <td class="p-3 text-right text-rose-400 font-bold font-mono">Rp ${debitTot.toLocaleString('id-ID')}</td>
                    <td class="p-3 text-center">
                        <div class="flex justify-center gap-2">
                            <button onclick="editHistoryFinance('${safeId}')" class="text-amber-400 font-bold text-[9px] uppercase border border-amber-500/30 px-2 py-1 rounded hover:bg-amber-500/20 transition-all">Edit</button>
                            <button onclick="hapusHistoryFinance('${safeId}')" class="text-rose-400 font-bold text-[9px] uppercase border border-rose-500/30 px-2 py-1 rounded hover:bg-rose-500/20 transition-all">Hapus</button>
                        </div>
                    </td>
                </tr>`;
        });

    } catch (err) {
        console.error("Gagal memuat history Data_Mutasi:", err);
        tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-rose-400 font-bold text-xs">Gagal Memuat Data: ${err.message || ''}</td></tr>`;
    }
}

async function showFinanceDetail(id, encodedData) {
    try {
        const targetId = String(id ?? '').trim();

        // Deteksi apakah sedang dalam mode terang (light-mode)
        const isLight = document.body.classList.contains('light-mode') ||
                        document.body.classList.contains('light') ||
                        document.documentElement.classList.contains('light');

        const bgColor = isLight ? '#ffffff' : '#111622';
        const boxBgColor = isLight ? '#f8fafc' : '#12141a';
        const textColor = isLight ? '#0f172a' : '#ffffff';
        const labelColor = isLight ? '#64748b' : '#94a3b8';
        const borderColor = isLight ? '#e2e8f0' : 'rgba(255, 255, 255, 0.1)';
        const borderSubColor = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.05)';

        let src = {};

        // 1. Ambil dari map cache berdasarkan id_mutasi jika tersedia
        if (targetId && window._financeHistoryMap && window._financeHistoryMap[targetId]) {
            src = { ...window._financeHistoryMap[targetId] };
        }

        // 2. Fallback parse encodedData jika dikirim
        if (Object.keys(src).length === 0 && encodedData !== undefined && encodedData !== null && String(encodedData) !== '') {
            try {
                let raw = typeof encodedData === 'string'
                    ? decodeURIComponent(encodedData)
                    : JSON.stringify(encodedData);

                if (typeof raw === 'string' && raw.trim().startsWith('%7B')) {
                    raw = decodeURIComponent(raw);
                }

                const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                const candidate =
                    (parsed && typeof parsed.Data_Mutasi === 'object' && parsed.Data_Mutasi !== null) ? parsed.Data_Mutasi :
                    (parsed && typeof parsed.data_mutasi === 'object' && parsed.data_mutasi !== null) ? parsed.data_mutasi :
                    (parsed && typeof parsed.data === 'object' && parsed.data !== null) ? parsed.data :
                    parsed;

                if (candidate && typeof candidate === 'object') {
                    src = candidate;
                }
            } catch (errEnc) {
                console.warn('[showFinanceDetail] Gagal parse encodedData:', errEnc);
            }
        }

        // 3. Query langsung ke Supabase memakai dbClient berdasarkan id_mutasi
        const sb =
            (typeof dbClient !== 'undefined' && dbClient) ? dbClient :
            (window.dbClient || window.supabaseClient || window.sb || null);

        if (sb && typeof sb.from === 'function' && targetId) {
            const { data: rowData, error } = await sb
                .from('Data_Mutasi')
                .select('id_mutasi, transfer_kgd, transfer_cdk, transfer_pkp, transfer_cpy, office, keterangan, office_debit, keterangan_debit')
                .eq('id_mutasi', targetId)
                .maybeSingle();

            if (error) {
                console.warn('[showFinanceDetail] Error Supabase:', error);
            } else if (rowData) {
                src = { ...src, ...rowData };
            }
        }

        const pickNum = (key) => {
            const val = src[key];
            if (val === undefined || val === null || val === '') return 0;
            const num = Number(String(val).replace(/[^\d.-]/g, ''));
            return Number.isNaN(num) ? 0 : num;
        };

        const pickText = (key) => {
            const val = src[key];
            if (val === undefined || val === null) return '-';
            const str = String(val).trim();
            return (str === '' || str.toUpperCase() === 'EMPTY' || str.toUpperCase() === 'NULL') ? '-' : str;
        };

        const displayId = pickText('id_mutasi') !== '-' ? pickText('id_mutasi') : targetId;
        const transferKgd = pickNum('transfer_kgd');
        const transferCdk = pickNum('transfer_cdk');
        const transferPkp = pickNum('transfer_pkp');
        const transferCpy = pickNum('transfer_cpy');
        const office = pickNum('office');
        const officeDebit = pickNum('office_debit');
        const keterangan = pickText('keterangan');
        const keteranganDebit = pickText('keterangan_debit');

        const totalMutasi =
            transferKgd + transferCdk + transferPkp + transferCpy +
            office - officeDebit;

        Swal.fire({
            title: `<span class="text-cyan-500 text-sm font-black uppercase">DETAIL MUTASI ID: ${displayId}</span>`,
            background: bgColor,
            color: textColor,
            html: `
                <div class="text-left p-4 rounded-xl space-y-2 text-xs" style="background-color: ${boxBgColor}; border: 1px solid ${borderColor};">
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Transfer KGD:</span>
                        <span class="font-mono font-bold" style="color: ${textColor};">${transferKgd.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Transfer CDK:</span>
                        <span class="font-mono font-bold" style="color: ${textColor};">${transferCdk.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Transfer PKP:</span>
                        <span class="font-mono font-bold" style="color: ${textColor};">${transferPkp.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Transfer CPY:</span>
                        <span class="font-mono font-bold" style="color: ${textColor};">${transferCpy.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Office:</span>
                        <span class="font-mono font-bold text-emerald-500">${office.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Keterangan:</span>
                        <span class="italic" style="color: ${textColor};">${keterangan}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Office Debit:</span>
                        <span class="font-mono font-bold text-rose-500">${officeDebit.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="flex justify-between pb-2" style="border-bottom: 1px solid ${borderSubColor};">
                        <span class="font-medium" style="color: ${labelColor};">Keterangan Debit:</span>
                        <span class="italic" style="color: ${textColor};">${keteranganDebit}</span>
                    </div>
                    <div class="flex justify-between pt-1">
                        <span class="font-bold" style="color: ${labelColor};">Total:</span>
                        <span class="font-mono font-black text-cyan-500">${totalMutasi.toLocaleString('id-ID')}</span>
                    </div>
                </div>
            `,
            confirmButtonColor: '#06b6d4',
            confirmButtonText: 'Tutup'
        });
    } catch (e) {
        console.error("Gagal memparsing detail mutasi:", e);
    }
}
async function editHistoryFinance(idInputan) {
    Swal.fire({ title: 'Memuat data...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    
    try {
        const { data, error } = await dbClient
            .from('Data_Mutasi')
            .select('*')
            .eq('id_mutasi', idInputan)
            .single();

        if (error) throw error;
        if (!data) {
            Swal.fire('Error', 'Data tidak ditemukan untuk ID: ' + idInputan, 'error');
            return;
        }

        document.getElementById("currentIdInput").value = data.id_mutasi || "";
        document.getElementById("finMainTanggal").value = data.tanggal || "";
        document.getElementById("finMainRekening").value = data.rek_bank || "";

        // Ubah tombol menjadi mode UPDATE
        const btn = document.getElementById("btnSimpanFinance");
        const btnText = document.getElementById("btnSimpanText");
        
        if (btnText) btnText.innerText = "UPDATE DATA";
        if (btn) {
            btn.classList.remove('bg-amber-600', 'hover:bg-amber-700');
            btn.classList.add('bg-blue-600', 'hover:bg-blue-700');
        }

        const fields = {
            "cKgdTunai": data.kgd_tunai, "cKgdDbBca": data.kgd_db_bca, "cKgdCrBca": data.kgd_cr_bca,
            "cKgdCic": data.kgd_cicilan_bca, "cKgdQr": data.kgd_qr_bca, "cCdkTunai": data.cdk_tunai,
            "gKgd": data.grabmart_kgd, "gCdk": data.grabmart_cdk, "gPkp": data.grabmart_pkp, "gCpy": data.grabmart_cpy,
            "tKgd": data.transfer_kgd, "tCdk": data.transfer_cdk, "tPkp": data.transfer_pkp, "tCpy": data.transfer_cpy,
            "cOffice": data.office, "dOffice": data.office_debit
        };

        for (const [fieldId, val] of Object.entries(fields)) {
            const el = document.getElementById(fieldId);
            if (el) {
                let numVal = parseFloat(val);
                el.value = (!isNaN(numVal) && numVal !== 0) ? numVal.toLocaleString('id-ID') : "";
            }
        }

        document.getElementById("cKet").value = data.keterangan || "";
        document.getElementById("dKet").value = data.keterangan_debit || "";
        
        hitungTotalFinanceDebitCredit();

        Swal.close();
        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
        console.error("Gagal mengambil data mutasi untuk edit:", err);
        Swal.fire('Gagal', 'Terjadi kesalahan sistem: ' + (err.message || ''), 'error');
    }
}

async function hapusHistoryFinance(id) {
    Swal.fire({ 
        title: 'Hapus data mutasi?', 
        text: `ID: ${id} akan dihapus permanen dari Supabase.`,
        icon: 'warning', 
        showCancelButton: true, 
        confirmButtonColor: '#d33', 
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Ya, Hapus!',
        cancelButtonText: 'Batal',
        background: '#1a1d23',
        color: '#ffffff'
    }).then(async (result) => {
        if (result.isConfirmed) {
            Swal.fire({ title: 'Menghapus...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
            try {
                const { error } = await dbClient
                    .from('Data_Mutasi')
                    .delete()
                    .eq('id_mutasi', id);

                if (error) throw error;

                Swal.fire({
                    icon: 'success',
                    title: 'Terhapus!',
                    text: 'Data mutasi berhasil dihapus.',
                    timer: 1500,
                    showConfirmButton: false,
                    background: '#1a1d23',
                    color: '#ffffff'
                });
                loadFinanceHistoryTable();
            } catch (err) {
                console.error("Gagal menghapus mutasi:", err);
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal Hapus',
                    text: err.message || 'Terjadi kesalahan saat menghapus data.',
                    background: '#1a1d23',
                    color: '#ffffff'
                });
            }
        }
    });
}


// =========================================================================
// 6. INISIALISASI UTAMA SAAT HALAMAN DIMUAT
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
    loadRefRekeningDropdown();
    attachCalculationEvents();
    if (typeof loadFinanceHistoryTable === 'function') {
        loadFinanceHistoryTable();
    }
});
function batalInputFinance() {
  const container = document.getElementById('tab-financeInput');

  if (typeof resetFinanceForm === 'function') {
    resetFinanceForm();
  } else if (container) {
    container.querySelectorAll('input, select, textarea').forEach(el => {
      if (el.type === 'checkbox' || el.type === 'radio') {
        el.checked = false;
      } else {
        el.value = '';
      }
    });
  }

  // Pastikan ID edit, teks tombol simpan, dan ringkasan total kembali ke kondisi awal
  const currentIdEl = document.getElementById('currentIdInput');
  if (currentIdEl) currentIdEl.value = '';

  const btnSimpanText = document.getElementById('btnSimpanText');
  if (btnSimpanText) btnSimpanText.textContent = 'SIMPAN';

  const totCredit = document.getElementById('totFinCredit');
  if (totCredit) totCredit.textContent = 'Rp 0';

  const totDebit = document.getElementById('totFinDebit');
  if (totDebit) totDebit.textContent = 'Rp 0';

  const tglInput = document.getElementById('finMainTanggal');
  if (tglInput) tglInput.focus();
}
let rawPaymentDataResult = [];
let currentPayMethodMode = "all";

function extractSupplierFromRek(bankRekAn, fallbackName = "", fallbackKode = "") {
  const rawRek = String(bankRekAn ?? "").trim();
  if (rawRek) {
    const parts = rawRek.split("|");
    const lastPart = parts[parts.length - 1]?.trim();
    if (lastPart) return lastPart;
  }
  return String(fallbackName || fallbackKode || "-").trim();
}

// ==========================================
// 1. FUNGSI UTAMA: MENARIK SEMUA DATA DARI SUPABASE DENGAN NILAI NETTO AKURAT
// ==========================================
async function runPaymentSearch() {
  const sDate = document.getElementById("paySDate")?.value || ""; // Format: YYYY-MM-DD
  const eDate = document.getElementById("payEDate")?.value || ""; // Format: YYYY-MM-DD
  const status = document.getElementById("payStatus")?.value || "all";

  if (!sDate || !eDate) {
    Swal.fire({
      icon: 'warning',
      title: 'Peringatan',
      text: 'Tanggal Mulai dan Sampai wajib diisi!',
      background: '#1a1d23',
      color: '#fff'
    });
    return;
  }

  const tbody = document.getElementById("paymentSearchResult");
  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-6 text-center text-gray-400 font-sans animate-pulse">
          <i class="fas fa-sync fa-spin text-cyan-400"></i> Memuat seluruh data dari Supabase (Data_Bayar)...
        </td>
      </tr>`;
  }

  try {
    let allData = [];
    let page = 0;
    const pageSize = 1000;
    let fetchMore = true;

    while (fetchMore) {
      let query = dbClient
        .from('Data_Bayar')
        .select('*')
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (status && status !== 'all' && status.toUpperCase() !== 'SEMUA') {
        query = query.ilike('status', status);
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data && data.length > 0) {
        allData = allData.concat(data);
        if (data.length < pageSize) {
          fetchMore = false;
        } else {
          page++;
        }
      } else {
        fetchMore = false;
      }
    }

    console.log("Total keseluruhan baris Data_Bayar berhasil ditarik:", allData.length);

    const groupedMap = {};

    allData.forEach(r => {
      const cleanDate = (dStr) => dStr ? String(dStr).substring(0, 10) : '';

      const tglPengajuan = cleanDate(r.tanggal);
      const tglEstBayar = cleanDate(r.estimasi_bayar);
      const tglAcuan = tglEstBayar || tglPengajuan;

      // Acuan pencarian tanggal memakai estimasi_bayar (format YYYY-MM-DD)
      if (!tglAcuan || tglAcuan < sDate || tglAcuan > eDate) {
        return;
      }

      const payId = String(r.id_bayar || 'UNKNOWN').trim();
      const nominal = Number(r.nominal || 0);
      const bankRek = String(r.bank_rek_an || r.sumber_rek || "").trim();
      const supplierName = extractSupplierFromRek(r.bank_rek_an, r.namalog, r.kode_supp);

      if (!groupedMap[payId]) {
        groupedMap[payId] = {
          idBayar: payId,
          tglPengajuan: tglPengajuan,
          tglEstBayar: tglEstBayar,
          tglProses: cleanDate(r.tanggal_proses),
          tglEdar: cleanDate(r.tanggal_edar),
          tglLunas: cleanDate(r.tanggal_lunas),
          supplier: supplierName,
          kodeSupplier: r.kode_supp || '',
          jenisBayar: r.jenis || '',
          bankSumber: bankRek,
          status: r.status || 'Draft',
          potongan: Number(r.potongan || 0),
          admin: Number(r.admin || 0),
          subtotalBruto: 0,
          detailInvoices: []
        };
      } else {
        if (groupedMap[payId].supplier === '-' && supplierName !== '-') {
          groupedMap[payId].supplier = supplierName;
        }
        if (!groupedMap[payId].bankSumber && bankRek) {
          groupedMap[payId].bankSumber = bankRek;
        }
        if (Number(r.potongan || 0) > groupedMap[payId].potongan) {
          groupedMap[payId].potongan = Number(r.potongan || 0);
        }
        if (Number(r.admin || 0) > groupedMap[payId].admin) {
          groupedMap[payId].admin = Number(r.admin || 0);
        }
      }

      groupedMap[payId].subtotalBruto += nominal;

      groupedMap[payId].detailInvoices.push({
        noInvoice: r.no_invoice || '-',
        nominal: nominal,
        cabang: r.cabang || '-',
        catatan: r.catatan || '-'
      });
    });

    rawPaymentDataResult = Object.values(groupedMap).map(item => {
      item.totalNominal = item.subtotalBruto - item.potongan + item.admin;
      return item;
    });

    renderPaymentTable();

  } catch (err) {
    console.error("Gagal menarik data dari Supabase:", err);
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-rose-400 font-sans font-bold">Gagal memuat data: ${err.message || ''}</td></tr>`;
    }
    Swal.fire({ icon: 'error', title: 'Database Error', text: err.message, background: '#1a1d23', color: '#fff' });
  }
}

// ==========================================
// 2. FUNGSI FILTER & RENDER: TABEL MASTER (TERBARU DI ATAS)
// ==========================================
function renderPaymentTable() {
  const tbody = document.getElementById("paymentSearchResult");
  const tfoot = document.getElementById("paymentSearchFooter");

  if (!tbody || !tfoot) return;

  if (!Array.isArray(rawPaymentDataResult) || rawPaymentDataResult.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-gray-400 font-sans">Data tidak ditemukan.</td></tr>`;
    tfoot.innerHTML = "";
    return;
  }

  const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID');
  const searchInputEl = document.getElementById("searchPaySupplier");
  const supplierKeyword = searchInputEl ? searchInputEl.value.toUpperCase().trim() : "";
  const filterJenis = String(currentPayMethodMode || "ALL").toUpperCase().trim();

  let html = "";
  let grandTotal = 0;
  let count = 0;

  const sortedData = [...rawPaymentDataResult].reverse();

  sortedData.forEach(master => {
    if (!master) return;

    const mJenis = String(master.jenisBayar || "").toUpperCase().trim();
    const mSupplier = String(master.supplier || "").toUpperCase().trim();
    const mKodeSupp = String(master.kodeSupplier || "").toUpperCase().trim();

    if (filterJenis !== "ALL" && !mJenis.includes(filterJenis)) {
      return;
    }

    if (
      supplierKeyword !== "" &&
      !mSupplier.includes(supplierKeyword) &&
      !mKodeSupp.includes(supplierKeyword)
    ) {
      return;
    }

    const netNominal = Number(master.totalNominal || 0);
    grandTotal += netNominal;
    count++;

    let badgeColor = "text-gray-400 border-gray-500/30 bg-gray-500/10";
    const stUpper = String(master.status || "").toUpperCase().trim();
    if (stUpper === "LUNAS" || stUpper === "CAIR") {
      badgeColor = "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    } else if (stUpper === "PROSES") {
      badgeColor = "text-cyan-400 border-cyan-500/30 bg-cyan-500/10";
    } else if (stUpper === "BEREDAR") {
      badgeColor = "text-slate-400 border-slate-500/30 bg-slate-500/10";
    }

    const safeId = String(master.idBayar || "").replace(/'/g, "&#39;");
    const safeSupp = String(master.supplier || "-").replace(/"/g, "&quot;");

    html += `<tr onclick="viewPaymentDetail('${safeId}')" class="border-b border-white/5 hover:bg-white/10 cursor-pointer transition-all">
      <td class="p-2 font-bold text-cyan-400 font-sans">${master.idBayar || '-'}</td>
      <td class="p-2 text-[10px] leading-tight font-sans text-gray-400">
        <div class="grid grid-cols-2 gap-x-2">
          <div><span class="text-gray-500">Buat:</span> <span class="text-white">${master.tglPengajuan || '-'}</span></div>
          <div><span class="text-cyan-500">Est:</span> <span class="text-cyan-400 font-bold">${master.tglEstBayar || '-'}</span></div>
          <div><span class="text-gray-500">Edar:</span> <span class="text-gray-300">${master.tglEdar || '-'}</span></div>
          <div><span class="text-emerald-500">Lns:</span> <span class="text-emerald-300 font-bold">${master.tglLunas || '-'}</span></div>
        </div>
      </td>
      <td class="p-2 uppercase font-semibold text-white tracking-wider">
        <div class="truncate max-w-[180px]" title="${safeSupp}">${master.supplier || '-'}</div>
        <div class="text-[8px] text-cyan-400 font-mono font-normal normal-case">${master.kodeSupplier || ''}</div>
      </td>
      <td class="p-2 text-slate-300 text-center font-medium text-[10px]">${master.jenisBayar || '-'}</td>
      <td class="p-2 text-slate-400 text-center text-[10px] truncate" title="${String(master.bankSumber || '-').replace(/"/g, '&quot;')}">
        ${master.bankSumber ? master.bankSumber.split('|').shift().trim() : '-'}
      </td>
      <td class="p-2 text-right font-bold text-white">${fmt(netNominal)}</td>
      <td class="p-2 text-center font-sans">
        <span class="px-1.5 py-0.5 rounded text-[8px] font-bold border ${badgeColor}">${master.status || '-'}</span>
      </td>
    </tr>`;
  });

  if (count === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-gray-400 font-sans">Tidak ada data pembayaran yang cocok.</td></tr>`;
    tfoot.innerHTML = "";
    return;
  }

  tbody.innerHTML = html;
  tfoot.innerHTML = `<tr>
    <td colspan="5" class="p-2 text-right font-sans text-gray-400 uppercase font-bold text-[10px]">TOTAL RINGKASAN (NETTO):</td>
    <td class="p-2 text-right text-emerald-400 font-mono text-xs font-black">${fmt(grandTotal)}</td>
    <td></td>
  </tr>`;
}

// ==========================================
// 3. FUNGSI SWITCHER SUB-TAB METODE BAYAR
// ==========================================
function setPaymentReportMode(mode) {
  const modeNormalized = String(mode || "all").toLowerCase().trim();
  currentPayMethodMode = modeNormalized;

  ['btnPayAll', 'btnPayTransfer', 'btnPayGiro'].forEach(btnId => {
    const el = document.getElementById(btnId);
    if (el) el.className = "matrix-btn inactive !text-[9px] !px-3.5 !py-1";
  });

  if (modeNormalized === 'all') {
    const el = document.getElementById('btnPayAll');
    if (el) el.className = "matrix-btn active !text-[9px] !px-3.5 !py-1";
  } else if (modeNormalized === 'transfer') {
    const el = document.getElementById('btnPayTransfer');
    if (el) el.className = "matrix-btn active !text-[9px] !px-3.5 !py-1";
  } else if (modeNormalized === 'giro') {
    const el = document.getElementById('btnPayGiro');
    if (el) el.className = "matrix-btn active !text-[9px] !px-3.5 !py-1";
  }

  renderPaymentTable();
}

// ==========================================
// 4. FUNGSI SWEETALERT MODAL: DETAIL INVOICE
// ==========================================
function viewPaymentDetail(idBayar) {
  const target = rawPaymentDataResult.find(item => item.idBayar === idBayar);
  if (!target) return;

  const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID');
  let detailRows = "";
  target.detailInvoices.forEach((inv, i) => {
    detailRows += `
      <tr class="border-b border-white/10 text-left text-xs">
        <td class="p-2 text-gray-400 font-sans">${i + 1}</td>
        <td class="p-2 text-white font-mono font-bold">${inv.noInvoice || '-'}</td>
        <td class="p-2 text-white font-mono font-bold text-right">${fmt(inv.nominal)}</td>
        <td class="p-2 text-gray-300 font-sans text-xs">${inv.catatan || '-'}</td>
      </tr>`;
  });

  Swal.fire({
    title: `<span class="text-cyan-400 font-mono text-sm">DETAIL BUNDLE INVOICE ID: ${target.idBayar}</span>`,
    background: '#13161a',
    color: '#fff',
    width: '650px',
    html: `
      <div class="text-left text-xs space-y-1 border-b border-white/10 pb-2 mb-2 font-sans text-gray-300">
        <div><span class="font-bold text-gray-400">Supplier:</span> <span class="text-white uppercase font-black">${target.supplier}</span></div>
        <div class="grid grid-cols-2 gap-1 text-[11px]">
          <div><span class="font-bold text-gray-400">Est. Bayar:</span> ${target.tglEstBayar || '-'}</div>
          <div><span class="font-bold text-gray-400">Transaksi:</span> ${target.jenisBayar || '-'} (${target.bankSumber || '-'})</div>
        </div>
        <div class="grid grid-cols-2 gap-1 text-[11px] pt-1">
          <div><span class="font-bold text-gray-400">Potongan:</span> ${fmt(target.potongan)}</div>
          <div><span class="font-bold text-gray-400">Admin:</span> ${fmt(target.admin)}</div>
        </div>
      </div>
      <div class="overflow-x-auto max-h-[220px] overflow-y-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-slate-700 text-gray-400 text-[10px] uppercase font-bold">
              <th class="p-1 w-8">No</th>
              <th class="p-1">No. Invoice</th>
              <th class="p-1 text-right">Nominal Bruto</th>
              <th class="p-1">Catatan Form</th>
            </tr>
          </thead>
          <tbody>${detailRows}</tbody>
        </table>
      </div>
      <div class="text-right pt-2 mt-2 border-t border-white/10 font-bold text-xs text-white space-y-0.5">
        <div>TOTAL BRUTO: <span class="font-mono">${fmt(target.subtotalBruto)}</span></div>
        <div>POTONGAN / ADMIN: <span class="font-mono text-rose-400">-${fmt(target.potongan)} / +${fmt(target.admin)}</span></div>
        <div class="text-sm pt-1">TOTAL AKUMULASI NETTO: <span class="text-emerald-400 font-mono font-black">${fmt(target.totalNominal)}</span></div>
      </div>
    `,
    confirmButtonText: 'TUTUP DETAIL',
    confirmButtonColor: '#475569'
  });
}

// ==========================================
// 5. FUNGSI RESET PENCARIAN FORM
// ==========================================
function clearPaymentSearch() {
  const sDateEl = document.getElementById("paySDate");
  const eDateEl = document.getElementById("payEDate");
  const statusEl = document.getElementById("payStatus");
  const suppEl = document.getElementById("searchPaySupplier");
  const tbody = document.getElementById("paymentSearchResult");
  const tfoot = document.getElementById("paymentSearchFooter");

  if (sDateEl) sDateEl.value = "";
  if (eDateEl) eDateEl.value = "";
  if (statusEl) statusEl.value = "all";
  if (suppEl) suppEl.value = "";
  if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-gray-400 font-sans">Silakan tentukan rentang tanggal estimasi bayar dan klik Tampilkan.</td></tr>`;
  if (tfoot) tfoot.innerHTML = "";

  rawPaymentDataResult = [];
  currentPayMethodMode = "all";
}

// ==========================================
// 6. FUNGSI EDIT TANGGAL STATUS (SYNC DATA_BAYAR & DATA_BELI)
// ==========================================
async function editStatusDate(id, status, currentTanggal, triggerEl = null) {
  const stClean = String(status || '').trim().toLowerCase();
  if (stClean.includes('draft')) return;

  let formattedDate = "";
  if (currentTanggal && currentTanggal !== "-") {
    const cleanDateStr = String(currentTanggal).substring(0, 10);
    const parts = cleanDateStr.split(/[\/\-\s]/);
    if (parts.length >= 3) {
      if (parts[0].length === 4) {
        formattedDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
      } else {
        formattedDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    } else {
      formattedDate = cleanDateStr;
    }
  }

  const activeElement = triggerEl || (typeof event !== 'undefined' && event ? event.currentTarget : null);

  const result = await Swal.fire({
    title: `<span class="text-cyan-400 text-xs font-black uppercase">Edit Tanggal (${status})</span>`,
    html: `
      <div class="flex flex-col items-center justify-center p-2">
        <label class="text-[10px] text-gray-400 font-bold mb-2 uppercase tracking-wide">Pilih Tanggal Baru (Format: YYYY-MM-DD):</label>
        <input type="date" id="swalNewDate" value="${formattedDate}" class="bg-[#14161a] border border-cyan-500/40 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-cyan-400 shadow-inner w-full text-center cursor-pointer">
      </div>
    `,
    background: '#1a1d23',
    color: '#ffffff',
    showCancelButton: true,
    confirmButtonText: 'Simpan',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#06b6d4',
    cancelButtonColor: '#334155',
    customClass: {
      popup: 'rounded-xl border border-white/10 shadow-2xl',
      confirmButton: 'text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-lg',
      cancelButton: 'text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-lg'
    },
    preConfirm: () => {
      const newDate = document.getElementById('swalNewDate')?.value;
      if (!newDate) {
        Swal.showValidationMessage('Tanggal wajib dipilih!');
        return false;
      }
      return newDate;
    }
  });

  if (!result.isConfirmed) return;

  const updatedDate = result.value;
  if (activeElement) activeElement.style.opacity = "0.4";

  try {
    let dbColumn = '';
    if (stClean.includes('proses')) {
      dbColumn = 'tanggal_proses';
    } else if (stClean.includes('edar') || stClean.includes('beredar')) {
      dbColumn = 'tanggal_edar';
    } else if (stClean.includes('lunas') || stClean.includes('cair')) {
      dbColumn = 'tanggal_lunas';
    } else if (stClean.includes('estimasi') || stClean.includes('tempo')) {
      dbColumn = 'estimasi_bayar';
    }

    if (!dbColumn) {
      throw new Error("Status tidak valid untuk update tanggal.");
    }

    const { data: bayarRows, error: fetchBayarErr } = await dbClient
      .from('Data_Bayar')
      .select('no_invoice')
      .eq('id_bayar', id);

    if (fetchBayarErr) throw new Error("Gagal ambil relasi bayar: " + fetchBayarErr.message);

    const listInvNo = (bayarRows || []).map(r => r.no_invoice).filter(Boolean);

    const { error: updateBayarErr } = await dbClient
      .from('Data_Bayar')
      .update({ [dbColumn]: updatedDate })
      .eq('id_bayar', id);

    if (updateBayarErr) throw new Error("Gagal update Data_Bayar: " + updateBayarErr.message);

    if (listInvNo.length > 0) {
      const { error: updateBeliErr } = await dbClient
        .from('Data_Beli')
        .update({ [dbColumn]: updatedDate })
        .in('invbeli', listInvNo);

      if (updateBeliErr) throw new Error("Gagal update Data_Beli: " + updateBeliErr.message);
    }

    if (activeElement) {
      activeElement.style.opacity = "1";
      activeElement.innerText = updatedDate;
    }

    Swal.fire({
      icon: 'success',
      title: 'Berhasil',
      text: 'Tanggal berhasil diperbarui ke Data_Bayar & Data_Beli',
      timer: 1000,
      showConfirmButton: false,
      background: '#1a1d23',
      color: '#ffffff'
    });

    if (Array.isArray(rawPaymentDataResult)) {
      const targetMaster = rawPaymentDataResult.find(item => item.idBayar === id);
      if (targetMaster) {
        if (dbColumn === 'tanggal_proses') targetMaster.tglProses = updatedDate;
        if (dbColumn === 'tanggal_edar') targetMaster.tglEdar = updatedDate;
        if (dbColumn === 'tanggal_lunas') targetMaster.tglLunas = updatedDate;
        if (dbColumn === 'estimasi_bayar') targetMaster.tglEstBayar = updatedDate;
      }
      renderPaymentTable();
    } else if (typeof loadDaftarPembayaran === 'function') {
      loadDaftarPembayaran();
    }

  } catch (err) {
    if (activeElement) activeElement.style.opacity = "1";
    console.error("[GAGAL UPDATE TANGGAL]:", err);
    Swal.fire({ icon: 'error', title: 'Gagal Update', text: err.message, background: '#1a1d23', color: '#ffffff' });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const suppInput = document.getElementById("searchPaySupplier");
  if (suppInput) {
    suppInput.addEventListener("input", () => renderPaymentTable());
  }
});
// ==========================================
// 7. FUNGSI EXPORT (EXCEL & PDF)
// ==========================================
function exportPaymentData(type) {
  if (!rawPaymentDataResult || rawPaymentDataResult.length === 0) {
    Swal.fire({ 
      icon: 'warning', 
      title: '<span style="color:#f59e0b">Data Kosong</span>', 
      background: '#13161a',
      color: '#fff',
      html: 'Tidak ada data di tabel untuk diexport.<br>Silakan tentukan tanggal dan klik <b>Tampilkan</b> terlebih dahulu!',
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'SIAP, PAHAM'
    });
    return;
  }

  const sDate = document.getElementById("paySDate").value || "Mulai";
  const eDate = document.getElementById("payEDate").value || "Sampai";
  const supplierKeyword = document.getElementById("searchPaySupplier").value.toUpperCase().trim();
  const filterSuppStr = supplierKeyword ? supplierKeyword : "SEMUA";

  const cleanSDate = sDate.replace(/[/ ]/g, '_');
  const cleanEDate = eDate.replace(/[/ ]/g, '_');
  const defaultFileName = `Laporan_Payment_${filterSuppStr}_${cleanSDate}_to_${cleanEDate}`;

  Swal.fire({
    title: `<span style="color:#06b6d4; font-family:monospace; font-size:16px;">KONFIRMASI EXPORT ${type.toUpperCase()}</span>`,
    background: '#13161a',
    color: '#fff',
    html: `<div style="text-align:left; font-size:12px; color:#94a3b8; margin-bottom:10px;">Silakan tentukan nama file sesuai kebutuhan Anda:</div>`,
    input: 'text',
    inputValue: defaultFileName,
    inputAttributes: {
      autocapitalize: 'off',
      autocorrect: 'off',
      style: 'background-color:#1e293b; color:#fff; border:1px solid #334155; font-size:12px; font-family:monospace;'
    },
    showCancelButton: true,
    confirmButtonText: `<i class="fas fa-download"></i> UNDUH`,
    cancelButtonText: 'BATAL',
    confirmButtonColor: '#0ea5e9',
    cancelButtonColor: '#475569',
    reverseButtons: true,
    inputValidator: (value) => {
      if (!value.trim()) return 'Nama file tidak boleh kosong!';
    }
  }).then((result) => {
    if (result.isConfirmed) {
      const finalFileName = result.value.trim().replace(/[/\\?%*:|"<>]/g, '-');
      
      Swal.fire({
        title: 'Memproses Berkas...',
        html: 'Sedang menyusun struktur data laporan',
        background: '#13161a',
        color: '#fff',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });

      setTimeout(() => {
        if (type === 'excel') {
          executePaymentExcelDownload(finalFileName);
        } else if (type === 'pdf') {
          executePaymentPdfDownload(finalFileName);
        }

        const Toast = Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3500,
          timerProgressBar: true,
          background: '#1e293b',
          color: '#fff'
        });

        Toast.fire({
          icon: 'success',
          title: `<span style="font-size:12px;">File <b>${finalFileName}.${type === 'excel' ? 'xlsx' : 'pdf'}</b> berhasil diunduh!</span>`
        });
      }, 800);
    }
  });
}

function executePaymentExcelDownload(fileName) {
  const sDate = document.getElementById("paySDate").value;
  const eDate = document.getElementById("payEDate").value;
  const statusSelect = document.getElementById("payStatus").value.toUpperCase();
  const supplierKeyword = document.getElementById("searchPaySupplier").value.toUpperCase().trim();
  const filterSuppStr = supplierKeyword ? supplierKeyword : "SEMUA";

  const head = [
    ["JUDUL:", "LAPORAN MASTER DATA PAYMENT (SUPABASE)"],
    ["PERIODE:", `${sDate} s/d ${eDate}`],
    ["STATUS:", statusSelect],
    ["METODE:", currentPayMethodMode.toUpperCase()],
    ["SUPPLIER:", filterSuppStr],
    [] 
  ];

  const exportList = [];
  let grandTotal = 0;

  rawPaymentDataResult.forEach(m => {
    const mJenis = m.jenisBayar ? m.jenisBayar.toUpperCase().trim() : "";
    const filterJenis = currentPayMethodMode.toUpperCase().trim();
    const mSupplier = m.supplier ? m.supplier.toUpperCase().trim() : "";

    if (filterJenis !== "ALL" && mJenis !== filterJenis) return; 
    if (filterSuppStr !== "SEMUA" && !mSupplier.includes(filterSuppStr)) return;

    grandTotal += m.totalNominal;

    exportList.push({
      "ID Payment": m.idBayar,
      "Tgl Pengajuan": m.tglPengajuan,
      "Est Tgl Bayar": m.tglEstBayar,
      "Tgl Edar Giro": m.tglEdar || "-",
      "Tgl Lunas": m.tglLunas || "-",
      "Supplier": m.supplier,
      "Metode Transaksi": m.jenisBayar,
      "Bank Sumber": m.bankSumber || "-",
      "Total Nominal": m.totalNominal,
      "Status": m.status
    });
  });

  exportList.push({
    "ID Payment": "SUMMARY TOTAL",
    "Tgl Pengajuan": "-",
    "Est Tgl Bayar": "-",
    "Tgl Edar Giro": "-",
    "Tgl Lunas": "-",
    "Supplier": "-",
    "Metode Transaksi": "-",
    "Bank Sumber": "-",
    "Total Nominal": grandTotal,
    "Status": "-"
  });

  const excelEngine = window["XLSX"];
  const ws = excelEngine.utils.aoa_to_sheet(head);
  excelEngine.utils.sheet_add_json(ws, exportList, { origin: -1 });

  ws['!cols'] = [
    { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
    { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 18 }, { wch: 12 }
  ];

  const wb = excelEngine.utils.book_new();
  excelEngine.utils.book_append_sheet(wb, ws, "Payment_Report");
  excelEngine.writeFile(wb, `${fileName}.xlsx`);
}

async function executePaymentPdfDownload(customFileName) {
  if (!window["jspdf"] || !window["jspdf"]["jsPDF"]) {
    Swal.fire({ icon: 'error', title: 'Library Missing', text: 'Komponen jsPDF gagal dimuat di halaman ini.' });
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('l'); // Landscape orientation
  const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  // Ambil nama user aktif (jika ada elemennya) atau gunakan default
  const namaUser = document.getElementById('navUserName')?.innerText || "Admin Finance";

  // 1. Ambil nama PT/profil secara dinamis dari tabel 'profil' Supabase
  let namaPtDinamis = "PT. RITEL PERKAKAS SOLUSINDO"; // Fallback default
  try {
    const { data: dataProfil, error: profErr } = await dbClient
      .from('profil')
      .select('namaprofil');
      
    if (!profErr && dataProfil && dataProfil.length > 0 && dataProfil[0].namaprofil) {
      namaPtDinamis = dataProfil[0].namaprofil.toString().trim();
    }
  } catch (err) {
    console.warn("Gagal mengambil profil perusahaan dari Supabase:", err);
  }

  // 2. Ambil logo dari Supabase Storage ('logo/logo.jpg')
  let logoBase64 = null;
  try {
    const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
    if (!error && data) {
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(data);
      });
    }
  } catch (e) {
    console.warn("Gagal memuat logo dari Supabase Storage:", e);
  }

  // 3. Ambil parameter filter aktif untuk info header laporan
  const sDate = document.getElementById("paySDate").value || "-";
  const eDate = document.getElementById("payEDate").value || "-";
  const statusSelect = document.getElementById("payStatus").value.toUpperCase();
  const supplierKeyword = document.getElementById("searchPaySupplier").value.toUpperCase().trim();
  const filterSuppStr = supplierKeyword ? supplierKeyword : "SEMUA";

  const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID');

  // 4. Susun isi baris data (body) dari hasil pencarian/filter tabel
  const body = [];
  let grandTotal = 0;

  rawPaymentDataResult.forEach(m => {
    const mJenis = m.jenisBayar ? m.jenisBayar.toUpperCase().trim() : "";
    const filterJenis = currentPayMethodMode.toUpperCase().trim();
    const mSupplier = m.supplier ? m.supplier.toUpperCase().trim() : "";

    if (filterJenis !== "ALL" && mJenis !== filterJenis) return; 
    if (filterSuppStr !== "SEMUA" && !mSupplier.includes(filterSuppStr)) return;

    grandTotal += m.totalNominal;
    
    // Gabungkan histori tanggal dalam satu cell agar rapi
    const tanggalGabung = `B:${m.tglPengajuan} | E:${m.tglEstBayar}\nEd:${m.tglEdar || '-'} | L:${m.tglLunas || '-'}`;

    body.push([
      m.idBayar,
      tanggalGabung,
      m.supplier.toUpperCase(),
      m.jenisBayar,
      m.bankSumber || '-',
      fmt(m.totalNominal),
      m.status
    ]);
  });

  // Tambahkan baris summary total di bagian bawah tabel
  body.push([
    { content: 'SUMMARY TOTAL AKUMULASI', colSpan: 5, styles: { fillColor: [220, 225, 230], fontStyle: 'bold', halign: 'right' } },
    { content: fmt(grandTotal), styles: { fillColor: [220, 225, 230], fontStyle: 'bold' } },
    { content: '', styles: { fillColor: [220, 225, 230] } }
  ]);

  // 5. Render Kop Surat (Logo, Nama PT, Periode, User, Waktu Cetak)
  if (logoBase64) {
    doc.addImage(logoBase64, 'JPEG', 14, 8, 14, 16);
  }

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(namaPtDinamis, 32, 12);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`LAPORAN MASTER DATA PAYMENT (FINANCE)`, 32, 17);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Periode: ${sDate} s/d ${eDate} | Status: ${statusSelect} | Metode: ${currentPayMethodMode.toUpperCase()} | Supplier: ${filterSuppStr} | Dicetak: ${now}`, 32, 22);

  doc.setLineWidth(0.5);
  doc.line(14, 25, 283, 25);

  // 6. Render Tabel Menggunakan autoTable
  doc.autoTable({ 
    startY: 28, 
    head: [['ID Payment', 'Histori Tanggal', 'Supplier', 'Metode', 'Bank Sumber', 'Total Nominal', 'Status']], 
    body: body, 
    headStyles: { fillColor: [26, 29, 35] }, 
    styles: { fontSize: 8 } 
  });

  // 7. Simpan dokumen PDF
  doc.save(`${customFileName}.pdf`);
}
// ==========================================
// DEKLARASI VARIABEL UTAMA
// ==========================================
let currentMutationMode = "all"; 
let rawMutationDataResult = [];    

/**
 * 1. MENYUNTIKKAN DAFTAR BANK DARI REF_REK KE DROPDOWN FILTER
 */
async function loadMutationBankDropdown() {
  const selectEl = document.getElementById("mutBankFilter");
  if (!selectEl) return;

  const currentValue = selectEl.value; 

  try {
    const { data, error } = await dbClient.from('Ref_Rek').select('*');
    if (error) throw error;

    selectEl.innerHTML = '<option value="all">Semua Rekening</option>';
    if (data && data.length > 0) {
      data.forEach(function(row) {
        const bankName = row.rekbank || row.nama_rekening || row.rekening;
        if (!bankName) return;
        const opt = document.createElement("option");
        opt.value = bankName.toString().trim(); 
        opt.textContent = bankName.toString().trim(); 
        selectEl.appendChild(opt);
      });
    }
    if (currentValue) selectEl.value = currentValue;
  } catch (err) {
    console.error("Gagal memuat Ref_Rek dari Supabase:", err);
  }
}

/**
 * 2. MEMICU PENCARIAN GABUNGAN (ACUAN Data_Bayar MENGGUNAKAN `tanggal_lunas` & NILAI NETTO AKURAT)
 */
async function runMutationSearch() {
  const sDate = document.getElementById("mutSDate").value; // Format: YYYY-MM-DD
  const eDate = document.getElementById("mutEDate").value; // Format: YYYY-MM-DD
  const bank = document.getElementById("mutBankFilter").value;

  if (!sDate || !eDate) {
    Swal.fire({ icon: 'warning', title: 'Peringatan', text: 'Tanggal Mulai dan Sampai wajib diisi!', background: '#13161a', color: '#fff' });
    return;
  }

  document.getElementById("mutationSearchResult").innerHTML = `
    <tr><td colspan="8" class="p-6 text-center text-gray-400 font-sans animate-pulse"><i class="fas fa-sync fa-spin text-emerald-400 mr-2"></i> Mengonsolidasi data berdasarkan tanggal efektif lunas...</td></tr>`;

  try {
    // 1. Ambil data dari tabel Data_Mutasi
    let queryMutasi = dbClient
      .from('Data_Mutasi')
      .select('*')
      .gte('tanggal', sDate)
      .lte('tanggal', eDate + ' 23:59:59');

    if (bank && bank !== 'all') {
      queryMutasi = queryMutasi.eq('rek_bank', bank);
    }

    // 2. Ambil data pembayaran supplier dari tabel Data_Bayar KHUSUS STATUS LUNAS
    let queryBayar = dbClient
      .from('Data_Bayar')
      .select('*')
      .ilike('status', 'lunas') 
      .gte('tanggal_lunas', sDate)
      .lte('tanggal_lunas', eDate + ' 23:59:59');

    if (bank && bank !== 'all') {
      queryBayar = queryBayar.or(`sumber_rek.eq.${bank},bank_rek_an.eq.${bank}`);
    }

    const [resMutasi, resBayar] = await Promise.all([queryMutasi, queryBayar]);

    if (resMutasi.error) throw resMutasi.error;
    if (resBayar.error) throw resBayar.error;

    const formattedData = [];

    // --- A. PROSES DATA DARI TABLE Data_Mutasi ---
    (resMutasi.data || []).forEach(row => {
      const idRef = row.id_mutasi || '-';
      const tanggal = row.tanggal ? String(row.tanggal).substring(0, 10) : '-';
      const bankSumber = row.rek_bank || '-';

      const kreditTotal = Number(row.kgd_tunai || 0) + Number(row.kgd_db_bca || 0) + Number(row.kgd_cr_bca || 0) +
                          Number(row.kgd_cicilan_bca || 0) + Number(row.kgd_qr_bca || 0) + Number(row.cdk_tunai || 0) +
                          Number(row.grabmart_kgd || 0) + Number(row.grabmart_cdk || 0) + Number(row.grabmart_pkp || 0) + Number(row.grabmart_cpy || 0) +
                          Number(row.transfer_kgd || 0) + Number(row.transfer_cdk || 0) + Number(row.transfer_pkp || 0) + Number(row.transfer_cpy || 0) +
                          Number(row.office || 0);

      if (kreditTotal > 0) {
        formattedData.push({
          tanggal: tanggal,
          idRef: idRef,
          bankSumber: bankSumber,
          jenis: "MUTASI MASUK",
          keterangan: row.keterangan || 'Mutasi Masuk',
          nominal: kreditTotal,
          tipe: "MASUK",
          nominalMasuk: kreditTotal,
          nominalKeluar: 0
        });
      }

      const debitTotal = Number(row.office_debit || 0);
      if (debitTotal > 0) {
        formattedData.push({
          tanggal: tanggal,
          idRef: idRef,
          bankSumber: bankSumber,
          jenis: "MUTASI KELUAR",
          keterangan: row.keterangan_debit || row.keterangan || 'Mutasi Keluar',
          nominal: debitTotal,
          tipe: "KELUAR",
          nominalMasuk: 0,
          nominalKeluar: debitTotal
        });
      }
    });

    // --- B. PROSES DATA PEMBAYARAN SUPPLIER LUNAS (AGREGASI ID & PERHITUNGAN NETTO) ---
    const groupedBayarMap = {};

    (resBayar.data || []).forEach(row => {
      const idBayar = row.id_bayar || row.id || 'PAY-LUNAS';
      const nominal = Number(row.nominal || 0);
      const rawTgl = row.tanggal_lunas || row.tanggal || row.estimasi_bayar || '';
      const tanggal = rawTgl ? String(rawTgl).substring(0, 10) : '-';

      if (!groupedBayarMap[idBayar]) {
        groupedBayarMap[idBayar] = {
          idBayar: idBayar,
          tanggal: tanggal,
          bankSumber: row.sumber_rek || row.bank_rek_an || 'Kas/Bank',
          supplierCode: row.kode_supp || '-',
          supplierName: row.namalog || 'Supplier',
          bankRekAn: row.bank_rek_an || '-',
          jenisBayar: row.jenis || 'TRANSFER',
          potongan: Number(row.potongan || 0),
          admin: Number(row.admin || 0),
          subtotalBruto: 0
        };
      } else {
        // Ambil nilai potongan/admin tertinggi jika tersebar di baris lain dengan id_bayar yang sama (agar tidak double)
        if (Number(row.potongan || 0) > groupedBayarMap[idBayar].potongan) {
          groupedBayarMap[idBayar].potongan = Number(row.potongan || 0);
        }
        if (Number(row.admin || 0) > groupedBayarMap[idBayar].admin) {
          groupedBayarMap[idBayar].admin = Number(row.admin || 0);
        }
      }

      groupedBayarMap[idBayar].subtotalBruto += nominal;
    });

    // Masukkan ke formattedData menggunakan nilai Netto Final (Bruto - Potongan + Admin)
    Object.values(groupedBayarMap).forEach(item => {
      const netNominal = item.subtotalBruto - item.potongan + item.admin;

      const descHtml = `
        <div class="font-bold text-white">Pembayaran Supplier [${item.supplierCode}]</div>
        <div class="text-[10px] text-gray-400 font-mono mt-0.5">${item.bankRekAn} | ${item.supplierName}</div>
      `;

      formattedData.push({
        tanggal: item.tanggal,
        idRef: item.idBayar,
        bankSumber: item.bankSumber,
        jenis: item.jenisBayar.toUpperCase(),
        keterangan: descHtml,
        nominal: netNominal,
        tipe: "KELUAR",
        nominalMasuk: 0,
        nominalKeluar: netNominal
      });
    });

    rawMutationDataResult = formattedData; 
    renderMutationTable();        

  } catch (err) {
    console.error("Gagal menarik data mutasi gabungan dari Supabase:", err);
    Swal.fire({ icon: 'error', title: 'Database Error', text: err.message, background: '#13161a', color: '#fff' });
    document.getElementById("mutationSearchResult").innerHTML = `<tr><td colspan="8" class="p-6 text-center text-rose-400 font-sans">Gagal memuat data: ${err.message}</td></tr>`;
  }
}

/**
 * 3. RENDER TABEL (TANPA MENGABUNGKAN BARIS, MENAMPILKAN DETAIL LENGKAP)
 */
function renderMutationTable() {
  const tbody = document.getElementById("mutationSearchResult");
  const tfoot = document.getElementById("mutationSearchFooter");

  if (typeof window.DATA_SALDO_GLOBAL === 'undefined' || !window.DATA_SALDO_GLOBAL) {
    tbody.innerHTML = `<tr><td colspan="8" class="p-6 text-center text-gray-400"><i class="fas fa-sync fa-spin"></i> Sinkronisasi Saldo...</td></tr>`;
    if (typeof loadOwnerDashboardData === 'function') {
      loadOwnerDashboardData().then(() => { renderMutationTable(); }).catch(() => {
        window.DATA_SALDO_GLOBAL = {};
        renderMutationTable();
      });
    } else {
      window.DATA_SALDO_GLOBAL = {};
      renderMutationTable();
    }
    return;
  }

  if (!rawMutationDataResult || rawMutationDataResult.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="p-6 text-center text-gray-400">Data tidak ditemukan pada periode tersebut.</td></tr>`;
    tfoot.innerHTML = "";
    return;
  }

  const saldo = window.DATA_SALDO_GLOBAL;
  const targetAkun = [
    { id: "bca2212", label: "BCA 2212" },
    { id: "bca6702", label: "BCA 6702" },
    { id: "mandiri", label: "MANDIRI" },
    { id: "bni", label: "BNI" },
    { id: "kasBesar", label: "KAS BESAR" }
  ];

  const fmt = (num) => "Rp " + Number(num || 0).toLocaleString('id-ID');

  let html = "";
  let totalMasuk = 0;
  let totalKeluar = 0;
  let count = 0;

  rawMutationDataResult.forEach(item => {
    const nominalMasuk = Number(item.nominalMasuk || 0);
    const nominalKeluar = Number(item.nominalKeluar || 0);
    
    if (currentMutationMode === "in" && nominalMasuk <= 0) return;
    if (currentMutationMode === "out" && nominalKeluar <= 0) return;

    totalMasuk += nominalMasuk;
    totalKeluar += nominalKeluar;
    count++;

    const isMasuk = nominalMasuk > 0 && nominalKeluar === 0;

    html += `<tr class="border-b border-white/5 hover:bg-white/5 transition-all text-[11px]">
      <td class="p-2.5 text-gray-300 font-mono">${item.tanggal || '-'}</td>
      <td class="p-2.5 font-bold text-cyan-400 font-mono">${item.idRef || '-'}</td>
      <td class="p-2.5 uppercase font-semibold text-center text-white">${item.bankSumber || '-'}</td>
      <td class="p-2.5 uppercase font-bold text-center text-amber-400 font-sans text-[10px]">${item.jenis || "-"}</td> 
      <td class="p-2.5 text-slate-300 font-sans leading-tight whitespace-normal">${item.keterangan || '-'}</td>
      <td class="p-2.5 text-right font-bold text-emerald-400 font-mono">${nominalMasuk > 0 ? fmt(nominalMasuk) : "<span class='text-emerald-500/30'>-</span>"}</td>
      <td class="p-2.5 text-right font-bold text-rose-400 font-mono">${nominalKeluar > 0 ? fmt(nominalKeluar) : "<span class='text-rose-500/30'>-</span>"}</td>
      <td class="p-2.5 text-center">
        <span class="px-2 py-0.5 rounded text-[9px] font-bold border ${isMasuk ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-rose-400 border-rose-500/30 bg-rose-500/10"}">
          ${isMasuk ? "MASUK" : "KELUAR"}
        </span>
      </td>
    </tr>`;
  });

  tbody.innerHTML = count === 0 ? `<tr><td colspan="8" class="p-6 text-center text-gray-400">Tidak ada data untuk mode: ${currentMutationMode.toUpperCase()}</td></tr>` : html;

  let saldoRowHtml = targetAkun.map(acc => {
    const val = saldo[acc.id] || 0;
    return `
      <div class="flex flex-col items-center px-3 py-1 border-r border-white/5 last:border-none min-w-[80px]">
        <span class="text-[8px] text-gray-400 uppercase font-bold">${acc.label}</span>
        <span class="text-[10px] font-black ${val < 0 ? 'text-rose-400' : 'text-emerald-400'}">
          ${fmt(val)}
        </span>
      </div>`;
  }).join('');

  tfoot.innerHTML = `
    <tr class="bg-[#16191f] border-t-2 border-white/10 text-[11px]">
      <td colspan="5" class="p-2.5 text-right text-gray-300 font-bold uppercase tracking-wider">TOTAL FILTER:</td>
      <td class="p-2.5 text-right text-emerald-400 font-black text-[12px] bg-emerald-500/5">${fmt(totalMasuk)}</td>
      <td class="p-2.5 text-right text-rose-400 font-black text-[12px] bg-rose-500/5">${fmt(totalKeluar)}</td>
      <td></td>
    </tr>
    <tr class="bg-[#121418] border-t border-white/5">
      <td colspan="2" class="p-2 pl-3 text-left font-black text-amber-500 text-[9px] uppercase tracking-wider">
        <i class="fas fa-wallet mr-1"></i> SALDO TERKINI (REALTIME):
      </td>
      <td colspan="6" class="p-1">
        <div class="flex items-center justify-end flex-wrap">${saldoRowHtml}</div>
      </td>
    </tr>`;
}

/**
 * 4. KONTROL FILTER MODE
 */
function setMutationMode(mode) {
  currentMutationMode = mode;
  const btns = {all: 'btnMutAll', in: 'btnMutIn', out: 'btnMutOut'};
  Object.keys(btns).forEach(key => {
    const el = document.getElementById(btns[key]);
    if (el) {
      el.className = `matrix-btn ${mode === key ? 'active' : 'inactive'} !text-[9px] !px-3.5 !py-1 ${key === 'in' ? '!text-emerald-400' : ''} ${key === 'out' ? '!text-rose-400' : ''}`;
    }
  });
  renderMutationTable();
}

/**
 * 5. RESET DATA
 */
function clearMutationSearch() {
  document.getElementById("mutSDate").value = "";
  document.getElementById("mutEDate").value = "";
  document.getElementById("mutBankFilter").value = "all";
  document.getElementById("mutationSearchResult").innerHTML = `<tr><td colspan="8" class="p-6 text-center text-gray-400 font-sans">Silakan tentukan rentang tanggal mutasi dan klik Tampilkan.</td></tr>`;
  document.getElementById("mutationSearchFooter").innerHTML = "";
  rawMutationDataResult = [];
  currentMutationMode = "all";
}

/**
 * 6. EXPORT EXCEL
 */
function downloadMutationExcel() {
  if (!rawMutationDataResult || rawMutationDataResult.length === 0) return;
  const sDate = document.getElementById("mutSDate").value || "-";
  const eDate = document.getElementById("mutEDate").value || "-";
  
  let tMasuk = 0, tKeluar = 0;
  rawMutationDataResult.forEach(i => {
    if (i.tipe === "MASUK") tMasuk += i.nominal;
    if (i.tipe === "KELUAR") tKeluar += i.nominal;
  });

  let rows = [{"TANGGAL": "LAPORAN MUTASI KEUANGAN"}, {"TANGGAL": "Periode: " + sDate + " s/d " + eDate}, {"TANGGAL": ""}, {"TANGGAL": "Tanggal", "ID": "ID", "REKENING": "Rekening", "DESKRIPSI": "Deskripsi", "MASUK": "Masuk", "KELUAR": "Keluar"}];
  rawMutationDataResult.forEach(item => {
    rows.push({"TANGGAL": item.tanggal, "ID": item.idRef, "REKENING": item.bankSumber, "DESKRIPSI": (item.keterangan || "").replace(/<[^>]*>/g, ""), "MASUK": item.tipe === "MASUK" ? item.nominal : 0, "KELUAR": item.tipe === "KELUAR" ? item.nominal : 0});
  });
  rows.push({"TANGGAL": "TOTAL FILTER", "MASUK": tMasuk, "KELUAR": tKeluar}, {});
  
  const saldo = window.DATA_SALDO_GLOBAL || {};
  rows.push({"TANGGAL": "SALDO REK TERKINI (GLOBAL):"});
  Object.keys(saldo).forEach(k => rows.push({"TANGGAL": k.toUpperCase(), "MASUK": saldo[k]}));

  const ws = XLSX.utils.json_to_sheet(rows, {skipHeader: true});
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "MUTASI");
  XLSX.writeFile(wb, `Mutasi_${sDate}_${eDate}.xlsx`);
}

/**
 * 7. EXPORT PDF DENGAN FOOTER SALDO SEBARIS (RAPI DARI KIRI KE KANAN)
 */
async function downloadMutationPdf() {
  if (!rawMutationDataResult || rawMutationDataResult.length === 0) return;
  
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('l'); // Landscape orientation

  const sDate = document.getElementById("mutSDate").value || "-";
  const eDate = document.getElementById("mutEDate").value || "-";
  const namaUser = document.getElementById('navUserName')?.innerText || "Owner";
  const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  // 1. Ambil nama PT dinamis dari tabel profil Supabase
  let namaPtDinamis = "PT. RITEL PERKAKAS SOLUSINDO";
  try {
    const profRes = await fetch(`${DB_URL}/rest/v1/profil?select=namaprofil`, {
      headers: {
        "apikey": DB_KEY,
        "Authorization": `Bearer ${DB_KEY}`,
        "Content-Type": "application/json"
      }
    });
    if (profRes.ok) {
      const dataProfil = await profRes.json();
      if (dataProfil && dataProfil.length > 0 && dataProfil[0].namaprofil) {
        namaPtDinamis = dataProfil[0].namaprofil.toString().trim();
      }
    }
  } catch (err) {
    console.warn("Gagal mengambil profil perusahaan:", err);
  }

  // 2. Ambil logo dari Supabase Storage
  let logoBase64 = null;
  try {
    const { data, error } = await dbClient.storage.from('logo').download('logo.jpg');
    if (!error && data) {
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(data);
      });
    }
  } catch (e) {
    console.warn("Gagal memuat logo:", e);
  }

  // 3. Hitung total filter masuk & keluar
  let tMasuk = 0, tKeluar = 0;
  rawMutationDataResult.forEach(i => { 
    if (i.tipe === "MASUK") tMasuk += Number(i.nominal || 0); 
    if (i.tipe === "KELUAR") tKeluar += Number(i.nominal || 0); 
  });

  // 4. Susun string Saldo Terkini agar tersusun sebaris dari kiri ke kanan
  const saldoFinal = window.DATA_SALDO_GLOBAL || {};
  let saldoText = Object.keys(saldoFinal)
    .map(k => `${k.toUpperCase()}: Rp ${Number(saldoFinal[k] || 0).toLocaleString('id-ID')}`)
    .join('  |  nbsp; '); // Menggunakan spasi pemisah agar rapi menyamping

  // 5. Render Header & Logo PDF
  if (logoBase64) {
    doc.addImage(logoBase64, 'JPEG', 14, 8, 14, 16);
  }

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 41, 59);
  doc.text(namaPtDinamis, 32, 12);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("LAPORAN MUTASI KEUANGAN & PEMBAYARAN", 32, 17);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text(`Periode Laporan: ${sDate} s/d ${eDate} | User: ${namaUser} | Dicetak: ${now}`, 32, 22);

  doc.setLineWidth(0.5);
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 25, 283, 25);

  // 6. Cetak Tabel dengan Footer Sebaris
  doc.autoTable({
    startY: 28,
    head: [['Tanggal', 'ID Referensi', 'Rekening', 'Jenis', 'Deskripsi Transaksi', 'Masuk (+)', 'Keluar (-)']],
    body: rawMutationDataResult.map(i => [
      i.tanggal || '-', 
      i.idRef || '-', 
      i.bankSumber || '-', 
      i.jenis || '-', 
      (i.keterangan || "").replace(/<[^>]*>/g, ""), 
      i.tipe === 'MASUK' ? Number(i.nominal || 0).toLocaleString('id-ID') : '-', 
      i.tipe === 'KELUAR' ? Number(i.nominal || 0).toLocaleString('id-ID') : '-'
    ]),
    foot: [
      ['', '', '', '', 'TOTAL FILTER', tMasuk.toLocaleString('id-ID'), tKeluar.toLocaleString('id-ID')],
      // Menggunakan colSpan agar baris saldo membentang penuh ke samping dan teks tersusun sebaris
      [{ content: `SALDO REK TERKINI:  ${saldoText}`, colSpan: 7, styles: { halign: 'left', fontStyle: 'bold', fontSize: 7.5 } }]
    ],
    theme: 'grid',
    headStyles: { fillColor: [26, 29, 35], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
    footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold', fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 35 },
      2: { cellWidth: 25 },
      3: { cellWidth: 30 },
      4: { cellWidth: 85 },
      5: { cellWidth: 35, halign: 'right' },
      6: { cellWidth: 34, halign: 'right' }
    },
    margin: { left: 14, right: 14 }
  });

  doc.save(`Mutasi_Keuangan_${sDate}_${eDate}.pdf`);
}
let allAllocationRows = [];
let filteredAllocationRows = [];
let allocCurrentPage = 1;
const ALLOC_PAGE_SIZE = 25;

const ALLOC_TABLE = 'Data_Allocation';
var allocRefCabangById = {};   // { "CDK": "CK", ... }
var allocRefNotaToCab = {};   // { "CK": "CDK", ... }

function formatRupiahAlloc(val) {
  const num = Number(val) || 0;
  return 'Rp ' + (typeof fmt === 'function' ? fmt(num) : num.toLocaleString('id-ID'));
}

function normalizeDateAlloc(raw) {
  if (!raw) return new Date().toISOString().slice(0, 10);
  if (typeof raw === 'number' && typeof XLSX !== 'undefined' && XLSX.SSF?.parse_date_code) {
    const d = XLSX.SSF.parse_date_code(raw);
    if (d) {
      const mm = String(d.month).padStart(2, '0');
      const dd = String(d.day).padStart(2, '0');
      return `${d.year}-${mm}-${dd}`;
    }
  }
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return s.slice(0, 10);
}

async function loadAllocRefCabangMaps() {
  try {
    const { data, error } = await dbClient.from('Ref_Cabang').select('*');
    if (error) throw error;
    const rows = Array.isArray(data) ? data : [];
    allocRefCabangById = {};
    allocRefNotaToCab = {};

    rows.forEach(c => {
      const idCab = String(c.ID_Cabang || c.id_cabang || c.cabang || '').trim().toUpperCase();
      const notaVal = String(c.nota || c.Nota || '').trim().toUpperCase();
      if (idCab) allocRefCabangById[idCab] = notaVal;
      if (notaVal && idCab) allocRefNotaToCab[notaVal] = idCab;
    });
  } catch (_) {}

  if (!allocRefNotaToCab.CK) allocRefNotaToCab.CK = 'CDK';
}

function cekDataAllocationRow(row = {}) {
  const noNota = String(row.no_nota || row.nota_no || row.noNota || row.inv || '').trim().toUpperCase();
  const keVal = String(row.ke || row.ID_Cabang || row.id_cabang || '').trim().toUpperCase();
  const notaCol = String(row.nota || '').trim().toUpperCase();

  // Ambil 2 karakter tepat sebelum "-" (mis. "KG-209-26" -> "KG")
  const dashIdx = noNota.indexOf('-');
  const notaFromNo = dashIdx >= 2
    ? noNota.slice(dashIdx - 2, dashIdx).trim()
    : noNota.slice(0, 2).trim();

  const expectedCabFromNota = allocRefNotaToCab[notaFromNo] || '';
  const expectedNotaFromKe = allocRefCabangById[keVal] || '';

  const keOk = Boolean(keVal && expectedCabFromNota && keVal === expectedCabFromNota);
  const notaOk = Boolean(
    notaFromNo &&
    expectedNotaFromKe &&
    notaFromNo === expectedNotaFromKe &&
    (!notaCol || notaCol === expectedNotaFromKe)
  );

  const items = [
    { label: `Ke (${keVal || '-'} vs ${expectedCabFromNota || '?'})`, ok: keOk },
    { label: `Nota (${notaFromNo || '-'}${notaCol && notaCol !== notaFromNo ? `/${notaCol}` : ''} vs ${expectedNotaFromKe || '?'})`, ok: notaOk }
  ];

  const allOk = keOk && notaOk;
  const rowsHtml = items.map(i => {
    const icon = i.ok
      ? `<i class="fa fa-check-circle text-emerald-400"></i>`
      : `<i class="fa fa-times-circle text-rose-400"></i>`;
    const color = i.ok ? 'text-emerald-300' : 'text-rose-300';
    return `<span class="inline-flex items-center gap-0.5 text-[9px] font-bold ${color}" title="${i.label}">${icon}${i.label.split(' ')[0]}</span>`;
  }).join('');

  const summary = allOk
    ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] font-black"><i class="fa fa-check"></i> OK</span>`
    : `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[9px] font-black"><i class="fa fa-times"></i> CEK</span>`;

  return `
    <div class="flex flex-col items-center gap-0.5 leading-none" title="${items.map(i => `${i.ok ? '✓' : '✕'} ${i.label}`).join(' | ')}">
      ${summary}
      <div class="flex items-center justify-center gap-1.5 flex-wrap">${rowsHtml}</div>
    </div>
  `;
}

async function loadAllocationModule() {
  const tbody = document.getElementById('allocTableBody');
  if (tbody) {
    tbody.innerHTML = '<tr><td colspan="8" class="p-4 text-center text-cyan-400 italic">Memuat data Allocation...</td></tr>';
  }

  try {
    await loadAllocRefCabangMaps();

    let rows = [];
    if (typeof fetchAllSupabaseTable === 'function') {
      rows = await fetchAllSupabaseTable(ALLOC_TABLE);
    } else {
      const { data, error } = await dbClient
        .from(ALLOC_TABLE)
        .select('*')
        .order('id', { ascending: false });
      if (error) throw error;
      rows = data || [];
    }

    // Urutkan by id descending (inputan terakhir di paling atas), fallback ke tanggal jika id tidak numerik
    allAllocationRows = (Array.isArray(rows) ? [...rows] : []).sort((a, b) => {
      const numA = Number(a?.id);
      const numB = Number(b?.id);
      if (Number.isFinite(numA) && Number.isFinite(numB) && numA !== numB) {
        return numB - numA;
      }
      const strA = String(a?.id ?? '');
      const strB = String(b?.id ?? '');
      if (strA !== strB) {
        return strB.localeCompare(strA, undefined, { numeric: true });
      }
      return String(b?.tanggal ?? '').localeCompare(String(a?.tanggal ?? ''));
    });

    applyAllocFilter();
  } catch (err) {
    console.error('Gagal memuat Data_Allocation:', err);
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="8" class="p-4 text-center text-rose-400">Gagal memuat data: ${err.message || ''}</td></tr>`;
    }
  }
}

function applyAllocFilter() {
  const bulan = (document.getElementById('filterAllocBulan')?.value || '').trim();
  const dari = (document.getElementById('filterAllocDari')?.value || '').toLowerCase().trim();
  const ke = (document.getElementById('filterAllocKe')?.value || '').toLowerCase().trim();
  const cari = (document.getElementById('filterAllocCari')?.value || '').toLowerCase().trim();

  filteredAllocationRows = allAllocationRows.filter(r => {
    const tgl = String(r.tanggal || '');
    const rDari = String(r.dari || '').toLowerCase();
    const rKe = String(r.ke || '').toLowerCase();
    const rNota = String(r.no_nota || '').toLowerCase();
    const rKet = String(r.keterangan || '').toLowerCase();

    if (bulan && !tgl.startsWith(bulan)) return false;
    if (dari && !rDari.includes(dari)) return false;
    if (ke && !rKe.includes(ke)) return false;
    if (cari && !rNota.includes(cari) && !rKet.includes(cari)) return false;
    return true;
  });

  allocCurrentPage = 1;
  renderAllocationTable();
}

function clearAllocFilter() {
  ['filterAllocBulan', 'filterAllocDari', 'filterAllocKe', 'filterAllocCari'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  applyAllocFilter();
}

function renderAllocationTable() {
  const tbody = document.getElementById('allocTableBody');
  if (!tbody) return;

  const total = filteredAllocationRows.length;
  const totalPages = Math.max(1, Math.ceil(total / ALLOC_PAGE_SIZE));
  if (allocCurrentPage > totalPages) allocCurrentPage = totalPages;

  const startIdx = (allocCurrentPage - 1) * ALLOC_PAGE_SIZE;
  const pageRows = filteredAllocationRows.slice(startIdx, startIdx + ALLOC_PAGE_SIZE);
  const sumNilai = filteredAllocationRows.reduce((acc, r) => acc + (Number(r.nilai) || 0), 0);

  const rangeEl = document.getElementById('allocRange');
  const totalEl = document.getElementById('allocTotal');
  const sumEl = document.getElementById('allocSumNilai');
  if (rangeEl) rangeEl.textContent = total === 0 ? '0-0' : `${startIdx + 1}-${startIdx + pageRows.length}`;
  if (totalEl) totalEl.textContent = String(total);
  if (sumEl) sumEl.textContent = formatRupiahAlloc(sumNilai);

  const btnPrev = document.getElementById('btnAllocPrev');
  const btnNext = document.getElementById('btnAllocNext');
  if (btnPrev) btnPrev.disabled = allocCurrentPage <= 1;
  if (btnNext) btnNext.disabled = allocCurrentPage >= totalPages;

  if (pageRows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="p-6 text-center text-gray-500 italic">Tidak ada data Allocation</td></tr>';
    return;
  }

  tbody.innerHTML = pageRows.map(r => {
    const safeId = encodeURIComponent(String(r.id));
    return `
      <tr class="hover:bg-white/5 transition text-white">
        <td class="p-3 font-mono font-bold text-cyan-400">${r.no_nota || '-'}</td>
        <td class="p-3 font-mono text-gray-300">${r.tanggal || '-'}</td>
        <td class="p-3">${r.dari || '-'}</td>
        <td class="p-3">${r.ke || '-'}</td>
        <td class="p-3 text-gray-300">${r.keterangan || '-'}</td>
        <td class="p-3 text-right font-mono text-emerald-300">${formatRupiahAlloc(r.nilai)}</td>
        <td class="p-3 text-center">
          <div class="inline-flex gap-1">
            <button type="button" onclick="openModalEditAllocation('${safeId}')" class="px-2 py-0.5 rounded bg-blue-600/80 hover:bg-blue-600 text-[10px]">Edit</button>
            <button type="button" onclick="hapusAllocation('${safeId}')" class="px-2 py-0.5 rounded bg-rose-600/80 hover:bg-rose-600 text-[10px]">Hapus</button>
          </div>
        </td>
        <td class="p-2 text-center whitespace-nowrap">${cekDataAllocationRow(r)}</td>
      </tr>
    `;
  }).join('');
}

function prevAllocPage() {
  if (allocCurrentPage > 1) {
    allocCurrentPage--;
    renderAllocationTable();
  }
}

function nextAllocPage() {
  const totalPages = Math.ceil(filteredAllocationRows.length / ALLOC_PAGE_SIZE);
  if (allocCurrentPage < totalPages) {
    allocCurrentPage++;
    renderAllocationTable();
  }
}

function openModalTambahAllocation() {
  document.getElementById('modalAllocTitle').textContent = 'TAMBAH NOTA ALLOCATION';
  document.getElementById('allocEditId').value = '';
  document.getElementById('allocNoNota').value = '';
  document.getElementById('allocTanggal').value = new Date().toISOString().slice(0, 10);
  document.getElementById('allocDari').value = '';
  document.getElementById('allocKe').value = '';
  document.getElementById('allocKeterangan').value = '';
  document.getElementById('allocNilai').value = '';
  document.getElementById('modalFormAllocation')?.classList.remove('hidden');
}

function openModalEditAllocation(encodedId) {
  const id = decodeURIComponent(encodedId);
  const row = allAllocationRows.find(r => String(r.id) === String(id));
  if (!row) return;

  document.getElementById('modalAllocTitle').textContent = `EDIT NOTA: ${row.no_nota || ''}`;
  document.getElementById('allocEditId').value = row.id;
  document.getElementById('allocNoNota').value = row.no_nota || '';
  document.getElementById('allocTanggal').value = row.tanggal || '';
  document.getElementById('allocDari').value = row.dari || '';
  document.getElementById('allocKe').value = row.ke || '';
  document.getElementById('allocKeterangan').value = row.keterangan || '';
  document.getElementById('allocNilai').value = Number(row.nilai) || 0;
  document.getElementById('modalFormAllocation')?.classList.remove('hidden');
}

function closeModalAllocation() {
  document.getElementById('modalFormAllocation')?.classList.add('hidden');
}

async function simpanAllocation() {
  const editId = document.getElementById('allocEditId').value.trim();
  const payload = {
    no_nota: document.getElementById('allocNoNota').value.trim(),
    tanggal: document.getElementById('allocTanggal').value.trim(),
    dari: document.getElementById('allocDari').value.trim(),
    ke: document.getElementById('allocKe').value.trim(),
    keterangan: document.getElementById('allocKeterangan').value.trim() || null,
    nilai: Number(document.getElementById('allocNilai').value) || 0
  };

  if (!payload.no_nota || !payload.tanggal || !payload.dari || !payload.ke) {
    Swal.fire({ icon: 'warning', title: 'Data belum lengkap', text: 'No.Nota, Tanggal, Dari, dan Ke wajib diisi.', background: '#1e252e', color: '#fff' });
    return;
  }

  try {
    const query = editId
      ? dbClient.from(ALLOC_TABLE).update(payload).eq('id', editId)
      : dbClient.from(ALLOC_TABLE).insert([payload]);

    const { error } = await query;
    if (error) throw error;

    closeModalAllocation();
    await loadAllocationModule();
    Swal.fire({ icon: 'success', title: 'Tersimpan', timer: 1500, showConfirmButton: false, background: '#1e252e', color: '#fff' });
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Gagal Simpan', text: err.message || '', background: '#1e252e', color: '#fff' });
  }
}

async function hapusAllocation(encodedId) {
  const id = decodeURIComponent(encodedId);
  const res = await Swal.fire({
    title: 'Hapus Nota Allocation?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, Hapus',
    confirmButtonColor: '#ef4444',
    background: '#1e252e',
    color: '#fff'
  });
  if (!res.isConfirmed) return;

  try {
    const { error } = await dbClient.from(ALLOC_TABLE).delete().eq('id', id);
    if (error) throw error;
    await loadAllocationModule();
    Swal.fire({ icon: 'success', title: 'Terhapus', timer: 1500, showConfirmButton: false, background: '#1e252e', color: '#fff' });
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Gagal Hapus', text: err.message || '', background: '#1e252e', color: '#fff' });
  }
}

async function SicronAllocation() {
  const confirm = await Swal.fire({
    title: 'Sinkron Nota & Ke Allocation?',
    text: 'Hanya baris Data_Allocation yang nota atau ke-nya masih kosong yang akan diisi dari Ref_Cabang.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Ya, Sinkronkan',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#d97706',
    background: '#1e252e',
    color: '#fff',
    customClass: { container: 'z-[99999]' }
  });

  if (!confirm.isConfirmed) return;

  Swal.fire({
    title: 'Menyinkronkan...',
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
    background: '#1e252e',
    color: '#fff',
    customClass: { container: 'z-[99999]' }
  });

  try {
    await loadAllocRefCabangMaps();

    const rows = typeof fetchAllSupabaseTable === 'function'
      ? await fetchAllSupabaseTable(ALLOC_TABLE)
      : (await dbClient.from(ALLOC_TABLE).select('*')).data || [];

    const targets = [];
    for (const row of (Array.isArray(rows) ? rows : [])) {
      if (row.id === undefined || row.id === null) continue;

      const keCurrent = String(row.ke || '').trim().toUpperCase();
      const notaCurrent = String(row.nota || '').trim().toUpperCase();

      const resolvedKe = keCurrent || allocRefNotaToCab[notaCurrent] || '';
      const resolvedNota = notaCurrent || allocRefCabangById[resolvedKe] || '';

      const patchBody = {};
      if (!keCurrent && resolvedKe) patchBody.ke = resolvedKe;
      if (!notaCurrent && resolvedNota) patchBody.nota = resolvedNota;

      if (Object.keys(patchBody).length > 0) {
        targets.push({ id: row.id, patchBody });
      }
    }

    let updatedCount = 0;
    for (const item of targets) {
      const { error } = await dbClient
        .from(ALLOC_TABLE)
        .update(item.patchBody)
        .eq('id', item.id);
      if (!error) updatedCount++;
    }

    await loadAllocationModule();
    Swal.fire({
      icon: 'success',
      title: 'SicronAllocation Selesai',
      text: `${updatedCount} dari ${targets.length} baris kosong berhasil diperbarui.`,
      background: '#1e252e',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });
  } catch (err) {
    console.error('SicronAllocation Error:', err);
    Swal.fire({
      icon: 'error',
      title: 'Gagal Sinkron',
      text: err.message || 'Terjadi kesalahan saat sinkronisasi Allocation.',
      background: '#1e252e',
      color: '#fff',
      customClass: { container: 'z-[99999]' }
    });
  }
}

function openImportAllocation() {
  document.getElementById('modalImportAllocation')?.classList.remove('hidden');
}

function closeImportAllocation() {
  document.getElementById('modalImportAllocation')?.classList.add('hidden');
  const inp = document.getElementById('fileImportAllocation');
  const disp = document.getElementById('fileNameDisplayAllocation');
  if (inp) inp.value = '';
  if (disp) disp.textContent = 'Klik untuk pilih file Excel / CSV';
}

function handleFileSelectAllocation(input) {
  const disp = document.getElementById('fileNameDisplayAllocation');
  if (input.files?.[0] && disp) disp.textContent = input.files[0].name;
}

async function prosesImportAllocation() {
  const file = document.getElementById('fileImportAllocation')?.files?.[0];
  if (!file) {
    Swal.fire({ icon: 'warning', title: 'Pilih file dulu', background: '#1e252e', color: '#fff' });
    return;
  }
  if (typeof XLSX === 'undefined') {
    Swal.fire({ icon: 'error', title: 'SheetJS (XLSX) belum dimuat', background: '#1e252e', color: '#fff' });
    return;
  }

  Swal.fire({ title: 'Mengimport...', allowOutsideClick: false, background: '#1e252e', color: '#fff', didOpen: () => Swal.showLoading() });

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });

      if (typeof loadAllocRefCabangMaps === 'function') {
        await loadAllocRefCabangMaps();
      }

      const mapByNota = new Map();
      rows.slice(1).forEach(row => {
        const noNota = String(row[0] ?? '').trim();
        if (!noNota) return;

        const keVal = String(row[3] ?? '').trim().toUpperCase();
        const dashIdx = noNota.indexOf('-');
        const notaFromNo = dashIdx >= 2
          ? noNota.toUpperCase().slice(dashIdx - 2, dashIdx).trim()
          : noNota.toUpperCase().slice(0, 2).trim();

        const resolvedKe = keVal || (typeof allocRefNotaToCab !== 'undefined' ? allocRefNotaToCab[notaFromNo] : '') || '';
        const resolvedNota = (typeof allocRefCabangById !== 'undefined' ? allocRefCabangById[resolvedKe] : '') || notaFromNo || null;

        mapByNota.set(noNota, {
          no_nota: noNota,
          tanggal: normalizeDateAlloc(row[1]),
          dari: String(row[2] ?? '').trim(),
          ke: resolvedKe,
          nota: resolvedNota,
          keterangan: String(row[4] ?? '').trim() || null,
          nilai: Number(String(row[5] ?? 0).replace(/[^0-9.-]/g, '')) || 0
        });
      });

      const payload = Array.from(mapByNota.values());
      if (!payload.length) throw new Error('Tidak ada baris valid untuk diimport.');

      const chunkSize = 200;
      for (let i = 0; i < payload.length; i += chunkSize) {
        const { error } = await dbClient
          .from(ALLOC_TABLE)
          .upsert(payload.slice(i, i + chunkSize), { onConflict: 'no_nota' });
        if (error) throw error;
      }

      closeImportAllocation();
      await loadAllocationModule();
      Swal.fire({ icon: 'success', title: 'Import Berhasil', text: `${payload.length} nota diproses.`, timer: 2500, showConfirmButton: false, background: '#1e252e', color: '#fff' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Import Gagal', text: err.message || '', background: '#1e252e', color: '#fff' });
    }
  };
  reader.readAsArrayBuffer(file);
}