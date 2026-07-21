const units = [
  {id:"GPS-101",name:"Unidad 101",driver:"Luis Mendoza",type:"SUV",lat:19.43260,lng:-99.13320,speed:39,heading:85,status:"moving"},
  {id:"GPS-204",name:"Unidad 204",driver:"Andrea Cruz",type:"Sedán",lat:19.42790,lng:-99.14110,speed:0,heading:220,status:"stopped"},
  {id:"GPS-318",name:"Unidad 318",driver:"Miguel Torres",type:"Pickup",lat:19.43910,lng:-99.12520,speed:35,heading:145,status:"moving"},
  {id:"GPS-422",name:"Unidad 422",driver:"Paola Reyes",type:"Van",lat:19.42070,lng:-99.12830,speed:16,heading:15,status:"alert"},
  {id:"GPS-507",name:"Unidad 507",driver:"Carlos Ortega",type:"SUV",lat:19.44520,lng:-99.13690,speed:28,heading:300,status:"moving"},
  {id:"GPS-615",name:"Unidad 615",driver:"Sofía Ramírez",type:"Pickup",lat:19.41650,lng:-99.14640,speed:0,heading:180,status:"stopped"}
];

const map=L.map("map",{zoomControl:true,preferCanvas:true}).setView([19.4326,-99.1332],14);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);

const markers=new Map(),trails=new Map();
let selectedId=null,activeFilter="all",searchTerm="";

const label=s=>s==="moving"?"En ruta":s==="stopped"?"Detenida":"Alerta";
const coords=u=>`${u.lat.toFixed(5)}, ${u.lng.toFixed(5)}`;
const timeNow=()=>new Date().toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit",second:"2-digit"});

