/* ═══════════════════════════════════════════════════════════
   SENTINEL — app.js
   Integraciones: USGS (sismos), OpenSky (vuelos), RSS (noticias)
═══════════════════════════════════════════════════════════ */

// ── MAPA BASE ────────────────────────────────────────────
const map = L.map('map', {
  center: [20, 10],
  zoom: 2,
  zoomControl: false,
  attributionControl: true
});

const basemaps = {
  dark: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap © CARTO',
    subdomains: 'abcd', maxZoom: 19
  }),
  satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: '© Esri', maxZoom: 19
  }),
  terrain: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenTopoMap', maxZoom: 17
  })
};

basemaps.dark.addTo(map);

// ── DATOS ESTÁTICOS DE CONFLICTOS ────────────────────────
const conflictsData = [
  // ── CONFLICTOS ACTIVOS (rojo) ──────────────────────────
  { lat: 49.0, lon: 36.2,  title: 'Frente Este — Ucrania',          type: 'conflict', severity: 'critical', detail: 'Operaciones activas en Kharkiv Oblast. Artillería pesada y movimientos de blindados. 12+ eventos/24h.', region: 'Europa del Este' },
  { lat: 31.5, lon: 34.8,  title: 'Gaza — Conflicto activo',        type: 'conflict', severity: 'critical', detail: 'Operaciones militares en curso. Crisis humanitaria grave. Más de 30.000 bajas.', region: 'Oriente Medio' },
  { lat: 15.5, lon: 32.5,  title: 'Sudán — Guerra Civil RSF vs SAF',type: 'conflict', severity: 'critical', detail: 'Combates RSF vs SAF en Darfur y Jartum. Mayor crisis humanitaria del mundo 2024.', region: 'África del Norte' },
  { lat: 15.2, lon: 44.0,  title: 'Yemen — Ataques Hutíes',         type: 'conflict', severity: 'critical', detail: 'Hutíes atacan buques en Mar Rojo y Golfo de Adén. >70 ataques desde oct 2023.', region: 'Oriente Medio' },
  { lat: 6.5,  lon: 21.0,  title: 'RCA — Insurgencia activa',       type: 'conflict', severity: 'high',     detail: 'Combates entre FACA/Wagner y grupos armados en todo el territorio.', region: 'África Central' },
  { lat: 1.5,  lon: 32.0,  title: 'Uganda/RDCongo — M23',           type: 'conflict', severity: 'high',     detail: 'Ofensiva del M23 respaldada por Ruanda. Toma de Goma. Crisis regional.', region: 'África Oriental' },

  // ── ZONAS CALIENTES (naranja) ──────────────────────────
  { lat: 26.5, lon: 56.3,  title: 'Estrecho de Ormuz — Tensión Irán',type: 'hotspot', severity: 'critical', detail: 'Irán incauta buques. 21M barriles/día en tránsito. Riesgo de bloqueo si escala conflicto regional.', region: 'Oriente Medio' },
  { lat: 12.6, lon: 43.5,  title: 'Bab el-Mandeb — Bloqueo Hutí',  type: 'hotspot',  severity: 'critical', detail: 'Paso estratégico entre Mar Rojo y Golfo de Adén. Desvíos masivos de rutas marítimas.', region: 'Oriente Medio' },
  { lat: 30.0, lon: 32.5,  title: 'Canal de Suez — Impacto tráfico',type: 'hotspot',  severity: 'high',     detail: 'Caída del 40% en tránsito por ataques hutíes. Fletes +180%. Desvíos por El Cabo.', region: 'África del Norte' },
  { lat: 5.5,  lon: 43.0,  title: 'Somalia — Al-Shabaab',           type: 'hotspot',  severity: 'high',     detail: 'Ataques insurgentes en sur del país. Control territorial en zonas rurales.', region: 'África Oriental' },
  { lat: 13.5, lon: 2.1,   title: 'Sahel — Franja Inestable',       type: 'hotspot',  severity: 'high',     detail: 'Actividad yihadista en Níger/Mali/Burkina. Golpes de Estado recientes. Salida de tropas OTAN.', region: 'África Occidental' },
  { lat: 35.7, lon: 51.4,  title: 'Irán — Programa Nuclear',        type: 'hotspot',  severity: 'high',     detail: 'Enriquecimiento al 60%. A semanas de material para bomba. Diplomacia bloqueada.', region: 'Oriente Medio' },
  { lat: 22.5, lon: 114.0, title: 'Mar del Sur de China',           type: 'hotspot',  severity: 'high',     detail: 'Incidentes navales China-Filipinas en Scarborough Shoal. Cañones de agua y maniobras de acoso.', region: 'Asia-Pacífico' },
  { lat: 25.0, lon: 121.5, title: 'Estrecho de Taiwán',             type: 'hotspot',  severity: 'high',     detail: 'Ejercicios militares chinos PLAAN. 80+ aviones y 10 buques de guerra en 72h.', region: 'Asia-Pacífico' },
  { lat: 34.5, lon: 69.2,  title: 'Afganistán — Talibán',           type: 'hotspot',  severity: 'medium',   detail: 'Crisis humanitaria. Represión de mujeres. Refugio de grupos terroristas.', region: 'Asia Central' },
  { lat: 40.1, lon: 47.5,  title: 'Armenia-Azerbaiyán — Nagorno',   type: 'hotspot',  severity: 'medium',   detail: 'Post-conflicto. Tensiones en fronteras. Armenios expulsados de Karabaj.', region: 'Cáucaso' },
  { lat: 7.0,  lon: 81.0,  title: 'Myanmar — Junta Militar',        type: 'hotspot',  severity: 'medium',   detail: 'Guerra civil tras golpe 2021. Resistencia armada avanza. 2M desplazados.', region: 'Asia Sudeste' },
  { lat: 12.0, lon: 15.0,  title: 'Chad — Tensión fronteriza',      type: 'hotspot',  severity: 'medium',   detail: 'Incidentes en frontera con Sudán. Refugiados. Actividad paramilitar.', region: 'África Central' },
  { lat: 37.5, lon: 127.0, title: 'Corea del Norte — Misiles',      type: 'hotspot',  severity: 'high',     detail: 'Lanzamientos ICBM continuos. Envío de tropas a Rusia. Pruebas de ojivas múltiples.', region: 'Asia-Pacífico' },
  { lat: 53.9, lon: 27.6,  title: 'Bielorrusia — Régimen Lukashenko',type: 'hotspot', severity: 'medium',   detail: 'Plataforma rusa en Europa. Fronteras con Polonia/Bálticos tensas. Migrantes como arma.', region: 'Europa del Este' },
];

const basesData = [
  { lat: 36.8, lon: 10.2,  title: 'Base OTAN — Nápoles',          type: 'base', detail: 'Cuartel General Naval OTAN' },
  { lat: 38.9, lon: -77.0, title: 'Pentágono — EE.UU.',           type: 'base', detail: 'Sede del Departamento de Defensa' },
  { lat: 51.5, lon: -0.1,  title: 'PJHQ — Londres',               type: 'base', detail: 'Cuartel General Conjunto del Reino Unido' },
  { lat: 55.7, lon: 37.6,  title: 'Ministerio de Defensa — Moscú',type: 'base', detail: 'Sede de las Fuerzas Armadas Rusas' },
  { lat: 39.9, lon: 116.4, title: 'CMC — Pekín',                  type: 'base', detail: 'Comisión Militar Central de China' },
  { lat: 26.1, lon: 50.5,  title: 'CENTCOM — Bahréin',            type: 'base', detail: 'Mando Central de EE.UU. en Medio Oriente' },
  { lat: 1.3,  lon: 103.8, title: 'Changi — Base Naval',          type: 'base', detail: 'Principal base naval de Singapur' },
  { lat: -12.4,lon: 130.8, title: 'RAAF Base Darwin',             type: 'base', detail: 'Base aérea australiana en el norte' },
];

const nuclearData = [
  { lat: 48.4, lon: 34.8,  title: 'Ucrania — Central Zaporiyia',  type: 'nuclear', detail: 'Mayor planta nuclear de Europa, bajo control ruso' },
  { lat: 55.7, lon: 37.6,  title: 'Rusia — Novovoronezh',         type: 'nuclear', detail: 'Complejo nuclear civil ruso' },
  { lat: 39.9, lon: 116.4, title: 'China — Qinshan',              type: 'nuclear', detail: 'Primera planta nuclear china' },
  { lat: 35.7, lon: 51.4,  title: 'Irán — Natanz',                type: 'nuclear', detail: 'Centro de enriquecimiento de uranio' },
  { lat: 30.0, lon: 73.0,  title: 'Pakistán — Chashma',           type: 'nuclear', detail: 'Complejo nuclear civil paquistaní' },
  { lat: 37.5, lon: 127.0, title: 'Corea del Norte — Yongbyon',   type: 'nuclear', detail: 'Principal reactor nuclear de Corea del Norte' },
  { lat: 31.0, lon: 35.0,  title: 'Israel — Dimona (estimado)',   type: 'nuclear', detail: 'Sitio nuclear no declarado de Israel' },
  { lat: 48.8, lon: 2.3,   title: 'Francia — Civaux',             type: 'nuclear', detail: 'Central nuclear civil francesa' },
];

// ── DATOS: SANCIONES ─────────────────────────────────────
const sanctionsData = [
  { lat: 35.7, lon: 51.4,  title: 'Irán — Sanciones EE.UU./UE',      type: 'sanction', detail: 'Sanciones por programa nuclear y apoyo al terrorismo. OFAC, UE y ONU.' },
  { lat: 55.7, lon: 37.6,  title: 'Rusia — Sanciones por Ucrania',    type: 'sanction', detail: '+14.000 sanciones desde feb 2022. Mayor régimen sancionador de la historia.' },
  { lat: 37.5, lon: 127.0, title: 'Corea del Norte — Sanciones ONU',  type: 'sanction', detail: 'Sanciones por programa nuclear/misiles. Embargo de armas, petroleo y carbón.' },
  { lat: 15.2, lon: 44.0,  title: 'Yemen (Hutíes) — SDN OFAC',        type: 'sanction', detail: 'Designados como organización terrorista. Sanciones por ataques en Mar Rojo.' },
  { lat: 55.0, lon: 28.0,  title: 'Bielorrusia — Sanciones UE/EE.UU.',type: 'sanction', detail: 'Sanciones por represión política post-elecciones 2020. Sector energético.' },
  { lat: 25.0, lon: 45.0,  title: 'Arabia Saudí — RRHH (parciales)', type: 'sanction', detail: 'Sanciones individuales por caso Khashoggi. No sanciones de Estado.' },
  { lat: 20.0, lon: -12.0, title: 'Mali — Sanciones CEDEAO/UE',       type: 'sanction', detail: 'Sanciones por golpe militar 2021. Junta Goïta en el poder.' },
  { lat: 3.8,  lon: 11.5,  title: 'Camerún — Restricciones parciales',type: 'sanction', detail: 'Restricciones por conflicto anglófono. Violaciones DDHH.' },
  { lat: 10.0, lon: -84.0, title: 'Cuba — Embargo EE.UU.',             type: 'sanction', detail: 'Embargo total desde 1962. Lista Estado Patrocinador Terrorismo.' },
  { lat: 10.5, lon: -66.9, title: 'Venezuela — Sanciones EE.UU./UE',  type: 'sanction', detail: 'Sanciones al gobierno Maduro. Sector petrolífero y funcionarios.' },
  { lat: 15.5, lon: 32.5,  title: 'Sudán — Sanciones ONU/EE.UU.',     type: 'sanction', detail: 'Sanciones por guerra civil y crímenes en Darfur. Congelación activos.' },
  { lat: 34.5, lon: 69.2,  title: 'Afganistán (Talibán) — Sanciones', type: 'sanction', detail: 'Lista negra ONU. Prohibición viajes, congelación activos líderes talibanes.' },
];

