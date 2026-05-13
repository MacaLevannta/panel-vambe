// ── State ──────────────────────────────────────────────────
const homeState = {
  pipelines:        [],
  availableAgents:  [],
  selectedPipeline: null,
  selectedChannels: ["whatsapp"],
  selectedAgents:   [],        // vacío = todos
  startDate:        null,
  endDate:          null,
};

const CHANNELS = [
  { value: "whatsapp",     label: "WhatsApp" },
  { value: "instagram",    label: "Instagram" },
  { value: "webchat",      label: "Webchat" },
  { value: "web-whatsapp", label: "Web-WhatsApp" },
  { value: "messenger",    label: "Messenger" },
  { value: "sms",          label: "SMS" },
  { value: "playground",   label: "Playground" },
];

// ── renderHome ─────────────────────────────────────────────
function renderHome() {
  const content = document.getElementById("content");

  const channelsHtml = CHANNELS.map(ch => `
    <label class="ms-option">
      <input type="checkbox" value="${ch.value}"
        ${homeState.selectedChannels.includes(ch.value) ? "checked" : ""}
        onchange="onMSChange('ms-channels')">
      <span>${ch.label}</span>
    </label>`).join("");

  content.innerHTML = `
    <div class="home-filters" id="home-filters">

      <div class="filter-group">
        <label class="filter-label">Pipeline</label>
        <select id="filter-pipeline" class="filter-select">
          <option value="">Cargando...</option>
        </select>
      </div>

      <div class="filter-group">
        <label class="filter-label">Canales</label>
        <div class="ms-wrap" id="ms-channels">
          <button class="ms-trigger" type="button" onclick="toggleMS('ms-channels',event)">
            <span id="ms-channels-label">WhatsApp</span>
            <span class="ms-arrow">▼</span>
          </button>
          <div class="ms-dropdown" id="ms-channels-drop">
            <label class="ms-option ms-all">
              <input type="checkbox" id="ms-channels-all" onchange="toggleMSAll('ms-channels',event)">
              <span><strong>Todos</strong></span>
            </label>
            <div class="ms-divider"></div>
            ${channelsHtml}
          </div>
        </div>
      </div>

      <div class="filter-group">
        <label class="filter-label">Ejecutivos</label>
        <div class="ms-wrap" id="ms-agents">
          <button class="ms-trigger" type="button" onclick="toggleMS('ms-agents',event)">
            <span id="ms-agents-label">Todos</span>
            <span class="ms-arrow">▼</span>
          </button>
          <div class="ms-dropdown" id="ms-agents-drop">
            <p class="ms-loading">Cargando agentes...</p>
          </div>
        </div>
      </div>

      <div class="filter-group">
        <label class="filter-label">Desde</label>
        <input type="date" id="filter-start" class="filter-input" />
      </div>
      <div class="filter-group">
        <label class="filter-label">Hasta</label>
        <input type="date" id="filter-end" class="filter-input" />
      </div>

      <button class="apply-filters-btn" onclick="applyHomeFilters()">↻ Aplicar</button>
    </div>

    <div class="home-section-header">
      <span class="home-section-icon">◉</span>
      <span class="home-section-title">Conversaciones IA vs Humano</span>
    </div>
    <div class="metrics-grid" id="grid-ia-humano"></div>

    <div class="home-section-header">
      <span class="home-section-icon">◈</span>
      <span class="home-section-title">Tiempos de Respuesta y Cierre</span>
    </div>
    <div class="metrics-grid" id="grid-tiempos"></div>

    <div class="home-section-header">
      <span class="home-section-icon">◎</span>
      <span class="home-section-title">Pipeline Health</span>
    </div>
    <div class="metrics-grid" id="grid-pipeline-kpi"></div>
    <div class="chart-card">
      <p class="chart-card-title">Distribución de Conversaciones Abiertas por Pipeline</p>
      <div id="pipeline-dist-chart"><p class="loading-text">Cargando...</p></div>
    </div>

    <div class="home-section-header">
      <span class="home-section-icon">◧</span>
      <span class="home-section-title">KEY Metrics</span>
    </div>
    <div class="metrics-grid" id="grid-key"></div>
    <div class="chart-card">
      <p class="chart-card-title">Embudo — Etapas en los últimos 30 días</p>
      <div id="funnel-chart"><p class="loading-text">Cargando...</p></div>
    </div>

    <div class="home-section-header">
      <span class="home-section-icon">◉</span>
      <span class="home-section-title">Tiempo de Respuesta por Ejecutivo</span>
    </div>
    <div id="executives-table"><p class="loading-text">Cargando ejecutivos...</p></div>

    <div class="home-section-header" style="margin-top:0.5rem">
      <span class="home-section-icon">◎</span>
      <span class="home-section-title">Log de API</span>
    </div>
    <div class="api-log">
      <div class="api-log-header">
        <span>Llamadas recientes</span>
        <button id="refresh-btn" onclick="refreshHomeAll()">↻ Actualizar todo</button>
      </div>
      <ul id="log-list"></ul>
    </div>
  `;

  // Cerrar dropdowns al hacer click fuera
  document.addEventListener("click", closeAllMS);

  initHome();
}

