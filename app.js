"use strict";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const state = {
  inspection: null,
  inspectionSequence: 0,
  job: null,
  jobTimer: null,
  bundle: null,
  manifest: null,
  overview: null,
  geometry: null,
  modal: null,
  staticData: null,
  staticFailed: false,
  renderers: {},
  figureFilter: "all",
};

const paths = {
  model: () => $("#modelPath").value.trim(),
};

function encodeRelativePath(relative) {
  return String(relative || "")
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function formatNumber(value, digits = 3) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  const absolute = Math.abs(number);
  if (absolute !== 0 && (absolute < 0.001 || absolute >= 100000)) {
    return number.toExponential(2);
  }
  return number.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function formatPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return `${(number * 100).toFixed(2)}%`;
}

function showToast(message, duration = 4200) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), duration);
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  const payload = await response.json().catch(() => ({ ok: false, error: "Invalid server response." }));
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || `Request failed (${response.status}).`);
  }
  return payload;
}

async function api(url, options = {}) {
  const method = String(options.method || "GET").toUpperCase();
  if (method !== "GET") {
    throw new Error("This published result viewer is read-only.");
  }
  const parsed = new URL(url, window.location.origin);
  if (!url.startsWith("/api/")) {
    return fetchJson(url, options);
  }
  if (parsed.pathname === "/api/bundle") {
    const [manifest, overview] = await Promise.all([
      fetchJson("./bundle/manifest.json"),
      fetchJson("./bundle/viewer/overview.json"),
    ]);
    return { ok: true, manifest, overview };
  }
  if (parsed.pathname === "/api/bundle/geometry") {
    return { ok: true, data: await fetchJson("./bundle/viewer/geometry.json") };
  }
  if (parsed.pathname === "/api/bundle/modal") {
    const name = parsed.searchParams.get("name") || "";
    return { ok: true, data: await fetchJson(`./bundle/viewer/modal/${encodeURIComponent(name)}`) };
  }
  if (parsed.pathname === "/api/bundle/modal-shape") {
    const source = parsed.searchParams.get("source") || "";
    const mode = Number(parsed.searchParams.get("mode"));
    if (!["sap", "ops"].includes(source) || !Number.isInteger(mode) || mode < 0) {
      throw new Error("Invalid mode-shape request.");
    }
    const name = `${source}_mode_${String(mode).padStart(3, "0")}.json`;
    return { ok: true, data: await fetchJson(`./bundle/viewer/modal_shapes/${encodeURIComponent(name)}`) };
  }
  if (parsed.pathname === "/api/bundle/static") {
    const name = parsed.searchParams.get("name") || "";
    return { ok: true, data: await fetchJson(`./bundle/viewer/static/${encodeURIComponent(name)}`) };
  }
  throw new Error("This operation is unavailable in the published result viewer.");
}

function setGlobalStatus(text, kind = "neutral") {
  const node = $("#globalStatus");
  node.textContent = text;
  node.className = `status-pill ${kind}`;
}

function setBadge(node, text, kind) {
  node.textContent = text;
  node.className = `status-pill ${kind}`;
}

function artifact(id) {
  return (state.manifest?.artifacts || []).find((row) => row.id === id) || null;
}

function bundleFileUrl(rel) {
  return `./bundle/${encodeRelativePath(rel)}`;
}

async function chooseFile(kind) {
  try {
    const payload = await api("/api/choose-file", {
      method: "POST",
      body: JSON.stringify({ kind }),
    });
    if (!payload.cancelled && payload.path) {
      $(`#${kind}Path`).value = payload.path;
      scheduleInspection();
    }
  } catch (error) {
    showToast(error.message);
  }
}

let inspectionTimer = null;
function scheduleInspection() {
  clearTimeout(inspectionTimer);
  inspectionTimer = setTimeout(inspectInputs, 300);
}

