const units = [
  { id:'GPS-101', name:'Unidad 101', driver:'Luis Mendoza', type:'SUV', lat:19.4326, lng:-99.1332, speed:42, heading:85, status:'moving', signal:98, color:'#2f6fed' },
  { id:'GPS-204', name:'Unidad 204', driver:'Andrea Cruz', type:'Sedán', lat:19.4279, lng:-99.1411, speed:0, heading:220, status:'stopped', signal:92, color:'#677489' },
  { id:'GPS-318', name:'Unidad 318', driver:'Miguel Torres', type:'Pickup', lat:19.4391, lng:-99.1252, speed:35, heading:145, status:'moving', signal:96, color:'#2f6fed' },
  { id:'GPS-422', name:'Unidad 422', driver:'Paola Reyes', type:'Van', lat:19.4207, lng:-99.1283, speed:18, heading:15, status:'alert', signal:81, color:'#d84c4c' },
  { id:'GPS-507', name:'Unidad 507', driver:'Carlos Ortega', type:'SUV', lat:19.4452, lng:-99.1369, speed:27, heading:300, status:'moving', signal:94, color:'#2f6fed' },
  { id:'GPS-615', name:'Unidad 615', driver:'Sofía Ramírez', type:'Pickup', lat:19.4165, lng:-99.1464, speed:0, heading:180, status:'stopped', signal:89, color:'#677489' }
];

const map = L.map('map', { zoomControl:true }).setView([19.4326,-99.1332], 14);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom:19,
  attribution:'&copy; OpenStreetMap contributors'
}).addTo(map);

const markers = new Map();
const trails = new Map();
let selectedId = null;
let activeFilter = 'all';
let searchTerm = '';

function statusLabel(status){
  return status === 'moving' ? 'En ruta' : status === 'stopped' ? 'Detenida' : 'Alerta';
}
function statusClass(status){ return `status-${status}`; }
function coords(u){ return `${u.lat.toFixed(5)}, ${u.lng.toFixed(5)}`; }
function nowTime(){ return new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',second:'2-digit'}); }
function markerIcon(u){
  return L.divIcon({
    className:'gps-marker-wrap',
    html:`<div class="gps-marker ${u.status}"><span>${u.id.slice(-3)}</span></div>`,
    iconSize:[32,32], iconAnchor:[16,30]
  });
}

function createMarkers(){
  units.forEach(u=>{
    const marker = L.marker([u.lat,u.lng],{icon:markerIcon(u)}).addTo(map);
    marker.on('click',()=>selectUnit(u.id));
    markers.set(u.id,marker);
    trails.set(u.id,L.polyline([[u.lat,u.lng]],{weight:3,opacity:.35,dashArray:'5 7'}).addTo(map));
  });
}

function renderList(){
  const list = document.getElementById('unitList');
  const filtered = units.filter(u=>{
    const matchesFilter = activeFilter === 'all' || u.status === activeFilter;
    const hay = `${u.id} ${u.name} ${u.driver}`.toLowerCase();
    return matchesFilter && hay.includes(searchTerm);
  });
  list.innerHTML = filtered.map(u=>`
    <article class="unit-card ${selectedId===u.id?'active':''}" data-id="${u.id}">
      <div class="unit-top">
        <div class="unit-title">
          <div class="unit-icon">${u.id.slice(-3)}</div>
          <div><h3>${u.name}</h3><p>${u.driver} · ${u.type}</p></div>
        </div>
        <span class="status-pill ${statusClass(u.status)}">${statusLabel(u.status)}</span>
      </div>
      <div class="unit-meta">
        <div><span>Velocidad</span><strong>${Math.round(u.speed)} km/h</strong></div>
        <div><span>Coordenadas</span><strong>${coords(u)}</strong></div>
      </div>
    </article>`).join('');
  list.querySelectorAll('.unit-card').forEach(card=>card.addEventListener('click',()=>selectUnit(card.dataset.id)));
  document.getElementById('unitCount').textContent = filtered.length;
}

function updateMetrics(){
  document.getElementById('totalUnits').textContent = units.length;
  document.getElementById('movingUnits').textContent = units.filter(u=>u.status==='moving').length;
  document.getElementById('stoppedUnits').textContent = units.filter(u=>u.status==='stopped').length;
  document.getElementById('alertUnits').textContent = units.filter(u=>u.status==='alert').length;
}

function selectUnit(id){
  const u = units.find(x=>x.id===id); if(!u) return;
  selectedId=id;
  map.flyTo([u.lat,u.lng],16,{duration:.8});
  markers.get(id).openPopup();
  document.getElementById('detailCard').classList.remove('hidden');
  document.getElementById('detailBadge').textContent=u.id.slice(-3);
  document.getElementById('detailName').textContent=u.name;
  document.getElementById('detailDriver').textContent=`${u.driver} · ${u.type}`;
  document.getElementById('detailStatus').textContent=statusLabel(u.status);
  document.getElementById('detailSpeed').textContent=`${Math.round(u.speed)} km/h`;
  document.getElementById('detailCoords').textContent=coords(u);
  document.getElementById('detailTime').textContent=nowTime();
  document.getElementById('mapsLink').href=`https://www.google.com/maps?q=${u.lat},${u.lng}`;
  renderList();
}

function simulate(){
  units.forEach(u=>{
    if(u.status==='stopped') return;
    const angle=(u.heading*Math.PI)/180;
    const step=(u.status==='alert'?0.00011:0.000075);
    u.lat += Math.cos(angle)*step + (Math.random()-.5)*0.00002;
    u.lng += Math.sin(angle)*step + (Math.random()-.5)*0.00002;
    u.heading=(u.heading+(Math.random()-.5)*10+360)%360;
    u.speed=Math.max(8,Math.min(75,u.speed+(Math.random()-.5)*5));
    markers.get(u.id).setLatLng([u.lat,u.lng]).setIcon(markerIcon(u));
    const trail=trails.get(u.id); const pts=trail.getLatLngs(); pts.push([u.lat,u.lng]); if(pts.length>28) pts.shift(); trail.setLatLngs(pts);
  });
  if(selectedId) selectUnit(selectedId);
  else renderList();
}

function openLocation(){
  const u=units.find(x=>x.id===selectedId); if(!u) return;
  document.getElementById('dialogTitle').textContent=u.name;
  document.getElementById('dialogCoords').textContent=coords(u);
  document.getElementById('locationFrame').src=`https://maps.google.com/maps?q=${u.lat},${u.lng}&z=17&output=embed`;
  document.getElementById('streetViewLink').href=`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${u.lat},${u.lng}`;
  document.getElementById('locationDialog').showModal();
}

createMarkers();
renderList();
updateMetrics();

units.forEach(u=>markers.get(u.id).bindPopup(`<strong>${u.name}</strong><br>${u.driver}<br>${coords(u)}`));

document.getElementById('searchInput').addEventListener('input',e=>{searchTerm=e.target.value.trim().toLowerCase();renderList();});
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active'); activeFilter=btn.dataset.filter; renderList();
}));
document.getElementById('fitAllBtn').addEventListener('click',()=>map.fitBounds(L.latLngBounds(units.map(u=>[u.lat,u.lng])),{padding:[50,50]}));
document.getElementById('closeDetail').addEventListener('click',()=>{selectedId=null;document.getElementById('detailCard').classList.add('hidden');renderList();});
document.getElementById('locationPreviewBtn').addEventListener('click',openLocation);
document.getElementById('closeDialog').addEventListener('click',()=>document.getElementById('locationDialog').close());

setInterval(simulate,1600);
