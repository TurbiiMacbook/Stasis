// js/config.js

// Paste the Project URL from your dashboard inside these quotes
const SUPABASE_URL = 'https://bymnkuzbjmxmnrlhdkvm.supabase.co'; 

// Paste the Publishable API Key (Anon Public) here
const SUPABASE_KEY = 'sb_publishable_kTd_5QCY8GfDoykp4uErpA_pi3SGYlr'; 

// Initialize the Supabase Client
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Check if it's connected (You will see this in your F12 Console)
console.log("PABLO System: Cloud Connection Initialized.");