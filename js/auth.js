// ============================================
// Auth Helpers (Supabase Auth)
// ============================================

const Auth = {
  // Get current session
  async getSession() {
    if (!window.supabaseClient) return null;
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    return session;
  },

  // Get current user
  async getUser() {
    const session = await this.getSession();
    if (!session) return null;
    return session.user;
  },

  // Get user profile with role
  async getProfile() {
    const user = await this.getUser();
    if (!user) return null;
    const { data } = await window.supabaseClient
      .from('learn_profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    return data;
  },

  // Register
  async register(email, password, fullName, pendingPlan = '', paymentAmount = 0) {
    const { data, error } = await window.supabaseClient.auth.signUp({
      email,
      password,
      options: { 
        data: { 
          full_name: fullName,
          pending_plan: pendingPlan,
          payment_amount: paymentAmount
        } 
      }
    });
    if (error) throw error;
    return data;
  },

  // Login
  async login(email, password) {
    const { data, error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    
    // Check if approved
    const { data: profile } = await window.supabaseClient
      .from('learn_profiles')
      .select('role, is_approved')
      .eq('id', data.user.id)
      .single();
    
    if (profile && profile.role !== 'admin' && !profile.is_approved) {
      await this.logout();
      throw new Error('Akun Anda belum disetujui oleh Admin. Silakan konfirmasi pembayaran via WhatsApp.');
    }
    
    return data;
  },

  // Logout
  async logout() {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) throw error;
    window.location.href = 'index.html';
  },

  // Check if admin
  async isAdmin() {
    const profile = await this.getProfile();
    return profile?.role === 'admin';
  },

  // Require auth — redirect to index if not logged in
  async requireAuth() {
    const session = await this.getSession();
    if (!session) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  // Require admin — redirect if not admin
  async requireAdmin() {
    const isAdmin = await this.isAdmin();
    if (!isAdmin) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  }
};

// Toast notification helper
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✓', error: '✕', warning: '⚠' };
  toast.innerHTML = `<span>${icons[type] || '●'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 4000);
}

// Format helpers
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(price);
}