async function inspectInputs() {
  const modelPath = paths.model();
  const panel = $("#inspectionPanel");
  if (!modelPath) {
    panel.classList.add("hidden");
    state.inspection = null;
    $("#startButton").disabled = true;
    $("#launchHint").textContent = "Choose one model-with-results file to begin.";
    return;
  }

  const sequence = ++state.inspectionSequence;
  panel.classList.remove("hidden");
  panel.innerHTML = '<p class="muted">Reading model metadata and analysis tables…</p>';
  try {
    const payload = await api("/api/inspect", {
      method: "POST",
      body: JSON.stringify({ model_path: modelPath }),
    });
    if (sequence !== state.inspectionSequence) return;
    state.inspection = payload.inspection;
    renderInspection(payload.inspection);
  } catch (error) {
    if (sequence !== state.inspectionSequence) return;
    state.inspection = null;
    $("#startButton").disabled = true;
    panel.innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`;
  }
}

function renderInspection(inspection) {
  const panel = $("#inspectionPanel");
  const model = inspection.model;
  const cards = `<div class="summary-card">
      <strong>SAP2000 export</strong>
      <dl>
        <dt>File</dt><dd>${escapeHtml(model.name)}</dd>
        <dt>Size</dt><dd>${formatBytes(model.size)}</dd>
        <dt>Units / version</dt><dd>${escapeHtml(model.units || "—")} · ${escapeHtml(model.version || "—")}</dd>
        <dt>Joints</dt><dd>${formatNumber(model.joints, 0)}</dd>
        <dt>Frames / areas</dt><dd>${formatNumber(model.frames, 0)} / ${formatNumber(model.areas, 0)}</dd>
        <dt>Analysis results</dt><dd>${model.has_results ? "Found" : "Not found"}</dd>
      </dl>
    </div>`;
  const notices = [];
  if (inspection.ok) {
    notices.push('<div class="notice success"><strong>Input accepted.</strong> This one file will supply both the model definition to convert and the analysis results to evaluate.</div>');
  }
  for (const message of inspection.errors || []) {
    notices.push(`<div class="notice error">${escapeHtml(message)}</div>`);
  }
  for (const message of inspection.warnings || []) {
    notices.push(`<div class="notice warning">${escapeHtml(message)}</div>`);
  }

  panel.innerHTML = `<div class="file-summary">${cards}</div>${notices.join("")}`;
  $(".drop-card[data-kind='model']").classList.toggle("loaded", Boolean(model.path));
  $("#startButton").disabled = !inspection.ok;
  $("#launchHint").textContent = inspection.ok
    ? "Inputs are ready. Conversion and evaluation run sequentially."
    : "Resolve the errors above before starting.";
}

function inspectDroppedPath(event) {
  const transfer = event.dataTransfer;
  const uri = transfer.getData("text/uri-list") || transfer.getData("text/plain");
  if (uri) {
    const first = uri.split(/\r?\n/).find((line) => line.trim());
    if (first) {
      try {
        const url = new URL(first.trim());
        if (url.protocol === "file:") return decodeURIComponent(url.pathname);
      } catch (_) {
        return first.trim().replace(/^["']|["']$/g, "");
      }
    }
  }
  const file = transfer.files?.[0];
  if (file?.path) return file.path;
  return null;
}

async function startConversion() {
  if (!state.inspection?.ok) return;
  $("#startButton").disabled = true;
  $("#jobPanel").classList.remove("hidden");
  $("#jobResultActions").classList.add("hidden");
  setGlobalStatus("Running", "running");
  try {
    const payload = await api("/api/start", {
      method: "POST",
      body: JSON.stringify({
        model_path: paths.model(),
        options: {
          max_modes: Number($("#maxModes").value) || 20,
          verify_timeout: Number($("#timeout").value) || 900,
          no_static: $("#noStatic").checked,
        },
      }),
    });
    state.job = payload.job;
    renderJob(payload.job);
    pollJob();
  } catch (error) {
    showToast(error.message);
    $("#startButton").disabled = false;
    setGlobalStatus("Failed", "error");
  }
}

async function pollJob() {
  clearTimeout(state.jobTimer);
  if (!state.job?.id) return;
  try {
    const payload = await api(`/api/job?id=${encodeURIComponent(state.job.id)}`);
    state.job = payload.job;
    renderJob(payload.job);
    if (["complete", "partial", "failed"].includes(payload.job.status)) {
      if (payload.job.bundle && payload.job.status !== "failed") {
        await loadBundle(payload.job.bundle);
      }
      return;
    }
    state.jobTimer = setTimeout(pollJob, 1000);
  } catch (error) {
    showToast(error.message);
    state.jobTimer = setTimeout(pollJob, 2500);
  }
}

function renderJob(job) {
  $("#jobPhase").textContent = job.phase || "Running";
  $("#jobPercent").textContent = `${job.progress || 0}%`;
  $("#progressBar").style.width = `${job.progress || 0}%`;
  $("#jobLog").textContent = (job.logs || []).join("\n") || "Waiting for output…";
  $("#jobLog").scrollTop = $("#jobLog").scrollHeight;
  if (["complete", "partial", "failed"].includes(job.status)) {
    $("#startButton").disabled = false;
    $("#jobResultActions").classList.remove("hidden");
    if (job.status === "complete") setGlobalStatus("Complete", "success");
    if (job.status === "partial") setGlobalStatus("Partial", "warning");
    if (job.status === "failed") setGlobalStatus("Failed", "error");
  } else {
    setGlobalStatus("Running", "running");
  }
  if (job.error) $("#jobLog").textContent += `\n\n${job.error}`;
}

async function loadBundle(bundlePath) {
  setGlobalStatus("Loading result", "running");
  try {
    const payload = await api(`/api/bundle?path=${encodeURIComponent(bundlePath)}`);
    state.bundle = bundlePath;
    state.manifest = payload.manifest;
    state.overview = payload.overview;
    $("#launcherView").classList.add("hidden");
    $("#bundleView").classList.remove("hidden");
    window.history.replaceState(null, "", window.location.pathname);
    renderBundleChrome();
    renderOverview();
    populateSelections();
    renderArtifacts();
    setGlobalStatus(
      payload.manifest.status === "complete" ? "Complete" : "Partial result",
      payload.manifest.status === "complete" ? "success" : "warning",
    );
    showView("overview");
  } catch (error) {
    showToast(error.message, 7000);
    setGlobalStatus("Result could not open", "error");
    throw error;
  }
}

function renderBundleChrome() {
  const model = state.overview.model || {};
  const inspected = state.overview.inspection?.model || {};
  const name = model.name || inspected.stem || "Result bundle";
  $("#sideModelName").textContent = name;
  $("#sideModelMeta").textContent =
    `${formatNumber(inspected.joints, 0)} joints · ` +
    `${formatNumber(inspected.frames, 0)} frames`;
  const status = state.manifest.status;
  const kind = status === "complete" ? "success" : status === "failed" ? "error" : "warning";
  setBadge($("#bundleStatus"), status === "complete" ? "Complete" : status, kind);
}

function metric(label, value, note = "") {
  return `<article class="metric"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></article>`;
}

function figureCardMarkup(figure) {
  return `<a class="figure-card" href="${bundleFileUrl(figure.rel)}" target="_blank" rel="noreferrer">
    <img src="${bundleFileUrl(figure.rel)}" alt="${escapeHtml(figure.label || figure.name)}">
    <span><strong>${escapeHtml(figure.name)}</strong><br>${escapeHtml(figure.category || "figure")}</span>
  </a>`;
}

function renderFigureGroups(container, allowedCategories = null) {
  const figures = (state.overview?.figures || []).filter((figure) => {
    const category = figure.category || "other";
    return !allowedCategories || allowedCategories.includes(category);
  });
  if (!figures.length) {
    container.innerHTML = '<p class="muted">No figures were generated for this section.</p>';
    return;
  }
  const groups = {};
  for (const figure of figures) {
    const category = figure.category || "other";
    (groups[category] ||= []).push(figure);
  }
  container.innerHTML = Object.entries(groups).map(([category, rows]) => {
    const label = category.replaceAll("_", " ");
    return `<section class="figure-group">
      <div class="figure-section-heading">
        <h3>${escapeHtml(label)}</h3>
        <span>${rows.length} figure${rows.length === 1 ? "" : "s"}</span>
      </div>
      <div class="figure-grid">${rows.map(figureCardMarkup).join("")}</div>
    </section>`;
  }).join("");
}

function renderFigureBrowser() {
  const figures = state.overview?.figures || [];
  const categories = ["all", ...Array.from(new Set(figures.map((figure) => figure.category || "other")))];
  $("#figureFilters").innerHTML = categories.map((category) => {
    const count = category === "all"
      ? figures.length
      : figures.filter((figure) => (figure.category || "other") === category).length;
    return `<button class="figure-filter ${state.figureFilter === category ? "active" : ""}"
      data-category="${escapeHtml(category)}">${escapeHtml(category.replaceAll("_", " "))} · ${count}</button>`;
  }).join("");
  renderFigureGroups(
    $("#figureBrowser"),
    state.figureFilter === "all" ? null : [state.figureFilter],
  );
}

function renderOverview() {
  const overview = state.overview;
  const metrics = overview.metrics || {};
  const nodes = metrics.nodes || {};
  const elements = metrics.elements || {};
  const nodeRate = nodes.sap_total ? nodes.matched / nodes.sap_total : null;
  const elementRate = elements.sap_total ? elements.matched / elements.sap_total : null;
  const period = metrics.worst_period;
  const staticRows = metrics.static || [];
  const worstStatic = staticRows.reduce((worst, row) => {
    const value = Math.abs(Number(row.displacement_peak_difference) || 0);
    return value > (worst?.value || 0) ? { row, value } : worst;
  }, null);

  $("#metricCards").innerHTML = [
    metric("Joints matched", formatPercent(nodeRate), `${formatNumber(nodes.matched, 0)} / ${formatNumber(nodes.sap_total, 0)}`),
    metric("Elements matched", formatPercent(elementRate), `${formatNumber(elements.matched, 0)} / ${formatNumber(elements.sap_total, 0)}`),
    metric("Worst period gap", period ? formatPercent(period.difference) : "—", period ? `mode ${period.sap_mode} · MAC ${formatNumber(period.mac, 4)}` : "No modal pair"),
    metric("Largest static gap", worstStatic ? formatPercent(worstStatic.value) : "—", worstStatic ? `case ${worstStatic.row.case} · peak difference` : "No static case"),
  ].join("");

  const notices = [];
  const inspection = overview.inspection || {};
  for (const message of inspection.errors || []) notices.push(`<div class="notice error">${escapeHtml(message)}</div>`);
  for (const message of inspection.warnings || []) notices.push(`<div class="notice warning">${escapeHtml(message)}</div>`);
  if (overview.status?.ops_error) notices.push(`<div class="notice error">${escapeHtml(overview.status.ops_error)}</div>`);
  for (const skipped of overview.status?.skipped || []) {
    notices.push(`<div class="notice warning"><strong>Skipped:</strong> ${escapeHtml(skipped.what)} — ${escapeHtml(skipped.why)}</div>`);
  }
  if (state.manifest.status === "partial") {
    notices.push('<div class="notice warning"><strong>Partial result.</strong> Open the converter and evaluator diagnostics before using these numbers.</div>');
  }
  $("#overviewWarnings").innerHTML = notices.join("");

  $("#fileDetails").innerHTML = [
    ["Input", overview.model_path || overview.base_path],
    ["Units", overview.units || "—"],
    ["SAP version", overview.inspection?.model?.version || "—"],
    ["Generated", overview.generated_at || "—"],
  ].map(([key, value]) => `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd>`).join("");

  if (!staticRows.length) {
    $("#overviewStatic").innerHTML = '<p class="muted">No static comparison was completed.</p>';
  } else {
    $("#overviewStatic").innerHTML = `<table class="mini-table"><thead><tr><th>Case</th><th>Disp. R²</th><th>Disp. RMSE</th><th>Reaction R²</th></tr></thead><tbody>${
      staticRows.map((row) => `<tr><td>${escapeHtml(row.case)}</td><td>${formatNumber(row.displacement_r2, 5)}</td><td>${formatNumber(row.displacement_rmse, 5)}</td><td>${formatNumber(row.reaction_r2, 5)}</td></tr>`).join("")
    }</tbody></table>`;
  }

  renderFigureGroups($("#overviewFigures"));
}

function populateSelections() {
  const modalRows = state.overview.modal || [];
  $("#modeSelect").innerHTML = modalRows.length
    ? modalRows.map((row) => `<option value="${escapeHtml(row.slug)}">Mode ${row.sap_mode} / ${row.ops_mode} · MAC ${formatNumber(row.mac, 4)}</option>`).join("")
    : '<option value="">No modes</option>';
  const available = state.overview.modal_available || {};
  $("#sapManualMode").innerHTML = (available.sap_modes || [])
    .map((mode) => `<option value="${mode}">SAP2000 mode ${mode}</option>`).join("");
  $("#opsManualMode").innerHTML = (available.ops_modes || [])
    .map((mode) => `<option value="${mode}">OpenSees mode ${mode}</option>`).join("");
  const staticRows = state.overview.static || [];
  const criteria = state.overview.criteria || { r2: 0.995, displacement: 0.02, reaction: 0.02 };
  const failing = staticRows.filter((row) =>
    (row.displacement_r2 ?? 0) < criteria.r2
    || (row.displacement_peak_difference ?? 0) >= criteria.displacement
    || (row.reaction_peak_difference ?? 0) >= criteria.reaction
  );
  $("#caseSelect").innerHTML = staticRows.length
    ? staticRows.map((row) => {
      const failed = failing.includes(row);
      return `<option value="${escapeHtml(row.slug)}">Case ${escapeHtml(row.case)}${failed ? " — FAIL" : ""}</option>`;
    }).join("")
    : '<option value="">No static cases</option>';
  const defaultRow = failing.length
    ? [...failing].sort((a, b) =>
      (b.displacement_peak_difference ?? 0) - (a.displacement_peak_difference ?? 0))[0]
    : staticRows[0];
  if (defaultRow) $("#caseSelect").value = defaultRow.slug;
  renderStaticCaseTable(staticRows, criteria);
}

function renderStaticCaseTable(rows, criteria) {
  if (!rows.length) {
    $("#staticCaseTable").innerHTML = '<p class="muted">No static cases were evaluated.</p>';
    return;
  }
  $("#staticCaseTable").innerHTML = `<table class="mini-table">
    <thead><tr><th>Case</th><th>R²</th><th>Peak Δu</th><th>Peak ΔR</th><th>Status</th></tr></thead>
    <tbody>${rows.map((row) => {
      const failed = (row.displacement_r2 ?? 0) < criteria.r2
        || (row.displacement_peak_difference ?? 0) >= criteria.displacement
        || (row.reaction_peak_difference ?? 0) >= criteria.reaction;
      return `<tr data-case-slug="${escapeHtml(row.slug)}">
        <td><button class="link-button">${escapeHtml(row.case)}</button></td>
        <td>${formatNumber(row.displacement_r2, 5)}</td>
        <td>${formatPercent(row.displacement_peak_difference)}</td>
        <td>${formatPercent(row.reaction_peak_difference)}</td>
        <td>${failed ? '<span class="status-pill error">FAIL</span>' : '<span class="status-pill success">PASS</span>'}</td>
      </tr>`;
    }).join("")}</tbody>
  </table>`;
}

function renderStaticCriteria() {
  const rows = (state.overview?.criteria_rows || []).filter((row) => row.level === "Static");
  if (!rows.length) {
    $("#staticCriteria").innerHTML = '<p class="muted">The evaluator did not provide detailed static criteria for this bundle.</p>';
    return;
  }
  $("#staticCriteria").innerHTML = `<table class="mini-table">
    <thead><tr><th>Item</th><th>Measured</th><th>Tolerance</th><th>Result</th></tr></thead>
    <tbody>${rows.map((row) => {
      const status = row.ok === true ? '<span class="status-pill success">PASS</span>'
        : row.ok === false ? '<span class="status-pill error">FAIL</span>'
          : '<span class="status-pill neutral">N/A</span>';
      return `<tr><td>${escapeHtml(row.item)}</td><td>${escapeHtml(row.measured)}</td><td>${escapeHtml(row.tolerance)}</td><td>${status}</td></tr>`;
    }).join("")}</tbody>
  </table>`;
}

function updateStaticErrorBadge() {
  const failed = state.staticFailed;
  const differenceView = ["difference", "overlay-difference"].includes($("#staticViewMode").value);
  const displacement = state.staticData?.summary?.displacement || {};
  const badge = $("#staticErrorBadge");
  if (!failed || !differenceView) {
    badge.classList.add("hidden");
    return;
  }
  badge.innerHTML =
    `Difference markers ×2. Red points/lines show where SAP2000 and OpenSees separate. ` +
    `Worst joint: <strong>${escapeHtml(displacement.worst_node ?? "—")}</strong>.`;
  badge.classList.remove("hidden");
}

function showView(name) {
  $$("#mainNav button").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${name}`));
  if (name === "geometry") loadGeometryView();
  if (name === "modal") loadModalView();
  if (name === "static") loadStaticView();
  if (name === "conversion") loadReport("conversion", $("#conversionSelect").value);
  if (name === "evaluation") loadReport("evaluation", $("#evaluationSelect").value);
  if (name === "figures") renderFigureBrowser();
}

