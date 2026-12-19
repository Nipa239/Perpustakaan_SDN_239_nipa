// config.js - Konfigurasi Koneksi Supabase
window.APP_CONFIG = {
  SUPABASE_URL: "https://GANTI-DENGAN-PROJECT-ID.supabase.co",
  SUPABASE_ANON_KEY: "GANTI-DENGAN-ANON-PUBLIC-KEY",
  APP_NAME: "SahidPustaka"
};

// Inisialisasi Supabase Client
const { createClient } = supabase;
window.db = createClient(window.APP_CONFIG.SUPABASE_URL, window.APP_CONFIG.SUPABASE_ANON_KEY);