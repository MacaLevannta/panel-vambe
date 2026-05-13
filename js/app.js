// ── State ─────────────────────────────────────────────────
let currentSection = "home";

// ── Sidebar ───────────────────────────────────────────────
function buildSidebar() {
  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = SECTIONS.map(s => `
    <div
      class="nav-item${s.id === currentSection ? " active" : ""}${s.deprecated ? " deprecated" : ""}"
      data-id="${s.id}"
      onclick="navigate('${s.id}')"
    >
      <span class="nav-icon">${navIcon(s.id)}</span>
      <span>${s.title}</span>
      ${s.deprecated ? '<span class="nav-badge">Deprecated</span>' : ""}
    </div>
  `).join("");
}

function navIcon(id) {
  const icons = {
    home:               "◈",
    analytics:          "◉",
    "assistant-documents": "◧",
    campaigns:          "◈",
    channels:           "◎",
    contact:            "◉",
    pipelines:          "◈",
    tasks:              "◉",
    templates:          "◧",
    "team-members":     "◉",
    webhooks:           "◎",
    "public-events":    "◈",
    "event-metrics":    "◉",
    booking:            "◧",
    products:           "◈",
    orders:             "◉",
    tags:               "◎",
    "ticket-feedback":  "◈",
    search:             "◉",
    "text-classifier":  "◧",
    "whatsapp-contact": "◎",
  };
  return icons[id] || "◈";
}

// ── Navigation ────────────────────────────────────────────
function navigate(sectionId) {
  currentSection = sectionId;
  // Update active state
  document.querySelectorAll(".nav-item").forEach(el => {
    el.classList.toggle("active", el.dataset.id === sectionId);
  });
  const section = SECTIONS.find(s => s.id === sectionId);
  if (!section) return;
  if (section.home) {
    renderHome();
  } else {
    renderSection(section);
  }
}

// ── Home — delegado a home.js ──────────────────────────────
// renderHome(), applyHomeFilters(), refreshHomeAll() → js/home.js

function logCall(method, path, ok) {
  const list = document.getElementById("log-list");
  if (!list) return;
  const li = document.createElement("li");
  li.className = ok ? "ok" : "err";
  const now = new Date().toLocaleTimeString("es-CL");
  li.innerHTML = `
    <span class="time">${now}</span>
    <span class="method">${ok ? "200 OK" : "ERROR"}</span>
    <span class="path">${method} ${path}</span>
  `;
  list.prepend(li);
  while (list.children.length > 50) list.lastChild.remove();
}

// ── Section pages ─────────────────────────────────────────
function renderSection(section) {
  const content = document.getElementById("content");
  const endpointCount = section.endpoints ? section.endpoints.length : 0;
  content.innerHTML = `
    <div class="section-header">
      <h1>${section.title}</h1>
      ${section.description ? `<p>${section.description}</p>` : ""}
      <span class="endpoints-count">${endpointCount} endpoint${endpointCount !== 1 ? "s" : ""} GET</span>
      ${section.deprecated ? '<span class="deprecated-badge">Deprecated</span>' : ""}
    </div>
    <div class="endpoints-list">
      ${(section.endpoints || []).map(ep => renderEndpointCard(ep)).join("")}
    </div>
  `;
}

function renderEndpointCard(ep) {
  const hasParams = ep.params && ep.params.length > 0;
  return `
    <div class="endpoint-card" id="card-${ep.id}">
      <div class="endpoint-card-header" onclick="toggleCard('${ep.id}')">
        <span class="method-badge get">GET</span>
        <code class="endpoint-path">${ep.path}</code>
        <span class="expand-icon" id="expand-${ep.id}">▼</span>
      </div>
      <div class="endpoint-body" id="body-${ep.id}" style="display:none">
        <h3 class="endpoint-title">${ep.title}</h3>
        <p class="endpoint-description">${ep.description}</p>
        ${hasParams ? renderParamForm(ep) : ""}
        <div class="execute-row">
          <button class="execute-btn" id="exec-${ep.id}" onclick="executeEndpoint('${ep.id}')">
            Ejecutar
          </button>
        </div>
        <div class="response-area" id="response-${ep.id}"></div>
      </div>
    </div>
  `;
}

