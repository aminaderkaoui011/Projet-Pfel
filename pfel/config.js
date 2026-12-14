// Connexion à Supabase (clé publique : sans danger dans un site web,
// les règles RLS protègent les données). config.js
const SUPABASE_URL = "https://estvzvwgrxxjoirukzsv.supabase.co";
const SUPABASE_KEY = "sb_publishable_hdH7GkywBnMq5Uc49pognw_3KPAaKU2";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);