async function loadGeometryView() {
  if (!state.geometry) {
    const payload = await api(`/api/bundle/geometry?path=${encodeURIComponent(state.bundle)}`);
    state.geometry = payload.data;
  }
  if (!state.renderers.geometry) {
    state.renderers.geometry = new ModelRenderer($("#modelCanvas"), $("#viewerHover"));
  }
  state.renderers.geometry.setScene(state.geometry, "geometry", null, {
    base: $("#showBase").checked,
    result: $("#showResult").checked,
    ops: $("#showOps").checked,
  });
  renderFigureGroups($("#geometryFigures"), ["geometry", "matching"]);
}

async function loadModalView() {
  if (!state.geometry) {
    const payload = await api(`/api/bundle/geometry?path=${encodeURIComponent(state.bundle)}`);
    state.geometry = payload.data;
  }
  if ($("#manualPairing").checked) {
    await loadManualModalPair();
    return;
  }
  const slug = $("#modeSelect").value;
  if (!slug) return;
  state.renderers.modal?.setAnimation(false);
  $("#playMode").disabled = true;
  $("#playMode").textContent = "Loading…";
  try {
    const payload = await api(`/api/bundle/modal?path=${encodeURIComponent(state.bundle)}&name=${encodeURIComponent(slug)}`);
    state.modal = payload.data;
    const row = (state.overview.modal || []).find((item) => item.slug === slug);
    if (row) {
      $("#modeMetrics").innerHTML = [
        metric("SAP mode", String(row.sap_mode), `${formatNumber(row.sap_period, 5)} s`),
        metric("OpenSees mode", String(row.ops_mode), `${formatNumber(row.ops_period, 5)} s`),
        metric("Period gap", formatPercent(row.difference), "relative to SAP2000"),
        metric("MAC", formatNumber(row.mac, 5), "mode-shape correlation"),
      ].join("");
    }
    if (!state.renderers.modal) {
      state.renderers.modal = new ModelRenderer($("#modalCanvas"), null);
    }
    state.renderers.modal.setScene(state.geometry, "modal", state.modal, {
      base: false,
      result: $("#modalShowResult").checked,
      ops: $("#modalShowOps").checked,
    });
    state.renderers.modal.setDisplayMode($("#modalViewMode").value);
    renderFigureGroups($("#modalFigures"), ["mode_shape"]);
    $("#playMode").disabled = false;
    $("#playMode").textContent = "Play";
  } catch (error) {
    $("#playMode").disabled = true;
    $("#playMode").textContent = "Unavailable";
    showToast(error.message);
  }
}