function renderParamForm(ep) {
  const rows = ep.params.map(p => {
    const requiredMark = p.required ? '<span class="param-required">*</span>' : "";
    let input = "";
    if (p.type === "select") {
      const opts = (p.options || []).map(o => `<option value="${o}">${o}</option>`).join("");
      input = `<select class="param-select" id="param-${ep.id}-${p.name}">
        <option value="">— seleccionar —</option>
        ${opts}
      </select>`;
    } else if (p.type === "checkbox") {
      input = `<label class="param-checkbox-label">
        <input type="checkbox" id="param-${ep.id}-${p.name}" class="param-checkbox" />
        <span>Activar</span>
      </label>`;
    } else if (p.type === "date") {
      input = `<input type="date" class="param-input" id="param-${ep.id}-${p.name}" />`;
    } else {
      input = `<input
        type="${p.type === "number" ? "number" : "text"}"
        class="param-input"
        id="param-${ep.id}-${p.name}"
        placeholder="${p.placeholder || ""}"
      />`;
    }
    return `
      <div class="param-row">
        <div class="param-label-group">
          <span class="param-name">${p.name}${requiredMark}</span>
          <span class="param-desc">${p.description}</span>
        </div>
        ${input}
      </div>
    `;
  }).join("");

  return `
    <div class="params-section">
      <p class="params-title">Parámetros</p>
      ${rows}
    </div>
  `;
}

// ── Toggle card ───────────────────────────────────────────
function toggleCard(epId) {
  const body   = document.getElementById(`body-${epId}`);
  const icon   = document.getElementById(`expand-${epId}`);
  const isOpen = body.style.display !== "none";
  body.style.display = isOpen ? "none" : "block";
  icon.textContent   = isOpen ? "▼" : "▲";
  icon.style.color   = isOpen ? "" : "var(--brand-light)";
}

// ── Execute endpoint ──────────────────────────────────────
async function executeEndpoint(epId) {
  const btn = document.getElementById(`exec-${epId}`);
  const responseArea = document.getElementById(`response-${epId}`);

  // Find endpoint definition
  let ep = null;
  for (const section of SECTIONS) {
    if (section.endpoints) {
      ep = section.endpoints.find(e => e.id === epId);
      if (ep) break;
    }
  }
  if (!ep) return;

  // Collect params
  const queryParams = {};
  let pathOverride = ep.path;
  let valid = true;

  for (const p of (ep.params || [])) {
    const el = document.getElementById(`param-${epId}-${p.name}`);
    if (!el) continue;
    let value = p.type === "checkbox" ? (el.checked ? "true" : null) : el.value.trim();
    if (p.required && !value) {
      el.classList.add("param-error");
      valid = false;
      continue;
    }
    el.classList.remove("param-error");
    if (value) {
      if (p.isPathParam) {
        pathOverride = pathOverride.replace(`:${p.name}`, value);
      } else {
        queryParams[p.name] = value;
      }
    }
  }

  if (!valid) {
    responseArea.style.display = "block";
    responseArea.innerHTML = `<div class="response-header">
      <span class="response-status err">Error</span>
      <span style="color:var(--text-muted);font-size:0.8rem">Completa los campos requeridos (*)</span>
    </div>`;
    return;
  }

  // Show loading
  btn.disabled = true;
  btn.textContent = "Ejecutando...";
  responseArea.style.display = "block";
  responseArea.innerHTML = `<div class="response-loading">Cargando...</div>`;

  try {
    const data = await vambeAPI.get(pathOverride, queryParams);
    logCall("GET", pathOverride, true);
    responseArea.innerHTML = `
      <div class="response-header">
        <span class="response-status ok">200 OK</span>
        <span class="response-time">${new Date().toLocaleTimeString("es-CL")}</span>
      </div>
      <pre class="response-body">${formatJSON(data)}</pre>
    `;
  } catch (err) {
    logCall("GET", pathOverride, false);
    responseArea.innerHTML = `
      <div class="response-header">
        <span class="response-status err">Error</span>
        <span class="response-time">${new Date().toLocaleTimeString("es-CL")}</span>
      </div>
      <pre class="response-body response-err">${escapeHtml(err.message)}</pre>
    `;
  } finally {
    btn.disabled = false;
    btn.textContent = "Ejecutar";
  }
}

// ── JSON formatter ────────────────────────────────────────
function formatJSON(data) {
  let str;
  try {
    str = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  } catch {
    str = String(data);
  }
  return escapeHtml(str)
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, match => {
      if (/:$/.test(match)) return `<span class="json-key">${match}</span>`;
      return `<span class="json-string">${match}</span>`;
    })
    .replace(/\b(true|false)\b/g, '<span class="json-bool">$1</span>')
    .replace(/\bnull\b/g,          '<span class="json-null">null</span>')
    .replace(/\b(-?\d+\.?\d*)\b/g, '<span class="json-number">$1</span>');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ── Connection check ──────────────────────────────────────
async function checkConnection() {
  const badge = document.getElementById("connection-badge");
  const text  = document.getElementById("connection-text");
  badge.className = "checking";
  text.textContent = "Verificando conexión...";
  try {
    await vambeAPI.ping();
    badge.className = "connected";
    text.textContent = "API conectada";
    if (currentSection === "home") logCall("GET", "/health/ping", true);
  } catch (err) {
    badge.className = "error";
    text.textContent = "Sin conexión";
    if (currentSection === "home") logCall("GET", "/health/ping", false);
  }
}

// ── Init ──────────────────────────────────────────────────
buildSidebar();
navigate("home");
checkConnection();