// ── Init ───────────────────────────────────────────────────
async function initHome() {
  setDefaultDates();
  await Promise.all([loadPipelines(), loadAgentsFilter()]);
  updateMSLabel("ms-channels", CHANNELS);
  await loadAllHomeMetrics();
}

function setDefaultDates() {
  const today = new Date();
  const ago30 = new Date(today);
  ago30.setDate(today.getDate() - 30);
  homeState.endDate   = today.toISOString().split("T")[0];
  homeState.startDate = ago30.toISOString().split("T")[0];
  const s = document.getElementById("filter-start");
  const e = document.getElementById("filter-end");
  if (s) s.value = homeState.startDate;
  if (e) e.value = homeState.endDate;
}

async function loadPipelines() {
  try {
    const data = await vambeAPI.get("/api/public/pipeline");
    homeState.pipelines = Array.isArray(data) ? data
      : Array.isArray(data?.data)      ? data.data
      : Array.isArray(data?.pipelines) ? data.pipelines : [];
  } catch { homeState.pipelines = []; }

  const sel = document.getElementById("filter-pipeline");
  if (!sel) return;
  if (!homeState.pipelines.length) {
    sel.innerHTML = '<option value="">Sin pipelines</option>';
    return;
  }
  sel.innerHTML = homeState.pipelines.map(p => {
    const id = p.id ?? p._id ?? "";
    return `<option value="${id}">${p.name ?? p.title ?? "Pipeline"}</option>`;
  }).join("");
  homeState.selectedPipeline = homeState.pipelines[0]?.id ?? homeState.pipelines[0]?._id ?? null;
}

async function loadAgentsFilter() {
  try {
    const data = await vambeAPI.get("/api/public/team-members/all");
    console.log("[team-members/all] raw response:", JSON.stringify(data));
    // Intentar todas las estructuras posibles de respuesta
    const members =
      Array.isArray(data)              ? data :
      Array.isArray(data?.data)        ? data.data :
      Array.isArray(data?.members)     ? data.members :
      Array.isArray(data?.teamMembers) ? data.teamMembers :
      Array.isArray(data?.users)       ? data.users :
      data?.data?.items && Array.isArray(data.data.items) ? data.data.items : [];

    homeState.availableAgents = members.map(m => ({
      agent_id:   String(m.id ?? m.agent_id ?? m.agentId ?? m.userId ?? m.user_id ?? ""),
      agent_name: m.name ?? m.fullName ?? m.full_name ?? m.agent_name ?? m.agentName
                  ?? (m.firstName ? `${m.firstName} ${m.lastName ?? ""}`.trim() : null)
                  ?? m.email ?? "Agente",
    })).filter(m => m.agent_id);
  } catch { homeState.availableAgents = []; }

  // Si team-members no devolvió nada, caer a agent-distribution
  if (!homeState.availableAgents.length) {
    try {
      const dist = await vambeAPI.get("/api/analytics/team/snapshot/agent-distribution",
        { hideUnassigned: "false" });
      const agents = dist?.agentDistribution ?? (Array.isArray(dist) ? dist : []);
      homeState.availableAgents = agents.map(ag => ({
        agent_id:   String(ag.agent_id ?? ag.agentId ?? ag.id ?? ""),
        agent_name: ag.agent_name ?? ag.agentName ?? ag.name ?? "Agente",
      })).filter(m => m.agent_id);
    } catch {}
  }

  const drop = document.getElementById("ms-agents-drop");
  if (!drop) return;

  if (!homeState.availableAgents.length) {
    drop.innerHTML = '<p class="ms-loading">Sin agentes disponibles</p>';
    return;
  }

  const agentOpts = homeState.availableAgents.map(ag => ({
    value: ag.agent_id,
    label: ag.agent_name,
  }));

  drop.innerHTML = `
    <label class="ms-option ms-all">
      <input type="checkbox" id="ms-agents-all" checked onchange="toggleMSAll('ms-agents',event)">
      <span><strong>Todos</strong></span>
    </label>
    <div class="ms-divider"></div>
    ${agentOpts.map(ag => `
      <label class="ms-option">
        <input type="checkbox" value="${ag.value}" onchange="onMSChange('ms-agents')">
        <span>${ag.label}</span>
      </label>`).join("")}
  `;
  updateMSLabel("ms-agents", agentOpts);
}