// ── DATOS: FRONTERAS DISPUTADAS ───────────────────────────
const bordersData = [
  { lat: 22.5, lon: 114.0, title: 'Mar del Sur de China',              type: 'border', detail: 'China reclama ~80% del área. Disputado por Vietnam, Filipinas, Malasia, Brunéi, Taiwán.' },
  { lat: 25.0, lon: 121.5, title: 'Taiwán — Status quo disputado',     type: 'border', detail: 'China considera Taiwán provincia rebelde. EE.UU. mantiene ambigüedad estratégica.' },
  { lat: 35.5, lon: 33.0,  title: 'Chipre del Norte — Línea Verde',    type: 'border', detail: 'División desde 1974. Turquía ocupa ~37% del norte. No reconocida internacionalmente.' },
  { lat: 42.0, lon: 43.5,  title: 'Osetia del Sur / Abjasia — Georgia',type: 'border', detail: 'Reconocidas por Rusia como independientes. Resto del mundo las considera parte de Georgia.' },
  { lat: 48.0, lon: 37.5,  title: 'Donbás — Línea de contacto',        type: 'border', detail: 'Territorio ucraniano bajo control ruso desde 2022. Anexión no reconocida por Occidente.' },
  { lat: 24.2, lon: 56.0,  title: 'Islas Abu Musa — EAU/Irán',         type: 'border', detail: 'Irán ocupa islas reclamadas por EAU desde 1971. Tensión persistente.' },
  { lat: 36.2, lon: 36.5,  title: 'Norte de Siria — Zonas de Control',  type: 'border', detail: 'Zona multiactor: Turquía, Curdos (SDF), SAA y grupos yihadistas. Sin delimitación.' },
  { lat: 31.5, lon: 34.8,  title: 'Cisjordania — Colonias israelíes',  type: 'border', detail: '+700.000 colonos israelíes en Cisjordania. ONU considera ocupación ilegal.' },
  { lat: -17.0,lon: 13.0,  title: 'Sahara Occidental — Disputa',       type: 'border', detail: 'Marruecos controla ~80%. Frente Polisario apoyado por Argelia reclama independencia.' },
  { lat: 27.5, lon: 89.5,  title: 'Aksai Chin / Arunachal — China/India',type:'border',detail: 'Frontera no delimitada de 3.488km. Enfrentamientos letales en 2020 (valle de Galwan).' },
];

// ── DATOS: INESTABILIDAD (CÍRCULOS DE CALOR) ─────────────
const instabilityMapData = [
  { lat: 15.5, lon: 32.5,  title: 'Sudán',           score: 106, radius: 400000 },
  { lat: 5.5,  lon: 43.0,  title: 'Somalia',          score: 112, radius: 450000 },
  { lat: 15.2, lon: 44.0,  title: 'Yemen',            score: 108, radius: 380000 },
  { lat: 6.5,  lon: 21.0,  title: 'RCA',              score: 103, radius: 350000 },
  { lat: 34.5, lon: 69.2,  title: 'Afganistán',       score: 98,  radius: 420000 },
  { lat: 13.5, lon: 2.1,   title: 'Sahel (Níger/Mali)',score:95,  radius: 600000 },
  { lat: 18.5, lon: -72.3, title: 'Haití',            score: 91,  radius: 250000 },
  { lat: 7.0,  lon: 81.0,  title: 'Myanmar',          score: 74,  radius: 350000 },
  { lat: 1.5,  lon: 32.0,  title: 'RD Congo',         score: 100, radius: 500000 },
  { lat: 10.5, lon: -66.9, title: 'Venezuela',        score: 79,  radius: 350000 },
];

// ── DATOS: AERÓDROMOS MILITARES ───────────────────────────
const airfieldsData = [
  { lat: 36.8, lon: 10.2,  title: 'NAS Sigonella — OTAN',          type: 'base', detail: 'Base aérea naval OTAN en Sicilia, Italia.' },
  { lat: 39.8, lon: 20.9,  title: 'Andravida — Grecia OTAN',       type: 'base', detail: 'Base aérea griega con uso OTAN.' },
  { lat: 26.1, lon: 50.5,  title: 'Al Udeid — EE.UU. Qatar',       type: 'base', detail: 'Mayor base aérea de EE.UU. en Oriente Medio. +10.000 efectivos.' },
  { lat: 23.0, lon: 57.6,  title: 'Thumrait — Omán',               type: 'base', detail: 'Base aérea omaní con acceso a EE.UU. y Reino Unido.' },
  { lat: 36.5, lon: 36.2,  title: 'Incirlik — Turquía OTAN',       type: 'base', detail: 'Base OTAN en Turquía. Alberga ~50 bombas nucleares B61 de EE.UU.' },
  { lat: 55.6, lon: 37.3,  title: 'Kubinka — Rusia',               type: 'base', detail: 'Base aérea rusa, hogar de los Caballeros Rusos acrobáticos.' },
  { lat: 39.9, lon: 116.4, title: 'Nanyuan — China PLAAF',         type: 'base', detail: 'Base aérea del EPL cerca de Pekín.' },
  { lat: -31.8,lon: 115.8, title: 'RAAF Pearce — Australia',       type: 'base', detail: 'Principal base aérea australiana en el Pacífico.' },
];

// ── DATOS: BUQUES / TRÁFICO MARÍTIMO ─────────────────────
const vesselsData = [
  { lat: 26.5, lon: 56.3,  title: 'Flota IRGC — Ormuz',        type: 'vessel', detail: 'Lanchas rápidas y destructores iraníes en el Estrecho de Ormuz.' },
  { lat: 12.6, lon: 43.5,  title: 'Patrullas Hutíes — Bab el-Mandeb', type:'vessel',detail:'Lanchas armadas hutíes en Bab el-Mandeb. Amenaza a buques comerciales.' },
  { lat: 22.5, lon: 114.0, title: 'Flota PLAN — Mar del Sur de China',type:'vessel',detail:'Portaviones Shandong y escolta en el Mar del Sur de China.' },
  { lat: 25.0, lon: 121.5, title: 'PLAN — Ejercicios Taiwán',    type: 'vessel', detail: 'Destructores y fragatas del Ejército Popular de Liberación.' },
  { lat: 69.0, lon: 33.0,  title: 'Flota Norte — Rusia',         type: 'vessel', detail: 'Flota del Norte rusa. Submarinos SSBN en patrulla.' },
  { lat: 36.8, lon: 10.2,  title: 'Grupo Naval OTAN — Mediterráneo', type:'vessel',detail:'Standing NATO Maritime Group 2 en patrulla activa.' },
  { lat: 15.0, lon: 42.0,  title: 'CTF-153 — Mar Rojo',          type: 'vessel', detail: 'Coalición Naval EE.UU. contra ataques hutíes. Operación Guardián de la Prosperidad.' },
];

// ── DATOS: PUERTOS ESTRATÉGICOS ───────────────────────────
const portsData = [
  { lat: 22.3, lon: 114.2, title: 'Hong Kong — Hub Asia',         type: 'port', detail: '8° puerto del mundo. 20M TEUs/año. Tensión política con China.' },
  { lat: 1.3,  lon: 103.8, title: 'Singapur — Nodo Global',       type: 'port', detail: '2° puerto más transitado del mundo. 37M TEUs/año.' },
  { lat: 30.0, lon: 32.5,  title: 'Port Said — Entrada Suez',     type: 'port', detail: 'Puerto de entrada al Canal de Suez. Nodo estratégico África-Asia.' },
  { lat: 26.5, lon: 56.3,  title: 'Bandar Abbas — Irán',          type: 'port', detail: 'Principal puerto iraní. Controla entrada al Golfo Pérsico.' },
  { lat: 11.6, lon: 43.1,  title: 'Yibuti — Hub Estratégico',     type: 'port', detail: 'Bases militares de EE.UU., Francia, China, Japón. Entrada al Mar Rojo.' },
  { lat: 25.3, lon: 55.3,  title: 'Jebel Ali — EAU',              type: 'port', detail: '9° puerto mundial. Hub de reexportación para toda la región.' },
  { lat: 29.9, lon: -90.1, title: 'Nueva Orleans — EE.UU.',       type: 'port', detail: 'Mayor complejo portuario de EE.UU. por tonelaje. Salida del Mississippi.' },
];

// ── DATOS: FLUJOS ENERGÉTICOS ─────────────────────────────
const energyData = [
  { lat: 26.5, lon: 56.3,  title: 'Ormuz — 21M barriles/día',     type: 'energy', detail: '21% del petróleo mundial. Si se bloquea: crisis energética global inmediata.' },
  { lat: 12.6, lon: 43.5,  title: 'Bab el-Mandeb — 6M barr/día',  type: 'energy', detail: '6M barriles/día y 8% del LNG mundial. Actualmente bajo amenaza hutí.' },
  { lat: 57.0, lon: 10.5,  title: 'Gasoducto Nord Stream — Saboteado',type:'energy',detail:'Explosionado en sep 2022. Pérdida de 55Bcm/año de gas ruso a Europa.' },
  { lat: 50.5, lon: 30.5,  title: 'Gaseoducto Ucrania — Interrumpido',type:'energy',detail:'Tránsito de gas ruso por Ucrania reducido 90%. Dependencia europea rota.' },
  { lat: 60.0, lon: 5.0,   title: 'Noruega — Alternativa Europea', type: 'energy', detail: 'Noruega provee 30% del gas de Europa Occidental como alternativa a Rusia.' },
  { lat: 36.0, lon: 14.0,  title: 'MedGaz — Argelino-España',      type: 'energy', detail: 'Gasoducto Argelia-España bajo el Mediterráneo. 8Bcm/año.' },
];

// ── GRUPOS DE CAPAS ──────────────────────────────────────
const layers = {};

const layerState = {
  conflicts:     true,
  hotspots:      true,
  bases:         false,
  nuclear:       false,
  earthquakes:   false,
  flights:       false,
  sanctions:     false,
  borders:       false,
  instability:   false,
  airfields:     false,
  vessels:       false,
  ports:         false,
  energy:        false,
  nato:          false,
  csto:          false,
  sco:           false,
  aukus:         false,
  icbm:          false,
  'naval-power': false,
  airpower:      false,
  suez:          false,
  hormuz:        false,
  malacca:       false,
  bab:           false,
  'panama-c':    false,
};

// ── CREACIÓN DE MARCADORES ───────────────────────────────
function createMarker(item) {
  const el = document.createElement('div');
  el.className = `marker-${item.type}`;
  const icon = L.divIcon({ html: el, className: '', iconSize: [12, 12], iconAnchor: [6, 6] });

  const marker = L.marker([item.lat, item.lon], { icon })
    .on('click', () => openDetailPanel(item));

  const popupContent = `
    <div class="popup-title">${item.title}</div>
    <div class="popup-meta">${item.detail || ''}</div>
    <button class="popup-btn" onclick="openDetailPanelById('${item.title}')">Ver detalle →</button>
  `;
  marker.bindPopup(popupContent, { closeButton: false, autoPan: false });
  marker.on('mouseover', function() { this.openPopup(); });
  marker.on('mouseout', function() { this.closePopup(); });
  return marker;
}

