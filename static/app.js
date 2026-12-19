(() => {
  const META = window.META;
  const KEYS = ["pelvic_tilt", "sacral_slope", "lumbar_lordosis_angle", "pelvic_radius", "degree_spondylolisthesis"];
  const NAMES = {
    pelvic_incidence: "Pelvic incidence", pelvic_tilt: "Pelvic tilt", sacral_slope: "Sacral slope",
    lumbar_lordosis_angle: "Lumbar lordosis angle", pelvic_radius: "Pelvic radius",
    degree_spondylolisthesis: "Degree of spondylolisthesis"
  };
  const PRESETS = {
    Normal:            { pelvic_tilt: 17.45, sacral_slope: 30.87, lumbar_lordosis_angle: 48.0,  pelvic_radius: 128.98, degree_spondylolisthesis: -0.91 },
    Hernia:            { pelvic_tilt: 24.65, sacral_slope: 44.64, lumbar_lordosis_angle: 44.31, pelvic_radius: 101.87, degree_spondylolisthesis: 11.21 },
    Spondylolisthesis: { pelvic_tilt: 21.38, sacral_slope: 56.31, lumbar_lordosis_angle: 64.43, pelvic_radius: 114.82, degree_spondylolisthesis: 26.93 }
  };
  const COLOR = { Normal: "#2f6b66", Hernia: "#b57a1f", Spondylolisthesis: "#c0432b" };
  const NOTE = {
    Normal: "Pola parameter paling dekat dengan kelompok pembanding Normal pada data latih.",
    Hernia: "Pola parameter paling dekat dengan kelompok hernia diskus pada data latih.",
    Spondylolisthesis: "Pola ini, terutama derajat slip dan sudut panggul, mirip kelompok spondylolisthesis."
  };
  const $ = (s, r = document) => r.querySelector(s);
  const fields = Object.fromEntries(KEYS.map(k => {
    const el = $(`.field[data-key="${k}"]`);
    return [k, { el, num: $(".num", el), rng: $(".rng", el) }];
  }));
  const fmt = (v, d = 1) => Number(v).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });

  function values() {
    const v = {};
    for (const k of KEYS) v[k] = fields[k].num.value === "" ? NaN : parseFloat(fields[k].num.value);
    return v;
  }
  function setAll(obj) {
    for (const k of KEYS) { fields[k].num.value = obj[k]; fields[k].rng.value = obj[k]; }
    refresh();
  }

  /* ---------- diagram ---------- */
  const svg = $("#dia");
  const S = { x: 170, y: 92 }, D = 150;
  const rad = d => d * Math.PI / 180;
  const pt = (o, r, a) => [o.x + r * Math.cos(a), o.y + r * Math.sin(a)];
  const f2 = n => n.toFixed(1);

  function arc(r, a0, a1) { // sudut layar (derajat, searah jarum jam dari sumbu +x)
    const [x0, y0] = pt(S, r, rad(a0)), [x1, y1] = pt(S, r, rad(a1));
    const sweep = a1 > a0 ? 1 : 0;
    return `M${f2(x0)} ${f2(y0)} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${sweep} ${f2(x1)} ${f2(y1)}`;
  }
  function drawDiagram(ss, pt_) {
    ss = Math.max(0, Math.min(125, isFinite(ss) ? ss : 0));
    pt_ = Math.max(-30, Math.min(60, isFinite(pt_) ? pt_ : 0));
    const a = rad(ss);
    const u = [Math.cos(a), Math.sin(a)];               // arah pelat sakrum (turun ke anterior)
    const n = [-Math.sin(a), Math.cos(a)];              // normal ke bawah
    const dAng = 90 - pt_;                              // arah garis ke sumbu pinggul (derajat layar)
    const d = [Math.cos(rad(dAng)), Math.sin(rad(dAng))];
    const H = [S.x + D * d[0], S.y + D * d[1]];
    const up = [-n[0], -n[1]];
    const C = [S.x + 25 * up[0], S.y + 25 * up[1]];
    const piA = 90 + ss, ptA = dAng;
    const mid = (a0, a1, r) => pt(S, r, rad((a0 + a1) / 2));
    const [pix, piy] = mid(ptA, piA, 134), [ssx, ssy] = mid(0, ss, 70), [ptx, pty] = mid(90, dAng, 82);
    const showPT = Math.abs(pt_) > 0.5;
    svg.innerHTML = `
      <line x1="${S.x - 95}" y1="${S.y}" x2="${S.x + 95}" y2="${S.y}" stroke="#47565d" stroke-width="1" stroke-dasharray="4 4"/>
      <line x1="${S.x}" y1="${S.y - 40}" x2="${S.x}" y2="${S.y + 110}" stroke="#47565d" stroke-width="1" stroke-dasharray="4 4"/>
      <line x1="${S.x}" y1="${S.y}" x2="${f2(S.x + 105 * n[0])}" y2="${f2(S.y + 105 * n[1])}" stroke="#c0432b" stroke-width="1.2" stroke-dasharray="2 4"/>
      <rect x="${f2(C[0] - 46)}" y="${f2(C[1] - 14)}" width="92" height="28" rx="9" fill="#ebe4d6" stroke="#1b2a32" stroke-width="1.6" transform="rotate(${f2(ss)} ${f2(C[0])} ${f2(C[1])})"/>
      <line x1="${f2(S.x - 70 * u[0])}" y1="${f2(S.y - 70 * u[1])}" x2="${f2(S.x + 70 * u[0])}" y2="${f2(S.y + 70 * u[1])}" stroke="#1b2a32" stroke-width="8" stroke-linecap="round"/>
      <line x1="${S.x}" y1="${S.y}" x2="${f2(H[0])}" y2="${f2(H[1])}" stroke="#1b2a32" stroke-width="1.8"/>
      <path d="${arc(44, 0, ss)}" fill="none" stroke="#1b2a32" stroke-width="1.6"/>
      ${showPT ? `<path d="${arc(60, 90, dAng)}" fill="none" stroke="#1b2a32" stroke-width="1.6"/>` : ""}
      <path d="${arc(110, ptA, piA)}" fill="none" stroke="#c0432b" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="${f2(H[0])}" cy="${f2(H[1])}" r="30" fill="#fbf8f1" stroke="#1b2a32" stroke-width="2"/>
      <line x1="${f2(H[0] - 36)}" y1="${f2(H[1])}" x2="${f2(H[0] + 36)}" y2="${f2(H[1])}" stroke="#1b2a32" stroke-width="1"/>
      <line x1="${f2(H[0])}" y1="${f2(H[1] - 36)}" x2="${f2(H[0])}" y2="${f2(H[1] + 36)}" stroke="#1b2a32" stroke-width="1"/>
      <circle cx="${S.x}" cy="${S.y}" r="3.5" fill="#c0432b"/>
      <text x="${f2(ssx + 10)}" y="${f2(ssy + 16)}">SS ${fmt(ss, 0)}°</text>
      ${showPT ? `<text x="${f2(ptx + (pt_ > 0 ? 6 : -52))}" y="${f2(pty + 6)}">PT ${fmt(pt_, 0)}°</text>` : ""}
      <text x="${f2(pix)}" y="${f2(piy + 4)}" text-anchor="middle" style="fill:#c0432b;font-weight:500">PI ${fmt(ss + pt_, 0)}°</text>
      <text x="${f2(S.x - 70 * u[0] - 12)}" y="${f2(S.y - 70 * u[1] + 4)}" text-anchor="end" style="fill:#47565d">S1</text>
      <text x="${f2(C[0] + 40 * up[0])}" y="${f2(C[1] + 40 * up[1] + 4)}" style="fill:#47565d" text-anchor="middle">L5</text>
      <text x="${f2(H[0] + 38)}" y="${f2(H[1] + 4)}" style="fill:#47565d">sumbu pinggul</text>`;
  }

  /* ---------- prediksi ---------- */
  let timer, ctrl;
  const warns = $("#warns");
  function setStatus(t) { $("#status").textContent = t; }
  function showWarns(list) { warns.innerHTML = list.map(w => `<div class="warn ${w.err ? "err" : ""}">${w.t}</div>`).join(""); }

  function refresh() {
    const v = values();
    const bad = KEYS.filter(k => !isFinite(v[k]));
    KEYS.forEach(k => {
      const f = fields[k], i = META.features.indexOf(k), x = v[k];
      f.el.classList.toggle("bad", !isFinite(x));
      f.el.classList.toggle("far", isFinite(x) && (x < META.min[i] || x > META.max[i]));
    });
    const pi = v.pelvic_tilt + v.sacral_slope;
    $("#pi").textContent = isFinite(pi) ? fmt(pi, 2) + "°" : "—";
    drawDiagram(v.sacral_slope, v.pelvic_tilt);
    clearTimeout(timer);
    if (bad.length) { setStatus("lengkapi nilai"); showWarns([{ t: "Ada kolom yang kosong atau bukan angka.", err: true }]); return; }
    setStatus("menghitung…");
    timer = setTimeout(() => predict(v, pi), 160);
  }

  async function predict(v, pi) {
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    const body = { ...v, pelvic_incidence: +pi.toFixed(4) };
    try {
      const r = await fetch("/api/predict", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal });
      const j = await r.json();
      if (!j.ok) { showWarns(j.errors.map(t => ({ t, err: true }))); setStatus("galat"); return; }
      render(j);
    } catch (e) {
      if (e.name !== "AbortError") { setStatus("galat"); showWarns([{ t: "Tidak bisa menghubungi server. Coba muat ulang halaman.", err: true }]); }
    }
  }

  function render(j) {
    setStatus("selesai");
    $("#vlabel").textContent = j.label_id;
    $("#vdot").style.background = COLOR[j.label];
    $("#vconf").textContent = `keyakinan ${fmt(j.confidence * 100, 1)}%`;
    document.querySelectorAll("#bars li").forEach(li => {
      const c = li.dataset.c, p = j.probabilities[c] || 0;
      $("i", li).style.width = (p * 100).toFixed(1) + "%";
      $("b", li).textContent = fmt(p * 100, 1) + "%";
      li.classList.toggle("top", c === j.label);
    });
    $("#vnote").textContent = NOTE[j.label];
    const w = [];
    const sorted = Object.entries(j.probabilities).sort((a, b) => b[1] - a[1]);
    if (j.confidence < 0.6) w.push({ t: `Keyakinan rendah: profil ini berada di antara ${sorted[0][0] === "Spondylolisthesis" ? "Spondylolisthesis" : sorted[0][0]} dan ${sorted[1][0]}.` });
    if (j.outside_range.length) {
      const list = j.outside_range.map(k => NAMES[k]).join(", ");
      w.push({ t: `Di luar rentang data latih: ${list}. Prediksi pada nilai seperti ini kurang bisa diandalkan.` });
    }
    showWarns(w);
  }

  /* ---------- events ---------- */
  for (const k of KEYS) {
    const f = fields[k];
    f.num.addEventListener("input", () => { if (f.num.value !== "") f.rng.value = f.num.value; refresh(); });
    f.rng.addEventListener("input", () => { f.num.value = f.rng.value; refresh(); });
  }
  document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => setAll(PRESETS[b.dataset.preset])));
  setAll(PRESETS.Normal);
})();
