/*
 * 콘텐츠 저장소 연결 (공개 사이트 · 관리자 공용)
 * - claude.ai 미리보기에서는 db(공유 저장소)에서 읽고, 관리자 페이지에서 고친 내용이 바로 반영됩니다.
 * - 저장소가 없거나 아직 비어 있으면 data.js 기본(예시) 데이터로 보여 줍니다.
 * 컬렉션: jobs / journal / news / faq / meta(site) / inquiries(<사용자id>)
 */
(function () {
  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
  const nl2br = (v) => esc(v).replace(/\n/g, "<br>");
  // 이미지는 사이트 내 이미지, 업로드 자산(/_blob/), https 주소만 허용
  const safeImg = (u) => {
    u = String(u || "");
    return /^assets\/img\/[\w.-]+$/.test(u) || /^\/_blob\/[\w.-]+$/.test(u) || /^https:\/\//.test(u) ? u : "";
  };
  const arr = (v) => (Array.isArray(v) ? v.map(String) : String(v || "").split("\n").map((x) => x.trim()).filter(Boolean));

  const KINDS = ["jobs", "journal", "news", "faq"];

  // data.js 기본 데이터를 저장 형식으로 변환
  function defaults() {
    const d = window.TM_DATA || { jobs: [], journal: [], news: [], faq: [] };
    return {
      jobs: d.jobs.map((j, i) => ({ ...j, status: "open", deadline: "", order: (i + 1) * 10 })),
      journal: d.journal.map((x, i) => ({ ...x, published: true, order: (i + 1) * 10 })),
      news: d.news.map((x, i) => ({ ...x, body: x.body || x.desc, published: true, order: (i + 1) * 10 })),
      faq: d.faq.map((x, i) => ({ ...x, published: true, order: (i + 1) * 10 })),
    };
  }

  function sortItems(kind, list) {
    const l = list.slice();
    if (kind === "news") return l.sort((a, b) => String(b.date).localeCompare(String(a.date)) || (a.order || 0) - (b.order || 0));
    return l.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  let dbP = null, userP = null;
  const use = (name) => (window.claude && typeof window.claude.use === "function" ? window.claude.use(name) : Promise.resolve(null)).catch(() => null);
  const getDb = () => (dbP = dbP || use("db"));
  const getUser = () => (userP = userP || use("user"));

  /*
   * 공개 페이지용: 기본 데이터를 즉시 그리고, 저장소가 준비되면 실시간 데이터로 다시 그립니다.
   * cb(list, source)  source: "sample" | "live"
   */
  function watch(kind, cb) {
    cb(sortItems(kind, defaults()[kind]), "sample");
    getDb().then((db) => {
      if (!db) return;
      db.doc("meta/site").get().then((m) => {
        if (!m.exists) return; // 아직 관리자 데이터가 없으면 기본 데이터 유지
        db.collection(kind).onSnapshot(
          (snap) => cb(sortItems(kind, snap.docs.map((d) => ({ ...d.data(), id: d.id }))), "live"),
          (e) => console.warn("db", kind, e && e.code)
        );
      }).catch(() => {});
    });
  }

  const isPublic = {
    jobs: (j) => (j.status || "open") === "open",
    journal: (x) => x.published !== false,
    news: (x) => x.published !== false,
    faq: (x) => x.published !== false,
  };

  const newId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  window.TMStore = { esc, nl2br, safeImg, arr, KINDS, defaults, sortItems, watch, isPublic, getDb, getUser, newId };
})();
