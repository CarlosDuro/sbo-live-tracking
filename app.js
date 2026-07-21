const units = [
  { id:"GPS-101", name:"Unidad 101", driver:"Luis Mendoza", type:"SUV", lat:19.43260, lng:-99.13320, speed:42, heading:85, status:"moving", signal:98 },
  { id:"GPS-204", name:"Unidad 204", driver:"Andrea Cruz", type:"Sedán", lat:19.42790, lng:-99.14110, speed:0, heading:220, status:"stopped", signal:92 },
  { id:"GPS-318", name:"Unidad 318", driver:"Miguel Torres", type:"Pickup", lat:19.43910, lng:-99.12520, speed:35, heading:145, status:"moving", signal:96 },
  { id:"GPS-422", name:"Unidad 422", driver:"Paola Reyes", type:"Van", lat:19.42070, lng:-99.12830, speed:18, heading:15, status:"alert", signal:81 },
  { id:"GPS-507", name:"Unidad 507", driver:"Carlos Ortega", type:"SUV", lat:19.44520, lng:-99.13690, speed:27, heading:300, status:"moving", signal:94 },
  { id:"GPS-615", name:"Unidad 615", driver:"Sofía Ramírez", type:"Pickup", lat:19.41650, lng:-99.14640, speed:0, heading:180, status:"stopped", signal:89 }
];

const map = L.map("map", { zoomControl:true, preferCanvas:true }).setView([19.4326,-99.1332], 14);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom:19,
  attribution:"&copy; OpenStreetMap contributors"
}).addTo(map);

const markers = new Map();
const trails = new Map();
let selectedId = null;
let activeFilter = "all";
let searchTerm = "";