function buildLayer(items) {
  const group = L.layerGroup();
  items.forEach(item => createMarker(item).addTo(group));
  return group;
}

// ── FUNCIÓN: MARCADOR CON COLOR PERSONALIZADO ─────────────
function createColorMarker(item, color, shape='circle', size=10) {
  const el = document.createElement('div');
  el.style.cssText = `
    width:${size}px; height:${size}px;
    background:${color};
    border:2px solid ${color}44;
    border-radius:${shape==='circle'?'50%':'3px'};
    box-shadow:0 0 6px ${color}88;
    cursor:pointer;
  `;
  const icon = L.divIcon({ html: el, className:'', iconSize:[size,size], iconAnchor:[size/2,size/2] });
  const m = L.marker([item.lat, item.lon], { icon });
  m.bindPopup(`
    <div class="popup-title">${item.title}</div>
    <div class="popup-meta">${item.detail||''}</div>
  `, { closeButton: false, autoPan: false });
  m.on('mouseover', function(){ this.openPopup(); });
  m.on('mouseout',  function(){ this.closePopup(); });
  m.on('click', () => openDetailPanel(item));
  return m;
}

function buildColorLayer(items, color, shape='circle', size=10) {
  const g = L.layerGroup();
  items.forEach(d => createColorMarker(d, color, shape, size).addTo(g));
  return g;
}

layers.conflicts   = buildLayer(conflictsData.filter(d => d.type === 'conflict'));
layers.hotspots    = buildLayer(conflictsData.filter(d => d.type === 'hotspot'));
layers.bases       = buildLayer(basesData);
layers.nuclear     = buildLayer(nuclearData);
layers.earthquakes = L.layerGroup();
layers.flights     = L.layerGroup();

// Capas geopolíticas
layers.sanctions   = buildColorLayer(sanctionsData,  '#ffd60a', 'square', 11);
layers.borders     = buildColorLayer(bordersData,     '#00d4ff', 'circle', 9);

// Inestabilidad — círculos proporcionales al score
layers.instability = L.layerGroup();
instabilityMapData.forEach(d => {
  const alpha = 0.12 + (d.score / 120) * 0.2;
  L.circle([d.lat, d.lon], {
    radius: d.radius,
    color: '#bf5af2', weight: 1,
    fillColor: '#bf5af2', fillOpacity: alpha
  })
  .bindPopup(`<div class="popup-title">⚠ ${d.title}</div><div class="popup-meta">Índice Inestabilidad: <strong style="color:#bf5af2">${d.score}</strong>/120</div>`, { closeButton: false })
  .on('mouseover', function(){ this.openPopup(); })
  .on('mouseout',  function(){ this.closePopup(); })
  .addTo(layers.instability);
});

// Capas militares adicionales
layers.airfields   = buildColorLayer(airfieldsData,  '#30d158', 'square', 9);
layers.exercises   = L.layerGroup(); // se pobla dinámicamente

// Capas marítimas
layers.vessels     = buildColorLayer(vesselsData,    '#00d4ff', 'circle', 10);
layers.dark        = L.layerGroup(); // buques sin AIS (datos en tiempo real)
layers.waterways   = L.layerGroup(); // rutas — polilíneas cargadas dinámicamente
layers.ports       = buildColorLayer(portsData,      '#ffd60a', 'square', 9);

// Chokepoints — puntos críticos de estrangulamiento
const chokepointsData = [
  { lat: 26.5, lon: 56.3,  title: 'Estrecho de Ormuz',      type: 'port', detail: '21M barriles/día. El más crítico del mundo.' },
  { lat: 12.6, lon: 43.5,  title: 'Bab el-Mandeb',          type: 'port', detail: 'Entrada al Mar Rojo. Bajo amenaza hutí.' },
  { lat: 30.0, lon: 32.5,  title: 'Canal de Suez',          type: 'port', detail: '12% comercio mundial. 50 buques/día.' },
  { lat: 1.3,  lon: 103.8, title: 'Estrecho de Malaca',     type: 'port', detail: '80.000 buques/año. Nodo Asia-Pacifico.' },
  { lat: 9.1,  lon: -79.7, title: 'Canal de Panamá',        type: 'port', detail: '5% comercio mundial. Sequía afecta capacidad.' },
  { lat: 36.0, lon: -5.4,  title: 'Estrecho de Gibraltar',  type: 'port', detail: 'Entrada Mediterráneo. 100.000 buques/año.' },
  { lat: 67.5, lon: -168.0,title: 'Estrecho de Bering',     type: 'port', detail: 'Ruta ártica estratégica. Relevancia creciente.' },
];
layers.chokepoints = buildColorLayer(chokepointsData,'#ff6b35','circle',12);

// Capas económicas
layers['sanction-map'] = layers.sanctions; // alias
layers.embargos        = buildColorLayer(sanctionsData.slice(0,6), '#ff6b35', 'square', 10);
layers.energy          = buildColorLayer(energyData, '#ffd60a', 'circle', 10);
layers.trade           = L.layerGroup();

// Capas naturales (se llenan con APIs)
layers.weather  = L.layerGroup();
layers.storms   = L.layerGroup();
layers.floods   = L.layerGroup();
layers.fires    = L.layerGroup();

// Capas nucleares adicionales
const reactorsData = nuclearData.filter((_, i) => i % 2 === 0);
const weaponsData  = [
  { lat: 38.9, lon: -77.0, title: 'Arsenal Nuclear — EE.UU.',    type: 'nuclear', detail: '~5.550 ojivas. Triada nuclear completa.' },
  { lat: 55.7, lon: 37.6,  title: 'Arsenal Nuclear — Rusia',     type: 'nuclear', detail: '~6.255 ojivas. Mayor arsenal del mundo.' },
  { lat: 39.9, lon: 116.4, title: 'Arsenal Nuclear — China',     type: 'nuclear', detail: '~350 ojivas. Expansión acelerada.' },
  { lat: 30.0, lon: 73.0,  title: 'Arsenal Nuclear — Pakistán',  type: 'nuclear', detail: '~165 ojivas. Tensión permanente con India.' },
  { lat: 28.6, lon: 77.2,  title: 'Arsenal Nuclear — India',     type: 'nuclear', detail: '~160 ojivas. Doctrina "no primer uso".' },
];
layers.reactors = buildColorLayer(reactorsData, '#30d158', 'circle', 10);
layers.weapons  = buildColorLayer(weaponsData,  '#ff2d55', 'circle', 12);
layers.testing  = buildColorLayer([
  { lat: 37.1, lon: 129.1, title: 'Pununguri — Corea del Norte', type:'nuclear', detail: 'Sitio principal de pruebas nucleares de Pyongyang.' },
  { lat: 48.7, lon: 77.8,  title: 'Semipalatinsk — Kazajistán', type:'nuclear', detail: 'Ex-sitio soviético. 456 pruebas nucleares 1949-1989.' },
  { lat: 21.9, lon: 101.7, title: 'Lop Nur — China',            type:'nuclear', detail: 'Sitio de pruebas nucleares chinas. Desactivado oficialmente.' },
], '#bf5af2', 'circle', 9);

// ── DATOS: ALIANZAS — OTAN ────────────────────────────────
const natoData = [
  { lat:38.9, lon:-77.0, title:'EE.UU. — OTAN',       type:'base', detail:'Miembro fundador. Mayor contribuyente militar.' },
  { lat:51.5, lon:-0.1,  title:'R. Unido — OTAN',      type:'base', detail:'Miembro fundador. Capacidad nuclear independiente.' },
  { lat:48.9, lon:2.3,   title:'Francia — OTAN',       type:'base', detail:'Miembro fundador. Fuerza nuclear autónoma.' },
  { lat:52.5, lon:13.4,  title:'Alemania — OTAN',      type:'base', detail:'Mayor economía europea. 100.000M€ inversión defensa.' },
  { lat:41.0, lon:29.0,  title:'Turquía — OTAN',       type:'base', detail:'2.ª mayor fuerza terrestre OTAN. Posición estratégica.' },
  { lat:60.2, lon:24.9,  title:'Finlandia — OTAN',     type:'base', detail:'Miembro desde 2023. 1.300km frontera con Rusia.' },
  { lat:59.4, lon:24.7,  title:'Estonia — OTAN',       type:'base', detail:'Báltico. Blanco principal en posible conflicto OTAN-Rusia.' },
  { lat:41.3, lon:19.8,  title:'Albania — OTAN',       type:'base', detail:'Miembro desde 2009.' },
  { lat:50.8, lon:4.4,   title:'Bélgica — OTAN (QG)',  type:'base', detail:'Sede del Cuartel General OTAN, Bruselas.' },
  { lat:52.1, lon:4.3,   title:'Países Bajos — OTAN',  type:'base', detail:'Base Volkel: bombas B61 nucleares de EE.UU.' },
  { lat:37.0, lon:15.0,  title:'Italia — OTAN',        type:'base', detail:'Base Aviano: capacidad nuclear táctica EE.UU.' },
  { lat:40.4, lon:-3.7,  title:'España — OTAN',        type:'base', detail:'Base Morón: operaciones AFRICOM.' },
  { lat:55.7, lon:12.6,  title:'Dinamarca — OTAN',     type:'base', detail:'Control del Báltico y el estrecho de Kattegat.' },
  { lat:59.9, lon:10.7,  title:'Noruega — OTAN',       type:'base', detail:'Flanqueo ártico. Flota submarina.' },
  { lat:64.1, lon:-21.9, title:'Islandia — OTAN',      type:'base', detail:'Nodo estratégico Atlántico Norte. Sin ejército propio.' },
  { lat:56.9, lon:24.1,  title:'Letonia — OTAN',       type:'base', detail:'Báltico. Sede brigada multinacional OTAN.' },
  { lat:54.7, lon:25.3,  title:'Lituania — OTAN',      type:'base', detail:'Corredor Suwalki: eslabón crítico con Polonia.' },
  { lat:52.2, lon:21.0,  title:'Polonia — OTAN',       type:'base', detail:'Mayor inversión defensa en % PIB de OTAN (4%).' },
  { lat:50.1, lon:14.4,  title:'Rep. Checa — OTAN',    type:'base', detail:'Miembro desde 1999.' },
  { lat:47.5, lon:19.0,  title:'Hungría — OTAN',       type:'base', detail:'Tensiones internas por política pro-Rusia de Orbán.' },
  { lat:44.8, lon:20.5,  title:'Serbia/Montenegro área',type:'base',detail:'Montenegro miembro OTAN 2017.' },
  { lat:43.0, lon:25.0,  title:'Bulgaria — OTAN',      type:'base', detail:'Mar Negro. Miembro desde 2004.' },
  { lat:44.4, lon:26.1,  title:'Rumanía — OTAN',       type:'base', detail:'Sistema antimisiles AEGIS Ashore en Deveselu.' },
  { lat:48.1, lon:17.1,  title:'Eslovaquia — OTAN',    type:'base', detail:'Miembro desde 2004.' },
  { lat:46.1, lon:14.5,  title:'Eslovenia — OTAN',     type:'base', detail:'Miembro desde 2004.' },
  { lat:41.7, lon:44.8,  title:'Georgia — Candidato',  type:'base', detail:'Candidatura a OTAN bloqueada por conflicto ruso.' },
  { lat:50.4, lon:30.5,  title:'Ucrania — Candidato',  type:'base', detail:'Candidatura formal desde 2022 (art. 5 pendiente).' },
];

