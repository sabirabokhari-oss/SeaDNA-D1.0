const field = id=>document.getElementById(id);
let areaPoint, areaBounds, apiToken="", pendingArea;
const imports={survey:[],fishing:[]};
const yearBox=field("period");
for(let year=new Date().getFullYear();year>=2013;year--) yearBox.add(new Option(year,year));
const methodLinks=[
  ["IUCN · Environmental DNA","https://iucn.org/resources/issues-brief/environmental-dna"],
  ["GBIF · Occurrence API","https://techdocs.gbif.org/en/openapi/v1/occurrence"],
  ["Global Fishing Watch · Regional reports","https://globalfishingwatch.org/our-apis/documentation/docs/v3/4wings/report"],
  ["GFW · Effort and coverage","https://globalfishingwatch.org/dataset-and-code-fishing-activity/"]
];
field("source-list").insertAdjacentHTML("beforeend",methodLinks.map(ref=>"<li>"+link(ref)+"</li>").join(""));
function boundsFor(lon,lat,km){
  const dy=km/222.64,dx=dy/Math.cos(lat*Math.PI/180);
  return [[lon-dx,lat-dy],[lon+dx,lat-dy],[lon+dx,lat+dy],[lon-dx,lat+dy],[lon-dx,lat-dy]];
}
function drawSelection(){
  if(!areaBounds)return;
  ctx.save();
  ctx.beginPath();
  trace(areaBounds);
  ctx.fillStyle="#6efcdf35";
  ctx.fill();
  ctx.lineWidth=2;
  ctx.strokeStyle="white";
  ctx.setLineDash([5,3]);
  ctx.stroke();
  ctx.restore();
}
function chooseArea(lon,lat,name){
  areaPoint={lon,lat,name};
  if(!name){
    inspectSite(null);
    detail.innerHTML="<h3>Custom area</h3><p>See the selected square below. Choose a numbered site to return to the habitat guide.</p>";
  }
  compareArea();
}
async function requestJSON(url,signal,options={}){
  const response=await fetch(url,{...options,signal,referrerPolicy:"no-referrer",redirect:"error"});
  if(!response.ok)throw Error(String(response.status));
  return response.json();
}
let fishKey;
async function fishRecords(box,year,signal){
  const api="https://api.gbif.org/v1/";
  if(!fishKey){
    const match=await requestJSON(api+"species/match?name=Actinopterygii&rank=CLASS&kingdom=Animalia",signal);
    if(!match.usageKey||match.rank!=="CLASS"||match.matchType!=="EXACT")throw Error("Taxonomy unavailable");
    fishKey=match.acceptedUsageKey||match.usageKey;
  }
  const polygon=box.map(([x,y])=>x.toFixed(6)+" "+y.toFixed(6)).join(",");
  const query=new URLSearchParams({taxonKey:fishKey,geometry:"POLYGON(("+polygon+"))",year,hasCoordinate:true,hasGeospatialIssue:false,occurrenceStatus:"PRESENT",limit:300});
  const url=api+"occurrence/search?"+query;
  const result=await requestJSON(url,signal);
  if(!Array.isArray(result.results)||!Number.isFinite(result.count))throw Error("Invalid occurrence response");
  const dna=result.results.filter(row=>/\beDNA\b|environmental DNA/i.test([row.samplingProtocol,row.datasetName,row.occurrenceRemarks].join(" ")));
  return {count:result.count,url,dna,examined:result.results.length,names:[...new Set(result.results.map(r=>r.species).filter(Boolean))]};
}
function inBox(row,box){
  return row.lon>=box[0][0]&&row.lon<=box[2][0]&&row.lat>=box[0][1]&&row.lat<=box[2][1];
}
function summarizeEffort(data,year){
  if(!Array.isArray(data.entries))throw Error("Unexpected report");
  const rows=data.entries.flatMap(group=>{
    if("hours" in group)return [group];
    const key=Object.keys(group).find(k=>k.startsWith("public-global-fishing-effort"));
    if(!key||!Array.isArray(group[key]))throw Error("Unknown dataset");
    return group[key];
  }).filter(row=>String(row.date).slice(0,4)===String(year));
  if(!rows.length)return null;
  if(rows.some(r=>typeof r.hours!=="number"||!Number.isFinite(r.hours)||r.hours<0))throw Error("Invalid hours");
  return rows.reduce((sum,r)=>sum+r.hours,0);
}
async function annualEffort(box,year,signal){
  if(imports.fishing.length){
    const rows=imports.fishing.filter(r=>r.year===year&&inBox(r,box));
    return rows.length?rows.reduce((n,r)=>n+r.hours,0):null;
  }
  if(!apiToken)return null;
  const params=new URLSearchParams({"spatial-resolution":"LOW","temporal-resolution":"YEARLY","group-by":"FLAG","datasets[0]":"public-global-fishing-effort:latest","date-range":year+"-01-01,"+(year+1)+"-01-01",format:"JSON"});
  const data=await requestJSON("https://gateway.api.globalfishingwatch.org/v3/4wings/report?"+params,signal,{
    method:"POST",headers:{Authorization:"Bearer "+apiToken,"Content-Type":"application/json"},
    body:JSON.stringify({geojson:{type:"Polygon",coordinates:[box]}})
  });
  return summarizeEffort(data,year);
}
function addLine(node,text,tag="p"){
  const line=document.createElement(tag);
  line.textContent=text;
  node.append(line);
  return line;
}
function showEvidence(rows){ pressureUpdate(rows);
  const obs=field("observations"),dna=field("detections"),eff=field("effort");
  for(const node of [obs,dna,eff])node.replaceChildren();
  const connected=!!(apiToken||imports.fishing.length);
  for(const row of rows){
    const {year,fish,hours,survey}=row;
    const label=year+" · ";
    if(fish){
      const source=addLine(obs,label+fish.count.toLocaleString()+" records","a");
      source.href=fish.url;
      source.target="_blank";source.rel="noopener";source.className="text-link";
      if(fish.names.length)addLine(obs,fish.names.slice(0,3).join(", "),"small");
    }else addLine(obs,label+(row.fishError?"GBIF unavailable":"Checking…"));
    const names=[...new Set(survey.map(r=>r.species))];
    addLine(dna,label+(survey.length?survey.length+" imported detections":"No imported detections"));
    if(names.length)addLine(dna,names.slice(0,4).join(", "),"small");
    if(fish){
      addLine(dna,fish.dna.length+" explicit eDNA mentions in "+fish.examined+" GBIF records screened.","small");
      for(const record of fish.dna.slice(0,3)){
        if(!record.key)continue;
        const a=addLine(dna,record.species||"Review record","a");
        a.href="https://www.gbif.org/occurrence/"+encodeURIComponent(record.key);
        a.className="text-link";a.target="_blank";a.rel="noopener";
      }
    }
    if(fp.checked)addLine(obs,label+"OBIS · all taxa · "+(row.obis??"Checking…"));
    if(connected)addLine(eff,label+(row.effortError?row.effortError:hours===undefined?"Checking…":hours===null?"No reported cells":hours.toLocaleString("en",{maximumFractionDigits:2})+" h"));
  }
  addLine(obs,"Ray-finned fish, including any inland records. Names sampled from up to 300 records per year.","small");
  addLine(dna,"Mentions need verification and can overlap GBIF counts. Missing detections leave presence uncertain.","small");
  addLine(eff,imports.fishing.length?"Imported grid records":apiToken?"GFW AIS report":"Connect GFW or load an effort CSV below to compare fishing hours.");
  field("reading").textContent=interpret(rows);
}
function interpret(rows){
  const overlap=rows.filter(row=>row.hours>0&&(row.fish?.count>0||row.survey.length));
  let message=overlap.length?"Fish records or eDNA detections overlap apparent fishing in "+overlap.map(r=>r.year).join(" and ")+". Check survey timing and gear types to investigate exposure.":"Insufficient evidence of fishing and biodiversity overlap in this area.";
  const [recent,previous]=rows;
  if(rows.every(r=>Number.isFinite(r.hours))){
    const delta=recent.hours-previous.hours;
    message+=" Reported effort changed by "+(delta>0?"+":"")+delta.toFixed(2)+" hours. Compare coverage before interpreting this difference.";
  }
  return message;
}
async function compareArea(){
  if(!areaPoint)return;
  pendingArea?.abort();
  const controller=new AbortController();
  pendingArea=controller;
  const {lat,lon,name}=areaPoint;
  const size=Number(field("distance").value);
  const box=boundsFor(lon,lat,size);
  areaBounds=box;
  draw();
  field("area-title").textContent=name||"Selected area";
  field("where").textContent=lat.toFixed(4)+"° N · "+lon.toFixed(4)+"° E · Approx. "+size+" × "+size+" km · Includes any land inside the square.";
  const rows=[+yearBox.value,+yearBox.value-1].map(year=>({year,survey:imports.survey.filter(r=>r.year===year&&inBox(r,box))}));
  showEvidence(rows);
  const timeout=setTimeout(()=>controller.abort(),25000);
  const jobs=rows.flatMap(row=>[
    ...(fp.checked?[obisCount(box,row.year,controller.signal).then(n=>row.obis=n).catch(()=>row.obis="Unavailable")]:[]),
    fishRecords(box,row.year,controller.signal).then(data=>row.fish=data).catch(()=>row.fishError=true),
    annualEffort(box,row.year,controller.signal).then(value=>row.hours=value).catch(error=>row.effortError=["401","403"].includes(error.message)?"Check token permissions":"Report unavailable")
  ]);
  await Promise.all(jobs.map(job=>job.finally(()=>{if(pendingArea===controller)showEvidence(rows)})));
  clearTimeout(timeout);
}