function icon(u){
  return L.divIcon({
    className:"marker-wrap",
    html:`<div class="marker ${u.status}"><span>${u.id.slice(-3)}</span></div>`,
    iconSize:[35,35],iconAnchor:[17,31],popupAnchor:[0,-27]
  });
}
function popup(u){
  return `<div class="popup-title">${u.name}</div><div class="popup-meta">${u.driver} · ${u.type}<br>${label(u.status)} · ${Math.round(u.speed)} km/h<br>${coords(u)}</div>`;
}
function initMarkers(){
  units.forEach(u=>{
    const m=L.marker([u.lat,u.lng],{icon:icon(u)}).addTo(map).bindPopup(popup(u));
    m.on("click",()=>selectUnit(u.id,false));
    markers.set(u.id,m);
    trails.set(u.id,L.polyline([[u.lat,u.lng]],{
      weight:3,opacity:.32,color:u.status==="alert"?"#ef5350":"#3b82f6",dashArray:"4 7"
    }).addTo(map));
  });
}
function render(){
  const visible=units.filter(u=>{
    const matchFilter=activeFilter==="all"||u.status===activeFilter;
    const text=`${u.id} ${u.name} ${u.driver} ${u.type}`.toLowerCase();
    return matchFilter&&text.includes(searchTerm);
  });
  document.getElementById("unitList").innerHTML=visible.map(u=>`
    <article class="unit-card ${selectedId===u.id?"active":""}" data-id="${u.id}">
      <div class="unit-top">
        <div class="unit-id">
          <div class="unit-code">${u.id.slice(-3)}</div>
          <div><h3>${u.name}</h3><p>${u.driver} · ${u.type}</p></div>
        </div>
        <span class="status status-${u.status}">${label(u.status)}</span>
      </div>
      <div class="meta">
        <div><small>Velocidad</small><strong>${Math.round(u.speed)} km/h</strong></div>
        <div><small>Coordenadas</small><strong>${coords(u)}</strong></div>
      </div>
    </article>`).join("");
  document.querySelectorAll(".unit-card").forEach(card=>card.onclick=()=>selectUnit(card.dataset.id,true));
  document.getElementById("unitCount").textContent=visible.length;
}
function metrics(){
  document.getElementById("totalUnits").textContent=units.length;
  document.getElementById("movingUnits").textContent=units.filter(u=>u.status==="moving").length;
  document.getElementById("stoppedUnits").textContent=units.filter(u=>u.status==="stopped").length;
  document.getElementById("alertUnits").textContent=units.filter(u=>u.status==="alert").length;
}
function detail(u){
  document.getElementById("detailCode").textContent=u.id.slice(-3);
  document.getElementById("detailName").textContent=u.name;
  document.getElementById("detailDriver").textContent=`${u.driver} · ${u.type}`;
  document.getElementById("detailStatus").textContent=label(u.status);
  document.getElementById("detailSpeed").textContent=`${Math.round(u.speed)} km/h`;
  document.getElementById("detailCoords").textContent=coords(u);
  document.getElementById("detailTime").textContent=timeNow();
}
function selectUnit(id,fly=true){
  const u=units.find(x=>x.id===id); if(!u)return;
  selectedId=id;
  document.getElementById("detail").classList.remove("hidden");
  detail(u);render();
  if(fly)map.flyTo([u.lat,u.lng],16,{duration:.65});
  markers.get(id).openPopup();
}
function openViewer(type){
  const u=units.find(x=>x.id===selectedId); if(!u)return;
  const frame=document.getElementById("viewerFrame");
  const loading=document.getElementById("viewerLoading");
  document.getElementById("viewerType").textContent=type==="street"?"VISTA DE CALLE":"MAPA DETALLADO";
  document.getElementById("viewerTitle").textContent=u.name;
  document.getElementById("viewerCoords").textContent=coords(u);
  loading.style.display="grid";

  if(type==="street"){
    frame.src=`https://maps.google.com/maps?q=&layer=c&cbll=${u.lat},${u.lng}&cbp=11,0,0,0,0&output=svembed`;
    document.getElementById("externalLink").href=`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${u.lat},${u.lng}`;
  }else{
    frame.src=`https://www.openstreetmap.org/export/embed.html?bbox=${u.lng-0.006}%2C${u.lat-0.004}%2C${u.lng+0.006}%2C${u.lat+0.004}&layer=mapnik&marker=${u.lat}%2C${u.lng}`;
    document.getElementById("externalLink").href=`https://www.openstreetmap.org/?mlat=${u.lat}&mlon=${u.lng}#map=17/${u.lat}/${u.lng}`;
  }
  frame.onload=()=>loading.style.display="none";
  document.getElementById("viewer").showModal();
}
function simulate(){
  units.forEach(u=>{
    if(u.status==="stopped")return;
    const a=u.heading*Math.PI/180;
    const step=u.status==="alert"?.000085:.00006;
    u.lat+=Math.cos(a)*step+(Math.random()-.5)*.000015;
    u.lng+=Math.sin(a)*step+(Math.random()-.5)*.000015;
    u.heading=(u.heading+(Math.random()-.5)*8+360)%360;
    u.speed=Math.max(7,Math.min(72,u.speed+(Math.random()-.5)*4));
    markers.get(u.id).setLatLng([u.lat,u.lng]).setIcon(icon(u)).setPopupContent(popup(u));
    const trail=trails.get(u.id),pts=trail.getLatLngs();
    pts.push([u.lat,u.lng]);if(pts.length>26)pts.shift();trail.setLatLngs(pts);
  });
  if(selectedId)detail(units.find(u=>u.id===selectedId));
  render();
}

initMarkers();render();metrics();
map.fitBounds(L.latLngBounds(units.map(u=>[u.lat,u.lng])),{padding:[45,45]});

document.getElementById("searchInput").oninput=e=>{searchTerm=e.target.value.trim().toLowerCase();render()};
document.querySelectorAll(".filters button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".filters button").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");activeFilter=b.dataset.filter;render();
});
document.getElementById("fitAll").onclick=()=>map.fitBounds(L.latLngBounds(units.map(u=>[u.lat,u.lng])),{padding:[45,45]});
document.getElementById("closeDetail").onclick=()=>{selectedId=null;document.getElementById("detail").classList.add("hidden");render()};
document.getElementById("streetBtn").onclick=()=>openViewer("street");
document.getElementById("mapBtn").onclick=()=>openViewer("map");
document.getElementById("closeViewer").onclick=()=>{document.getElementById("viewer").close();document.getElementById("viewerFrame").src=""};
window.addEventListener("resize",()=>map.invalidateSize());
setInterval(simulate,1600);