// ── DATOS: OTSC (CSTO) ────────────────────────────────────
const cstoData = [
  { lat:55.7, lon:37.6,  title:'Rusia — OTSC (líder)',    type:'base', detail:'Líder de la organización. Armas y entrenamiento.' },
  { lat:53.9, lon:27.6,  title:'Bielorrusia — OTSC',      type:'base', detail:'Aliado clave de Rusia. Frontera con OTAN.' },
  { lat:40.2, lon:44.5,  title:'Armenia — OTSC (inactivo)',type:'base',detail:'Suspendida participación activa desde guerra 2020.' },
  { lat:51.2, lon:71.4,  title:'Kazajistán — OTSC',       type:'base', detail:'Intervención OTSC en ene 2022 tras protestas.' },
  { lat:42.9, lon:74.6,  title:'Kirguistán — OTSC',       type:'base', detail:'Miembro activo.' },
  { lat:38.6, lon:68.8,  title:'Tayikistán — OTSC',       type:'base', detail:'Frontera con Afganistán. Base militar rusa.' },
];

// ── DATOS: OCS (SCO) ──────────────────────────────────────
const scoData = [
  { lat:39.9, lon:116.4, title:'China — OCS (cofundador)',  type:'base', detail:'Principal potencia económica y tecnológica.' },
  { lat:55.7, lon:37.6,  title:'Rusia — OCS (cofundador)',  type:'base', detail:'Principal potencia militar.' },
  { lat:28.6, lon:77.2,  title:'India — OCS',               type:'base', detail:'Mayor miembro por población. Tensiones con China.' },
  { lat:30.0, lon:73.0,  title:'Pakistán — OCS',            type:'base', detail:'Alianza estratégica con China.' },
  { lat:51.2, lon:71.4,  title:'Kazajistán — OCS',          type:'base', detail:'Mayor economía de Asia Central.' },
  { lat:42.9, lon:74.6,  title:'Kirguistán — OCS',          type:'base', detail:'Miembro fundador.' },
  { lat:38.6, lon:68.8,  title:'Tayikistán — OCS',          type:'base', detail:'Miembro fundador.' },
  { lat:41.3, lon:69.3,  title:'Uzbekistán — OCS',          type:'base', detail:'Miembro fundador.' },
  { lat:35.7, lon:51.4,  title:'Irán — OCS (2023)',         type:'base', detail:'Último miembro incorporado.' },
  { lat:23.7, lon:90.4,  title:'Bangladés — Diálogo',       type:'base', detail:'País en diálogo con OCS.' },
];

// ── DATOS: AUKUS / QUAD ───────────────────────────────────
const aukusData = [
  { lat:38.9, lon:-77.0, title:'EE.UU. — AUKUS/QUAD',     type:'base', detail:'Líder AUKUS y QUAD. Transferencia tech. submarina.' },
  { lat:51.5, lon:-0.1,  title:'R. Unido — AUKUS',         type:'base', detail:'Soporte tecnología nuclear submarina.' },
  { lat:-35.3,lon:149.1, title:'Australia — AUKUS',        type:'base', detail:'Adquirirá submarinos de propulsión nuclear.' },
  { lat:35.7, lon:139.7, title:'Japón — QUAD',             type:'base', detail:'Miembro QUAD. Rearmado bajo amenaza China/Corea Norte.' },
  { lat:28.6, lon:77.2,  title:'India — QUAD',             type:'base', detail:'Miembro QUAD. Contrapeso a China en Indo-Pacífico.' },
];

// ── DATOS: ICBMs ──────────────────────────────────────────
const icbmData = [
  { lat:41.1, lon:-104.8,title:'Silones ICBM — Wyoming (EE.UU.)',    type:'nuclear', detail: 'Base F.E. Warren. ~150 Minuteman III.' },
  { lat:48.3, lon:-100.5,title:'Silones ICBM — Dakota del Norte',    type:'nuclear', detail: 'Base Minot. ~150 Minuteman III + B-52H.' },
  { lat:46.6, lon:-112.0,title:'Silones ICBM — Montana',             type:'nuclear', detail: 'Base Malmstrom. ~150 Minuteman III.' },
  { lat:56.0, lon:37.0,  title:'ICBM RS-28 Sarmat — Rusia',          type:'nuclear', detail: 'Misil "Satán 2". Alcance global. Emplazamiento Uzhur.' },
  { lat:55.0, lon:83.0,  title:'ICBM Topol-M — Siberia Occidental',  type:'nuclear', detail: 'Misiles RS-12M2 móviles. Divisiones en Novosibirsk.' },
  { lat:52.0, lon:104.0, title:'ICBM DF-41 — China (estimado)',       type:'nuclear', detail: 'China construye 300+ silos nuevos. Expansión masiva.' },
  { lat:37.1, lon:129.1, title:'ICBM Hwasong-17 — Corea del Norte',  type:'nuclear', detail: 'ICBM de alcance intercontinental. Pruebas 2022-2023.' },
];

// ── DATOS: PODER NAVAL ────────────────────────────────────
const navalPowerData = [
  { lat:32.7, lon:-117.2,title:'Flota del Pacífico EE.UU. — San Diego',type:'vessel',detail:'CVN-68 Nimitz class. 11 portaviones activos total.' },
  { lat:36.9, lon:-76.3, title:'Flota del Atlántico EE.UU. — Norfolk', type:'vessel',detail:'Mayor base naval del mundo. 75 buques.' },
  { lat:55.6, lon:37.0,  title:'Flota del Norte — Rusia',              type:'vessel',detail:'SSBNs Oscar II y Borei. Poliarny/Severomorsk.' },
  { lat:44.6, lon:33.5,  title:'Flota del Mar Negro — Rusia',          type:'vessel',detail:'Operaciones contra Ucrania. Pérdidas significativas.' },
  { lat:22.0, lon:113.5, title:'Flota del Sur — China (PLAN)',         type:'vessel',detail:'Portaviones Shandong CVN-17. Base Sanya/Yulin.' },
  { lat:38.9, lon:121.6, title:'Flota del Norte — China (PLAN)',       type:'vessel',detail:'Portaviones Liaoning. Base Qingdao.' },
  { lat:-31.8,lon:115.8, title:'HMAS Stirling — Australia',            type:'vessel',detail:'Principal base naval Australia. Clases Anzac/Collins.' },
  { lat:35.5, lon:139.4, title:'MSDF Yokosuka — Japón',               type:'vessel',detail:'Portahelicópteros clase Izumo. Flota de autodefensa.' },
];

// ── DATOS: PODER AÉREO ────────────────────────────────────
const airpowerData = [
  { lat:38.7, lon:-90.3, title:'STRATCOM EE.UU. — Whiteman',           type:'base', detail:'B-21 Raider y B-2 Spirit. Bombarderos furtivos.' },
  { lat:35.2, lon:-97.4, title:'Tinker AFB — B-52 EE.UU.',             type:'base', detail:'B-52H Stratofortress. Alcance 16.000km.' },
  { lat:55.0, lon:82.6,  title:'TU-95 Bears — Novosibirsk, Rusia',     type:'base', detail:'Bombarderos TU-95MS y TU-160. Patrullas árticas.' },
  { lat:51.8, lon:107.6, title:'TU-22 Backfire — Ukrainka, Rusia',     type:'base', detail:'TU-22M3 usados en ataques a Ucrania.' },
  { lat:36.7, lon:117.5, title:'H-6K — China PLAAF',                   type:'base', detail:'Bombarderos H-6K/J con misiles de crucero. Alcance 3.500km.' },
  { lat:33.0, lon:131.0, title:'F-35A Misawa — Japón/USAF',            type:'base', detail:'F-35A del 35th Fighter Wing EE.UU. + JASDF.' },
];

// Crear capas de alianzas estratégicas
layers.nato        = buildColorLayer(natoData,       '#00d4ff', 'square', 10);
layers.csto        = buildColorLayer(cstoData,       '#ff2d55', 'square', 10);
layers.sco         = buildColorLayer(scoData,        '#ffd60a', 'square', 10);
layers.aukus       = buildColorLayer(aukusData,      '#30d158', 'circle', 10);
layers.icbm        = buildColorLayer(icbmData,       '#bf5af2', 'circle', 12);
layers['naval-power'] = buildColorLayer(navalPowerData, '#00d4ff', 'circle', 11);
layers.airpower    = buildColorLayer(airpowerData,   '#ffd60a', 'circle', 11);

// Capas de cadena de suministros — marcadores en cada punto crítico
function makeChokeLayer(lat, lon, title, detail, color) {
  const g = L.layerGroup();
  // Marcador central
  createColorMarker({ lat, lon, title, detail }, color, 'circle', 14).addTo(g);
  // Círculo de zona de influencia
  L.circle([lat, lon], {
    radius: 120000, color, weight: 2,
    fillColor: color, fillOpacity: 0.08,
    dashArray: '6 4'
  }).addTo(g);
  return g;
}
layers.suez       = makeChokeLayer(30.5,  32.3,  'Canal de Suez',        '12% del comercio mundial. 50 buques/día.', '#ffd60a');
layers.hormuz     = makeChokeLayer(26.5,  56.3,  'Estrecho de Ormuz',    '21M barriles/día. Punto más crítico del mundo.', '#ff2d55');
layers.malacca    = makeChokeLayer(1.3,   103.8, 'Estrecho de Malaca',   '80.000 buques/año. Nodo Asia-Pacífico.', '#ff6b35');
layers.bab        = makeChokeLayer(12.6,  43.5,  'Bab el-Mandeb',        'Entrada al Mar Rojo. Bajo amenaza hutí.', '#bf5af2');
layers['panama-c']= makeChokeLayer(9.1,  -79.7,  'Canal de Panamá',      '5% comercio mundial. Sequía afecta capacidad.', '#00d4ff');