function statusLabel(status) {
  return status === "moving" ? "En ruta" : status === "stopped" ? "Detenida" : "Alerta";
}
function coords(unit) {
  return `${unit.lat.toFixed(5)}, ${unit.lng.toFixed(5)}`;
}
function nowTime() {
  return new Date().toLocaleTimeString("es-MX", { hour:"2-digit", minute:"2-digit", second:"2-digit" });
}
function markerIcon(unit) {
  return L.divIcon({
    className:"gps-marker-wrap",
    html:`<div class="gps-marker ${unit.status}"><span>${unit.id.slice(-3)}</span></div>`,
    iconSize:[34,34],
    iconAnchor:[17,31],
    popupAnchor:[0,-27]
  });
}
function popupHtml(unit) {
  return `<div class="popup-title">${unit.name}</div>
    <div class="popup-meta">${unit.driver} · ${unit.type}<br>
    ${statusLabel(unit.status)} · ${Math.round(unit.speed)} km/h<br>
    ${coords(unit)}</div>`;
}
function createMarkers() {
  units.forEach(unit => {
    const marker = L.marker([unit.lat, unit.lng], { icon:markerIcon(unit) })
      .addTo(map)
      .bindPopup(popupHtml(unit));
    marker.on("click", () => selectUnit(unit.id, false));
    markers.set(unit.id, marker);
    trails.set(unit.id, L.polyline([[unit.lat, unit.lng]], {
      weight:3,
      opacity:.35,
      color: unit.status === "alert" ? "#d64545" : "#2563eb",
      dashArray:"4 7"
    }).addTo(map));
  });
}
function renderList() {
  const list = document.getElementById("unitList");
  const filtered = units.filter(unit => {
    const matchFilter = activeFilter === "all" || unit.status === activeFilter;
    const searchable = `${unit.id} ${unit.name} ${unit.driver} ${unit.type}`.toLowerCase();
    return matchFilter && searchable.includes(searchTerm);
  });

  list.innerHTML = filtered.map(unit => `
    <article class="unit-card ${selectedId === unit.id ? "active" : ""}" data-id="${unit.id}">
      <div class="unit-top">
        <div class="unit-title">
          <div class="unit-icon">${unit.id.slice(-3)}</div>
          <div>
            <h3>${unit.name}</h3>
            <p>${unit.driver} · ${unit.type}</p>
          </div>
        </div>
        <span class="status-pill status-${unit.status}">${statusLabel(unit.status)}</span>
      </div>
      <div class="unit-meta">
        <div><span>Velocidad</span><strong>${Math.round(unit.speed)} km/h</strong></div>
        <div><span>Coordenadas</span><strong>${coords(unit)}</strong></div>
      </div>
    </article>
  `).join("");

  list.querySelectorAll(".unit-card").forEach(card => {
    card.addEventListener("click", () => selectUnit(card.dataset.id, true));
  });
  document.getElementById("unitCount").textContent = filtered.length;
}
function updateMetrics() {
  document.getElementById("totalUnits").textContent = units.length;
  document.getElementById("movingUnits").textContent = units.filter(u => u.status === "moving").length;
  document.getElementById("stoppedUnits").textContent = units.filter(u => u.status === "stopped").length;
  document.getElementById("alertUnits").textContent = units.filter(u => u.status === "alert").length;
}
function updateDetail(unit) {
  document.getElementById("detailBadge").textContent = unit.id.slice(-3);
  document.getElementById("detailName").textContent = unit.name;
  document.getElementById("detailDriver").textContent = `${unit.driver} · ${unit.type}`;
  document.getElementById("detailStatus").textContent = statusLabel(unit.status);
  document.getElementById("detailSpeed").textContent = `${Math.round(unit.speed)} km/h`;
  document.getElementById("detailCoords").textContent = coords(unit);
  document.getElementById("detailTime").textContent = nowTime();
  document.getElementById("mapsLink").href = `https://www.google.com/maps?q=${unit.lat},${unit.lng}`;
}
function selectUnit(id, fly = true) {
  const unit = units.find(item => item.id === id);
  if (!unit) return;
  selectedId = id;
  document.getElementById("detailCard").classList.remove("hidden");
  updateDetail(unit);
  renderList();
  if (fly) map.flyTo([unit.lat, unit.lng], 16, { duration:.65 });
  markers.get(id).openPopup();
}
function simulate() {
  units.forEach(unit => {
    if (unit.status === "stopped") return;
    const angle = unit.heading * Math.PI / 180;
    const step = unit.status === "alert" ? .000085 : .000060;
    unit.lat += Math.cos(angle) * step + (Math.random() - .5) * .000015;
    unit.lng += Math.sin(angle) * step + (Math.random() - .5) * .000015;
    unit.heading = (unit.heading + (Math.random() - .5) * 8 + 360) % 360;
    unit.speed = Math.max(7, Math.min(72, unit.speed + (Math.random() - .5) * 4));

    const marker = markers.get(unit.id);
    marker.setLatLng([unit.lat, unit.lng]).setIcon(markerIcon(unit)).setPopupContent(popupHtml(unit));

    const trail = trails.get(unit.id);
    const points = trail.getLatLngs();
    points.push([unit.lat, unit.lng]);
    if (points.length > 26) points.shift();
    trail.setLatLngs(points);
  });

  if (selectedId) {
    const selected = units.find(unit => unit.id === selectedId);
    updateDetail(selected);
  }
  renderList();
}
function openLocation() {
  const unit = units.find(item => item.id === selectedId);
  if (!unit) return;
  document.getElementById("dialogTitle").textContent = unit.name;
  document.getElementById("dialogCoords").textContent = coords(unit);
  document.getElementById("locationFrame").src =
    `https://maps.google.com/maps?q=${unit.lat},${unit.lng}&z=17&output=embed`;
  document.getElementById("streetViewLink").href =
    `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${unit.lat},${unit.lng}`;
  document.getElementById("locationDialog").showModal();
}

createMarkers();
renderList();
updateMetrics();
map.fitBounds(L.latLngBounds(units.map(unit => [unit.lat, unit.lng])), { padding:[45,45] });

document.getElementById("searchInput").addEventListener("input", event => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderList();
});
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderList();
  });
});
document.getElementById("fitAllBtn").addEventListener("click", () => {
  map.fitBounds(L.latLngBounds(units.map(unit => [unit.lat, unit.lng])), { padding:[45,45] });
});
document.getElementById("closeDetail").addEventListener("click", () => {
  selectedId = null;
  document.getElementById("detailCard").classList.add("hidden");
  renderList();
});
document.getElementById("locationPreviewBtn").addEventListener("click", openLocation);
document.getElementById("closeDialog").addEventListener("click", () => {
  document.getElementById("locationDialog").close();
  document.getElementById("locationFrame").src = "";
});
window.addEventListener("resize", () => map.invalidateSize());

setInterval(simulate, 1600);