// ── Multi-select helpers ────────────────────────────────────
function toggleMS(id, event) {
  if (event) event.stopPropagation();
  const drop = document.getElementById(`${id}-drop`);
  const isOpen = drop.classList.contains("open");
  closeAllMS();
  if (!isOpen) drop.classList.add("open");
}

function closeAllMS() {
  document.querySelectorAll(".ms-dropdown").forEach(d => d.classList.remove("open"));
}

function toggleMSAll(id, event) {
  event.stopPropagation();
  const drop  = document.getElementById(`${id}-drop`);
  const state = event.target.checked;
  drop.querySelectorAll("input[type=checkbox]:not(#" + id + "-all)")
    .forEach(cb => cb.checked = state);
  updateMSLabel(id, id === "ms-channels" ? CHANNELS
    : homeState.availableAgents.map(ag => ({
        value: ag.agent_id ?? ag.agentId ?? ag.id ?? "",
        label: ag.agent_name ?? ag.agentName ?? ag.name ?? "Agente",
      })));
}

function onMSChange(id) {
  const allOpts = id === "ms-channels" ? CHANNELS
    : homeState.availableAgents.map(ag => ({
        value: ag.agent_id ?? ag.agentId ?? ag.id ?? "",
        label: ag.agent_name ?? ag.agentName ?? ag.name ?? "Agente",
      }));
  const drop    = document.getElementById(`${id}-drop`);
  const allCb   = document.getElementById(`${id}-all`);
  const checked = drop.querySelectorAll("input[type=checkbox]:not(#" + id + "-all):checked");
  const total   = drop.querySelectorAll("input[type=checkbox]:not(#" + id + "-all)");
  if (allCb) allCb.checked = checked.length === total.length;
  updateMSLabel(id, allOpts);
}

function updateMSLabel(id, options) {
  const drop    = document.getElementById(`${id}-drop`);
  const labelEl = document.getElementById(`${id}-label`);
  if (!drop || !labelEl) return;

  const checked = Array.from(
    drop.querySelectorAll("input[type=checkbox]:not(#" + id + "-all):checked")
  ).map(i => i.value);

  if (!checked.length || checked.length === options.length) {
    labelEl.textContent = "Todos";
  } else if (checked.length === 1) {
    labelEl.textContent = options.find(o => o.value === checked[0])?.label ?? checked[0];
  } else {
    labelEl.textContent = `${checked.length} seleccionados`;
  }
}

function getMSValues(id, allOptions) {
  const drop = document.getElementById(`${id}-drop`);
  if (!drop) return allOptions.map(o => o.value);
  const checked = Array.from(
    drop.querySelectorAll("input[type=checkbox]:not(#" + id + "-all):checked")
  ).map(i => i.value);
  return checked.length ? checked : allOptions.map(o => o.value);
}

// ── Apply filters ───────────────────────────────────────────
function applyHomeFilters() {
  const pl = document.getElementById("filter-pipeline");
  const sd = document.getElementById("filter-start");
  const ed = document.getElementById("filter-end");
  if (pl) homeState.selectedPipeline = pl.value || null;
  if (sd) homeState.startDate = sd.value;
  if (ed) homeState.endDate   = ed.value;

  homeState.selectedChannels = getMSValues("ms-channels", CHANNELS);

  const agentOpts = homeState.availableAgents.map(ag => ({
    value: ag.agent_id ?? ag.agentId ?? ag.id ?? "",
    label: ag.agent_name ?? ag.agentName ?? ag.name ?? "Agente",
  }));
  const allAgentValues = getMSValues("ms-agents", agentOpts);
  homeState.selectedAgents = allAgentValues.length === agentOpts.length ? [] : allAgentValues;

  loadAllHomeMetrics();
}

