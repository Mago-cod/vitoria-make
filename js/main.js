(() => {
  "use strict";
  /* ================= Utilidades ================= */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const L = (typeof LOJA !== "undefined" && LOJA) || {};
  const CATS = (typeof CATEGORIAS !== "undefined" && CATEGORIAS) || [];
  const PRODS = ((typeof PRODUTOS !== "undefined" && PRODUTOS) || []).filter((p) => p && p.id && typeof p.preco === "number");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover:hover)").matches;
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const digits = (v) => String(v || "").replace(/\D/g, "");
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const clampQty = (n) => Math.min(99, Math.max(1, parseInt(n, 10) || 1));
  const byId = Object.fromEntries(PRODS.map((p) => [p.id, p]));
  const catName = Object.fromEntries(CATS.map((c) => [c.id, c.nome]));
  const WA = digits(L.whatsapp);
  const nomeLoja = [L.nome, L.sufixo].filter(Boolean).join(" ") || "Loja";

  /* ================= Tema ================= */
  const root = document.documentElement;
  root.dataset.theme = localStorage.getItem("vt_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  $("#themeToggle").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("vt_theme", root.dataset.theme);
  });

  /* ================= Textos da loja ================= */
  document.title = `${nomeLoja} | Loja de Maquiagem`;
  $$("[data-loja-nome]").forEach((e) => (e.textContent = L.nome || ""));
  $$("[data-loja-sufixo]").forEach((e) => (e.textContent = L.sufixo || ""));
  $$("[data-loja-full]").forEach((e) => (e.textContent = nomeLoja));
  $$("[data-loja-slogan]").forEach((e) => (e.textContent = L.slogan || ""));
  $$("[data-loja-cidade]").forEach((e) => (e.textContent = L.cidade || ""));
  $("#year").textContent = new Date().getFullYear();
  if (L.modoDemo) $("#demoBar").hidden = false;
  const ann = $("#announce");
  const avisos = L.avisos && L.avisos.length ? L.avisos : ["Finalize seu pedido pelo WhatsApp"];
  for (let i = 0; i < 4; i++) avisos.forEach((a) => ann.appendChild(el("span", null, a)));
  $$("[data-min]").forEach((b) => {
    const ps = PRODS.filter((p) => p.categoria === b.dataset.min && p.estoque !== false);
    b.textContent = ps.length ? brl(Math.min(...ps.map((p) => p.preco))) : "—";
  });

  /* ================= Redes ================= */
  const social = $("#socialLinks");
  const addSocial = (href, label, svg) => { const a = el("a"); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", label); a.innerHTML = svg; social.appendChild(a); };
  if (L.instagram) {
    const ig = `https://instagram.com/${encodeURIComponent(L.instagram.replace("@", ""))}`;
    addSocial(ig, "Instagram", '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>');
    $("#ctaInsta").hidden = false; $("#instaLink").href = ig;
  }
  if (WA) addSocial(`https://wa.me/${WA}`, "WhatsApp", '<svg viewBox="0 0 24 24"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/></svg>');

  /* ================= Categorias ================= */
  const catsBox = $("#cats");
  CATS.forEach((c, i) => {
    const n = PRODS.filter((p) => p.categoria === c.id).length;
    const b = el("button", "cat reveal"); b.type = "button"; b.style.setProperty("--d", `${i * 0.07}s`);
    const img = el("img"); img.src = c.img; img.alt = ""; img.loading = "lazy";
    const t = el("span", "cat__txt"); t.appendChild(el("strong", null, c.nome)); t.appendChild(el("small", null, `${n} ${n === 1 ? "produto" : "produtos"} →`));
    b.append(img, t);
    b.addEventListener("click", () => { setCat(c.id); $("#produtos").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
    catsBox.appendChild(b);
  });

  /* ================= Catálogo ================= */
  const state = { cat: "todos", q: "", sort: "relevancia" };
  const chips = $("#chips");
  [{ id: "todos", nome: "Todos" }, ...CATS].forEach((c) => {
    const b = el("button", "chip", c.nome); b.type = "button"; b.dataset.cat = c.id; b.setAttribute("role", "tab");
    b.addEventListener("click", () => setCat(c.id));
    chips.appendChild(b);
  });
  function setCat(id) {
    state.cat = id;
    $$(".chip").forEach((c) => { const on = c.dataset.cat === id; c.classList.toggle("active", on); c.setAttribute("aria-selected", on); });
    renderGrid();
  }
  let qTimer;
  $("#searchInput").addEventListener("input", (e) => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = e.target.value; renderGrid(); }, 180); });
  $("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });
  $("#clearFilters").addEventListener("click", () => { $("#searchInput").value = ""; state.q = ""; setCat("todos"); });
  $("#searchBtn").addEventListener("click", () => { $("#produtos").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => $("#searchInput").focus({ preventScroll: true }), reduce ? 0 : 600); });

  const plusSvg = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  function priceNode(p) {
    const box = el("div", "price");
    box.appendChild(el("span", "price__now", brl(p.preco)));
    if (p.precoDe && p.precoDe > p.preco) box.appendChild(el("span", "price__old", brl(p.precoDe)));
    return box;
  }
  function renderGrid() {
    const grid = $("#grid"); grid.innerHTML = "";
    const q = norm(state.q.trim());
    let list = PRODS.filter((p) => (state.cat === "todos" || p.categoria === state.cat) &&
      (!q || norm(`${p.nome} ${p.marca} ${catName[p.categoria] || ""} ${(p.variacoes || []).join(" ")}`).includes(q)));
    if (state.sort === "menor") list.sort((a, b) => a.preco - b.preco);
    else if (state.sort === "maior") list.sort((a, b) => b.preco - a.preco);
    else if (state.sort === "az") list.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    else list.sort((a, b) => (b.estoque !== false) - (a.estoque !== false));

    $("#results").textContent = `${list.length} ${list.length === 1 ? "produto" : "produtos"}`;
    $("#empty").hidden = list.length > 0;

    list.forEach((p, i) => {
      const out = p.estoque === false;
      const card = el("article", "card" + (out ? " card--out" : ""));
      card.style.setProperty("--d", `${Math.min(i, 8) * 0.05}s`);
      const media = el("div", "card__media");
      const img = el("img"); img.src = p.img; img.alt = p.nome; img.loading = "lazy"; img.width = 640; img.height = 640;
      media.appendChild(img);
      if (out) media.appendChild(el("span", "badge badge--out", "Esgotado"));
      else if (p.destaque) media.appendChild(el("span", "badge", p.destaque));
      if (!out && p.precoDe && p.precoDe > p.preco) media.appendChild(el("span", "badge badge--off", `-${Math.round((1 - p.preco / p.precoDe) * 100)}%`));
      const quick = el("button", "card__quick", "Ver detalhes"); quick.type = "button"; media.appendChild(quick);
      media.addEventListener("click", () => openQV(p.id));

      const body = el("div", "card__body");
      body.appendChild(el("span", "card__brand", p.marca || ""));
      const name = el("h3", "card__name", p.nome); name.addEventListener("click", () => openQV(p.id));
      body.appendChild(name);
      if (p.variacoes && p.variacoes.length) body.appendChild(el("span", "card__var", `${p.variacoes.length} opções de cor/tom`));
      const foot = el("div", "card__foot");
      foot.appendChild(priceNode(p));
      const add = el("button", "add-btn"); add.type = "button"; add.innerHTML = plusSvg;
      add.setAttribute("aria-label", out ? `${p.nome} esgotado` : `Adicionar ${p.nome} ao carrinho`);
      add.disabled = out;
      add.addEventListener("click", () => (p.variacoes && p.variacoes.length) ? openQV(p.id) : addToCart(p.id, "", 1, img));
      foot.appendChild(add);
      body.appendChild(foot);
      card.append(media, body);
      grid.appendChild(card);
    });
  }

  /* ================= Quick view ================= */
  const modal = $("#modal");
  let qv = { id: null, variacao: "" }, lastFocus = null;
  function openQV(id) {
    const p = byId[id]; if (!p) return;
    qv = { id, variacao: "" };
    $("#qvImg").src = p.img; $("#qvImg").alt = p.nome;
    $("#qvBrand").textContent = p.marca || "";
    $("#qvName").textContent = p.nome;
    const pr = $("#qvPrice"); pr.replaceWith(Object.assign(priceNode(p), { id: "qvPrice" }));
    $("#qvDesc").textContent = p.descricao || "";
    $("#qvQty").value = 1; $("#qvMsg").textContent = "";
    const vw = $("#qvVariants"); vw.innerHTML = "";
    const hasVar = p.variacoes && p.variacoes.length;
    $("#qvVariantsWrap").hidden = !hasVar;
    if (hasVar) p.variacoes.forEach((v) => {
      const b = el("button", "variant", v); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.addEventListener("click", () => { qv.variacao = v; $$(".variant", vw).forEach((x) => x.setAttribute("aria-checked", x === b)); $("#qvMsg").textContent = ""; });
      vw.appendChild(b);
    });
    const out = p.estoque === false;
    $("#qvAdd").disabled = out; $("#qvAdd").textContent = out ? "Esgotado" : "Adicionar ao carrinho";
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.classList.add("lock");
    $(".modal__close", modal).focus();
  }
  function closeQV() { modal.hidden = true; if (!drawer.classList.contains("open")) document.body.classList.remove("lock"); lastFocus && lastFocus.focus(); }
  $$("[data-close]", modal).forEach((b) => b.addEventListener("click", closeQV));
  $("#qvMinus").addEventListener("click", () => ($("#qvQty").value = clampQty(+$("#qvQty").value - 1)));
  $("#qvPlus").addEventListener("click", () => ($("#qvQty").value = clampQty(+$("#qvQty").value + 1)));
  $("#qvQty").addEventListener("change", (e) => (e.target.value = clampQty(e.target.value)));
  $("#qvAdd").addEventListener("click", () => {
    const p = byId[qv.id]; if (!p) return;
    if (p.variacoes && p.variacoes.length && !qv.variacao) { $("#qvMsg").textContent = "Escolha uma cor/tom para continuar."; return; }
    addToCart(p.id, qv.variacao, clampQty($("#qvQty").value), $("#qvImg"));
    closeQV();
  });

  /* ================= Carrinho ================= */
  const KEY = "vt_cart_v1";
  let cart = [];
  try {
    cart = (JSON.parse(localStorage.getItem(KEY)) || []).filter((it) => {
      const p = byId[it.id];
      if (!p || p.estoque === false) return false;
      if (it.variacao && !(p.variacoes || []).includes(it.variacao)) return false;
      if ((p.variacoes || []).length && !it.variacao) return false;
      it.qtd = clampQty(it.qtd); return true;
    });
  } catch { cart = []; }
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const keyOf = (id, v) => `${id}__${v || ""}`;
  const totalQty = () => cart.reduce((s, i) => s + i.qtd, 0);
  const subtotal = () => cart.reduce((s, i) => s + byId[i.id].preco * i.qtd, 0);

  function addToCart(id, variacao, qtd, srcImg) {
    const p = byId[id]; if (!p || p.estoque === false) return;
    const k = keyOf(id, variacao);
    const found = cart.find((i) => keyOf(i.id, i.variacao) === k);
    if (found) found.qtd = clampQty(found.qtd + qtd); else cart.push({ id, variacao: variacao || "", qtd });
    save(); flyToCart(srcImg); updateCart(true);
    toast(`${p.nome}${variacao ? ` (${variacao})` : ""} adicionado`, p.img);
  }
  function flyToCart(img) {
    const target = $("#cartBtn");
    if (reduce || !img || !img.getBoundingClientRect) return;
    const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width) return;
    const size = Math.min(a.width, a.height, 160);
    const f = el("img", "fly"); f.src = img.src; f.alt = "";
    Object.assign(f.style, { width: size + "px", height: size + "px", left: a.left + a.width / 2 - size / 2 + "px", top: a.top + a.height / 2 - size / 2 + "px" });
    document.body.appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      f.style.transform = `translate(${dx}px, ${dy}px) scale(.12)`; f.style.opacity = ".6";
    }));
    setTimeout(() => { f.remove(); target.classList.remove("shake"); void target.offsetWidth; target.classList.add("shake"); }, 800);
  }
  function updateCart(bump) {
    const n = totalQty();
    const badge = $("#cartBadge");
    badge.textContent = n > 99 ? "99+" : n;
    badge.classList.toggle("show", n > 0);
    if (bump) { badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); }
    $("#mobileCart").hidden = n === 0 || drawer.classList.contains("open");
    $("#mcCount").textContent = `${n} ${n === 1 ? "item" : "itens"}`; $("#mcTotal").textContent = brl(subtotal());
    $("#subtotal").textContent = brl(subtotal());
    renderCartList();
  }
  function renderCartList() {
    const list = $("#cartList"); list.innerHTML = "";
    $("#cartEmpty").hidden = cart.length > 0;
    if (step === 1) $("#nextBtn").disabled = cart.length === 0;
    cart.forEach((it) => {
      const p = byId[it.id];
      const li = el("li", "ci");
      const img = el("img"); img.src = p.img; img.alt = "";
      const mid = el("div");
      mid.appendChild(el("p", "ci__name", p.nome));
      mid.appendChild(el("p", "ci__meta", [p.marca, it.variacao].filter(Boolean).join(" · ")));
      mid.appendChild(el("p", "ci__price", brl(p.preco * it.qtd)));
      const side = el("div", "ci__side");
      const q = el("div", "qty qty--sm");
      const minus = el("button", null, "−"); minus.type = "button"; minus.setAttribute("aria-label", "Diminuir");
      const inp = el("input"); inp.type = "number"; inp.min = 1; inp.max = 99; inp.value = it.qtd; inp.setAttribute("aria-label", `Quantidade de ${p.nome}`);
      const plus = el("button", null, "+"); plus.type = "button"; plus.setAttribute("aria-label", "Aumentar");
      minus.addEventListener("click", () => { if (it.qtd <= 1) return remove(it, li); it.qtd--; save(); updateCart(); });
      plus.addEventListener("click", () => { it.qtd = clampQty(it.qtd + 1); save(); updateCart(); });
      inp.addEventListener("change", () => { it.qtd = clampQty(inp.value); save(); updateCart(); });
      q.append(minus, inp, plus);
      const rm = el("button", "ci__rm", "Remover"); rm.type = "button";
      rm.addEventListener("click", () => remove(it, li));
      side.append(q, rm);
      li.append(img, mid, side);
      list.appendChild(li);
    });
  }
  function remove(it, li) {
    li.classList.add("removing");
    setTimeout(() => { cart = cart.filter((x) => x !== it); save(); updateCart(); }, reduce ? 0 : 320);
  }

  /* ================= Drawer / etapas ================= */
  const drawer = $("#drawer");
  let step = 1, lastWaLink = "";
  function openDrawer() {
    if (step === 3) goStep(1);
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("lock"); $("#mobileCart").hidden = true;
    setTimeout(() => $(".drawer__close", drawer).focus(), 50);
  }
  function closeDrawer() {
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lock"); updateCart();
  }
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#mobileCart").addEventListener("click", openDrawer);
  $$("[data-close-drawer]", drawer).forEach((b) => b.addEventListener("click", () => {
    closeDrawer();
    if (b.dataset.goto) $(b.dataset.goto).scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));
  $("#drawerBack").addEventListener("click", () => goStep(1));

  function goStep(n) {
    step = n;
    $("#stepCart").hidden = n !== 1; $("#stepForm").hidden = n !== 2; $("#stepDone").hidden = n !== 3;
    $("#drawerBack").hidden = n !== 2;
    $("#drawerFoot").hidden = n === 3;
    $("#drawerTitle").textContent = n === 1 ? "Seu carrinho" : n === 2 ? "Seus dados" : "Tudo certo!";
    ["#sb1", "#sb2", "#sb3"].forEach((s, i) => $(s).classList.toggle("active", i < n));
    const next = $("#nextBtn");
    next.textContent = n === 1 ? "Continuar" : "Enviar pedido pelo WhatsApp";
    next.disabled = n === 1 && cart.length === 0;
    if (n === 2) setTimeout(() => $("#cNome").focus(), 80);
  }
  $("#nextBtn").addEventListener("click", () => {
    if (step === 1) { if (cart.length) goStep(2); }
    else if (step === 2) submitOrder();
  });

  /* ================= Formulário ================= */
  const form = $("#stepForm");
  const pag = $("#cPag");
  (L.pagamentos || ["Pix"]).forEach((p) => { const o = el("option", null, p); o.value = p; pag.appendChild(o); });
  pag.addEventListener("change", () => pag.classList.add("filled"));
  $("#entregaWrap").hidden = !L.permiteRetirada;
  $$('input[name="entrega"]').forEach((r) => r.addEventListener("change", () => { $("#addrFields").hidden = form.entrega.value === "Retirada"; }));
  form.addEventListener("submit", (e) => { e.preventDefault(); submitOrder(); });

  // Dados salvos (somente neste aparelho) para agilizar a próxima compra
  try {
    const saved = JSON.parse(localStorage.getItem("vt_cliente") || "{}");
    ["nome", "cep", "rua", "numero", "complemento", "bairro", "cidade"].forEach((k) => { if (saved[k] && form[k]) form[k].value = saved[k]; });
  } catch {}

  const cep = $("#cCep"), hint = $("#cepHint");
  let lastCep = "";
  cep.addEventListener("input", () => {
    let d = digits(cep.value).slice(0, 8);
    cep.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
    if (d.length === 8 && d !== lastCep) { lastCep = d; buscaCep(d); }
  });
  async function buscaCep(d) {
    hint.textContent = "Buscando endereço...";
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`, { signal: ctrl.signal });
      clearTimeout(t);
      const j = await r.json();
      if (j.erro) { hint.textContent = "CEP não encontrado. Preencha o endereço manualmente."; return; }
      if (j.logradouro) form.rua.value = j.logradouro;
      if (j.bairro) form.bairro.value = j.bairro;
      if (j.localidade) form.cidade.value = `${j.localidade}${j.uf ? " / " + j.uf : ""}`;
      hint.textContent = "Endereço encontrado. Confira e informe o número.";
      form.numero.focus();
    } catch { hint.textContent = "Não foi possível buscar o CEP agora. Preencha manualmente."; }
  }

  function submitOrder() {
    const msg = $("#formMsg"); msg.textContent = "";
    $$(".field", form).forEach((f) => f.classList.remove("error"));
    if (!cart.length) { goStep(1); return; }
    const f = Object.fromEntries(new FormData(form));
    Object.keys(f).forEach((k) => (f[k] = String(f[k]).trim()));
    const entrega = L.permiteRetirada ? (f.entrega || "Entrega") : "Entrega";
    const errs = [];
    const mark = (id) => { $(id).closest(".field").classList.add("error"); errs.push(id); };
    if (f.nome.length < 3) mark("#cNome");
    if (entrega === "Entrega") {
      if (digits(f.cep).length !== 8) mark("#cCep");
      if (!f.numero) mark("#cNum");
      if (!f.rua) mark("#cRua");
      if (!f.bairro) mark("#cBairro");
      if (!f.cidade) mark("#cCidade");
    }
    if (!f.pagamento) mark("#cPag");
    if (errs.length) { msg.textContent = "Preencha os campos destacados."; $(errs[0]).focus(); return; }
    if (!WA) { msg.textContent = "O WhatsApp da loja ainda não foi configurado (js/config.js)."; return; }

    const now = new Date();
    const code = `VT${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;
    const linhas = [
      `Olá! Quero fazer um pedido na *${nomeLoja}* 💄`,
      `*Pedido:* ${code}`,
      "",
      "*Itens:*",
      ...cart.map((i) => { const p = byId[i.id]; return `• ${i.qtd}x ${p.nome}${p.marca ? " – " + p.marca : ""}${i.variacao ? " (" + i.variacao + ")" : ""} = ${brl(p.preco * i.qtd)}`; }),
      "",
      `*Subtotal:* ${brl(subtotal())}`,
      "*Frete:* a calcular",
      "",
      `*Nome:* ${f.nome}`,
      `*Recebimento:* ${entrega}`
    ];
    if (entrega === "Entrega") {
      linhas.push(`*Endereço:* ${f.rua}, ${f.numero}${f.complemento ? " – " + f.complemento : ""}`);
      linhas.push(`${f.bairro} – ${f.cidade}`);
      linhas.push(`*CEP:* ${f.cep}`);
    }
    linhas.push(`*Pagamento:* ${f.pagamento}`);
    if (f.obs) linhas.push(`*Observações:* ${f.obs}`);

    lastWaLink = `https://wa.me/${WA}?text=${encodeURIComponent(linhas.join("\n"))}`;
    const w = window.open(lastWaLink, "_blank", "noopener");
    if (!w) location.href = lastWaLink;

    try { const { obs, pagamento, entrega: _e, ...keep } = f; localStorage.setItem("vt_cliente", JSON.stringify(keep)); } catch {}
    cart = []; save(); updateCart();
    $("#doneCode").textContent = code;
    $("#reopenWa").href = lastWaLink;
    form.obs.value = "";
    goStep(3);
  }

  /* ================= Toast ================= */
  function toast(text, img) {
    const t = el("div", "toast");
    if (img) { const i = el("img"); i.src = img; i.alt = ""; t.appendChild(i); }
    t.appendChild(el("span", null, text));
    const box = $("#toasts"); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, 2600);
  }

  /* ================= Teclado ================= */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!modal.hidden) closeQV(); else if (drawer.classList.contains("open")) closeDrawer();
  });

  /* ================= Scroll ================= */
  const header = $("#header"), toTop = $("#toTop");
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { const y = scrollY; header.classList.toggle("scrolled", y > 30); toTop.classList.toggle("show", y > 900); ticking = false; });
  }, { passive: true });
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((r) => io.observe(r));

  /* ================= Parallax do hero / botões magnéticos ================= */
  if (!reduce && canHover) {
    const hero = $("#heroMedia"), layers = $$("[data-depth]", hero);
    $(".hero").addEventListener("mousemove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      layers.forEach((l) => (l.style.translate = `${x * l.dataset.depth}px ${y * l.dataset.depth}px`));
    });
    $$(".magnetic").forEach((b) => {
      b.addEventListener("mousemove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });
  }

  /* ================= Início ================= */
  setCat("todos");
  goStep(1);
  updateCart();
  const finish = () => { $("#preloader").classList.add("done"); document.body.classList.add("ready"); };
  if (document.readyState === "complete") setTimeout(finish, reduce ? 0 : 700);
  else addEventListener("load", () => setTimeout(finish, reduce ? 0 : 700));
  setTimeout(finish, 3500);
})();
