let medium=0;
let inoculum=0;
let air=0;

let biomass=0;

let running=false;
let interval=null;

const liquid=document.getElementById("liquid");
const bubbles=document.getElementById("bubbles");
const impeller=document.getElementById("impeller");

const speciesSelect=document.getElementById("species");

const barMedium=document.getElementById("barMedium");
const barInoculum=document.getElementById("barInoculum");
const barAir=document.getElementById("barAir");

const tempSlider=document.getElementById("temp");
const phSlider=document.getElementById("ph");

const tempVal=document.getElementById("tempVal");
const phVal=document.getElementById("phVal");

const biomassDisplay=document.getElementById("biomass");
const phaseDisplay=document.getElementById("phase");

const airStatus=document.getElementById("airStatus");

const reactor=document.getElementById("reactor");

const popup=document.getElementById("popup");
const popupText=document.getElementById("popupText");
const popupOk=document.getElementById("popupOk");

/* ================= POPUP ================= */

function showPopup(msg){
popupText.textContent=msg;
popup.style.display="flex";
}

popupOk.onclick=()=>popup.style.display="none";

/* ================= DRAG DROP ================= */

document.querySelectorAll(".tool").forEach(tool=>{
tool.addEventListener("dragstart",e=>{
e.dataTransfer.setData("type",tool.dataset.type);
});
});

reactor.addEventListener("dragover",e=>e.preventDefault());

reactor.addEventListener("drop",e=>{

if(running){
showPopup("Cannot modify reactor during fermentation.");
return;
}

const type=e.dataTransfer.getData("type");

if(type==="medium"){
medium+=20;
speciesSelect.disabled=false;
}

if(type==="inoculum"){

if(!speciesSelect.value){
showPopup("Select Bacillus species first.");
return;
}

inoculum+=20;

animateInoculum();
}

if(type==="air"){
air+=20;
}

updateBars();

});
/* ================= MOBILE TAP SUPPORT ================= */

document.querySelectorAll(".tool").forEach(tool=>{

tool.addEventListener("click",()=>{

if(running){
showPopup("Cannot modify reactor during fermentation.");
return;
}

const type = tool.dataset.type;

/* MEDIUM */

if(type==="medium"){

if(medium>=100){
showPopup("Reactor already full.");
return;
}

medium+=20;
speciesSelect.disabled=false;

}

/* INOCULUM */

if(type==="inoculum"){

if(!speciesSelect.value){
showPopup("Select Bacillus species first.");
return;
}

if(inoculum>=100){
showPopup("Inoculum already sufficient.");
return;
}

inoculum+=20;

animateInoculum();

}

/* AERATION */

if(type==="air"){

if(air>=100){
showPopup("Maximum aeration reached.");
return;
}

air+=20;

}

updateBars();

});

});

/* ================= UPDATE BARS ================= */

function updateBars(){

barMedium.style.width=medium+"%";
barMedium.innerText=medium+"%";

barInoculum.style.width=inoculum+"%";
barInoculum.innerText=inoculum+"%";

barAir.style.width=air+"%";
barAir.innerText=air+"%";

liquid.style.height=medium+"%";

airStatus.innerText=
air<40?"Low":
air<70?"Medium":"High";

}

/* ================= INOCULUM ANIMATION ================= */

function animateInoculum(){

const drop=document.createElement("div");

drop.className="droplet";

reactor.appendChild(drop);

setTimeout(()=>{
drop.remove();
},1000);

}

/* ================= TEMPERATURE POPUP ================= */

tempSlider.oninput=()=>{

let v=parseFloat(tempSlider.value);

tempVal.innerText=v;

if(speciesSelect.value==="subtilis" && Math.abs(v-37)<0.5){

showPopup("Optimum temperature reached for Bacillus subtilis (37°C).");

}

if(speciesSelect.value==="amyloliquefaciens" && Math.abs(v-40)<0.5){

showPopup("Optimum temperature reached for Bacillus amyloliquefaciens (40°C).");

}

};

/* ================= PH POPUP ================= */

phSlider.oninput=()=>{

let v=parseFloat(phSlider.value);

phVal.innerText=v;

if(Math.abs(v-7)<0.1){

showPopup("Optimal pH reached for α-amylase production (pH 7).");

}

};

/* ================= BIOMASS GRAPH ================= */

const biomassChart=new Chart(
document.getElementById("biomassChart"),
{
type:"line",
data:{
labels:[],
datasets:[{
label:"Biomass (g/L)",
data:[],
borderColor:"green",
fill:false
}]
}
});

/* ================= START FERMENTATION ================= */

document.getElementById("start").onclick=()=>{

if(medium===0 || inoculum===0){
showPopup("Add medium and inoculum first.");
return;
}

running=true;

impeller.classList.add("spin");

biomass=0.2;

let Xmax=(medium*0.2)+(inoculum*0.1)+(air*0.05);

let mu=0.4;

interval=setInterval(()=>{

let temp=parseFloat(tempSlider.value);
let ph=parseFloat(phSlider.value);

let tempFactor=Math.exp(-Math.pow((temp-37)/8,2));
let phFactor=Math.exp(-Math.pow((ph-7)/1.2,2));

let growthRate=mu*biomass*(1-biomass/Xmax)*tempFactor*phFactor;

biomass+=growthRate;

/* ================= PHASE DETECTION ================= */

if(biomass<0.5)
phaseDisplay.innerText="Lag Phase";

else if(biomass<0.8*Xmax)
phaseDisplay.innerText="Exponential Phase";

else
phaseDisplay.innerText="Stationary Phase";

/* ================= STATIONARY PHASE ================= */

if(biomass>=Xmax*0.98){

biomass=Xmax;

running=false;

clearInterval(interval);

impeller.classList.remove("spin");

/* COLOR CHANGE */

liquid.style.background="rgba(200,150,80,0.9)";

showPopup("Stationary phase reached. Nutrient depletion prevents further growth.");

}

biomassDisplay.innerText=biomass.toFixed(2);

/* GRAPH UPDATE */

if(running){

biomassChart.data.labels.push("");
biomassChart.data.datasets[0].data.push(biomass);

biomassChart.update();

}

},1000);

};

/* ================= STOP ================= */

document.getElementById("stop").onclick=()=>{

running=false;

clearInterval(interval);

impeller.classList.remove("spin");

};

/* ================= RESET ================= */

document.getElementById("reset").onclick=()=>{

running=false;

clearInterval(interval);

medium=0;
inoculum=0;
air=0;
biomass=0;

updateBars();

liquid.style.height="0%";

phaseDisplay.innerText="Idle";

biomassDisplay.innerText="0.00";

speciesSelect.value="";
speciesSelect.disabled=true;

biomassChart.data.labels=[];
biomassChart.data.datasets[0].data=[];

biomassChart.update();

};

/* ================= PDF EXPORT ================= */

document.getElementById("download").onclick=()=>{

const { jsPDF }=window.jspdf;

const doc=new jsPDF();

doc.text("Batch α-Amylase Production Report",20,20);

doc.text(`Organism: ${speciesSelect.value}`,20,40);
doc.text(`Medium: ${medium}%`,20,50);
doc.text(`Inoculum: ${inoculum}%`,20,60);
doc.text(`Aeration: ${air}%`,20,70);

doc.text(`Temperature: ${tempVal.innerText} °C`,20,80);
doc.text(`pH: ${phVal.innerText}`,20,90);

doc.text(`Final Biomass: ${biomass.toFixed(2)} g/L`,20,100);

doc.addPage();

doc.addImage(biomassChart.toBase64Image(),"PNG",20,20,170,80);

doc.save("Fermentation_Report.pdf");

};