async function loadManualModalPair() {
  if (!state.geometry) {
    const payload = await api(`/api/bundle/geometry?path=${encodeURIComponent(state.bundle)}`);
    state.geometry = payload.data;
  }
  const sapMode = $("#sapManualMode").value;
  const opsMode = $("#opsManualMode").value;
  if (!sapMode || !opsMode) {
    showToast("This result bundle does not contain both mode sets.");
    return;
  }
  state.renderers.modal?.setAnimation(false);
  $("#playMode").disabled = true;
  $("#playMode").textContent = "Loading…";
  try {
    const [sapPayload, opsPayload] = await Promise.all([
      api(`/api/bundle/modal-shape?path=${encodeURIComponent(state.bundle)}&source=sap&mode=${encodeURIComponent(sapMode)}`),
      api(`/api/bundle/modal-shape?path=${encodeURIComponent(state.bundle)}&source=ops&mode=${encodeURIComponent(opsMode)}`),
    ]);
    const sapShape = sapPayload.data;
    const opsRaw = opsPayload.data;
    const pairs = state.geometry.pairs || {};
    let dot = 0;
    let sapNorm = 0;
    let opsNorm = 0;
    for (const [label, tag] of Object.entries(pairs)) {
      if (!sapShape[label] || !opsRaw[tag]) continue;
      for (let axis = 0; axis < 3; axis += 1) {
        const a = Number(sapShape[label][axis]) || 0;
        const b = Number(opsRaw[tag][axis]) || 0;
        dot += a * b;
        sapNorm += a * a;
        opsNorm += b * b;
      }
    }
    const shapeSign = dot < 0 ? -1 : 1;
    const mac = sapNorm > 0 && opsNorm > 0 ? (dot * dot) / (sapNorm * opsNorm) : 0;
    const opsShape = Object.fromEntries(
      Object.entries(opsRaw).map(([tag, values]) => [
        tag,
        values.map((component) => shapeSign * (Number(component) || 0)),
      ]),
    );
    const available = state.overview.modal_available || {};
    const sapPeriod = Number((available.sap_periods || {})[String(sapMode)]);
    const opsPeriod = Number((available.ops_periods || {})[String(opsMode)]);
    const difference = Number.isFinite(sapPeriod) && sapPeriod !== 0 && Number.isFinite(opsPeriod)
      ? Math.abs(opsPeriod - sapPeriod) / Math.abs(sapPeriod)
      : null;
    state.modal = {
      mode: {
        sap_mode: Number(sapMode),
        ops_mode: Number(opsMode),
        mac,
        sap_period: sapPeriod,
        ops_period: opsPeriod,
        difference,
        manual: true,
        shape_sign: shapeSign,
      },
      sap: sapShape,
      ops: opsShape,
    };
    $("#modeMetrics").innerHTML = [
      metric("SAP mode", String(sapMode), `${formatNumber(sapPeriod, 5)} s`),
      metric("OpenSees mode", String(opsMode), `${formatNumber(opsPeriod, 5)} s`),
      metric("Period gap", difference === null ? "—" : formatPercent(difference), "manual comparison"),
      metric("MAC", formatNumber(mac, 5), "calculated for this pair"),
    ].join("");
    if (!state.renderers.modal) {
      state.renderers.modal = new ModelRenderer($("#modalCanvas"), null);
    }
    state.renderers.modal.setScene(state.geometry, "modal", state.modal, {
      base: false,
      result: $("#modalShowResult").checked,
      ops: $("#modalShowOps").checked,
    });
    state.renderers.modal.setDisplayMode($("#modalViewMode").value);
    $("#playMode").disabled = false;
    $("#playMode").textContent = "Play";
  } catch (error) {
    $("#playMode").disabled = true;
    $("#playMode").textContent = "Unavailable";
    showToast(error.message);
  }
}

function staticMetricValue(summary, key, fallback = "—") {
  return summary && summary[key] !== undefined ? formatNumber(summary[key], 6) : fallback;
}

