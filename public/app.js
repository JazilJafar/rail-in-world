const trainnum = document.getElementById("trainnumber");
const searchbtn = document.getElementById("searchbtn");
const status = document.getElementById("status");
const routepanel = document.getElementById("routepanel");
const routetitle = document.getElementById("routetitle");
const routeinfo = document.getElementById("routeinfo");
const stationlist = document.getElementById("stationlist");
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
        routeinfo.textContent = `${stations[stations.length - 1].name}`;
        stationlist.replaceChildren();
        stations.forEach(station => {
            const li = document.createElement("li");
            li.textContent = `${station.name} (${station.code})`;
            stationlist.appendChild(li);
        })
        routepanel.hidden = false;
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