/* 공통: 헤더 · 푸터 · 플로팅 CTA · 리빌 애니메이션 · 숫자 카운트업 */
(function () {
  const page = document.body.dataset.page || "";
  const nav = [
    ["index.html", "트랜드메카", "home"],
    ["culture.html", "트랜드메카 문화", "culture"],
    ["news.html", "소식", "news"],
    ["recruit.html", "채용공고", "recruit"],
    ["faq.html", "FAQ", "faq"],
  ];

  const testBar = `<div class="test-bar"><b>테스트 페이지</b> · 1차 시안(내부 검토용)입니다. <span class="todo" style="margin-left:2px">확인 필요</span> 표시는 확정 전 예시 내용입니다.
    <button type="button" id="toggleTodo" style="color:#9fb2d9;text-decoration:underline;margin-left:8px;font-size:12px">표시 숨기기</button></div>`;

  const header = `
  <header class="header" id="header">
    <div class="wrap">
      <a href="index.html" class="logo" aria-label="트랜드메카 채용 홈">
        <img src="assets/img/logo-white.png" alt="TRENDMECCA" width="757" height="78"><span>CAREERS</span>
      </a>
      <nav class="gnb" aria-label="주 메뉴">
        ${nav.map(([h, t, k]) => `<a href="${h}" class="${k === page ? "active" : ""}">${t}</a>`).join("")}
      </nav>
      <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mMenu"><i></i></button>
    </div>
  </header>
  <nav class="m-menu" id="mMenu" aria-label="모바일 메뉴" hidden>
    ${nav.map(([h, t, k]) => `<a href="${h}" class="${k === page ? "active" : ""}">${t}</a>`).join("")}
    ${page !== "recruit" && page !== "apply" ? `<a class="m-cta" href="recruit.html">채용공고 보러가기</a>` : ""}
  </nav>`;

  const footer = `
  <footer class="footer">
    <div class="wrap">
      <div class="top">
        <div>
          <a href="index.html" class="logo-f"><img src="assets/img/logo-white.png" alt="TRENDMECCA" width="757" height="78" style="width:auto"></a>
          <div class="info">
            <span>(주)트랜드메카</span><span>대표자 윤성빈</span><span>사업자등록번호 113-86-48435</span><br>
            <span>서울특별시 강남구 논현로 626 엠빌딩 2층</span><span>9호선 언주역 3번 출구 도보 3분</span><br>
            <span>대표전화 1599-8246</span><span>02-6455-2581</span><span>admin@trendmecca.co.kr</span>
          </div>
        </div>
        <div class="links">
          <div><b>채용</b><a href="recruit.html">채용공고</a><a href="recruit.html#process">채용 절차</a><a href="faq.html">자주 묻는 질문</a></div>
          <div><b>패밀리 사이트</b><a href="https://trendmecca.co.kr/" target="_blank" rel="noopener">트랜드메카 · 타임메카</a></div>
          <div><b>운영</b><a href="admin.html">관리자</a></div>
        </div>
      </div>
      <p style="margin-top:24px">© TRENDMECCA Co., Ltd. All rights reserved.</p>
    </div>
  </footer>`;

  document.body.insertAdjacentHTML("afterbegin", testBar + header);
  document.body.insertAdjacentHTML("beforeend", footer);
  if (page !== "recruit" && page !== "apply") {
    document.body.insertAdjacentHTML("beforeend", `<a class="float-cta" href="recruit.html">채용공고 보러가기</a>`);
  }

  // 확인 필요 표시 토글
  const tg = document.getElementById("toggleTodo");
  try { if (localStorage.getItem("hideTodo") === "1") document.body.classList.add("hide-todo"); } catch (e) {}
  const syncTg = () => (tg.textContent = document.body.classList.contains("hide-todo") ? "표시 보기" : "표시 숨기기");
  syncTg();
  tg.addEventListener("click", () => {
    document.body.classList.toggle("hide-todo");
    try { localStorage.setItem("hideTodo", document.body.classList.contains("hide-todo") ? "1" : "0"); } catch (e) {}
    syncTg();
  });

  // 헤더 스크롤 & 모바일 메뉴
  const hd = document.getElementById("header");
  const onScroll = () => hd.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const mBtn = hd.querySelector(".menu-btn"), mMenu = document.getElementById("mMenu");
  function setMenu(open) {
    if (open) document.documentElement.style.setProperty("--m-top", Math.max(0, hd.getBoundingClientRect().bottom) + "px");
    mMenu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    mBtn.setAttribute("aria-expanded", open);
    mBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  mBtn.addEventListener("click", () => setMenu(mMenu.hidden));
  mMenu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mMenu.hidden) setMenu(false); });
  window.addEventListener("resize", () => { if (!mMenu.hidden) { if (window.innerWidth > 720) setMenu(false); else setMenu(true); } });
  window.addEventListener("pageshow", () => setMenu(false));

  // 리빌 & 카운트업
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  window.observeReveal = (root) => (root || document).querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
  window.observeReveal();

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split(".")[1] || "").length;
    const dur = 1200, t0 = performance.now();
    const fmt = (n) => n.toLocaleString("ko-KR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(target); return; }
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // 탭 공통
  window.setupTabs = (wrapSel, onChange) => {
    document.querySelectorAll(wrapSel).forEach((wrap) => {
      wrap.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-tab]");
        if (!b) return;
        wrap.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        if (onChange) onChange(b.dataset.tab);
        else document.querySelectorAll(`[data-panel-of="${wrap.id}"]`).forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab));
      });
    });
  };
})();