async function loadStaticView() {
  if (!state.geometry) {
    const payload = await api(`/api/bundle/geometry?path=${encodeURIComponent(state.bundle)}`);
    state.geometry = payload.data;
  }
  const slug = $("#caseSelect").value;
  if (!slug) return;
  state.renderers.static?.setAnimation(false);
  $("#playStatic").disabled = true;
  $("#playStatic").textContent = "Loading…";
  try {
    const payload = await api(`/api/bundle/static?path=${encodeURIComponent(state.bundle)}&name=${encodeURIComponent(slug)}`);
    state.staticData = payload.data;
    const displacement = payload.data.summary?.displacement || {};
    const reaction = payload.data.summary?.reaction || {};
    const caseSummary = (state.overview.static || []).find((row) => row.slug === slug) || {};
    const criteria = state.overview.criteria || { r2: 0.995, displacement: 0.02, reaction: 0.02 };
    const lengthUnit = String(state.overview.units || "").split(",")[1]?.trim() || "";
    const displacementFailures = [];
    const reactionFailures = [];
    if ((caseSummary.displacement_r2 ?? displacement.r2 ?? 0) < criteria.r2) {
      displacementFailures.push(
        `R² ${formatNumber(caseSummary.displacement_r2 ?? displacement.r2, 5)} is below the required ${criteria.r2}`,
      );
    }
    if ((caseSummary.displacement_peak_difference ?? displacement.peak_difference ?? 0) >= criteria.displacement) {
      displacementFailures.push(
        `peak displacement difference ${formatPercent(caseSummary.displacement_peak_difference ?? displacement.peak_difference)} is not below ${formatPercent(criteria.displacement)}`,
      );
    }
    if ((caseSummary.reaction_peak_difference ?? reaction.peak_difference ?? 0) >= criteria.reaction) {
      reactionFailures.push(
        `peak reaction difference ${formatPercent(caseSummary.reaction_peak_difference ?? reaction.peak_difference)} is not below ${formatPercent(criteria.reaction)}`,
      );
    }
    const failed = displacementFailures.length > 0 || reactionFailures.length > 0;
    state.staticFailed = failed;
    renderStaticCriteria();
    if (failed) $("#staticViewMode").value = "difference";
    $("#staticVerdict").innerHTML = failed
      ? `<div class="notice error">
          <strong>Static case ${escapeHtml(payload.data.case)} fails.</strong>
          ${displacementFailures.length ? `<div><strong>Displacement:</strong> ${displacementFailures.map(escapeHtml).join("; ")}.</div>` : ""}
          ${reactionFailures.length ? `<div><strong>Reaction:</strong> ${reactionFailures.map(escapeHtml).join("; ")}.</div>` : ""}
          <div class="muted">Worst displacement joint: ${escapeHtml(displacement.worst_node ?? "—")} (OpenSees node ${escapeHtml(displacement.worst_node_tag ?? "—")}); max |err| ${formatNumber(displacement.max_abs)} ${escapeHtml(lengthUnit)}.</div>
        </div>`
      : `<div class="notice success"><strong>Static case ${escapeHtml(payload.data.case)} passes.</strong> Displacement R² is at least ${criteria.r2}, and displacement and reaction peak differences are within their criteria.</div>`;
    $("#staticMetrics").innerHTML = [
      metric("Displacement R²", staticMetricValue(displacement, "r2"), `requires ≥ ${criteria.r2}`),
      metric("Displacement RMSE", staticMetricValue(displacement, "rmse"), "matched joints"),
      metric("Peak displacement difference", formatPercent(displacement.peak_difference), `requires < ${formatPercent(criteria.displacement)}`),
      metric("Peak reaction difference", formatPercent(reaction.peak_difference), `requires < ${formatPercent(criteria.reaction)}`),
    ].join("");
    if (!state.renderers.static) {
      state.renderers.static = new ModelRenderer($("#staticCanvas"), null);
    }
    const sharedPeak = Math.max(
      0,
      ...(state.overview.static || []).flatMap((row) => [
        Number(row.displacement_sap_peak) || 0,
        Number(row.displacement_ops_peak) || 0,
      ]),
    );
    state.renderers.static.setReferenceDisplacement(sharedPeak);
    state.renderers.static.setScene(state.geometry, "static", state.staticData, {
      base: false,
      result: $("#staticShowResult").checked,
      ops: $("#staticShowOps").checked,
    });
    state.renderers.static.setDisplayMode($("#staticViewMode").value);
    updateStaticErrorBadge();
    const hasMotion = Object.values(state.staticData.sap_displacements || {}).some(
      (values) => Math.hypot(Number(values[0]) || 0, Number(values[1]) || 0, Number(values[2]) || 0) > 0,
    ) || Object.values(state.staticData.ops_displacements || {}).some(
      (values) => Math.hypot(Number(values[0]) || 0, Number(values[1]) || 0, Number(values[2]) || 0) > 0,
    );
    $("#playStatic").disabled = !hasMotion;
    $("#playStatic").textContent = hasMotion ? "Play" : "No displacement";
    renderFigureGroups($("#staticFigures"), ["static"]);
  } catch (error) {
    $("#playStatic").disabled = true;
    $("#playStatic").textContent = "Unavailable";
    showToast(error.message);
  }
}

async function loadReport(area, artifactId) {
  const row = artifact(artifactId);
  const target = area === "conversion" ? $("#conversionReport") : $("#evaluationReport");
  if (!row) {
    target.innerHTML = '<p class="muted">This report was not produced by the run.</p>';
    return;
  }
  try {
    const response = await fetch(bundleFileUrl(row.rel));
    if (!response.ok) throw new Error("Could not read the selected report.");
    const text = await response.text();
    target.innerHTML = renderMarkdown(text, row.rel);
  } catch (error) {
    target.innerHTML = `<div class="notice error">${escapeHtml(error.message)}</div>`;
  }
}

function dirname(path) {
  const index = path.lastIndexOf("/");
  return index < 0 ? "" : path.slice(0, index);
}

function normalizeRelative(base, target) {
  if (/^(https?:|data:|mailto:)/.test(target)) return target;
  if (target.startsWith("/api/")) return target;
  const parts = `${base}/${target}`.split("/");
  const clean = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") clean.pop();
    else clean.push(part);
  }
  return clean.join("/");
}

function inlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}

function splitTableRow(line) {
  const cells = [];
  let current = "";
  let escaped = false;
  let inCode = false;
  for (const character of line.trim()) {
    if (escaped) {
      current += character === "|" ? "|" : `\\${character}`;
      escaped = false;
      continue;
    }
    if (character === "\\") {
      escaped = true;
      continue;
    }
    if (character === "`") {
      inCode = !inCode;
      current += character;
      continue;
    }
    if (character === "|" && !inCode) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += character;
  }
  if (escaped) current += "\\";
  cells.push(current.trim());
  if (cells[0] === "") cells.shift();
  if (cells[cells.length - 1] === "") cells.pop();
  return cells;
}

function renderMarkdown(text, reportRel) {
  const lines = String(text).replaceAll("\r\n", "\n").split("\n");
  const out = [];
  const base = dirname(reportRel);
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (line.startsWith("```")) {
      const code = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      out.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }
    if (/^\s*---+\s*$/.test(line)) {
      out.push("<hr>");
      index += 1;
      continue;
    }
    if (line.trim().startsWith("|") && lines[index + 1]?.includes("|")) {
      const header = splitTableRow(line);
      const separator = splitTableRow(lines[index + 1]);
      if (separator.every((cell) => /^:?-{3,}:?$/.test(cell.trim()))) {
        const rows = [];
        index += 2;
        while (index < lines.length && lines[index].trim().startsWith("|")) {
          const row = splitTableRow(lines[index]);
          while (row.length < header.length) row.push("");
          rows.push(row.slice(0, header.length));
          index += 1;
        }
        out.push(`<table><thead><tr>${header.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join("")}</tr></thead><tbody>${
          rows.map((row) => `<tr>${row.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join("")}</tr>`).join("")
        }</tbody></table>`);
        continue;
      }
    }
    const image = line.match(/^\s*!\[([^\]]*)\]\((.*)\)\s*$/);
    if (image) {
      const rel = normalizeRelative(base, image[2]);
      out.push(`<img src="${bundleFileUrl(rel)}" alt="${escapeHtml(image[1])}">`);
      index += 1;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      out.push(`<ul>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }
      out.push(`<ol>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ol>`);
      continue;
    }
    if (line.startsWith(">")) {
      const quote = [];
      while (index < lines.length && lines[index].startsWith(">")) {
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      out.push(`<blockquote>${inlineMarkdown(quote.join(" "))}</blockquote>`);
      continue;
    }
    const paragraph = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^(#{1,4})\s+/.test(lines[index]) &&
      !lines[index].startsWith("```") &&
      !/^\s*[-*]\s+/.test(lines[index]) &&
      !/^\s*\d+\.\s+/.test(lines[index]) &&
      !lines[index].trim().startsWith("|")
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    out.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
  }
  return out.join("\n");
}

