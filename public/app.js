const trainnum = document.getElementById("trainnumber");
const searchbtn = document.getElementById("searchbtn");
const status = document.getElementById("status");
const routepanel = document.getElementById("routepanel");
const routetitle = document.getElementById("routetitle");
const routeinfo = document.getElementById("routeinfo");
const stationlist = document.getElementById("stationlist");
let map;
let routelayer;
let stationlayer;
function drawroute(data){
    if(!map){
        map = L.map("map").setView([20.5937, 78.9629], 5);
        L.tileLayer("https://tiles.openstreetmap.org/{z}/{x}/{y}.png", {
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
async function searchtrain(){
    const trainnumber = trainnum.value.trim();
    if(!/^\d{5}$/.test(trainnumber)){
        status.textContent = "Please enter a valid 5-digit train number.";
        return;
    }
    status.textContent = "fetching train route...";
    searchbtn.disabled = true;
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