async function refreshHomeAll() {
  const btn = document.getElementById("refresh-btn");
  if (btn) btn.disabled = true;
  setDefaultDates();          // actualiza "Hasta" a hoy y "Desde" a hoy-30d
  await checkConnection();
  await loadAllHomeMetrics();
  if (btn) btn.disabled = false;
}

async function loadAllHomeMetrics() {
  await Promise.all([
    loadIAvsHumano(),
    loadTiempos(),
    loadPipelineHealth(),
    loadKeyMetrics(),
    loadExecutivesTable(),
  ]);
}

// ── Param helpers ───────────────────────────────────────────
function baseAnalyticsParams() {
  const p = { hideUnassigned: "false" };
  if (homeState.selectedPipeline) p.pipelineId = homeState.selectedPipeline;
  if (homeState.startDate)        p.startDate  = homeState.startDate;
  if (homeState.endDate)          p.endDate    = homeState.endDate;
  homeState.selectedAgents.forEach((id, i) => { p[`agentIds[${i}]`] = id; });
  return p;
}

// ── Sección 1: IA vs Humano ────────────────────────────────
async function loadIAvsHumano() {
  const channels = homeState.selectedChannels;
  if (!homeState.selectedPipeline || !channels.length) {
    document.getElementById("grid-ia-humano").innerHTML =
      `<p class="no-data-text">Selecciona un pipeline para ver los datos de IA vs Humano.</p>`;
    return;
  }
  setGridSkeleton("grid-ia-humano", 5);

  const statuses = ["ai-attended", "ai-away", "attended", "unattended"];
  const counts   = { "ai-attended": 0, "ai-away": 0, attended: 0, unattended: 0 };

  // Una llamada por (canal × status) — resultados se suman
  const calls = channels.flatMap(channel =>
    statuses.map(status => ({
      status,
      promise: vambeAPI.get("/api/public/analytics/contacts/by-status", {
        page: "1", channel, pipelineId: homeState.selectedPipeline, status,
      }),
    }))
  );

  const results = await Promise.allSettled(calls.map(c => c.promise));
  results.forEach((r, i) => {
    const s = calls[i].status;
    if (r.status === "fulfilled") {
      const v = r.value;
      counts[s] += typeof v?.total  === "number" ? v.total
                 : typeof v?.count  === "number" ? v.count
                 : Array.isArray(v?.data)        ? v.data.length
                 : Array.isArray(v)              ? v.length : 0;
    }
  });

  const total   = statuses.reduce((a, s) => a + (counts[s] ?? 0), 0);
  const aiTotal = (counts["ai-attended"] ?? 0) + (counts["ai-away"] ?? 0);
  const pctIA   = total > 0 ? Math.round((aiTotal / total) * 100) : null;

  const chLabel = channels.length === CHANNELS.length ? "todos los canales"
                : channels.length === 1 ? CHANNELS.find(c => c.value === channels[0])?.label
                : `${channels.length} canales`;

  const grid = document.getElementById("grid-ia-humano");
  if (!grid) return;
  grid.innerHTML = [
    kpiCard("% por IA", pctIA !== null ? `${pctIA}%` : "—",
      `Del total en ${chLabel}`, "var(--brand-light)",
      pctIA !== null ? `${fmt(total)} totales` : ""),
    kpiCard("Cierra la IA",    fmt(counts["ai-attended"]),
      "Conversaciones cerradas solo por IA", "var(--green)"),
    kpiCard("IA → Humano",     fmt(counts["ai-away"]),
      "Transferidas de IA a ejecutivo humano", "var(--yellow)"),
    kpiCard("Cierra el Humano",fmt(counts["attended"]),
      "Conversaciones cerradas por ejecutivo humano"),
    kpiCard("Sin atender",     fmt(counts["unattended"]),
      "Sin ningún tipo de atención", "var(--red)"),
  ].join("");
}

