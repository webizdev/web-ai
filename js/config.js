// ============================================
// Supabase Configuration
// ============================================

const SUPABASE_URL = 'https://pgltsyrtduvddpcdlchk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnbHRzeXJ0ZHV2ZGRwY2RsY2hrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ1MjcsImV4cCI6MjA4ODM5MDUyN30.dLVNHeff4wpR3XFg_KwG43x5XEaT0CC2XN4ljxt00C4';

// Initialize client helper
function initSupabase() {
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return true;
  }
  return false;
}

// Initial attempt
initSupabase();

// Fallback for slower CDN loads
if (!window.supabaseClient) {
  const interval = setInterval(() => {
    if (initSupabase()) {
      console.log('Supabase initialized via interval');
      clearInterval(interval);
      // Trigger a custom event so other scripts know it's ready
      window.dispatchEvent(new CustomEvent('supabaseReady'));
    }
  }, 100);
  // Stop trying after 5 seconds
  setTimeout(() => clearInterval(interval), 5000);
}