// ── DATOS: RIESGO FINANCIERO POR PAÍS ────────────────────
const financialRiskData = [
  { country:'Venezuela', flag:'🇻🇪', rating:'CCC', score:9.2, currency:'VES', impact:'Hiperinflación. Defaults soberanos.', color:'var(--red)' },
  { country:'Argentina', flag:'🇦🇷', rating:'CCC', score:8.8, currency:'ARS', impact:'9.° default en historia. Control cambios.', color:'var(--red)' },
  { country:'Rusia',     flag:'🇷🇺', rating:'CC',  score:8.6, currency:'RUB', impact:'Sanciones +14.000. Pago en rublos.', color:'var(--red)' },
  { country:'Irán',      flag:'🇮🇷', rating:'NR',  score:8.4, currency:'IRR', impact:'Embargo total. Sin acceso a SWIFT.', color:'var(--red)' },
  { country:'Bielorrusia',flag:'🇧🇾',rating:'CCC', score:7.9, currency:'BYR', impact:'Sanciones occidentales. Dependencia Rusia.', color:'var(--orange)' },
  { country:'Ucrania',   flag:'🇺🇦', rating:'CCC', score:7.8, currency:'UAH', impact:'Guerra activa. Reconstrucción: $500B.', color:'var(--orange)' },
  { country:'Pakistán',  flag:'🇵🇰', rating:'CCC', score:7.5, currency:'PKR', impact:'Crisis FMI. Reservas mínimas.', color:'var(--orange)' },
  { country:'Sri Lanka', flag:'🇱🇰', rating:'SD',  score:7.3, currency:'LKR', impact:'Default 2022. Reforma en curso.', color:'var(--orange)' },
  { country:'Turquía',   flag:'🇹🇷', rating:'B',   score:6.8, currency:'TRY', impact:'Inflación 60%+. Política monetaria heterodoxa.', color:'var(--yellow)' },
  { country:'Egipto',    flag:'🇪🇬', rating:'B',   score:6.5, currency:'EGP', impact:'Devaluación 50%. Apoyo FMI activo.', color:'var(--yellow)' },
  { country:'Nigeria',   flag:'🇳🇬', rating:'B-',  score:6.2, currency:'NGN', impact:'Dependencia petróleo. Devaluación reciente.', color:'var(--yellow)' },
  { country:'Brasil',    flag:'🇧🇷', rating:'BB',  score:4.8, currency:'BRL', impact:'Riesgo político moderado. Deuda creciente.', color:'var(--text3)' },
  { country:'México',    flag:'🇲🇽', rating:'BBB', score:3.9, currency:'MXN', impact:'Grado inversión. Nearshoring en auge.', color:'var(--green)' },
  { country:'China',     flag:'🇨🇳', rating:'A+',  score:3.5, currency:'CNY', impact:'Riesgo geopolítico Taiwán. Deuda inmobiliaria.', color:'var(--green)' },
];

function renderFinancialRisk() {
  const container = document.getElementById('financialRiskList');
  if (!container) return;
  container.innerHTML = financialRiskData.map(d => `
    <div class="fin-risk-row">
      <span class="fin-flag">${d.flag}</span>
      <div class="fin-body">
        <div class="fin-name">${d.country} <span class="fin-currency">${d.currency}</span></div>
        <div class="fin-detail">${d.impact}</div>
      </div>
      <div class="fin-right">
        <span class="fin-rating" style="color:${d.color}">${d.rating}</span>
        <div class="fin-bar-wrap"><div class="fin-bar-fill" style="width:${d.score*10}%;background:${d.color}"></div></div>
      </div>
    </div>
  `).join('');
}

// ── DATOS: CONFLICTO → IMPACTO MERCADO ───────────────────
const conflictMarketData = [
  { conflict:'Ormuz — Irán/EE.UU.',  commodity:'🛢 Petróleo (WTI)',    impact:'+18-40%', risk:'CRÍTICO',  color:'var(--red)'    },
  { conflict:'Ucrania — Frente Este', commodity:'🌾 Trigo/Maíz',        impact:'+25-60%', risk:'ALTO',     color:'var(--orange)' },
  { conflict:'Ucrania — Gas',         commodity:'⚡ Gas natural',        impact:'+80-200%',risk:'CRÍTICO',  color:'var(--red)'    },
  { conflict:'Taiwán — Estrecho',     commodity:'💻 Semiconductores',   impact:'+35-90%', risk:'ALTO',     color:'var(--orange)' },
  { conflict:'Mar Rojo — Hutíes',     commodity:'🚢 Fletes marítimos',   impact:'+40-120%',risk:'ALTO',     color:'var(--orange)' },
  { conflict:'Sahel — Insurgencia',   commodity:'🥇 Oro/Tierras raras', impact:'+8-20%',  risk:'MEDIO',    color:'var(--yellow)' },
  { conflict:'Corea del Norte',       commodity:'📱 Electrónica Korea', impact:'+5-15%',  risk:'MEDIO',    color:'var(--yellow)' },
];

function renderConflictMarket() {
  const container = document.getElementById('conflictMarketList');
  if (!container) return;
  container.innerHTML = conflictMarketData.map(d => `
    <div class="cm-row">
      <div class="cm-left">
        <span class="cm-badge" style="color:${d.color};border-color:${d.color}">${d.risk}</span>
        <span class="cm-conflict">${d.conflict}</span>
      </div>
      <div class="cm-right">
        <span class="cm-commodity">${d.commodity}</span>
        <span class="cm-impact" style="color:${d.color}">${d.impact}</span>
      </div>
    </div>
  `).join('');
}

layers.conflicts.addTo(map);
layers.hotspots.addTo(map);

// ── TOGGLE CAPAS ─────────────────────────────────────────
function toggleLayer(el, name) {
  if (!layers[name]) return;
  const toggle = el.querySelector('.layer-toggle');

  if (layerState[name]) {
    map.removeLayer(layers[name]);
    layerState[name] = false;
    el.classList.remove('on');
    toggle.classList.remove('on');
  } else {
    // Cargar datos en vivo si aplica
    if (name === 'earthquakes') loadEarthquakes();
    if (name === 'flights')     loadFlights();
    layers[name].addTo(map);
    layerState[name] = true;
    el.classList.add('on');
    toggle.classList.add('on');
  }
  updatePanelCounts();
}

function updatePanelCounts() {
  const counts = {
    intel:    ['conflicts','hotspots','sanctions','borders','instability'],
    military: ['bases','flights','exercises','airfields'],
    maritime: ['vessels','dark','waterways','ports','chokepoints'],
    nuclear:  ['reactors','weapons','testing','nuclear'],
    economic: ['sanction-map','embargos','energy','trade'],
    natural:  ['weather','storms','earthquakes','floods','fires'],
  };

  Object.entries(counts).forEach(([tab, layerNames]) => {
    const active = layerNames.filter(n => layerState[n]).length;
    const panel = document.getElementById(`panel-${tab}`);
    if (panel) {
      const countEl = panel.querySelector('.panel-count');
      if (countEl && !countEl.classList.contains('live-blink')) {
        countEl.textContent = `${active} activas`;
      }
    }
  });
}

// ════════════════════════════════════════════════════════
//  API USGS — SISMOS EN TIEMPO REAL
// ════════════════════════════════════════════════════════
async function loadEarthquakes() {
  const listEl = document.getElementById('earthquakeList');
  listEl.innerHTML = '<div class="live-data-loading">Consultando USGS...</div>';

  try {
    const res = await fetch(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'
    );
    const data = await res.json();
    const quakes = data.features
      .sort((a, b) => b.properties.mag - a.properties.mag)
      .slice(0, 20);

    // Limpiar capa anterior
    layers.earthquakes.clearLayers();

    listEl.innerHTML = '';
    quakes.forEach(q => {
      const { mag, place, time } = q.properties;
      const [lon, lat] = q.geometry.coordinates;
      const fecha = new Date(time);
      const hace  = timeAgo(fecha);
      const magClass = mag >= 6 ? 'mag-high' : mag >= 4.5 ? 'mag-med' : 'mag-low';

      // Marcador en mapa
      const el = document.createElement('div');
      el.style.cssText = `
        width:${Math.max(8, mag * 4)}px;
        height:${Math.max(8, mag * 4)}px;
        background:${mag >= 6 ? '#ff2d55' : mag >= 4.5 ? '#ff6b35' : '#ffd60a'};
        border-radius:50%;
        border:2px solid rgba(255,107,53,.3);
        box-shadow:0 0 ${mag * 3}px rgba(255,107,53,.5);
        cursor:pointer;
        opacity:.85;
      `;
      const icon = L.divIcon({ html: el, className: '', iconSize: [mag*4, mag*4], iconAnchor: [mag*2, mag*2] });
      L.marker([lat, lon], { icon })
        .bindPopup(`
          <div class="popup-title">M${mag.toFixed(1)} — ${place}</div>
          <div class="popup-meta">${fecha.toUTCString()}</div>
        `, { closeButton: false })
        .on('mouseover', function(){ this.openPopup(); })
        .on('mouseout',  function(){ this.closePopup(); })
        .addTo(layers.earthquakes);

      // Item en lista
      const item = document.createElement('div');
      item.className = 'live-data-item';
      item.innerHTML = `
        <div class="live-data-mag ${magClass}">M${mag.toFixed(1)}</div>
        <div class="live-data-info">
          <div class="live-data-place">${place}</div>
          <div class="live-data-time">${hace}</div>
        </div>
      `;
      item.onclick = () => map.flyTo([lat, lon], 6, { duration: 1 });
      listEl.appendChild(item);
    });

    // Actualizar ticker
    const topQuake = quakes[0];
    if (topQuake) {
      addToTicker(`🌍 Sismo M${topQuake.properties.mag.toFixed(1)} — ${topQuake.properties.place}`);
    }

  } catch (err) {
    listEl.innerHTML = `<div class="live-data-loading">Error al cargar USGS: ${err.message}</div>`;
  }
}

// ════════════════════════════════════════════════════════
//  API OPENSKY — VUELOS EN TIEMPO REAL
// ════════════════════════════════════════════════════════
async function loadFlights() {
  const listEl = document.getElementById('flightsList');
  listEl.innerHTML = '<div class="live-data-loading">Consultando OpenSky Network...</div>';

  try {
    // Zona: longitudes de conflicto (Europa del Este + Oriente Medio)
    const res = await fetch(
      'https://opensky-network.org/api/states/all?lamin=20&lomin=20&lamax=60&lomax=60'
    );
    const data = await res.json();
    const states = (data.states || [])
      .filter(s => s[2] && s[5] && s[6]) // tiene callsign, lon, lat
      .slice(0, 30);

    layers.flights.clearLayers();
    listEl.innerHTML = '';

    if (states.length === 0) {
      listEl.innerHTML = '<div class="live-data-loading">Sin datos de vuelos en este momento</div>';
      return;
    }

    states.forEach(s => {
      const callsign = (s[1] || '????').trim();
      const lon = s[5], lat = s[6];
      const alt = s[7] ? `${Math.round(s[7])}m` : '---';
      const vel = s[9] ? `${Math.round(s[9])} m/s` : '---';
      const pais = s[2] || 'Desconocido';

      // Marcador avión
      const el = document.createElement('div');
      el.innerHTML = '✈';
      el.style.cssText = 'font-size:12px;color:#ffd60a;cursor:pointer;text-shadow:0 0 6px rgba(255,214,10,.6);';
      const icon = L.divIcon({ html: el, className: '', iconSize: [14,14], iconAnchor: [7,7] });
      L.marker([lat, lon], { icon })
        .bindPopup(`
          <div class="popup-title">✈ ${callsign}</div>
          <div class="popup-meta">País: ${pais}<br>Altitud: ${alt} | Vel: ${vel}</div>
        `, { closeButton: false })
        .on('mouseover', function(){ this.openPopup(); })
        .on('mouseout',  function(){ this.closePopup(); })
        .addTo(layers.flights);

      // Item en lista
      const item = document.createElement('div');
      item.className = 'flight-item';
      item.innerHTML = `
        <div class="flight-callsign">${callsign}</div>
        <div class="flight-info">${pais}</div>
        <div class="flight-alt">${alt}</div>
      `;
      item.onclick = () => map.flyTo([lat, lon], 7, { duration: 1 });
      listEl.appendChild(item);
    });

  } catch (err) {
    listEl.innerHTML = `<div class="live-data-loading">OpenSky no disponible: ${err.message}</div>`;
  }
}