function renderArtifacts() {
  const rows = state.manifest.artifacts || [];
  $("#artifactList").innerHTML = rows.length
    ? rows.map((row) => {
      const details = `<span><strong>${escapeHtml(row.label)}</strong><small>${escapeHtml(row.export_name)} · ${formatBytes(row.size)}</small></span>`;
      if (row.kind === "folder") {
        return `<div class="artifact-row folder">${details}<span class="muted">shown in figures</span></div>`;
      }
      return `<a class="artifact-row download" href="${bundleFileUrl(row.rel)}" target="_blank" rel="noreferrer">${details}<span class="muted">open ↗</span></a>`;
    }).join("")
    : '<p class="muted">No published artifacts were found.</p>';
  const exportStatus = $("#exportStatus");
  if (exportStatus) exportStatus.textContent = `${rows.length} published artifact${rows.length === 1 ? "" : "s"}.`;
}

async function exportSelected() {
  const ids = $$(".artifact-check:checked").map((node) => node.value);
  if (!ids.length) {
    showToast("Select at least one file.");
    return;
  }
  try {
    const payload = await api("/api/export", {
      method: "POST",
      body: JSON.stringify({ bundle: state.bundle, artifacts: ids }),
    });
    $("#exportStatus").textContent = `Exported ${payload.exported.length} item(s) to Exports.`;
    showToast("Export complete.");
  } catch (error) {
    showToast(error.message);
  }
}