// ── Sección 2: Tiempos ─────────────────────────────────────
async function loadTiempos() {
  setGridSkeleton("grid-tiempos", 4);
  const params = baseAnalyticsParams();

  let avgFirst = null, stats = null, agentDist = null;
  try {
    [avgFirst, stats, agentDist] = await Promise.all([
      vambeAPI.get("/api/analytics/team/snapshot/average-first-response-time", params),
      vambeAPI.get("/api/analytics/team/snapshot/response-time-statistics",    params),
      vambeAPI.get("/api/analytics/team/snapshot/agent-distribution",          params),
    ]);
  } catch {}

  const avgIA   = avgFirst?.averageFirstResponseTime ?? null;
  const agents  = agentDist?.agentDistribution ?? (Array.isArray(agentDist) ? agentDist : []);
  const humanMs = agents.length
    ? agents.reduce((a, ag) => a + (ag.averageWaitingTime ?? 0), 0) / agents.length
    : null;
  const median  = stats?.medianWaitingTime ?? null;
  const p90     = stats?.p90WaitingTime    ?? null;

  const grid = document.getElementById("grid-tiempos");
  if (!grid) return;
  grid.innerHTML = [
    kpiCard("Tiempo Prom. IA",     avgIA   !== null ? fmtMs(avgIA)   : "—",
      "Primera respuesta promedio de la IA", "var(--brand-light)"),
    kpiCard("Tiempo Prom. Humano", humanMs !== null ? fmtMs(humanMs) : "—",
      "Tiempo promedio de espera con ejecutivo humano"),
    kpiCard("Mediana de Espera",   median  !== null ? fmtMs(median)  : "—",
      "50% de conversaciones respondidas en menos de este tiempo"),
    kpiCard("P90 de Espera",       p90     !== null ? fmtMs(p90)     : "—",
      "90% de conversaciones respondidas en menos de este tiempo", "var(--yellow)"),
  ].join("");
}

// ── Sección 3: Pipeline Health ─────────────────────────────
async function loadPipelineHealth() {
  setGridSkeleton("grid-pipeline-kpi", 2);
  document.getElementById("pipeline-dist-chart").innerHTML = `<p class="loading-text">Cargando...</p>`;
  const params = baseAnalyticsParams();

  let unanswered = null, pipelineDist = null;
  try {
    [unanswered, pipelineDist] = await Promise.all([
      vambeAPI.get("/api/analytics/team/snapshot/unanswered-conversations", params),
      vambeAPI.get("/api/analytics/team/snapshot/pipeline-distribution",    params),
    ]);
  } catch {}

  const stuck   = unanswered?.totalUnansweredConversations ?? unanswered?.count ?? null;
  const distArr = pipelineDist?.pipelineDistribution ?? (Array.isArray(pipelineDist) ? pipelineDist : []);
  const totalOpen = distArr.reduce((a, p) => a + (p.count ?? 0), 0);

  const grid = document.getElementById("grid-pipeline-kpi");
  if (grid) {
    grid.innerHTML = [
      kpiCard("Pegadas en Pipeline", stuck !== null ? fmt(stuck) : "—",
        "Conversaciones sin respuesta actualmente", "var(--red)"),
      kpiCard("Conv. Abiertas", distArr.length ? fmt(totalOpen) : "—",
        "Total de conversaciones activas en pipelines"),
    ].join("");
  }

  renderBarChart("pipeline-dist-chart", distArr.map(p => ({
    label: p.pipeline_name ?? p.name ?? "Pipeline",
    value: p.count ?? 0,
  })));
}

