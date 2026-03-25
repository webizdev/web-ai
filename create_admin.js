const URL = 'https://pgltsyrtduvddpcdlchk.supabase.co/auth/v1/signup';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnbHRzeXJ0ZHV2ZGRwY2RsY2hrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ1MjcsImV4cCI6MjA4ODM5MDUyN30.dLVNHeff4wpR3XFg_KwG43x5XEaT0CC2XN4ljxt00C4';

fetch(URL, {
  method: 'POST',
  headers: {
    'apikey': ANON_KEY,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'admin@webiz.my.id',
    password: 'admin123',
    data: { full_name: 'Administration' }
  })
}).then(r => r.json()).then(data => {
  console.log('Signup result:', data.user ? data.user.id : data);
}).catch(console.error);