class ModelRenderer {
  constructor(canvas, hoverNode) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.hoverNode = hoverNode;
    this.geometry = null;
    this.mode = "geometry";
    this.data = null;
    this.sources = { base: true, result: true, ops: true };
    this.yaw = -0.72;
    this.pitch = 0.5;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.panMode = false;
    this.referenceDisplacement = 0;
    this.amplitude = 1;
    this.currentShapeScale = 0;
    this.displayMode = "overlay";
    this.animating = false;
    this.animationStart = 0;
    this.animationTimer = null;
    this.drag = null;
    this.projectedNodes = [];
    this.resizeObserver = new ResizeObserver(() => this.draw());
    this.resizeObserver.observe(canvas);
    this.bindEvents();
  }

  bindEvents() {
    this.canvas.addEventListener("pointerdown", (event) => {
      this.drag = {
        x: event.clientX,
        y: event.clientY,
        yaw: this.yaw,
        pitch: this.pitch,
        panX: this.panX,
        panY: this.panY,
        pan: this.panMode || event.shiftKey || event.button === 1 || event.button === 2,
      };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener("pointermove", (event) => {
      if (this.drag) {
        const dx = event.clientX - this.drag.x;
        const dy = event.clientY - this.drag.y;
        if (this.drag.pan) {
          this.panX = this.drag.panX + dx;
          this.panY = this.drag.panY + dy;
        } else {
          this.yaw = this.drag.yaw + dx * 0.008;
          this.pitch = Math.max(-1.3, Math.min(1.3, this.drag.pitch + dy * 0.006));
        }
        this.draw();
      } else {
        this.updateHover(event);
      }
    });
    const release = () => { this.drag = null; };
    this.canvas.addEventListener("pointerup", release);
    this.canvas.addEventListener("pointercancel", release);
    this.canvas.addEventListener("pointerleave", () => {
      if (this.hoverNode) this.hoverNode.classList.add("hidden");
    });
    this.canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      this.zoom = Math.max(0.2, Math.min(8, this.zoom * Math.exp(-event.deltaY * 0.001)));
      this.draw();
    }, { passive: false });
    this.canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  setScene(geometry, mode, data, sources) {
    this.geometry = geometry;
    this.mode = mode;
    this.data = data;
    this.sources = { ...sources };
    this.draw();
  }

  setSources(sources) {
    this.sources = { ...sources };
    this.draw();
  }

  setDisplayMode(mode) {
    this.displayMode = ["difference", "overlay-difference"].includes(mode) ? mode : "overlay";
    this.draw();
  }

  setPanMode(enabled) {
    this.panMode = Boolean(enabled);
    this.canvas.style.cursor = this.panMode ? "grab" : "default";
    return this.panMode;
  }

  setReferenceDisplacement(value) {
    this.referenceDisplacement = Number(value) || 0;
    this.draw();
  }

  setAmplitude(amplitude) {
    this.amplitude = Number(amplitude);
    this.draw();
  }

  setAnimation(enabled) {
    this.animating = Boolean(enabled);
    this.animationStart = performance.now();
    if (this.animationTimer) {
      clearInterval(this.animationTimer);
      this.animationTimer = null;
    }
    if (this.animating) {
      this.draw(true);
      this.animationTimer = setInterval(() => this.draw(true), 50);
    } else {
      this.draw();
    }
    return this.animating;
  }

  reset() {
    this.yaw = -0.72;
    this.pitch = 0.5;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.draw();
  }

  nodeMap(source) {
    if (source === "base") return this.geometry?.base?.nodes || {};
    if (source === "result") return this.geometry?.result?.nodes || {};
    return this.geometry?.ops?.nodes || {};
  }

  displacementMap(source) {
    if (this.mode === "geometry" || !this.data) return {};
    if (source === "result") return this.data.sap || {};
    if (source === "ops") return this.data.ops || {};
    return {};
  }

  linesFor(source) {
    const lines = [];
    if (source === "ops") {
      for (const element of this.geometry?.ops?.elements || []) {
        const nodes = element.nodes || [];
        if (nodes.length === 2) lines.push([String(nodes[0]), String(nodes[1])]);
        else if (nodes.length > 2) {
          for (let index = 0; index < nodes.length; index += 1) {
            lines.push([String(nodes[index]), String(nodes[(index + 1) % nodes.length])]);
          }
        }
      }
    } else {
      const group = source === "base" ? this.geometry?.base : this.geometry?.result;
      for (const nodes of Object.values(group?.frames || {})) {
        if (nodes.length >= 2) lines.push([String(nodes[0]), String(nodes[1])]);
      }
      for (const nodes of Object.values(group?.areas || {})) {
        if (nodes.length > 2) {
          for (let index = 0; index < nodes.length; index += 1) {
            lines.push([String(nodes[index]), String(nodes[(index + 1) % nodes.length])]);
          }
        }
      }
    }
    return lines;
  }

  visibleSources() {
    return ["base", "result", "ops"].filter((source) => this.sources[source]);
  }

  span() {
    const points = [];
    for (const source of this.visibleSources()) points.push(...Object.values(this.nodeMap(source)));
    if (!points.length) return 1;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const point of points) {
      minX = Math.min(minX, point[0]); maxX = Math.max(maxX, point[0]);
      minY = Math.min(minY, point[1]); maxY = Math.max(maxY, point[1]);
      minZ = Math.min(minZ, point[2]); maxZ = Math.max(maxZ, point[2]);
    }
    return Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1e-9);
  }

  maxDisplacement() {
    if (this.mode === "geometry" || !this.data) return 0;
    let maximum = 0;
    for (const field of [this.data.sap || {}, this.data.ops || {}]) {
      for (const values of Object.values(field)) {
        const magnitude = Math.hypot(Number(values[0]) || 0, Number(values[1]) || 0, Number(values[2]) || 0);
        maximum = Math.max(maximum, magnitude);
      }
    }
    return maximum;
  }

  transformedPoint(source, key, animationFactor = 1, gain = 1) {
    const nodes = this.nodeMap(source);
    const base = nodes[key];
    if (!base) return null;
    const displacement = this.displacementMap(source)[key];
    if (!displacement) return base;
    const shapeScale = this.currentShapeScale * animationFactor * gain;
    return [
      base[0] + (Number(displacement[0]) || 0) * shapeScale,
      base[1] + (Number(displacement[1]) || 0) * shapeScale,
      base[2] + (Number(displacement[2]) || 0) * shapeScale,
    ];
  }

  draw(animatedFrame = false) {
    const canvas = this.canvas;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = this.context;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!this.geometry) return;

    const maximumDisplacement = this.maxDisplacement();
    const scaleReference = this.mode === "static" && this.referenceDisplacement > 0
      ? this.referenceDisplacement
      : maximumDisplacement;
    this.currentShapeScale = scaleReference
      ? (this.span() * 0.18 / scaleReference) * this.amplitude
      : 0;
    const animationFactor = animatedFrame
      ? 0.08 + 1.15 * (0.5 - 0.5 * Math.cos((performance.now() - this.animationStart) / 360))
      : 1;
    const points = [];
    for (const source of this.visibleSources()) {
      for (const key of Object.keys(this.nodeMap(source))) {
        const point = this.transformedPoint(source, key, animationFactor);
        if (point) points.push(point);
      }
    }
    if (!points.length) return;

    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const projected = points.map(([x, y, z]) => {
      const x1 = x * cy - y * sy;
      const y1 = x * sy + y * cy;
      return [x1, y1 * sp - z * cp];
    });
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of projected) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const worldWidth = Math.max(maxX - minX, 1e-9);
    const worldHeight = Math.max(maxY - minY, 1e-9);
    const scale = Math.min(width * 0.78 / worldWidth, height * 0.78 / worldHeight) * this.zoom;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    this.projectedNodes = [];

    const project = (point) => {
      const x1 = point[0] * cy - point[1] * sy;
      const y1 = point[0] * sy + point[1] * cy;
      const screenX = width / 2 + (x1 - centerX) * scale + this.panX;
      const screenY = height / 2 + (y1 * sp - point[2] * cp - centerY) * scale + this.panY;
      return [screenX, screenY];
    };

    const colors = { base: "#818b95", result: "#d47a2c", ops: "#0878b9" };
    const dashes = { base: [7, 4], result: [], ops: [3, 3] };
    const comparison = this.mode !== "geometry" && this.data;

    if (comparison) {
      const ghostSource = this.sources.result ? "result" : "ops";
      const ghostNodes = this.nodeMap(ghostSource);
      ctx.strokeStyle = "rgba(90,101,111,.42)";
      ctx.lineWidth = 1.0;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      for (const [a, b] of this.linesFor(ghostSource)) {
        if (!ghostNodes[a] || !ghostNodes[b]) continue;
        const p1 = project(ghostNodes[a]);
        const p2 = project(ghostNodes[b]);
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (!comparison || this.displayMode !== "difference") {
      for (const source of this.visibleSources()) {
        const nodes = this.nodeMap(source);
        ctx.strokeStyle = colors[source];
        ctx.globalAlpha = source === "result" ? 0.95 : 0.92;
        ctx.lineWidth = source === "result" ? 2.4 : source === "ops" ? 1.25 : 1.0;
        ctx.setLineDash(dashes[source] || []);
        const screenOffset = comparison && this.displayMode === "overlay" && source === "ops"
          ? [2.2, -2.2]
          : [0, 0];
        ctx.beginPath();
        for (const [a, b] of this.linesFor(source)) {
          const pa = this.transformedPoint(source, a, animationFactor);
          const pb = this.transformedPoint(source, b, animationFactor);
          if (!pa || !pb) continue;
          const p1 = project(pa);
          const p2 = project(pb);
          ctx.moveTo(p1[0] + screenOffset[0], p1[1] + screenOffset[1]);
          ctx.lineTo(p2[0] + screenOffset[0], p2[1] + screenOffset[1]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        if (comparison && this.displayMode === "overlay" && source === "result") {
          ctx.fillStyle = colors.result;
          for (const key of Object.keys(nodes)) {
            const point = this.transformedPoint(source, key, animationFactor);
            if (!point) continue;
            const [screenX, screenY] = project(point);
            ctx.beginPath();
            ctx.arc(screenX, screenY, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        for (const [key, coordinate] of Object.entries(nodes)) {
          const point = this.transformedPoint(source, key, animationFactor);
          if (!point) continue;
          const [screenX, screenY] = project(point);
          this.projectedNodes.push({ source, key, coordinate, screenX, screenY });
        }
      }
    }
    if (comparison && ["difference", "overlay-difference"].includes(this.displayMode)
        && this.sources.result && this.sources.ops) {
      const pairs = this.geometry.pairs || {};
      ctx.strokeStyle = "#b73c32";
      ctx.fillStyle = "#b73c32";
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = 0.82;
      const differenceGain = 2;
      const vectors = [];
      let largest = 0;
      for (const [label, tag] of Object.entries(pairs)) {
        const a = this.transformedPoint("result", label, animationFactor, differenceGain);
        const b = this.transformedPoint("ops", tag, animationFactor, differenceGain);
        if (!a || !b) continue;
        const p1 = project(a);
        const p2 = project(b);
        const length = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        largest = Math.max(largest, length);
        vectors.push({ label, tag, p1, p2, length });
      }
      ctx.beginPath();
      for (const vector of vectors) {
        ctx.moveTo(vector.p1[0], vector.p1[1]);
        ctx.lineTo(vector.p2[0], vector.p2[1]);
      }
      ctx.stroke();
      for (const vector of vectors) {
        const radius = 2 + 5 * (vector.length / Math.max(largest, 1e-9));
        ctx.beginPath();
        ctx.arc(vector.p2[0], vector.p2[1], radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    this.drawAxes(ctx, width, height);
  }

  drawAxes(ctx, width, height) {
    const origin = [48, height - 46];
    const axes = [
      { label: "X", dx: 30, dy: 0, color: "#b9473e" },
      { label: "Y", dx: -15, dy: 26, color: "#297851" },
      { label: "Z", dx: 0, dy: -32, color: "#3f6c9f" },
    ];
    ctx.lineWidth = 1.5;
    ctx.font = "10px sans-serif";
    for (const axis of axes) {
      ctx.strokeStyle = axis.color;
      ctx.beginPath();
      ctx.moveTo(origin[0], origin[1]);
      ctx.lineTo(origin[0] + axis.dx, origin[1] + axis.dy);
      ctx.stroke();
      ctx.fillStyle = axis.color;
      ctx.fillText(axis.label, origin[0] + axis.dx * 1.15, origin[1] + axis.dy * 1.15);
    }
  }

  updateHover(event) {
    if (!this.hoverNode || !this.projectedNodes.length) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let nearest = null;
    let distance = 10;
    for (const node of this.projectedNodes) {
      const current = Math.hypot(node.screenX - x, node.screenY - y);
      if (current < distance) {
        nearest = node;
        distance = current;
      }
    }
    if (!nearest) {
      this.hoverNode.classList.add("hidden");
      return;
    }
    this.hoverNode.innerHTML =
      `<strong>${escapeHtml(nearest.source)} · ${escapeHtml(nearest.key)}</strong><br>` +
      `X ${formatNumber(nearest.coordinate[0], 4)} · Y ${formatNumber(nearest.coordinate[1], 4)} · Z ${formatNumber(nearest.coordinate[2], 4)}`;
    this.hoverNode.style.left = `${x}px`;
    this.hoverNode.style.top = `${y}px`;
    this.hoverNode.classList.remove("hidden");
  }
}

function bindEvents() {
  $$(".choose-file").forEach((button) => button.addEventListener("click", () => chooseFile(button.dataset.kind)));
  $$(".path-input").forEach((input) => {
    input.addEventListener("input", scheduleInspection);
    input.addEventListener("change", scheduleInspection);
  });
  $$(".drop-card").forEach((card) => {
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("drag-over");
      const path = inspectDroppedPath(event);
      if (!path) {
        showToast("The browser did not expose this file path. Use Choose file or paste the path.");
        return;
      }
      $(`#${card.dataset.kind}Path`).value = path;
      scheduleInspection();
    });
  });
  $("#startButton").addEventListener("click", startConversion);
  $("#openResultButton").addEventListener("click", () => {
    if (state.job?.bundle) loadBundle(state.job.bundle);
  });
  $("#showOutputButton").addEventListener("click", () => {
    if (state.job?.bundle) openFolder(state.job.bundle);
  });
  $("#backToLauncher").addEventListener("click", () => {
    state.bundle = null;
    $("#bundleView").classList.add("hidden");
    $("#launcherView").classList.remove("hidden");
    window.history.replaceState(null, "", "/");
    setGlobalStatus("Ready", "neutral");
  });
  $$("#mainNav button").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));

  $("#showBase").addEventListener("change", updateGeometrySources);
  $("#showResult").addEventListener("change", updateGeometrySources);
  $("#showOps").addEventListener("change", updateGeometrySources);
  $("#geometryReset").addEventListener("click", () => state.renderers.geometry?.reset());
  $("#geometryPanMode").addEventListener("click", () => togglePanMode("geometry", $("#geometryPanMode")));
  $("#modeSelect").addEventListener("change", loadModalView);
  $("#manualPairing").addEventListener("change", () => {
    const manual = $("#manualPairing").checked;
    $("#manualPairingControls").classList.toggle("hidden", !manual);
    $("#modeSelect").disabled = manual;
    $("#autoPairingLabel").textContent = manual
      ? "Choose any SAP2000 / OpenSees mode pair"
      : "Default: best available pairing by MAC";
    if (manual) {
      const current = (state.overview.modal || []).find((row) => row.slug === $("#modeSelect").value);
      if (current) {
        $("#sapManualMode").value = String(current.sap_mode);
        $("#opsManualMode").value = String(current.ops_mode);
      }
      loadManualModalPair();
    } else {
      loadModalView();
    }
  });
  $("#applyManualPair").addEventListener("click", loadManualModalPair);
  $("#caseSelect").addEventListener("change", loadStaticView);
  $("#modalShowResult").addEventListener("change", () => updateModalSources());
  $("#modalShowOps").addEventListener("change", () => updateModalSources());
  $("#staticShowResult").addEventListener("change", () => updateStaticSources());
  $("#staticShowOps").addEventListener("change", () => updateStaticSources());
  $("#modalViewMode").addEventListener("change", () => {
    state.renderers.modal?.setDisplayMode($("#modalViewMode").value);
  });
  $("#staticViewMode").addEventListener("change", () => {
    state.renderers.static?.setDisplayMode($("#staticViewMode").value);
    updateStaticErrorBadge();
  });
  $("#modalScale").addEventListener("input", (event) => {
    $("#modalScaleValue").textContent = `${Number(event.target.value).toFixed(1)}×`;
    state.renderers.modal?.setAmplitude(event.target.value);
  });
  $("#staticScale").addEventListener("input", (event) => {
    $("#staticScaleValue").textContent = `${Number(event.target.value).toFixed(1)}×`;
    state.renderers.static?.setAmplitude(event.target.value);
  });
  $("#playMode").addEventListener("click", () => toggleAnimation("modal", $("#playMode")));
  $("#playStatic").addEventListener("click", () => toggleAnimation("static", $("#playStatic")));
  $("#resetMode").addEventListener("click", () => state.renderers.modal?.reset());
  $("#resetStatic").addEventListener("click", () => state.renderers.static?.reset());
  $("#modalPanMode").addEventListener("click", () => togglePanMode("modal", $("#modalPanMode")));
  $("#staticPanMode").addEventListener("click", () => togglePanMode("static", $("#staticPanMode")));

  $("#conversionSelect").addEventListener("change", () => loadReport("conversion", $("#conversionSelect").value));
  $("#evaluationSelect").addEventListener("change", () => loadReport("evaluation", $("#evaluationSelect").value));
  $("#selectAllExports")?.addEventListener("change", (event) => {
    $$(".artifact-check").forEach((node) => { node.checked = event.target.checked; });
  });
  $("#exportSelected")?.addEventListener("click", exportSelected);
  $("#openExports")?.addEventListener("click", () => openFolder(`${state.bundle}/Exports`));
  $("#staticCaseTable").addEventListener("click", (event) => {
    const row = event.target.closest("[data-case-slug]");
    if (!row) return;
    $("#caseSelect").value = row.dataset.caseSlug;
    loadStaticView();
  });
  $("#figureFilters").addEventListener("click", (event) => {
    const button = event.target.closest(".figure-filter");
    if (!button) return;
    state.figureFilter = button.dataset.category;
    renderFigureBrowser();
  });
}

function updateGeometrySources() {
  state.renderers.geometry?.setSources({
    base: $("#showBase").checked,
    result: $("#showResult").checked,
    ops: $("#showOps").checked,
  });
}

function updateModalSources() {
  state.renderers.modal?.setSources({
    base: false,
    result: $("#modalShowResult").checked,
    ops: $("#modalShowOps").checked,
  });
}

function updateStaticSources() {
  state.renderers.static?.setSources({
    base: false,
    result: $("#staticShowResult").checked,
    ops: $("#staticShowOps").checked,
  });
}

function toggleAnimation(kind, button) {
  const renderer = state.renderers[kind];
  if (!renderer) {
    showToast("The 3D result data has not finished loading.");
    return;
  }
  const enabled = renderer.setAnimation(!renderer.animating);
  button.textContent = enabled ? "Pause" : "Play";
}

function togglePanMode(kind, button) {
  const renderer = state.renderers[kind];
  if (!renderer) {
    showToast("The 3D view has not finished loading.");
    return;
  }
  const enabled = renderer.setPanMode(!renderer.panMode);
  button.textContent = `Pan mode: ${enabled ? "on" : "off"}`;
  button.classList.toggle("active-control", enabled);
}

async function openFolder(path) {
  try {
    await api("/api/open-folder", { method: "POST", body: JSON.stringify({ path }) });
  } catch (error) {
    showToast(error.message);
  }
}

async function init() {
  bindEvents();
  try {
    await loadBundle("published");
  } catch (_) {
    setGlobalStatus("Result could not open", "error");
  }
}

document.addEventListener("DOMContentLoaded", init);
