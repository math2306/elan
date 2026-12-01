// Couche d'accès aux données : Supabase (production) ou stockage local (démo).
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const isConfigured =
  /^https:\/\/.+\.supabase\.co\/?$/.test(SUPABASE_URL) &&
  SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith('VOTRE');

let sb = null;
if (isConfigured && window.supabase) {
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
}
export const supabaseClient = sb;

// ---------------------------------------------------------------- Auth
export const auth = {
  async getUser() {
    if (!sb) return localUser();
    const { data } = await sb.auth.getSession();
    return data.session?.user ?? null;
  },
  onChange(cb) {
    if (!sb) return;
    sb.auth.onAuthStateChange((event, session) => cb(event, session?.user ?? null));
  },
  async signUp(email, password) {
    const { data, error } = await sb.auth.signUp({
      email, password, options: { emailRedirectTo: location.origin + location.pathname },
    });
    if (error) throw error;
    return data;
  },
  async signIn(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  },
  async resetPassword(email) {
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + location.pathname,
    });
    if (error) throw error;
  },
  async updatePassword(password) {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw error;
  },
  async signOut() {
    if (!sb) { localStorage.removeItem(LS + 'user'); return; }
    await sb.auth.signOut();
  },
  async deleteAccount() {
    if (!sb) {
      Object.keys(localStorage).filter(k => k.startsWith(LS)).forEach(k => localStorage.removeItem(k));
      return;
    }
    const { error } = await sb.rpc('delete_my_account');
    if (error) throw error;
    await sb.auth.signOut();
  },
};

// ------------------------------------------------------ Mode démo local
const LS = 'elan:';
function lsGet(k, d) { try { return JSON.parse(localStorage.getItem(LS + k)) ?? d; } catch { return d; } }
function lsSet(k, v) { localStorage.setItem(LS + k, JSON.stringify(v)); }
function localUser() { return lsGet('user', null); }
export function startLocalDemo() {
  const u = { id: 'local-demo', email: 'démo locale' };
  lsSet('user', u);
  return u;
}

// --------------------------------------------------------------- Données
let uid = null;
export function setUser(u) { uid = u?.id ?? null; }

function check(error) { if (error) throw error; }

export const db = {
  async getProfile() {
    if (!sb) return lsGet('profile', null);
    const { data, error } = await sb.from('profiles').select('data').eq('id', uid).maybeSingle();
    check(error);
    return data?.data ?? null;
  },
  async saveProfile(profile) {
    if (!sb) return lsSet('profile', profile);
    const { error } = await sb.from('profiles')
      .upsert({ id: uid, data: profile, updated_at: new Date().toISOString() });
    check(error);
  },

  async getLogs(fromDay) {
    if (!sb) {
      const all = lsGet('logs', {});
      return Object.entries(all).filter(([d]) => d >= fromDay).map(([day, data]) => ({ day, data }));
    }
    const { data, error } = await sb.from('daily_logs').select('day,data')
      .eq('user_id', uid).gte('day', fromDay).order('day');
    check(error);
    return data;
  },
  async saveLog(day, data) {
    if (!sb) { const all = lsGet('logs', {}); all[day] = data; return lsSet('logs', all); }
    const { error } = await sb.from('daily_logs')
      .upsert({ user_id: uid, day, data, updated_at: new Date().toISOString() });
    check(error);
  },

  async getWorkouts(fromDay) {
    if (!sb) return lsGet('workouts', []).filter(w => w.day >= fromDay);
    const { data, error } = await sb.from('workouts').select('id,day,kind,data,created_at')
      .eq('user_id', uid).gte('day', fromDay).order('day').order('created_at');
    check(error);
    return data;
  },
  async addWorkout(w) {
    if (!sb) {
      const all = lsGet('workouts', []);
      const row = { ...w, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      all.push(row); lsSet('workouts', all); return row;
    }
    const { data, error } = await sb.from('workouts')
      .insert({ user_id: uid, day: w.day, kind: w.kind, data: w.data }).select().single();
    check(error);
    return data;
  },
  async deleteWorkout(id) {
    if (!sb) return lsSet('workouts', lsGet('workouts', []).filter(w => w.id !== id));
    const { error } = await sb.from('workouts').delete().eq('id', id);
    check(error);
  },

  async getState(key) {
    if (!sb) return lsGet('state:' + key, null);
    const { data, error } = await sb.from('user_state').select('value')
      .eq('user_id', uid).eq('key', key).maybeSingle();
    check(error);
    return data?.value ?? null;
  },
  async setState(key, value) {
    if (!sb) return lsSet('state:' + key, value);
    const { error } = await sb.from('user_state')
      .upsert({ user_id: uid, key, value, updated_at: new Date().toISOString() });
    check(error);
  },
};