// ════════════════════════════════════════════════════════
//  RSS / NOTICIAS — via rss2json (proxy público)
// ════════════════════════════════════════════════════════
const RSS_SOURCES = [
  { url: 'https://feeds.bbci.co.uk/mundo/rss.xml',           fuente: 'BBC Mundo',   cat: 'political' },
  { url: 'https://www.france24.com/es/rss',                  fuente: 'France 24',   cat: 'political' },
  { url: 'https://rss.dw.com/rdf/rss-es-all',               fuente: 'DW Español',  cat: 'political' },
  { url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/internacional/portada', fuente: 'El País', cat: 'political' },
];

let allNoticias = [];

async function loadNoticias() {
  const listEl = document.getElementById('feedList');
  listEl.innerHTML = '<div class="live-data-loading">Cargando noticias internacionales...</div>';

  allNoticias = [];
  const proxy = 'https://api.rss2json.com/v1/api.json?rss_url=';

  const promises = RSS_SOURCES.map(async (source) => {
    try {
      const res = await fetch(`${proxy}${encodeURIComponent(source.url)}&count=5`);
      const data = await res.json();
      if (data.status === 'ok' && data.items) {
        return data.items.map(item => ({
          title:   item.title,
          link:    item.link,
          time:    new Date(item.pubDate),
          fuente:  source.fuente,
          cat:     source.cat,
        }));
      }
    } catch { return []; }
    return [];
  });

  const results = await Promise.all(promises);
  allNoticias = results.flat()
    .sort((a, b) => b.time - a.time)
    .slice(0, 30);

  renderNoticias('all');

  // Actualizar ticker con titulares frescos
  allNoticias.slice(0, 5).forEach(n => addToTicker(`📰 ${n.title}`));
}

function renderNoticias(filtro) {
  const listEl = document.getElementById('feedList');
  const items  = filtro === 'all'
    ? allNoticias
    : allNoticias.filter(n => n.cat === filtro);

  if (items.length === 0) {
    listEl.innerHTML = '<div class="live-data-loading">Sin noticias para este filtro</div>';
    return;
  }

  listEl.innerHTML = items.map(n => {
    const hace  = timeAgo(n.time);
    const tagClass = n.cat === 'conflict' ? 'conflict' : n.cat === 'natural' ? 'natural' : 'political';
    const tagText  = n.cat === 'conflict' ? 'CONFLICTO' : n.cat === 'natural' ? 'NATURAL' : 'POLÍTICO';
    return `
      <div class="feed-item medium" onclick="window.open('${n.link}','_blank')">
        <div class="feed-meta">
          <span class="feed-tag ${tagClass}">${tagText}</span>
          <span class="feed-time">${n.fuente} · ${hace}</span>
        </div>
        <div class="feed-text">${n.title}</div>
      </div>
    `;
  }).join('');
}

// Filtros de noticias
document.querySelectorAll('.feed-filter').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.feed-filter').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    renderNoticias(this.dataset.filter || 'all');
  });
});

// ════════════════════════════════════════════════════════
//  ANÁLISIS IA — CLAUDE API (vía backend o demo)
// ════════════════════════════════════════════════════════
async function getDailyBriefing() {
  const btn  = document.getElementById('briefingBtn');
  const text = document.getElementById('briefingText');

  btn.disabled = true;
  btn.innerHTML = '<span>◈</span> Generando análisis...';
  text.innerHTML = '<span style="color:var(--cyan)">Analizando eventos globales...</span>';

  // Compilar contexto de eventos activos
  const conflictos = conflictsData.filter(c => c.type === 'conflict').map(c => c.title).join(', ');
  const zonas      = conflictsData.filter(c => c.type === 'hotspot').map(c => c.title).join(', ');

  // Intentar Claude API (requiere backend con API key)
  try {
    const res = await fetch('/api/briefing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conflictos,
        zonas,
        fecha: new Date().toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
      })
    });

    if (res.ok) {
      const data = await res.json();
      text.innerHTML = data.briefing;
      btn.innerHTML = '<span>◈</span> Actualizar Análisis';
      btn.disabled  = false;
      return;
    }
  } catch { /* usa demo si no hay backend */ }

  // Demo sin backend
  setTimeout(() => {
    text.innerHTML = `
      <strong style="color:var(--text)">Resumen del ${new Date().toLocaleDateString('es-ES')}:</strong><br><br>
      Los focos de mayor tensión continúan en <strong style="color:var(--red)">Ucrania</strong> y
      <strong style="color:var(--red)">Gaza</strong>. El Sahel mantiene actividad insurgente elevada.
      En Asia-Pacífico, las tensiones en el <strong style="color:var(--orange)">Estrecho de Taiwán</strong>
      y el Mar del Sur de China siguen sin resolverse.<br><br>
      <span style="color:var(--text3);font-size:9px;">◈ Conecta tu Claude API Key en /api/briefing para análisis en tiempo real</span>
    `;
    btn.innerHTML = '<span>◈</span> Actualizar Análisis';
    btn.disabled  = false;
  }, 2000);
}

async function getAIBriefing() {
  // Desde panel de detalle
  const btn = document.querySelector('.ai-btn');
  if (!btn) return;
  btn.disabled = true;
  btn.innerHTML = '<span>◈</span> Analizando...';
  setTimeout(() => {
    btn.innerHTML = '<span>◈</span> Generar Análisis IA';
    btn.disabled  = false;
  }, 1500);
}

// ════════════════════════════════════════════════════════
//  SIDEBAR
// ════════════════════════════════════════════════════════
let sidebarOpen = false;
let currentTab  = 'intel';

function selectTab(name) {
  if (currentTab === name && sidebarOpen) {
    collapseSidebar();
    return;
  }
  currentTab = name;
  document.querySelectorAll('.tab-item[data-tab]').forEach(t => t.classList.remove('active'));
  document.querySelector(`[data-tab="${name}"]`).classList.add('active');
  document.querySelectorAll('.panel-content').forEach(p => p.classList.remove('active'));
  document.getElementById(`panel-${name}`).classList.add('active');
  expandSidebar();

  // Cargar datos del tab al abrirlo
  if (name === 'feed')                loadNoticias();
  if (name === 'instability-country') renderInstability(instabilityData);
  if (name === 'escalation')          renderEscalation();
  if (name === 'economic')           { renderFinancialRisk(); renderConflictMarket(); }
  if (name === 'supply')             { renderConflictMarket(); }

  // Panel de canales de noticias en vivo
  if (name === 'feed') {
    if (!window.newsPanelOpen) openNewsPanel();
  } else {
    if (window.newsPanelOpen) closeNewsPanel();
  }
}

function expandSidebar() {
  document.getElementById('sidebar').classList.add('expanded');
  document.getElementById('collapseIcon').textContent = '◀';
  sidebarOpen = true;
}

function collapseSidebar() {
  document.getElementById('sidebar').classList.remove('expanded');
  document.getElementById('collapseIcon').textContent = '▶';
  sidebarOpen = false;
}

function toggleSidebar() {
  sidebarOpen ? collapseSidebar() : expandSidebar();
}

setTimeout(() => selectTab('intel'), 300);

// ── PANEL DETALLE ─────────────────────────────────────────
let currentDetail = null;
const detailItems = [...conflictsData, ...basesData, ...nuclearData];

function openDetailPanel(item) {
  currentDetail = item;
  const panel = document.getElementById('detailPanel');
  panel.querySelector('.detail-title').textContent = item.title;
  panel.querySelector('[data-detail-region]') && (panel.querySelector('[data-detail-region]').textContent = item.region || '');
  panel.classList.add('open');
}

function openDetailPanelById(title) {
  const item = detailItems.find(d => d.title === title);
  if (item) openDetailPanel(item);
}

function closeDetailPanel() {
  document.getElementById('detailPanel').classList.remove('open');
}

// ── ALERTAS ───────────────────────────────────────────────
function toggleAlertPanel() {
  document.getElementById('alertPanel').classList.toggle('open');
}

// ── BASEMAPS ──────────────────────────────────────────────
let currentBasemap = 'dark';

function setBasemap(name) {
  map.removeLayer(basemaps[currentBasemap]);
  basemaps[name].addTo(map);
  currentBasemap = name;
  document.querySelectorAll('.basemap-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
}

// ── RESET VIEW ────────────────────────────────────────────
function resetView() {
  map.flyTo([20, 10], 2, { duration: 1.2 });
}

// ── REFRESH DATOS EN VIVO ──────────────────────────────────
async function refreshLiveData() {
  const btn = document.getElementById('refreshBtn');
  btn.style.transform = 'rotate(360deg)';
  btn.style.transition = 'transform .6s';
  setTimeout(() => { btn.style.transform = ''; btn.style.transition = ''; }, 700);

  const promises = [];
  if (layerState.earthquakes) promises.push(loadEarthquakes());
  if (layerState.flights)     promises.push(loadFlights());
  await Promise.all(promises);
}

// ── FULLSCREEN ────────────────────────────────────────────
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

function toggleSettings() {
  alert('Panel de configuración — Próximamente');
}

// ── TICKER DINÁMICO — con clasificación automática ────────
const tickerCategories = [
  // CIBER primero — evita que "ciberataque" coincida con "ataque" de CONFLICTO
  { keywords: ['ciberataque','hack','ransomware','intrusión','malware','espionaje digital','phishing'],
    tag: 'CIBER', color: '#30d158' },
  { keywords: ['nuclear','radiación','reactor','ojiva','enriquecimiento','plutonio','prueba nuclear'],
    tag: 'NUCLEAR', color: '#bf5af2' },
  { keywords: ['sismo','terremoto','huracán','inundación','tornado','erupción','tsunami','incendio forestal'],
    tag: 'DESASTRE', color: '#ff6b35' },
  { keywords: ['sanción','sanciones','embargo','aranceles','economía','petróleo','gas','mercado','inflación','deuda'],
    tag: 'ECONOM.', color: '#ffd60a' },
  { keywords: ['ataque','ofensiva','combate','misil','bomba','explosión','tropas','guerra','drone','disparo','operación'],
    tag: 'CONFLICTO', color: '#ff2d55' },
  { keywords: ['elecciones','golpe','protesta','manifestación','gobierno','presidente','parlamento'],
    tag: 'POLÍTICO', color: '#00d4ff' },
];

function classifyTicker(texto) {
  const lower = texto.toLowerCase();
  for (const cat of tickerCategories) {
    if (cat.keywords.some(kw => lower.includes(kw))) {
      return cat;
    }
  }
  return null;
}

function addToTicker(texto) {
  const ticker = document.getElementById('tickerContent');
  const cat = classifyTicker(texto);
  let tag = '';
  if (cat) {
    tag = ` <span style="color:${cat.color};font-weight:700;font-size:9px;border:1px solid ${cat.color}44;padding:0 3px;border-radius:2px;">[${cat.tag}]</span> `;
  }
  const span = document.createElement('span');
  span.innerHTML = `  |  ${tag}${texto}`;
  ticker.appendChild(span);
}

// ── COORDENADAS ───────────────────────────────────────────
map.on('mousemove', (e) => {
  const lat = e.latlng.lat.toFixed(3);
  const lon = e.latlng.lng.toFixed(3);
  document.getElementById('coordsDisplay').textContent =
    `${Math.abs(lat)}°${lat >= 0 ? 'N' : 'S'}  ${Math.abs(lon)}°${lon >= 0 ? 'E' : 'O'}`;
});

map.on('zoom', () => {
  document.getElementById('scaleDisplay').textContent = `Zoom: ${map.getZoom()}`;
});

// ── RELOJ UTC ─────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const h = String(now.getUTCHours()).padStart(2, '0');
  const m = String(now.getUTCMinutes()).padStart(2, '0');
  const s = String(now.getUTCSeconds()).padStart(2, '0');
  document.getElementById('timeDisplay').textContent = `${h}:${m}:${s} UTC`;
}
updateClock();
setInterval(updateClock, 1000);

