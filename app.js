const map = L.map('map', { zoomControl: true, preferCanvas: true }).setView([19.4326, -99.1332], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const typeInfo = {
  patrol: { icon: '🚓', label: 'Patrulla' },
  ambulance: { icon: '🚑', label: 'Ambulancia' },
  fire: { icon: '🚒', label: 'Bomberos' }
};

const seedUnits = [
  { id:'PAT-101', name:'Patrulla 101', type:'patrol', status:'Disponible', statusClass:'available', lat:19.4326, lng:-99.1332, speed:34, heading:70 },
  { id:'PAT-203', name:'Patrulla 203', type:'patrol', status:'En ruta', statusClass:'route', lat:19.4218, lng:-99.1544, speed:46, heading:25 },
  { id:'AMB-12', name:'Ambulancia 12', type:'ambulance', status:'En ruta', statusClass:'route', lat:19.4458, lng:-99.1510, speed:52, heading:115 },
  { id:'AMB-08', name:'Ambulancia 08', type:'ambulance', status:'Disponible', statusClass:'available', lat:19.4167, lng:-99.1259, speed:22, heading:310 },
  { id:'BOM-07', name:'Unidad Bomberos 07', type:'fire', status:'Alerta', statusClass:'alert', lat:19.4425, lng:-99.1153, speed:39, heading:205 },
  { id:'PAT-318', name:'Patrulla 318', type:'patrol', status:'Disponible', statusClass:'available', lat:19.4542, lng:-99.1377, speed:27, heading:150 }
];

let units = [];
let paused = false;
let activeId = null;
const markers = new Map();
const trails = new Map();
const list = document.getElementById('unit-list');
const activeCount = document.getElementById('active-count');
const alertCount = document.getElementById('alert-count');
const lastUpdate = document.getElementById('last-update');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

function resetSimulation() {
  markers.forEach(marker => map.removeLayer(marker));
  trails.forEach(line => map.removeLayer(line));
  markers.clear(); trails.clear();
  units = seedUnits.map(u => ({ ...u, updatedAt: new Date(), trail: [[u.lat, u.lng]] }));
  activeId = null;
  units.forEach(renderMarker);
  renderSidebar();
  map.setView([19.4326, -99.1332], 13);
}

function makeIcon(unit) {
  const info = typeInfo[unit.type];
  return L.divIcon({
    className: '',
    html: `<div class="vehicle-marker ${unit.type}" style="transform:rotate(${unit.heading}deg)"><span style="transform:rotate(${-unit.heading}deg)">${info.icon}</span></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });
}

function popupHtml(unit) {
  return `<div class="popup-title">${escapeHtml(unit.name)}</div>
    <div class="popup-row">Estado: ${escapeHtml(unit.status)}</div>
    <div class="popup-row">Velocidad: ${Math.round(unit.speed)} km/h</div>
    <div class="popup-row">Rumbo: ${Math.round(unit.heading)}°</div>
    <div class="popup-row">GPS: ${unit.lat.toFixed(5)}, ${unit.lng.toFixed(5)}</div>
    <div class="popup-row">Actualizado: ${unit.updatedAt.toLocaleTimeString('es-MX')}</div>`;
}

function renderMarker(unit) {
  let marker = markers.get(unit.id);
  if (!marker) {
    marker = L.marker([unit.lat, unit.lng], { icon: makeIcon(unit), title: unit.name }).addTo(map);
    marker.on('click', () => selectUnit(unit.id, false));
    markers.set(unit.id, marker);
    trails.set(unit.id, L.polyline(unit.trail, { weight: 2, opacity: .45, dashArray: '5,7' }).addTo(map));
  } else {
    marker.setLatLng([unit.lat, unit.lng]);
    marker.setIcon(makeIcon(unit));
    trails.get(unit.id).setLatLngs(unit.trail);
  }
  marker.bindPopup(popupHtml(unit));
}

function moveUnit(unit) {
  unit.heading = (unit.heading + (Math.random() - .5) * 22 + 360) % 360;
  unit.speed = Math.max(8, Math.min(65, unit.speed + (Math.random() - .5) * 8));
  const distance = unit.speed / 3600 * 1.5;
  const rad = unit.heading * Math.PI / 180;
  const latDelta = (distance / 111) * Math.cos(rad);
  const lngDelta = (distance / (111 * Math.cos(unit.lat * Math.PI / 180))) * Math.sin(rad);
  unit.lat += latDelta;
  unit.lng += lngDelta;
  unit.updatedAt = new Date();
  unit.trail.push([unit.lat, unit.lng]);
  if (unit.trail.length > 22) unit.trail.shift();
}

function renderSidebar() {
  activeCount.textContent = units.length;
  alertCount.textContent = units.filter(u => u.statusClass === 'alert').length;
  lastUpdate.textContent = new Date().toLocaleTimeString('es-MX');
  list.innerHTML = units.map(unit => {
    const info = typeInfo[unit.type];
    return `<article class="unit-card ${unit.id === activeId ? 'active' : ''}" data-id="${unit.id}">
      <div class="unit-head">
        <div class="unit-title"><div class="unit-icon ${unit.type}">${info.icon}</div><div><strong>${escapeHtml(unit.name)}</strong><small>${escapeHtml(unit.id)} · ${info.label}</small></div></div>
        <span class="status-pill ${unit.statusClass}">${escapeHtml(unit.status)}</span>
      </div>
      <div class="unit-data">
        <div><span>Velocidad</span><b>${Math.round(unit.speed)} km/h</b></div>
        <div><span>Rumbo</span><b>${Math.round(unit.heading)}°</b></div>
        <div><span>Señal</span><b>${unit.updatedAt.toLocaleTimeString('es-MX')}</b></div>
      </div>
    </article>`;
  }).join('');
  document.querySelectorAll('.unit-card').forEach(card => card.addEventListener('click', () => selectUnit(card.dataset.id, true)));
}

function selectUnit(id, fly) {
  activeId = id;
  const unit = units.find(u => u.id === id);
  if (!unit) return;
  if (fly) map.flyTo([unit.lat, unit.lng], 16, { duration: .7 });
  markers.get(id).openPopup();
  renderSidebar();
}

function tick() {
  if (paused) return;
  units.forEach(unit => { moveUnit(unit); renderMarker(unit); });
  renderSidebar();
}

pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pauseBtn.textContent = paused ? 'Reanudar' : 'Pausar';
});
resetBtn.addEventListener('click', resetSimulation);

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}

resetSimulation();
setInterval(tick, 1500);
