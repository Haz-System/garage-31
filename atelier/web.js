// Version web de l'Espace atelier : remplace les services de Claude (base partagée, utilisateur, IA, téléchargements)
// par Supabase. Connexion par lien reçu par e-mail ; seules les adresses de l'équipe voient les données.
(() => {
  const SB_URL = "https://bxjgcnyphyhohhqteoiv.supabase.co";
  const SB_KEY = "sb_publishable_jkh20wgZpHKy-CTwipuICg_qPcU8LJ8";
  const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "implicit" } });
  const base = location.href.replace(/[?#].*$/, "").replace(/atelier\/(index\.html)?$/, "");
  let email = "", role = "", readyRes;
  const ready = new Promise((r) => (readyRes = r));

  // ---------- Écran de connexion ----------
  const css = document.createElement("style");
  css.textContent = `#gw-login{position:fixed;inset:0;z-index:9999;background:#1d1f22;display:grid;place-items:center;font-family:Barlow,system-ui,sans-serif}
  #gw-login .bx{background:#fff;border-radius:22px;padding:34px 34px 28px;width:min(440px,92vw);box-shadow:0 20px 60px rgba(0,0,0,.35)}
  #gw-login h1{font:700 30px 'Barlow Condensed',sans-serif;margin:0 0 4px}#gw-login h1 span{color:#c42a1f}#gw-login p{color:#6b6560;margin:6px 0 18px;font-size:16px}
  #gw-login input{width:100%;font:18px Barlow,sans-serif;padding:14px;border:2px solid #d9d1c9;border-radius:12px;box-sizing:border-box}
  #gw-login button{width:100%;margin-top:12px;border:0;border-radius:12px;padding:15px;font:700 18px Barlow,sans-serif;background:#c42a1f;color:#fff;cursor:pointer}
  #gw-login .ins{margin-top:18px;padding:12px 14px;background:#f3eee9;border-radius:12px;font-size:14px;color:#4a4540;line-height:1.45}#gw-login .back{display:inline-block;margin-top:14px;color:#6b6560;font-size:14px}#gw-login .msg{margin-top:14px;font-size:15px;color:#1f8a4c}#gw-login .err{color:#c42a1f}
  #gw-user{display:flex;gap:6px;align-items:center;margin-left:auto;color:#c9c3bc;font:14px Barlow,sans-serif}#gw-user button{color:#1d1f22!important;opacity:1!important;background:#f2eee9!important}#gstat{display:none!important}#gw-user.fl{position:fixed;left:14px;bottom:14px;z-index:900;background:#fff;color:#1d1f22;border-radius:99px;padding:5px 6px 5px 14px}
  #gw-user button{border:0;background:#f2eee9;border-radius:99px;padding:6px 12px;font:600 13px Barlow,sans-serif;cursor:pointer}
  #gw-team{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.4);display:grid;place-items:center}#gw-team .bx{background:#fff;border-radius:18px;padding:22px;width:min(520px,94vw);font-family:Barlow,sans-serif}
  #gw-team h2{font:700 24px 'Barlow Condensed',sans-serif;margin:0 0 10px}#gw-team li{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid #eee}
  #gw-team input{flex:1;font:16px Barlow,sans-serif;padding:10px;border:1.5px solid #d9d1c9;border-radius:10px}#gw-team button{border:0;border-radius:10px;padding:10px 14px;font:600 15px Barlow,sans-serif;cursor:pointer;background:#f2eee9}#gw-team .p{background:#1d1f22;color:#fff}`;
  document.head.appendChild(css);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function loginScreen(msg, isErr) {
    let el = document.getElementById("gw-login");
    if (!el) { el = document.createElement("div"); el.id = "gw-login"; document.body.appendChild(el); }
    el.innerHTML = `<div class="bx"><h1>GARAGE <span>31</span></h1><p>Espace atelier · réservé à l’équipe du garage</p>
      <form id="gw-f"><label for="gw-e" style="font-weight:600">Votre adresse e-mail</label><input id="gw-e" type="email" required autocomplete="email" placeholder="prenom@exemple.fr" style="margin-top:6px">
      <button>Recevoir mon lien de connexion</button></form><div class="msg ${isErr ? "err" : ""}" id="gw-m">${msg ? esc(msg) : "Pas de mot de passe : on vous envoie un lien par e-mail, cliquez dessus et vous êtes connecté."}</div>
      <div class="ins"><b>Première fois ?</b> Pas de compte à créer : le gérant ajoute votre e-mail dans « Équipe », puis vous entrez cette adresse ici. Le tout premier compte connecté devient gérant.</div>
      <a class="back" href="../">← Retour au site</a></div>`;
    el.querySelector("#gw-f").onsubmit = async (e) => {
      e.preventDefault();
      const m = el.querySelector("#gw-m"), em = el.querySelector("#gw-e").value.trim().toLowerCase();
      m.className = "msg"; m.textContent = "Envoi…";
      const { error } = await sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.href.replace(/[?#].*$/, "") } });
      if (error) { m.className = "msg err"; m.textContent = error.status === 429 ? "Trop de demandes : réessayez dans quelques minutes." : "Envoi impossible : " + error.message; return; }
      m.textContent = "C’est envoyé ! Ouvrez l’e-mail reçu sur " + em + " et cliquez sur le lien (pensez aux spams).";
    };
  }
  function userBar() {
    let el = document.getElementById("gw-user");
    if (!el) { el = document.createElement("div"); el.id = "gw-user"; const h = document.querySelector("header .in") || document.querySelector("header"); if (h) h.appendChild(el); else { el.className = "fl"; document.body.appendChild(el); } }
    el.innerHTML = `<span>👤 ${esc(email)}</span>${role === "gerant" ? '<button id="gw-t">Équipe</button>' : ""}<button id="gw-o">Déconnexion</button>`;
    el.querySelector("#gw-o").onclick = async () => { await sb.auth.signOut(); location.reload(); };
    el.querySelector("#gw-t")?.addEventListener("click", team);
  }
  async function team() {
    let el = document.getElementById("gw-team");
    if (!el) { el = document.createElement("div"); el.id = "gw-team"; document.body.appendChild(el); }
    const draw = async (msg) => {
      const { data } = await sb.from("staff").select("*").order("ajoute_le");
      el.innerHTML = `<div class="bx"><h2>Équipe du garage</h2><p style="color:#6b6560;margin:0 0 10px">Seules ces adresses peuvent se connecter et voir les données.</p>
      <ul style="list-style:none;padding:0;margin:0">${(data || []).map((s) => `<li><span><b>${esc(s.email)}</b> ${s.role === "gerant" ? "· gérant" : ""}</span>${s.email === email ? "" : `<button data-del="${esc(s.email)}">Retirer</button>`}</li>`).join("")}</ul>
      <form id="gw-add" style="display:flex;gap:8px;margin-top:12px"><input type="email" required placeholder="adresse e-mail d’un mécanicien"><button class="p">Ajouter</button></form>
      <p style="color:#c42a1f;min-height:20px">${esc(msg || "")}</p><button id="gw-x" style="width:100%">Fermer</button></div>`;
      el.querySelector("#gw-x").onclick = () => el.remove();
      el.querySelector("#gw-add").onsubmit = async (e) => { e.preventDefault(); const v = e.target.querySelector("input").value.trim().toLowerCase(); const { error } = await sb.from("staff").insert({ email: v, role: "equipe" }); draw(error ? "Ajout impossible : " + error.message : "Ajouté. Cette personne peut maintenant se connecter avec son e-mail."); };
      el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (!confirm("Retirer " + b.dataset.del + " de l’équipe ?")) return; await sb.from("staff").delete().eq("email", b.dataset.del); draw(); }));
    };
    draw();
  }

  async function start() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { loginScreen(); return; }
    email = (session.user.email || "").toLowerCase();
    const { data: ok, error } = await sb.rpc("claim_gerant");
    if (error || !ok) { await sb.auth.signOut(); loginScreen("L’adresse " + email + " n’est pas dans l’équipe du garage. Demandez au gérant de l’ajouter (bouton « Équipe »).", true); return; }
    const { data: me } = await sb.from("staff").select("role").eq("email", email).maybeSingle();
    role = me?.role || "equipe";
    document.getElementById("gw-login")?.remove();
    if (location.hash.includes("access_token")) history.replaceState(null, "", location.pathname);
    userBar(); readyRes();
  }
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" && !email) start(); });
  document.addEventListener("DOMContentLoaded", start);

  // ---------- Base de données au format de l'Espace atelier ----------
  const cache = {}; // col -> {map, subs:Set, loaded:Promise}
  const snapOf = (C) => ({ docs: [...C.map.entries()].map(([id, data]) => ({ id, data: () => data })) });
  function coll(col) {
    if (cache[col]) return cache[col];
    const C = (cache[col] = { map: new Map(), subs: new Set() });
    C.loaded = (async () => {
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from("docs").select("id,data").eq("col", col).range(from, from + 999);
        if (error) throw error;
        data.forEach((r) => C.map.set(r.id, r.data));
        if (data.length < 1000) break;
      }
      sb.channel("docs-" + col).on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "col=eq." + col }, (p) => {
        if (p.eventType === "DELETE") C.map.delete(p.old.id); else C.map.set(p.new.id, p.new.data);
        C.subs.forEach((f) => f());
      }).subscribe();
    })();
    return C;
  }
  const docRef = (col, id) => ({
    async set(data) { const C = coll(col); C.map.set(id, data); C.subs.forEach((f) => f());
      const { error } = await sb.from("docs").upsert({ col, id, data, maj: new Date().toISOString(), par: email }); if (error) throw Object.assign(new Error(error.message), { code: "invalid_argument" }); },
    async delete() { const C = coll(col); C.map.delete(id); C.subs.forEach((f) => f());
      const { error } = await sb.from("docs").delete().eq("col", col).eq("id", id); if (error) throw error; },
    async get() { const C = coll(col); await C.loaded; const d = C.map.get(id); return { exists: d !== undefined, data: () => d }; },
    onSnapshot(cb, err) { const C = coll(col); const f = () => { const d = C.map.get(id); cb({ exists: d !== undefined, data: () => d }); };
      C.loaded.then(() => { C.subs.add(f); f(); }, (e) => err && err(e)); return () => C.subs.delete(f); },
  });
  const db = {
    web: true,
    collection: (col) => ({
      doc: (id) => docRef(col, id),
      onSnapshot(cb, err) { const C = coll(col); const f = () => cb(snapOf(C)); C.loaded.then(() => { C.subs.add(f); f(); }, (e) => err && err(e)); return () => C.subs.delete(f); },
    }),
    doc: (path) => { const [c, ...r] = path.split("/"); return docRef(c, r.join("/")); },
    async nextSeq(key) { const { data, error } = await sb.rpc("next_seq", { k: key }); if (error) throw error; return data; },
  };
  const sample = {
    async json(prompt, opts) {
      const { data, error } = await sb.functions.invoke("ia", { body: { prompt, tier: opts?.modelTier === "strong" ? "fort" : "" } });
      if (error) { let code = "ia"; try { code = (await error.context.json()).error || code; } catch { /* */ } throw Object.assign(new Error(code), { code }); }
      return data?.json ?? null;
    },
  };
  window.claude = {
    async use(cap) {
      await ready;
      if (cap === "db") return db;
      if (cap === "user") return { id: async () => email };
      if (cap === "sample") return sample;
      return null; // Google Agenda, assets, téléchargements : la page s'en passe (liens Google Agenda, photos dans la fiche, fichiers téléchargés)
    },
  };

  // ---------- Devis en ligne ----------
  window.garageWeb = {
    base,
    async publierDevis(orId, data, token) {
      if (token) { const { error } = await sb.from("devis_public").update({ data }).eq("token", token).is("reponse", null); if (error) throw error; return token; }
      const { data: row, error } = await sb.from("devis_public").insert({ or_id: orId, data }).select("token").single();
      if (error) throw error; return row.token;
    },
    onReponse(cb) {
      ready.then(async () => {
        const { data } = await sb.from("devis_public").select("token,or_id,reponse,repondu_le").not("reponse", "is", null);
        (data || []).forEach((r) => cb(r));
        sb.channel("devis-rep").on("postgres_changes", { event: "UPDATE", schema: "public", table: "devis_public" }, (p) => { if (p.new.reponse) cb(p.new); }).subscribe();
      });
    },
  };
})();