function importRows(text,type){
  const lines=text.trim().split(/\r?\n/);
  function cells(line){
    const values=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    return values.map(value=>value.trim().replace(/^"|"$/g,"").replace(/""/g,'"'));
  }
  const headers=cells(lines.shift()).map(key=>key.toLowerCase());
  if(!lines.length)throw Error("Empty file");
  return lines.filter(line=>line.trim()).map((line,index)=>{
    const cellsInRow=cells(line);
    const get=(...keys)=>keys.map(key=>cellsInRow[headers.indexOf(key)]).find(value=>value?.trim());
    const date=get("date","eventdate")||"";
    const year=Number(date.slice(0,4));
    const lat=Number(get("lat","decimallatitude","latitude"));
    const lon=Number(get("lon","decimallongitude","longitude"));
    const species=get("species","scientificname");
    const hours=Number(get("fishing_hours","hours"));
    const validDate=/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date);
    if(!validDate||!(Math.abs(lat)<=90&&Math.abs(lon)<=180)||cellsInRow.length!==headers.length||
      (type==="survey"?!species:!Number.isFinite(hours)||hours<0))throw Error("Check CSV row "+(index+2));
    return {lat,lon,year,species,hours};
  });
}
const fileStatus=field("file-status");
for(const type of ["survey","fishing"]){
  const input=field(type);
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file)return;
    try{
      if(file.size>15000000)throw Error("Choose a CSV under 15 MB");
      const records=importRows(await file.text(),type);
      if(file!==input.files[0])return;
      imports[type]=records;
      fileStatus.textContent=records.length+" rows loaded.";
      compareArea();
    }catch(error){
      input.value="";
      fileStatus.textContent=error.message+". Existing data retained.";
    }
  };
}
field("remove-files").onclick=()=>{
  for(const type of ["survey","fishing"]){imports[type]=[];field(type).value=""}
  fileStatus.textContent="Imports cleared.";
  compareArea();
};
field("connect").onclick=()=>{
  const key=field("gfw-key");
  apiToken=key.value.trim().replace(/^Bearer\s+/i,"");
  key.value="";
  fileStatus.textContent=imports.fishing.length?"Clear imports to use the API.":apiToken?"Requesting GFW data.":"Enter a token.";
  compareArea();
};
field("forget").onclick=()=>{
  apiToken="";field("gfw-key").value="";
  fileStatus.textContent="Token cleared.";
  compareArea();
};
yearBox.onchange=field("distance").onchange=field("retry").onclick=compareArea;