// ── Sección 4: KEY Metrics ─────────────────────────────────
async function loadKeyMetrics() {
  setGridSkeleton("grid-key", 2);
  document.getElementById("funnel-chart").innerHTML = `<p class="loading-text">Cargando embudo...</p>`;

  let contacts30 = null, pipelines = null;
  try {
    [contacts30, pipelines] = await Promise.all([
      vambeAPI.get("/api/public/contacts", { days: "30" }),
      vambeAPI.get("/api/public/pipeline"),
    ]);
  } catch {}

  const total30 = contacts30?.total ?? contacts30?.count
    ?? (Array.isArray(contacts30?.data) ? contacts30.data.length
    :   Array.isArray(contacts30)       ? contacts30.length : null);

  const pipelineList = Array.isArray(pipelines) ? pipelines
    : Array.isArray(pipelines?.data)            ? pipelines.data
    : Array.isArray(pipelines?.pipelines)       ? pipelines.pipelines : [];

  const activePipeline = homeState.selectedPipeline
    ? pipelineList.find(p => String(p.id ?? p._id) === String(homeState.selectedPipeline))
    : pipelineList[0];

  const stages = activePipeline?.stages ?? activePipeline?.stagesData ?? [];

  let stageCounts = [];
  if (stages.length > 0 && homeState.selectedPipeline) {
    const calls = stages.map(st =>
      vambeAPI.get("/api/public/contacts", {
        days:        "30",
        pipeline_id: homeState.selectedPipeline,
        stage_id:    st.id ?? st._id ?? "",
      }).then(r => ({
        name:  st.name ?? st.title ?? "Etapa",
        count: r?.total ?? r?.count ?? (Array.isArray(r?.data) ? r.data.length
               : Array.isArray(r) ? r.length : 0),
      })).catch(() => ({ name: st.name ?? st.title ?? "Etapa", count: 0 }))
    );
    stageCounts = await Promise.all(calls);
  }

  const descalStage = stages.find(s =>
    /descalif|no cal|perdid|lost|disquali|rechaz/i.test(s.name ?? s.title ?? "")
  );
  const descalCount = descalStage
    ? stageCounts.find(s => s.name === (descalStage.name ?? descalStage.title))?.count ?? null
    : null;

  const grid = document.getElementById("grid-key");
  if (grid) {
    grid.innerHTML = [
      kpiCard("Registros Totales (30d)", total30 !== null ? fmt(total30) : "—",
        "Contactos con actividad en los últimos 30 días", "var(--brand-light)"),
      kpiCard("Descalificaciones", descalCount !== null ? fmt(descalCount) : "—",
        "Contactos en etapa de descalificación del pipeline", "var(--red)"),
    ].join("");
  }

  if (stageCounts.length > 0) {
    renderBarChart("funnel-chart", stageCounts.map(s => ({ label: s.name, value: s.count })),
      { gradient: true });
  } else {
    document.getElementById("funnel-chart").innerHTML =
      `<p class="no-data-text">Selecciona un pipeline con etapas definidas para ver el embudo.</p>`;
  }
}

