"use strict";
const thermalModel={
 region(x,y){
  if(x>=56.25&&x<=56.85&&y>=24.95&&y<=25.66)return 1;
  if(x>=51.35&&x<=54.98&&y>=23.96&&y<=25.55&&y>=24.05+.55*Math.max(0,x-54))return 0;
  return -1;
 },
 level(temp,base){
  const excess=Math.round(10*(temp-Math.max(...base)))/10;
  return excess>=1?2:excess>0?1:0;
 }
};
if(typeof module!=="undefined")module.exports=thermalModel;
else (()=>{
const root=document.getElementById("thermal"),pick=id=>document.getElementById(id);
const names=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let month=7,grid=JSON.parse(pick("sstBackup").textContent),loc,controller;
const fmt=v=>(v>0?"+":"")+v.toFixed(1)+"°C";
function render(){
 if(!loc)return;
 const {x,y}=loc,idx=thermalModel.region(x,y),reg=grid.regions[idx];
 const out=pick("tempReading");
 if(!reg){out.textContent="Outside the two regional reference areas.";pick("heatControls").hidden=true;return}
 pick("heatControls").hidden=false;
 const year=+pick("sstYear").value,series=reg.years[grid.years.indexOf(year)],pair=series[month];
 const [temp,delta]=pair,level=thermalModel.level(temp,reg.base);
 const colour=["#85ead4","#ffd07e","#ff9389"][level];
 const source=grid.source==="SeaTemperature.info"?"https://seatemperature.info/"+new Date(Date.UTC(2024,month,1)).toLocaleString("en",{month:"long",timeZone:"UTC"}).toLowerCase()+"/"+reg.id+"-water-temperature.html":"https://data.marine.copernicus.eu/product/SST_GLO_SST_L4_REP_OBSERVATIONS_010_011/description";
 out.innerHTML=`<div class="heatRow"><b style="background:${colour}">${["Normal","Watch","Bleaching Alert"][level]}</b> ${names[month]} ${year}</div>
 <div class="heatMeter" aria-hidden="true">${[0,1,2].map(i=>'<i style="background:'+(i===level?colour:'#31565d')+'"></i>').join("")}</div>
 <strong>${temp.toFixed(1)}°C</strong> <span>${fmt(delta)}</span>
 <div>${reg.name} · regional SST</div>
 <small>${names[month]} average ${reg.base[month].toFixed(1)}°C · ${grid.baseline}</small>
 <p>${["At or below the warmest reference month. Short heat spikes may still occur.","Above the usual summer peak. Check daily reef temperatures.","At least 1°C above the usual summer peak. Check reef surveys and daily heat exposure."][level]}</p>
 <small>Aug ${fmt(series[7][1])} · Sep ${fmt(series[8][1])}</small>
 <div><a target="_blank" rel="noopener" href="${source}">${grid.source}</a> · historical</div>`;
 pick("heatMonths").replaceChildren();
 series.forEach(([t,d],i)=>{
 const b=document.createElement("button");b.textContent=names[i];b.title=names[i]+" · "+t+"°C · "+fmt(d);
 b.setAttribute("aria-pressed",String(i===month));b.onclick=()=>{month=i;render();pick("heatMonths").children[i].focus({preventScroll:true})};pick("heatMonths").append(b);
 });
}
function years(){
 pick("sstYear").replaceChildren(...grid.years.map(y=>new Option(y,y)));
 pick("sstYear").value=grid.years.at(-1);render()
}
years();pick("sstYear").onchange=render;
fetch("sst_grid.json").then(r=>r.json()).then(g=>{if(g.regions?.length===2&&g.years?.join()===grid.years.join()&&g.source!==grid.source){grid=g;years()}}).catch(()=>{});
async function local(box,layers){
 controller?.abort();const req=controller=new AbortController(),out=pick("sensitive");
 const context=[];
 if(layers.includes(123))context.push("Reef habitat · screen hard corals for bleaching.");
 if(layers.includes(149))context.push("Seagrass · heat damage could reduce forage for dugongs and green turtles.");
 pick("heatContext").textContent=context.join(" ");
 out.textContent="Checking OBIS records…";
 const geometry="POLYGON(("+box.map(p=>p.join(" ")).join(",")+"))";
 const timer=setTimeout(()=>req.abort(),14000);
 const searches=[["Scleractinia","Direct · coral bleaching"],["Dugong dugon","Indirect · seagrass loss"],["Chelonia mydas","Indirect · seagrass loss"]];
 const results=await Promise.allSettled(searches.map(async ([scientificname,label])=>{
 const q=new URLSearchParams({geometry,scientificname,size:100});
 const d=await requestJSON("https://api.obis.org/v3/occurrence?"+q,req.signal);
 if(!Array.isArray(d.results))throw Error();
 const names=new Set();
 for(const row of d.results){
 const name=row.species||row.scientificName;
 if(!name||!Number.isFinite(row.decimalLatitude)||!Number.isFinite(row.decimalLongitude)||!inBox({lon:row.decimalLongitude,lat:row.decimalLatitude},box))continue;
 if(scientificname==="Scleractinia"?row.order==="Scleractinia"&&name.includes(" "):name===scientificname)names.add(name)
 }
 return names.size?label+" · "+[...names].sort().slice(0,5).join(", "):"";
 }));
 clearTimeout(timer);if(req!==controller)return;
 out.replaceChildren();
 for(const r of results)if(r.value)addLine(out,r.value);
 if(!out.childElementCount)out.textContent=results.every(r=>r.status==="rejected")?"OBIS unavailable. Species presence unverified.":"No verified matches in the records checked.";
 if(results.some(r=>r.status==="rejected")&&!results.every(r=>r.status==="rejected"))addLine(out,"Partial OBIS coverage.");
}
window.inspectHeat=(x,y,layers=[])=>{
 loc={x,y};root.hidden=false;render();
 const size=+pick("distance").value;
 pick("heatBox").textContent="Heat-sensitive species · "+size+" km box";
 local(boundsFor(x,y,size),layers);
};
pick("distance").addEventListener("change",()=>{if(loc&&areaPoint)window.inspectHeat(areaPoint.lon,areaPoint.lat,selected?.layers||[])});
})();

