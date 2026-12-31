const trainnum = document.getElementById("trainnumber");
const searchbtn = document.getElementById("searchbtn");
const status = document.getElementById("status");
function searchtrain() {
    const trainnumber = trainnum.value.trim();
    if (!trainnumber){
        status.textContent = "Please enter a train number.";
        return;
    }
    if (!/^\d{5}$/.test(trainnumber)) {
        status.textContent = "Please enter a valid 5-digit train number.";
        return;
    }
    status.textContent = `Train ${trainnumber} selected`;
}
searchbtn.addEventListener("click", searchtrain);
trainnum.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        searchtrain();
    }
});