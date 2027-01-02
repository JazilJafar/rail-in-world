const trainnum = document.getElementById("trainnumber");
const searchbtn = document.getElementById("searchbtn");
const status = document.getElementById("status");
const routepanel = document.getElementById("routepanel");
const routetitle = document.getElementById("routetitle");
const routeinfo = document.getElementById("routeinfo");
const routedistance = document.getElementById("routedist");
const stationlist = document.getElementById("stationlist");
let map;
let routelayer;
let stationlayer;
const playbtn = document.getElementById("playbtn");
let trainmarker;
let trainpath = [];
let progress = 0;
let animation;
function calcdist(data){
    const coordinates = data.geojson?.geometry?.coordinates;
    if (!coordinates || coordinates.length < 2) {
        return null;
    }
    let distance = 0;
    for (let i = 1; i < coordinates.length; i++) {
        const previous = L.latLng(
            coordinates[i - 1][1],
            coordinates[i - 1][0]
        );
        const current = L.latLng(
            coordinates[i][1],
            coordinates[i][0]
        )
        distance += previous.distanceTo(current);
    }
    return distance / 1000;
}
function drawroute(data){
    if(!map){
        map = L.map("map").setView([20.5937, 78.9629], 5);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(map);
        stationlayer = L.layerGroup().addTo(map);
        } if(routelayer){
            map.removeLayer(routelayer);
        }
        stationlayer.clearLayers();
        routelayer = L.geoJSON(data.geojson, {
            style: {
                 color: "#287a48",
            weight: 4,
            opacity: 0.9
            }
    }).addTo(map);
    data.stops.forEach(station => {
        if(!Number.isFinite(station.lat) || !Number.isFinite(station.lng)){
            return;
        }
        const popup = document.createElement("span");
        popup.textContent = `${station.name} (${station.code})`;
        L.circleMarker([station.lat, station.lng], {
            radius: 4,
            color: "#287a48",
            fillColor: "#fff",
            fillOpacity: 1,
            weight: 2
        }).bindPopup(popup).addTo(stationlayer);
    })
    map.invalidateSize();
    if(routelayer.getBounds().isValid()){
        map.fitBounds(routelayer.getBounds(), {
            padding: [20, 25]
        })
    }
}
function stoptrain() {
    clearInterval(animation);
    animation = null;
playbtn.textContent = "Play Journey";
}
function setuptrain(data){
    stoptrain();
    if (trainmarker) {
        map.removeLayer(trainmarker);
        trainmarker = null;
    }
    progress = 0;
    playbtn.disabled = true;
    if (data.geojson?.geometry?.type !== "LineString") {
        return;
    }
    trainpath = data.geojson.geometry.coordinates.map(
        ([lng, lat]) => [lat, lng]
    )
    if (trainpath.length < 2) {
    return;
}
    const icon = L.divIcon({
        className: "trainicon",
        html: "🚆",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
    trainmarker = L.marker(trainpath[0], { icon }).addTo(map);
    playbtn.disabled = false;
}
function playtrain(){
    if(!trainmarker) return;
    if(animation){
        stoptrain();
        return
    }
    if(progress >= 1){
        progress = 0;
    }
    playbtn.textContent = "Puase";
    animation = setInterval(() => {
        progress = Math.min(1, progress + 0.001);
        const position = progress * (trainpath.length - 1);
        const index = Math.min(
            Math.floor(position),
            trainpath.length - 2
        );
        const fraction = position - index;
        const current = trainpath[index];
        const next = trainpath[index + 1];
        const lat = current[0] + (next[0] - current[0]) * fraction;
        const lng = current[1] + (next[1] - current[1]) * fraction;
        trainmarker.setLatLng([lat, lng]);
        if(progress >= 1){
            stoptrain();
            playbtn.textContent = "replay";
        }
    }, 30);
}
playbtn.addEventListener("click", playtrain);
async function searchtrain(){
    const trainnumber = trainnum.value.trim();
    if(!/^\d{5}$/.test(trainnumber)){
        status.textContent = "Please enter a valid 5-digit train number.";
        return;
    }
    status.textContent = "fetching train route...";
    searchbtn.disabled = true;
stoptrain();
routepanel.hidden = true;
    try {
        const response = await fetch(`/api/train/${trainnumber}`);
        const result = await response.json();
        if(!response.ok || !result.success){
            throw new Error(result.message || "Route not found");
        }
        const stations = result.data.stops;
        if(!stations || stations.length === 0){
            throw new Error("No stations found");
        }
        routetitle.textContent = `Train ${trainnumber}`;
        routeinfo.textContent = `${stations[0].name} → ${stations[stations.length - 1].name}`;
        stationlist.replaceChildren();
        stations.forEach(station => {
            const li = document.createElement("li");
            li.textContent = `${station.name} (${station.code})`;
            stationlist.appendChild(li);
        })
        routepanel.hidden = false;
         drawroute(result.data);
         const distance = calcdist(result.data);
         routedistance.textContent = distance === null ? "Route distance unvailabe sob" : `Route distance: ${distance.toFixed(1)} km`;
setuptrain(result.data);
        status.textContent = `${stations.length} route stations found`;
    } catch (error) {
        status.textContent = error.message;
    } finally {
        searchbtn.disabled = false;
    }
}
// function searchtrain() {
//     const trainnumber = trainnum.value.trim();
//     if (!trainnumber){
//         status.textContent = "Please enter a train number.";
//         return;
//     }
//     if (!/^\d{5}$/.test(trainnumber)) {
//         status.textContent = "Please enter a valid 5-digit train number.";
//         return;
//     }
//     status.textContent = `Train ${trainnumber} selected`;
// }
searchbtn.addEventListener("click", searchtrain);
trainnum.addEventListener("keydown", event => {
    if(event.key === "Enter" && !searchbtn.disabled){
        searchtrain();
    }
})