// ── AUTO-REFRESH CADA 5 MIN ───────────────────────────────
setInterval(refreshLiveData, 5 * 60 * 1000);

// ── UTILIDAD: TIEMPO RELATIVO ─────────────────────────────
function timeAgo(date) {
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60)   return `hace ${diff} seg`;
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400)return `hace ${Math.floor(diff / 3600)} h`;
  return `hace ${Math.floor(diff / 86400)} días`;
}

// ── PANTALLA COMPLETA AUTOMÁTICA ──────────────────────────
(function autoFullscreen() {
  function requestFS() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    document.removeEventListener('click', requestFS);
  }
  document.addEventListener('click', requestFS);
})();

// ── TECLADO ───────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('searchInput').focus();
  }
  if (e.key === 'Escape') {
    closeDetailPanel();
    document.getElementById('alertPanel').classList.remove('open');
  }
});

// ════════════════════════════════════════════════════════
//  INESTABILIDAD PAÍS
// ════════════════════════════════════════════════════════
const instabilityData = [
  { rank:1,  country:'Somalia',        flag:'🇸🇴', score:112, region:'África',       severity:'critical', lat:5.5,  lon:46.2  },
  { rank:2,  country:'Yemen',          flag:'🇾🇪', score:108, region:'M. Oriente',   severity:'critical', lat:15.6, lon:48.5  },
  { rank:3,  country:'Sudán',          flag:'🇸🇩', score:106, region:'África',       severity:'critical', lat:15.5, lon:32.5  },
  { rank:4,  country:'RCA',            flag:'🇨🇫', score:103, region:'África',       severity:'critical', lat:6.6,  lon:20.9  },
  { rank:5,  country:'Siria',          flag:'🇸🇾', score:101, region:'M. Oriente',   severity:'critical', lat:34.8, lon:38.9  },
  { rank:6,  country:'RD Congo',       flag:'🇨🇩', score:100, region:'África',       severity:'critical', lat:-4.0, lon:21.8  },
  { rank:7,  country:'Afganistán',     flag:'🇦🇫', score:98,  region:'Asia',         severity:'critical', lat:33.9, lon:66.0  },
  { rank:8,  country:'Malí',           flag:'🇲🇱', score:95,  region:'África',       severity:'high',     lat:17.6, lon:-4.0  },
  { rank:9,  country:'Haití',          flag:'🇭🇹', score:91,  region:'Américas',     severity:'high',     lat:18.9, lon:-72.3 },
  { rank:10, country:'Burkina Faso',   flag:'🇧🇫', score:90,  region:'África',       severity:'high',     lat:12.4, lon:-1.6  },
  { rank:11, country:'Irak',           flag:'🇮🇶', score:88,  region:'M. Oriente',   severity:'high',     lat:33.2, lon:43.7  },
  { rank:12, country:'Ucrania',        flag:'🇺🇦', score:86,  region:'Europa',       severity:'high',     lat:49.0, lon:32.0  },
  { rank:13, country:'Corea del Norte',flag:'🇰🇵', score:82,  region:'Asia',         severity:'high',     lat:40.3, lon:127.5 },
  { rank:14, country:'Venezuela',      flag:'🇻🇪', score:79,  region:'Américas',     severity:'high',     lat:7.1,  lon:-66.2 },
  { rank:15, country:'Libia',          flag:'🇱🇾', score:77,  region:'África',       severity:'high',     lat:26.3, lon:17.2  },
  { rank:16, country:'Irán',           flag:'🇮🇷', score:75,  region:'M. Oriente',   severity:'medium',   lat:32.4, lon:53.7  },
  { rank:17, country:'Myanmar',        flag:'🇲🇲', score:74,  region:'Asia',         severity:'medium',   lat:19.2, lon:96.7  },
  { rank:18, country:'Nicaragua',      flag:'🇳🇮', score:68,  region:'Américas',     severity:'medium',   lat:12.9, lon:-85.2 },
  { rank:19, country:'Etiopía',        flag:'🇪🇹', score:65,  region:'África',       severity:'medium',   lat:9.1,  lon:40.5  },
  { rank:20, country:'Bolivia',        flag:'🇧🇴', score:55,  region:'Américas',     severity:'medium',   lat:-16.3,lon:-63.6 },
];

const severityColors = {
  critical: 'var(--red)',
  high:     'var(--orange)',
  medium:   'var(--yellow)',
  low:      'var(--green)',
};

