/*
 * 관리자 저장소 어댑터
 *  - claude: claude.ai 미리보기의 공유 db (Editor 권한으로 접근)
 *  - api:    Cloudflare Pages Functions + D1 (/api, 관리자 비밀번호 로그인)
 * 관리자 화면은 어느 쪽이든 아래 같은 함수만 씁니다.
 */
(function () {
  const { getDb, getUser } = TMStore;
  const KINDS = ["jobs", "journal", "news", "faq"];

  /* ---------- claude.ai 미리보기 ---------- */
  function claudeBackend(db, user) {
    let assets = null;
    window.claude.use("assets").then((a) => (assets = a)).catch(() => {});
    return {
      mode: "claude",
      label: "미리보기 저장소",
      async check() { return (user ? await user.canEdit() : false) ? { ok: true } : { ok: false, reason: "noedit" }; },
      subscribe(onContent, onInq, onSlow) {
        const data = { jobs: [], journal: [], news: [], faq: [] };
        let seeded = null;
        const emit = () => seeded !== null && onContent(data, seeded);
        const timer = setTimeout(onSlow, 10000);
        db.doc("meta/site").onSnapshot((m) => { clearTimeout(timer); seeded = m.exists; emit(); }, () => clearTimeout(timer));
        for (const k of KINDS) db.collection(k).onSnapshot((s) => { data[k] = s.docs.map((d) => ({ ...d.data(), id: d.id })); emit(); }, (e) => console.warn(k, e && e.code));
        db.collection("inquiries").onSnapshot((s) => {
          onInq(s.docs.flatMap((d) => (Array.isArray(d.data().items) ? d.data().items : []).map((it) => ({ ...it, key: d.id + "|" + it.id }))));
        }, (e) => console.warn("inquiries", e && e.code));
      },
      save: (k, id, body) => db.doc(`${k}/${id}`).set(body),
      patch: (k, id, p) => db.doc(`${k}/${id}`).update(p),
      remove: (k, id) => db.doc(`${k}/${id}`).delete(),
      async seed(d) {
        for (const k of KINDS) for (const x of d[k]) { const { id, ...b } = x; await db.doc(`${k}/${id}`).set({ ...b, updatedAt: new Date().toISOString() }); }
        await db.doc("meta/site").set({ seededAt: new Date().toISOString() });
      },
      async inqChange(item, fn) { // fn(items) 로 해당 사용자 문서의 배열을 고칩니다
        const [uid, qid] = item.key.split("|"), ref = db.doc("inquiries/" + uid);
        const s = await ref.get(); const items = (s.data()?.items || []).map((x) => ({ ...x }));
        fn(items, qid); await ref.set({ ...s.data(), items });
      },
      inqUpdate(item, p) { return this.inqChange(item, (items, qid) => items.forEach((x) => { if (x.id === qid) Object.assign(x, p); })); },
      inqDelete(item) { return this.inqChange(item, (items, qid) => { const i = items.findIndex((x) => x.id === qid); if (i >= 0) items.splice(i, 1); }); },
      get canUpload() { return !!assets; },
      async upload(file) { const r = await assets.upload(file); return r.url; },
    };
  }

  /* ---------- 외부 서버 (Cloudflare) ---------- */
  function apiBackend() {
    const KEY = "tm_admin_token";
    let token = null;
    try { token = sessionStorage.getItem(KEY); } catch (e) {}
    let refreshFn = () => {};
    async function call(method, path, body) {
      const res = await fetch("api/" + path, {
        method, headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 && path !== "login") { token = null; try { sessionStorage.removeItem(KEY); } catch (e) {} location.reload(); }
      if (!res.ok) throw { code: res.status, message: data.error || "요청 실패" };
      return data;
    }
    const mutate = async (fn) => { const r = await fn(); refreshFn(); return r; };
    return {
      mode: "api",
      label: "서버 저장소",
      async check() { return token ? { ok: true } : { ok: false, reason: "login" }; },
      async login(password) {
        const r = await call("POST", "login", { password });
        token = r.token; try { sessionStorage.setItem(KEY, token); } catch (e) {}
      },
      logout() { token = null; try { sessionStorage.removeItem(KEY); } catch (e) {} location.reload(); },
      subscribe(onContent, onInq, onSlow) {
        refreshFn = async () => {
          try {
            const [c, q] = await Promise.all([call("GET", "admin/content"), call("GET", "admin/inquiries")]);
            const { seeded, ...data } = c; onContent(data, seeded); onInq(q.items.map((x) => ({ ...x, key: x.id })));
          } catch (e) { if (e.code !== 401) onSlow(); }
        };
        refreshFn();
        setInterval(() => { if (!document.hidden) refreshFn(); }, 30000);
      },
      save: (k, id, body) => mutate(() => call("PUT", `admin/items/${k}/${encodeURIComponent(id)}`, body)),
      patch: (k, id, p) => mutate(() => call("PATCH", `admin/items/${k}/${encodeURIComponent(id)}`, p)),
      remove: (k, id) => mutate(() => call("DELETE", `admin/items/${k}/${encodeURIComponent(id)}`)),
      seed: (d) => mutate(() => call("POST", "admin/seed", d)),
      inqUpdate: (item, p) => mutate(() => call("PATCH", `admin/inquiries/${encodeURIComponent(item.key)}`, p)),
      inqDelete: (item) => mutate(() => call("DELETE", `admin/inquiries/${encodeURIComponent(item.key)}`)),
      canUpload: false,
    };
  }

  /* 어느 저장소를 쓸지 결정 */
  async function pick() {
    const db = await getDb();
    if (db) return claudeBackend(db, await getUser());
    try {
      const r = await fetch("api/content", { cache: "no-store" });
      if (r.ok && (r.headers.get("content-type") || "").includes("json")) return apiBackend();
    } catch (e) {}
    return null;
  }

  window.TMAdminBackend = { pick };
})();