// ── Sección 5: Por Ejecutivo ────────────────────────────────
async function loadExecutivesTable() {
  const container = document.getElementById("executives-table");
  if (!container) return;
  container.innerHTML = `<p class="loading-text">Cargando ejecutivos...</p>`;

  const params = baseAnalyticsParams();
  let agentDist = null;
  try {
    agentDist = await vambeAPI.get("/api/analytics/team/snapshot/agent-distribution", params);
  } catch {}

  const distList = agentDist?.agentDistribution ?? (Array.isArray(agentDist) ? agentDist : []);

  // Construir mapa de métricas por ID desde agent-distribution
  const distMap = {};
  distList.forEach(ag => {
    const id = String(ag.agent_id ?? ag.agentId ?? ag.id ?? "");
    if (id) distMap[id] = ag;
  });

  // Base: todos los miembros cargados en el filtro (team-members); si vacío, usar distList
  const allMembers = homeState.availableAgents.length
    ? homeState.availableAgents
    : distList.map(ag => ({
        agent_id:   String(ag.agent_id ?? ag.agentId ?? ag.id ?? ""),
        agent_name: ag.agent_name ?? ag.agentName ?? ag.name ?? "Agente",
      }));

  // Aplicar filtro de ejecutivos seleccionados
  let agents = homeState.selectedAgents.length > 0
    ? allMembers.filter(m => homeState.selectedAgents.map(String).includes(String(m.agent_id)))
    : allMembers;

  // Enriquecer con métricas de agent-distribution
  agents = agents.map(m => ({
    agent_id:           m.agent_id,
    agent_name:         m.agent_name,
    count:              distMap[m.agent_id]?.count ?? 0,
    averageWaitingTime: distMap[m.agent_id]?.averageWaitingTime ?? null,
  }));

  if (!agents.length) {
    container.innerHTML = `<p class="no-data-text">Sin datos de ejecutivos para los filtros seleccionados.</p>`;
    return;
  }

  // T. primera respuesta individual (máx 10)
  const agentTimes = {};
  try {
    const calls = agents.slice(0, 10).map(ag => {
      const id = ag.agent_id;
      if (!id) return Promise.resolve(null);
      return vambeAPI.get("/api/analytics/team/snapshot/average-first-response-time", {
        ...params, "agentIds[0]": id,
      }).then(r => ({ id, time: r?.averageFirstResponseTime ?? null }))
        .catch(() => ({ id, time: null }));
    });
    (await Promise.all(calls)).forEach(r => { if (r?.id) agentTimes[r.id] = r.time; });
  } catch {}

  const maxCount = Math.max(...agents.map(a => a.count ?? 0), 1);

  container.innerHTML = `
    <div class="exec-table-wrap">
      <table class="exec-table">
        <thead>
          <tr>
            <th>Ejecutivo</th>
            <th>Conv. Abiertas</th>
            <th>Carga relativa</th>
            <th>T. Espera Promedio</th>
            <th>T. 1ª Respuesta</th>
          </tr>
        </thead>
        <tbody>
          ${agents.map(ag => {
            const id     = ag.agent_id;
            const name   = ag.agent_name;
            const count  = ag.count ?? 0;
            const waitMs = ag.averageWaitingTime ?? null;
            const first  = agentTimes[id] ?? null;
            const pct    = Math.round((count / maxCount) * 100);
            return `<tr>
              <td class="exec-name">${name}</td>
              <td class="exec-count">${fmt(count)}</td>
              <td class="exec-bar-cell">
                <div class="exec-bar-wrap">
                  <div class="exec-bar" style="width:${pct}%"></div>
                </div>
              </td>
              <td>${waitMs !== null ? fmtMs(waitMs) : "—"}</td>
              <td>${first  !== null ? fmtMs(first)  : "—"}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>`;
}

// ── Bar chart ──────────────────────────────────────────────
function renderBarChart(containerId, items, opts = {}) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!items?.length) { el.innerHTML = `<p class="no-data-text">Sin datos.</p>`; return; }
  const max    = Math.max(...items.map(i => i.value), 1);
  const colors = opts.gradient
    ? items.map((_, i) => `hsl(${260 - (i / items.length) * 80},70%,${55 + (i / items.length) * 20}%)`)
    : items.map(() => "var(--brand)");
  el.innerHTML = items.map((item, i) => `
    <div class="bar-row">
      <span class="bar-label" title="${item.label}">${item.label}</span>
      <div class="bar-wrap">
        <div class="bar-fill" style="width:${Math.round((item.value/max)*100)}%;background:${colors[i]}"></div>
      </div>
      <span class="bar-value">${fmt(item.value)}</span>
    </div>`).join("");
}

// ── UI helpers ─────────────────────────────────────────────
function kpiCard(label, value, description, valueColor = "var(--text)", badge = "") {
  return `
    <div class="metric-card">
      <span class="metric-label">${label}</span>
      <span class="metric-value" style="color:${valueColor}">${value}</span>
      ${description ? `<span class="metric-description">${description}</span>` : ""}
      ${badge       ? `<span class="metric-badge">${badge}</span>` : ""}
    </div>`;
}

function setGridSkeleton(gridId, n) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = Array(n).fill(0).map(() => `
    <div class="metric-card skeleton">
      <span class="sk-block" style="width:100px;height:.7rem;margin-bottom:.6rem"></span>
      <span class="sk-block" style="width:70px;height:1.8rem;margin-bottom:.4rem"></span>
      <span class="sk-block" style="width:130px;height:.6rem"></span>
    </div>`).join("");
}

function fmt(n) {
  if (n === null || n === undefined) return "—";
  return Number(n).toLocaleString("es-CL");
}

// Todos los tiempos de la API vienen en milisegundos
function fmtMs(ms) {
  if (ms === null || ms === undefined || isNaN(ms)) return "—";
  const sec = Math.round(Number(ms) / 1000);
  if (sec < 60)   return `${sec}s`;
  if (sec < 3600) { const m = Math.floor(sec/60), s = sec%60; return s ? `${m}m ${s}s` : `${m}m`; }
  const h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60);
  return m ? `${h}h ${m}m` : `${h}h`;
}
