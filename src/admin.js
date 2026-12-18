// 管理画面：通報された手紙・新しい手紙を見て、非表示・削除・元に戻す・運営の手紙にする
import {sb, letterUrl} from './api.js';
import {renderArt} from './art.js';

const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const REASON = {personal: 'なまえ・じゅうしょ', bad: 'いやな え・ことば', other: 'そのほか'};
let filter = 'reported';

async function start() {
  if (!sb) { app.textContent = 'Supabase の設定がありません（src/config.js）'; return; }
  const {data: {session}} = await sb.auth.getSession();
  if (!session || session.user.is_anonymous) return loginForm();
  const {data: ok, error} = await sb.rpc('is_admin');
  if (error || !ok) return notAdmin(session.user);
  document.getElementById('bOut').hidden = false;
  list();
}

function loginForm(msg = '') {
  app.innerHTML = `<form class="box" id="f"><h2>管理者ログイン</h2>
    <label>メールアドレス<input id="em" type="email" autocomplete="username" required></label>
    <label>パスワード<input id="pw" type="password" autocomplete="current-password" required></label>
    <p class="msg">${esc(msg)}</p><button class="grn">ログイン</button>
    <p class="note">このブラウザでログインすると、ゲームのほうも管理者として動きます（1日5通の上限なし・「運営の手紙」として保存できる）。</p></form>`;
  document.getElementById('f').onsubmit = async e => {
    e.preventDefault();
    const {error} = await sb.auth.signInWithPassword({email: document.getElementById('em').value.trim(), password: document.getElementById('pw').value});
    if (error) return loginForm('ログインできませんでした：' + error.message);
    start();
  };
}

function notAdmin(user) {
  app.innerHTML = `<div class="box"><h2>まだ管理者に登録されていません</h2>
    <p>Supabase の SQL Editor で、次の1行を実行してください（あなたのユーザーIDです）。</p>
    <p><code>insert into public.admins(user_id) values ('${esc(user.id)}');</code></p>
    <p>実行したら、このページを再読み込みしてください。</p><button id="bOut2">ログアウト</button></div>`;
  document.getElementById('bOut2').onclick = logout;
}

async function list() {
  const tabs = [['reported', '通報された'], ['new', '新しい順（ぜんぶ）'], ['hidden', '非表示中'], ['official', '運営の手紙']];
  app.innerHTML = `<div class="tabs">${tabs.map(([k, t]) => `<button data-f="${k}" class="${k === filter ? 'on' : ''}">${t}</button>`).join('')}<button id="bRe">↻ 更新</button></div><div id="list">よみこみ中…</div>`;
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; list(); });
  document.getElementById('bRe').onclick = list;
  const {data, error} = await sb.rpc('admin_list', {p_filter: filter});
  const box = document.getElementById('list');
  if (error) { box.textContent = 'エラー：' + error.message; return; }
  if (!data.length) { box.innerHTML = '<p>ありません</p>'; return; }
  box.className = 'grid';
  box.innerHTML = data.map(l => `<div class="card ${l.status === 'hidden' ? 'hidden' : ''}" data-id="${l.id}">
    <span class="art"><canvas></canvas></span>
    <div class="meta"><b>${esc(l.code)}</b>
      <span class="tag ${l.status === 'public' ? 'pub' : 'hid'}">${l.status === 'public' ? '公開中' : '非表示'}</span>
      ${l.official ? '<span class="tag off">運営</span>' : ''}
      ${l.report_count ? `<span class="tag rep">通報 ${l.report_count}</span>` : ''}</div>
    <div class="meta">挑戦 ${l.play_count} ／ 発見 ${l.found_count}${l.best_ms != null ? ` ／ 最速 ${(l.best_ms / 1000).toFixed(1)}秒` : ''}</div>
    <div class="meta">${new Date(l.created_at).toLocaleString('ja-JP')}</div>
    ${l.reasons && l.reasons.length ? `<div class="reasons">理由：${l.reasons.map(r => esc(REASON[r] || r)).join('、')}</div>` : ''}
    <div class="acts">
      ${l.status === 'public' ? '<button data-a="hide">非表示にする</button>' : '<button data-a="show" class="grn">公開にもどす</button>'}
      <button data-a="official">${l.official ? '運営をはずす' : '運営の手紙にする'}</button>
      <a class="btn" href="${esc(letterUrl(l.code).replace('admin.html', ''))}" target="_blank">遊んでみる</a>
      <button data-a="del" class="red">削除</button></div></div>`).join('');
  box.querySelectorAll('.card').forEach(el => {
    const l = data.find(x => x.id === el.dataset.id);
    renderArt(el.querySelector('canvas'), l.art, 200);
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a; let r;
      if (a === 'hide') r = await sb.rpc('admin_set_status', {p_id: l.id, p_status: 'hidden'});
      if (a === 'show') r = await sb.rpc('admin_set_status', {p_id: l.id, p_status: 'public'});
      if (a === 'official') r = await sb.rpc('admin_set_official', {p_id: l.id, p_official: !l.official});
      if (a === 'del') { if (!confirm(`手紙 ${l.code} を完全に削除します。元に戻せません。よいですか？`)) return; r = await sb.rpc('admin_delete', {p_id: l.id}); }
      if (r && r.error) alert('エラー：' + r.error.message); else list();
    });
  });
}

async function logout() { await sb.auth.signOut(); location.reload(); }
document.getElementById('bOut').onclick = logout;
start();
