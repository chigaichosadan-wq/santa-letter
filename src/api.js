// Supabase とのやりとり。キー未設定の開発中は、ブラウザ内の「おためしデータ」で動く
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL, SUPABASE_KEY} from './config.js';

const sb = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;
export const online = !!sb;
export const mock = !sb && import.meta.env.DEV;
export const available = online || mock;
export {sb};

let userP = null;
export function ensureUser() {
  if (!sb) return Promise.resolve({id: 'me'});
  return userP ||= (async () => {
    const {data: {session}} = await sb.auth.getSession();
    if (session) return session.user;
    const {data, error} = await sb.auth.signInAnonymously();
    if (error) throw error;
    return data.user;
  })().catch(e => { userP = null; throw e; });
}

/** もうログインしたことがあるか（ない人のために匿名ユーザーを作らない） */
export async function hasSession() {
  if (!sb) return mock;
  const {data: {session}} = await sb.auth.getSession();
  return !!session;
}

async function rpc(name, args) {
  if (!sb) return mockRpc(name, args || {});
  await ensureUser();
  const {data, error} = await sb.rpc(name, args);
  if (error) { const e = new Error(error.message); e.code = codeOf(error.message); throw e; }
  return data;
}
function codeOf(m = '') {
  for (const k of ['daily_limit', 'not_found', 'forbidden', 'bad_art', 'not_signed_in']) if (m.includes(k)) return k;
  return 'other';
}

export const createLetter = d => rpc('create_letter', {
  p_art: d.art, p_color: d.color, p_room_ver: d.room_ver, p_spot: d.spot,
  p_prints: d.prints, p_opened: d.opened, p_official: !!d.official,
});
export const getLetter = code => rpc('get_letter', {p_code: code});
export const pickLetter = (mode, exclude = []) => rpc('pick_letter', {p_mode: mode, p_exclude: exclude});
export const recordPlay = (id, found, ms) => rpc('record_play', {p_letter: id, p_found: found, p_ms: Math.round(ms)});
export const reportLetter = (id, reason) => rpc('report_letter', {p_letter: id, p_reason: reason});
export const myLetters = () => rpc('my_letters');
export const isAdmin = () => rpc('is_admin');

export function letterUrl(code) {
  return `${location.origin}${location.pathname}?l=${code}`;
}

/* ---------- 開発用のおためしデータ（キーを入れる前の動作確認だけに使う） ---------- */
function mockDb() { try { return JSON.parse(localStorage.getItem('mockLetters') || '[]'); } catch { return []; } }
function mockSave(a) { localStorage.setItem('mockLetters', JSON.stringify(a)); }
async function mockRpc(name, a) {
  if (!mock) throw Object.assign(new Error('offline'), {code: 'offline'});
  await new Promise(r => setTimeout(r, 300));
  const db = mockDb();
  switch (name) {
    case 'create_letter': {
      const today = new Date().toDateString();
      if (db.filter(l => new Date(l.created_at).toDateString() === today).length >= 5)
        throw Object.assign(new Error('daily_limit'), {code: 'daily_limit'});
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      db.push({id: crypto.randomUUID(), code, art: a.p_art, color: a.p_color, room_ver: a.p_room_ver, spot: a.p_spot,
        prints: a.p_prints, opened: a.p_opened, official: false, status: 'public', play_count: 0, found_count: 0,
        best_ms: null, created_at: new Date().toISOString(), mine: true, played: false});
      mockSave(db); return code;
    }
    case 'get_letter': return db.find(l => l.code === a.p_code.toUpperCase()) || null;
    case 'pick_letter': {
      const c = db.filter(l => !a.p_exclude.includes(l.id) && (a.p_mode !== 'unfound' || !l.found_count));
      return c.length ? c[Math.floor(Math.random() * c.length)] : null;
    }
    case 'record_play': {
      const l = db.find(x => x.id === a.p_letter); if (!l) throw Object.assign(new Error('not_found'), {code: 'not_found'});
      l.play_count++; if (a.p_found) { l.found_count++; l.best_ms = Math.min(l.best_ms ?? 1e9, a.p_ms); }
      mockSave(db);
      return {counted: true, rank: a.p_found ? l.found_count : null, play_count: l.play_count, found_count: l.found_count, best_ms: l.best_ms};
    }
    case 'report_letter': return null;
    case 'my_letters': return db.slice().reverse();
    case 'is_admin': return false;
  }
}

// 累計の数（ログイン不要。関数がまだ無いときは null）
export async function siteStats() {
  if (!sb) return mock ? {letters: 0, plays: 0, found: 0} : null;
  const {data, error} = await sb.rpc('site_stats');
  if (error) { console.warn(error.message); return null; }
  return data;
}