function renderInstability(data) {
  const list = document.getElementById('instabList');
  if (!list) return;
  list.innerHTML = data.map(d => {
    const color = severityColors[d.severity];
    const pct   = Math.round((d.score / 120) * 100);
    const sevLabel = { critical:'CRÍTICO', high:'ALTO', medium:'MEDIO', low:'BAJO' }[d.severity];
    return `
      <div class="instab-row" style="border-left-color:${color}" onclick="map.flyTo([${d.lat},${d.lon}],5,{duration:1.2})">
        <span class="instab-rank">${d.rank}</span>
        <div class="instab-mid">
          <span class="instab-country-name">${d.flag} ${d.country}</span>
          <span class="instab-region">${d.region}</span>
        </div>
        <div class="instab-right">
          <div class="instab-score-bar">
            <div class="instab-score-fill" style="width:${pct}%;background:${color}"></div>
          </div>
          <div class="instab-bottom">
            <span class="instab-sev" style="color:${color}">${sevLabel}</span>
            <span class="instab-score-val" style="color:${color}">${d.score}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function filterInstability(query) {
  const q = query.toLowerCase();
  const filtered = instabilityData.filter(d => d.country.toLowerCase().includes(q));
  renderInstability(filtered);
}

// Inicializar
setTimeout(() => renderInstability(instabilityData), 100);

// ════════════════════════════════════════════════════════
//  INTELIGENCIA EN VIVO — switch tabs
// ════════════════════════════════════════════════════════
function switchLiveIntelTab(name, btn) {
  document.querySelectorAll('.li-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.li-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(`li-${name}`).classList.add('active');
}

// ════════════════════════════════════════════════════════
//  ESCALABILIDAD DE CONFLICTOS
// ════════════════════════════════════════════════════════
const escalationData = [
  { name:'Ucrania — Frente Este',       score:9.2, trend:'▲ +0.3',  trendColor:'var(--red)',    fill:'var(--red)'    },
  { name:'Gaza — Conflicto Israel',     score:8.8, trend:'▲ +0.1',  trendColor:'var(--red)',    fill:'var(--red)'    },
  { name:'Taiwán — Estrecho',           score:7.4, trend:'▲ +0.5',  trendColor:'var(--orange)', fill:'var(--orange)' },
  { name:'Irán — Nuclear',              score:7.1, trend:'— estable',trendColor:'var(--text3)',  fill:'var(--orange)' },
  { name:'Corea del Norte — Misiles',   score:6.9, trend:'▲ +0.2',  trendColor:'var(--orange)', fill:'var(--orange)' },
  { name:'Mar del Sur de China',        score:6.5, trend:'— estable',trendColor:'var(--text3)',  fill:'var(--yellow)' },
  { name:'Sudán — Guerra Civil',        score:6.2, trend:'▼ -0.1',  trendColor:'var(--green)',  fill:'var(--yellow)' },
  { name:'Sahel — Insurgencia',         score:5.8, trend:'▲ +0.2',  trendColor:'var(--orange)', fill:'var(--yellow)' },
];

function renderEscalation() {
  const list = document.getElementById('escalList');
  if (!list) return;
  list.innerHTML = escalationData.map(e => `
    <div class="escal-item">
      <div class="escal-item-top">
        <span class="escal-name">${e.name}</span>
        <span class="escal-score" style="color:${e.fill}">${e.score}</span>
      </div>
      <div class="escal-bar">
        <div class="escal-fill" style="width:${e.score*10}%;background:${e.fill}"></div>
      </div>
      <div class="escal-trend" style="color:${e.trendColor}">${e.trend}</div>
    </div>
  `).join('');
}

setTimeout(() => renderEscalation(), 100);

// ════════════════════════════════════════════════════════
//  CÁMARAS DE SEGURIDAD PÚBLICAS
// ════════════════════════════════════════════════════════
const camerasData = [
  { city:'Times Square',      country:'EE.UU.',    flag:'🇺🇸', region:'americas',
    url:'https://www.earthcam.com/usa/newyork/timessquare/',
    embedUrl:'https://www.youtube.com/embed/BktnFbkbwDs?autoplay=1&mute=1&loop=1' },
  { city:'Torre Eiffel',      country:'Francia',   flag:'🇫🇷', region:'europe',
    url:'https://www.skylinewebcams.com/en/webcam/france/ile-de-france/paris/eiffel-tower.html',
    embedUrl:'https://www.youtube.com/embed/1EiC9bvVGnk?autoplay=1&mute=1&loop=1' },
  { city:'Shibuya Cruce',     country:'Japón',     flag:'🇯🇵', region:'asia',
    url:'https://www.earthcam.com/world/japan/tokyo/',
    embedUrl:'https://www.youtube.com/embed/62-GBF0DKDY?autoplay=1&mute=1&loop=1' },
  { city:'Big Ben',           country:'R. Unido',  flag:'🇬🇧', region:'europe',
    url:'https://www.skylinewebcams.com/en/webcam/united-kingdom/england/london/westminster.html',
    embedUrl:'https://www.youtube.com/embed/GHBiVTfGBbM?autoplay=1&mute=1&loop=1' },
  { city:'Dubai Marina',      country:'EAU',       flag:'🇦🇪', region:'mideast',
    url:'https://www.skylinewebcams.com/en/webcam/united-arab-emirates/dubai/dubai/dubai-marina.html',
    embedUrl:'https://www.youtube.com/embed/UWrdTfHe12k?autoplay=1&mute=1&loop=1' },
  { city:'Moscú — Kremlin',   country:'Rusia',     flag:'🇷🇺', region:'europe',
    url:'https://www.skylinewebcams.com/en/webcam/russia/moscow/moscow/kremlin.html',
    embedUrl:'https://www.youtube.com/embed/iqKdEhx-dD4?autoplay=1&mute=1&loop=1' },
  { city:'Pekín — Tiananmen', country:'China',     flag:'🇨🇳', region:'asia',
    url:'https://www.earthcam.com/world/china/beijing/',
    embedUrl:'https://www.youtube.com/embed/KPPG1eksKr8?autoplay=1&mute=1&loop=1' },
  { city:'Tokio — Bahía',     country:'Japón',     flag:'🇯🇵', region:'asia',
    url:'https://www.skylinewebcams.com/en/webcam/japan/kanto/tokyo/tokyo-bay.html',
    embedUrl:'https://www.youtube.com/embed/8MtSMm6a8bE?autoplay=1&mute=1&loop=1' },
  { city:'Sídney — Ópera',    country:'Australia', flag:'🇦🇺', region:'asia',
    url:'https://www.skylinewebcams.com/en/webcam/australia/new-south-wales/sydney/sydney-opera.html',
    embedUrl:'https://www.youtube.com/embed/tI7N7cgE3YU?autoplay=1&mute=1&loop=1' },
  { city:'Berlín — Puerta',   country:'Alemania',  flag:'🇩🇪', region:'europe',
    url:'https://www.skylinewebcams.com/en/webcam/germany/berlin/berlin/brandenburger-tor.html',
    embedUrl:'https://www.youtube.com/embed/OJMuDgVGM_I?autoplay=1&mute=1&loop=1' },
  { city:'Roma — Vaticano',   country:'Italia',    flag:'🇮🇹', region:'europe',
    url:'https://www.skylinewebcams.com/en/webcam/italy/lazio/rome/saint-peter-square.html',
    embedUrl:'https://www.youtube.com/embed/1w6OoqABioo?autoplay=1&mute=1&loop=1' },
  { city:'Tel Aviv — Costa',  country:'Israel',    flag:'🇮🇱', region:'mideast',
    url:'https://www.skylinewebcams.com/en/webcam/israel/tel-aviv/tel-aviv/tel-aviv-coast.html',
    embedUrl:'https://www.youtube.com/embed/3yJiIiNz9Vk?autoplay=1&mute=1&loop=1' },
  { city:'Cairo — Pirámides', country:'Egipto',    flag:'🇪🇬', region:'mideast',
    url:'https://www.skylinewebcams.com/en/webcam/egypt/cairo/giza/the-pyramids.html',
    embedUrl:'https://www.youtube.com/embed/e-ORhEE9VVg?autoplay=1&mute=1&loop=1' },
  { city:'Buenos Aires',      country:'Argentina', flag:'🇦🇷', region:'americas',
    url:'https://www.skylinewebcams.com/en/webcam/argentina/buenos-aires/buenos-aires/buenos-aires.html',
    embedUrl:'https://www.youtube.com/embed/9WRkOBHXCis?autoplay=1&mute=1&loop=1' },
  { city:'Ciudad de México',  country:'México',    flag:'🇲🇽', region:'americas',
    url:'https://www.earthcam.com/world/mexico/mexicocity/',
    embedUrl:'https://www.youtube.com/embed/u4XHBNcbAkM?autoplay=1&mute=1&loop=1' },
  { city:'Miami — Playa',     country:'EE.UU.',    flag:'🇺🇸', region:'americas',
    url:'https://www.earthcam.com/usa/florida/miami/',
    embedUrl:'https://www.youtube.com/embed/9ZFQJR03b3U?autoplay=1&mute=1&loop=1' },
  { city:'Estambul — Bósforo',country:'Turquía',   flag:'🇹🇷', region:'mideast',
    url:'https://www.skylinewebcams.com/en/webcam/turkey/istanbul/istanbul/bosphorus.html',
    embedUrl:'https://www.youtube.com/embed/2qMVsOWGjpU?autoplay=1&mute=1&loop=1' },
  { city:'Seúl — Ciudad',     country:'Corea Sur', flag:'🇰🇷', region:'asia',
    url:'https://www.skylinewebcams.com/en/webcam/south-korea/seoul/seoul/seoul.html',
    embedUrl:'https://www.youtube.com/embed/ZXdVNJ2cFLo?autoplay=1&mute=1&loop=1' },
];

function renderCameras(region) {
  const list = document.getElementById('camList');
  if (!list) return;
  const filtered = region === 'all' ? camerasData : camerasData.filter(c => c.region === region);
  list.innerHTML = filtered.map((c, i) => `
    <div class="cam-item" onclick="focusCameraInPanel(${camerasData.indexOf(c)})" title="Ver en vivo ↓">
      <div class="cam-thumb">${c.flag}</div>
      <div class="cam-info">
        <div class="cam-city">${c.city}</div>
        <div class="cam-country">${c.country}</div>
      </div>
      <div class="cam-live-dot"></div>
      <span class="cam-play-icon">▶</span>
    </div>
  `).join('');
}

function filterCams(region, btn) {
  document.querySelectorAll('.cam-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderCameras(region);
}

// ════════════════════════════════════════════════════════
//  PANEL DE CÁMARAS EN VIVO — Pantalla dividida
// ════════════════════════════════════════════════════════
let camPanelOpen  = false;
let camLayout     = 4;
let camRegionSel  = 'all';

function openCameraPanel() {
  document.body.classList.add('cameras-mode');
  document.getElementById('cameraViewerPanel').classList.add('open');
  camPanelOpen = true;
  loadCamerasInViewer(camRegionSel);
  setTimeout(() => map.invalidateSize(), 370);
}

function closeCameraPanel() {
  document.body.classList.remove('cameras-mode');
  document.getElementById('cameraViewerPanel').classList.remove('open');
  camPanelOpen = false;
  document.getElementById('cvpGrid').innerHTML = '';
  setTimeout(() => map.invalidateSize(), 370);
}

function focusCameraInPanel(idx) {
  if (!camPanelOpen) openCameraPanel();
  const cam = camerasData[idx];
  if (!cam) return;
  const grid = document.getElementById('cvpGrid');
  // Si ya está visible simplemente resaltar, si no — reemplazar la primera celda
  const cells = grid.querySelectorAll('.cvp-cell');
  if (cells.length > 0) {
    cells[0].querySelector('.cvp-iframe').src = cam.embedUrl;
    cells[0].querySelector('.cvp-cell-label-text').textContent =
      `${cam.flag} ${cam.city} — ${cam.country}`;
  } else {
    loadCamerasInViewer(camRegionSel);
  }
}

function setCamLayout(n, btn) {
  camLayout = n;
  document.querySelectorAll('.cvp-layout-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadCamerasInViewer(camRegionSel);
}

function loadCamerasInViewer(region, btn) {
  camRegionSel = region;
  if (btn) {
    document.querySelectorAll('.cvp-reg').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const filtered = (region === 'all' ? camerasData : camerasData.filter(c => c.region === region))
    .slice(0, camLayout);
  const grid = document.getElementById('cvpGrid');
  grid.innerHTML = '';
  const cols = camLayout <= 2 ? camLayout : camLayout <= 4 ? 2 : 3;
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  filtered.forEach(cam => {
    const cell = document.createElement('div');
    cell.className = 'cvp-cell';
    cell.innerHTML = `
      <div class="cvp-cell-label">
        <span class="cvp-cell-dot"></span>
        <span class="cvp-cell-label-text">${cam.flag} ${cam.city} — ${cam.country}</span>
        <a href="${cam.url}" target="_blank" class="cvp-ext-link" title="Abrir en nueva pestaña">⤢</a>
      </div>
      <iframe src="${cam.embedUrl}"
        class="cvp-iframe"
        frameborder="0"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowfullscreen loading="lazy"
        title="${cam.city} live cam">
      </iframe>
      <div class="cvp-cell-footer">
        <span>${cam.country}</span>
        <span class="cvp-cell-live-tag">● EN VIVO</span>
      </div>
    `;
    grid.appendChild(cell);
  });
}

// Draggable resize del panel de cámaras
(function initCvpResize() {
  let startY = 0, startH = 0;
  document.addEventListener('DOMContentLoaded', () => {
    const handle = document.getElementById('cvpResizeHandle');
    if (!handle) return;
    handle.addEventListener('mousedown', e => {
      startY = e.clientY;
      startH = document.getElementById('cameraViewerPanel').offsetHeight;
      const onMove = (ev) => {
        const delta = startY - ev.clientY;
        const newH  = Math.min(Math.max(startH + delta, 120), window.innerHeight * 0.7);
        document.documentElement.style.setProperty('--cvp-h', `${newH}px`);
        map.invalidateSize();
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup',   onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup',   onUp);
    });
  });
})();

setTimeout(() => renderCameras('all'), 100);
// ════════════════════════════════════════════════════════
//  PANEL CANALES DE NOTICIAS EN VIVO
// ════════════════════════════════════════════════════════
window.newsChannels = [
  { name:'Al Jazeera English', flag:'🌍', id:'ydTDpkHm8kA', lang:'EN' },
  { name:'France 24 English',  flag:'🇫🇷', id:'l8PMl7tUDIE', lang:'EN' },
  { name:'DW News',            flag:'🇩🇪', id:'mGFSSuLPKZY', lang:'EN' },
  { name:'Sky News',           flag:'🇬🇧', id:'9Auq9mYxFEE', lang:'EN' },
  { name:'TRT World',          flag:'🇹🇷', id:'86WDA9bhJm4', lang:'EN' },
  { name:'Euronews English',   flag:'🇪🇺', id:'eIdCkP3rCGg', lang:'EN' },
  { name:'NHK World-Japan',    flag:'🇯🇵', id:'nSPN_gAkU-M', lang:'EN' },
];

window.newsPanelOpen  = false;
window.newsLayout     = 1;
window.activeChannels = [0];

function buildNewsEmbed(channelIndex) {
  const ch = newsChannels[channelIndex];
  if (!ch) return '';
  return `
    <div class="ncp-cell">
      <iframe
        src="https://www.youtube.com/embed/${ch.id}?autoplay=1&mute=0&controls=1&rel=0&modestbranding=1"
        allow="autoplay; encrypted-media; fullscreen"
        allowfullscreen loading="lazy"
        title="${ch.name}">
      </iframe>
      <div class="ncp-cell-label">${ch.flag} ${ch.name}</div>
      <div class="ncp-cell-live">EN VIVO</div>
    </div>
  `;
}

function renderNewsGrid() {
  const grid = document.getElementById('ncpGrid');
  if (!grid) return;
  while (activeChannels.length < newsLayout) {
    const next = (activeChannels[activeChannels.length - 1] + 1) % newsChannels.length;
    if (!activeChannels.includes(next)) activeChannels.push(next);
    else activeChannels.push((next + 1) % newsChannels.length);
  }
  activeChannels = activeChannels.slice(0, newsLayout);
  grid.innerHTML = activeChannels.map(buildNewsEmbed).join('');
  grid.className = 'ncp-grid' +
    (newsLayout === 2 ? ' layout-2' : newsLayout === 4 ? ' layout-4' : '');
  document.querySelectorAll('.ncp-ch').forEach(b => b.classList.remove('active'));
  const firstTab = document.querySelector(`.ncp-ch[data-ch="${activeChannels[0]}"]`);
  if (firstTab) firstTab.classList.add('active');
}

function openNewsPanel() {
  document.body.classList.add('news-panel-open');
  newsPanelOpen = true;
  renderNewsGrid();
  setTimeout(() => map.invalidateSize(), 360);
}

function closeNewsPanel() {
  document.body.classList.remove('news-panel-open');
  newsPanelOpen = false;
  const grid = document.getElementById('ncpGrid');
  if (grid) grid.innerHTML = '';       // detiene streams, libera recursos
  setTimeout(() => map.invalidateSize(), 360);
}

function toggleNewsPanel() {
  newsPanelOpen ? closeNewsPanel() : openNewsPanel();
}

function selectNewsChannel(index, btn) {
  activeChannels[0] = index;
  renderNewsGrid();
}

function setNewsLayout(n, btn) {
  newsLayout = n;
  document.querySelectorAll('.ncp-layout-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderNewsGrid();
}


console.log('%cSENTINEL v2.0 — Monitor de Inteligencia Global', 'color:#00d4ff;font-weight:bold;font-size:14px;');
