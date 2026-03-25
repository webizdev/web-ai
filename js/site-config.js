// ============================================
// Site Configuration Manager
// Manages all editable content for index.html
// Stores in localStorage (demo) + Supabase (production)
// ============================================

const STORAGE_KEY = 'learnflow_site_config';

const DEFAULT_CONFIG = {
  identity: {
    siteName: 'AI Web Desain',
    logoIcon: '🪄',
    logoText: 'AI Web Desain',
    favicon: '',
    address: 'Jakarta, Indonesia',
    csWhatsapp: '6281234567890',
  },
  hero: {
    badge: '🚀 RAHASIA BIKIN WEBSITE DALAM HITUNGAN MENIT',
    title: 'Mahir Membuat Website Profesional Hanya dengan',
    titleHighlight: 'Ketikan AI',
    description: 'Tinggalkan cara lama yang bikin pusing koding berbulan-bulan. Pelajari sistem rahasia bagaimana AI bisa mendesain, menulis kode, dan mengonlinekan website Anda dalam hitungan menit. Bahkan jika Anda gaptek sekalipun!',
    btnPrimary: 'Mulai Belajar Sekarang',
    btnSecondary: 'Lihat Silabus Materi',
    stat1Value: '10x', stat1Label: 'Lebih Cepat',
    stat2Value: '0', stat2Label: 'Koding Rumit',
    stat3Value: '100%', stat3Label: 'Bantuan AI Modern',
  },
  features: {
    overline: 'KENAPA AI REVOLUSIONER?',
    title: 'Kerja Cerdas, Bukan Kerja Keras',
    description: 'Kuasai skill masa depan yang akan membuat Anda kebanjiran project web desain tanpa perlu begadang nulis kode.',
    items: [
      { icon: '🚀', colorClass: 'purple', title: 'Super Cepat', description: 'Buat layout memukau dan fungsional 10x lebih cepat dari cara tradisional.' },
      { icon: '💻', colorClass: 'blue', title: 'Tanpa Koding Rumit', description: 'Biarkan AI yang memikirkan struktur kode kompleks, Anda cukup jadi "Sutradara".' },
      { icon: '💰', colorClass: 'green', title: 'Peluang Cuan Besar', description: 'Jual jasa pembuatan website dengan margin tinggi karena waktu pengerjaan yang super singkat.' },
      { icon: '🤝', colorClass: 'orange', title: 'Support Eksklusif', description: 'Tersedia grup komunitas untuk tanya jawab dan berbagi prompt rahasia setiap harinya.' },
    ]
  },
  stages: {
    overline: 'KURIKULUM TERSTRUKTUR',
    title: 'Roadmap Belajar yang Jelas & Terarah',
    description: 'Kami telah menyusun materi langkah demi langkah dari nol hingga website Anda online. Tidak ada materi ngalor-ngidul, semua praktikal.',
  },
  pricing: {
    overline: 'INVESTASI MASA DEPAN',
    title: 'Pilih Paket Belajar Anda',
    description: 'Investasi sekali untuk skill yang bisa mendatangkan income berkali-kali lipat. Harga akan naik dalam waktu dekat!',
  },
  cta: {
    title: 'Siap Punya Skill "Dewa" Bikin Website Cepat?',
    description: 'Gabung bersama kreator digital lainnya dan mulai hasilkan karya website luar biasa hanya berbekal ide dan AI.',
    btnText: 'Amankan Diskon Hari Ini!',
  },
  footer: {
    description: 'Pelajari cara termudah membuat website dari nol menggunakan kekuatan Artificial Intelligence.',
    copyright: '© 2026 AI Web Desain. All rights reserved.',
  },
  payment: {
    bankName: 'Bank BCA',
    accountNumber: '1234567890',
    accountHolder: 'PT AI WEB DESAIN',
    waNumber: '6281234567890',
    instructions: 'Silakan transfer sesuai nominal paket, lalu klik konfirmasi untuk kirim bukti transfer via WhatsApp.',
  }
};

const SiteConfig = {
  // Deep merge helper
  _merge(target, source) {
    const result = { ...target };
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this._merge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  },

  // Load config (localStorage → merge with defaults)
  load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return this._merge(DEFAULT_CONFIG, JSON.parse(stored));
      }
    } catch (e) { console.warn('Config load error:', e); }
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  },

  // Save config
  save(config) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      // Also save to Supabase if available
      if (typeof window.supabaseClient !== 'undefined' && window.supabaseClient) {
        this._saveToSupabase(config);
      }
    } catch (e) { console.warn('Config save error:', e); }
  },

  // Save section
  saveSection(section, data) {
    const config = this.load();
    config[section] = data;
    this.save(config);
  },

  // Get section
  getSection(section) {
    return this.load()[section] || {};
  },

  // Supabase sync (optional)
  async _saveToSupabase(config) {
    try {
      for (const [key, value] of Object.entries(config)) {
        const { error } = await window.supabaseClient.from('learn_settings').upsert(
          { key, value, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );
        if (error) throw error;
      }
    } catch (e) {
      console.error('Supabase Sync Error:', e);
      if (typeof showToast === 'function') showToast('Gagal sinkronisasi ke Supabase', 'error');
    }
  },

  async loadFromSupabase() {
    if (!window.supabaseClient) return null;
    try {
      const { data } = await window.supabaseClient.from('learn_settings').select('*');
      if (data && data.length > 0) {
        const config = {};
        data.forEach(row => { config[row.key] = row.value; });
        return this._merge(DEFAULT_CONFIG, config);
      }
    } catch (e) { /* silent fail */ }
    return null;
  }
};
