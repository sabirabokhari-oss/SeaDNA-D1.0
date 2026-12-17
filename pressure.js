const fp = document.getElementById("pressure");
const samples = [["Al Dhafra offshore",53.185,25.499],["Dubai offshore",55.185,25.398],["Khor Fakkan",56.471,25.38]];
let fpHours=null,fpRows=[],fpSource;
const heat=h=>h<=0?"#c8dcde":h<1?"#ffdc83":h<10?"#ff905c":"#fa4672";
function groupHours(rows,year){
 const sums=new Map();
 for(const r of rows){
  if(r.year!==year)continue;
  const key=r.lon+","+r.lat;
  if(!sums.has(key))sums.set(key,{lon:r.lon,lat:r.lat,hours:0});
  sums.get(key).hours+=r.hours;
 }
 return [...sums.values()];
}
function pressureUpdate(rows){
 fpHours=rows[0].hours;
 if(fpSource!==imports.fishing||fpRows.year!==+yearBox.value){
   fpSource=imports.fishing;
   fpRows=groupHours(fpSource,+yearBox.value);
   fpRows.year=+yearBox.value;
 }
 if(fp.checked)draw();
}
function drawPressure(){
 if(!fp.checked)return;
 ctx.save();
 const grid=imports.fishing.length>0;
 const measured=apiToken||grid;
 const points=grid?fpRows:measured?[]:samples.map(([name,lon,lat],i)=>({name,lon,lat,i}));
 if(measured&&areaBounds&&Number.isFinite(fpHours)){
   ctx.beginPath();trace(areaBounds);ctx.fillStyle=heat(fpHours)+"55";ctx.fill("evenodd");
 }
 for(const p of points){
   const [x,y]=project([p.lon,p.lat]);
   if(x<0||y<0||x>width||y>height)continue;
   ctx.beginPath();
   if(grid)ctx.arc(x,y,5,0,2*Math.PI);
   else{ctx.moveTo(x,y-10);ctx.lineTo(x+9,y);ctx.lineTo(x,y+10);ctx.lineTo(x-9,y);ctx.closePath()}
   ctx.fillStyle=grid?heat(p.hours):"#ffd07c";ctx.fill();
   ctx.strokeStyle="#09252e";ctx.lineWidth=1.5;ctx.stroke();
   if(!grid){ctx.fillStyle="#09252e";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText("ABC"[p.i],x,y+4)}
 }
 ctx.restore();
 const value=Number.isFinite(fpHours)?fpHours.toFixed(2)+" h · "+(fpHours/(+field("distance").value)**2).toPrecision(3)+" h/km² of selected square":"See area report for availability";
 field("fpLegend").textContent=measured?yearBox.value+" · "+(grid?fpRows.length+" imported locations · ":"GFW AIS · ")+value:"◆  Three approximate GFW map readings · Sep–Dec 2026";
 field("fpScale").hidden=!measured;
 field("fpSamples").hidden=!!measured;
}
function snapPressure(x,y){
 if(!fp.checked)return;
 const rows=imports.fishing.length?fpRows:apiToken?[]:samples.map(([name,lon,lat])=>({name,lon,lat}));
 let best=13,hit;
 for(const p of rows){
  const [a,b]=project([p.lon,p.lat]),d=Math.hypot(x-a,y-b);
  if(d<best){best=d;hit=p}
 }
 return hit;
}
fp.onchange=()=>{
 field("fpPanel").hidden=!fp.checked;
 if(fp.checked&&!apiToken&&!imports.fishing.length){scope="uae";fitMap()}
 else redraw();
 if(fp.checked&&areaPoint)compareArea();
};
field("fpConnect").onclick=()=>{
 const d=document.querySelector("#evidence details");d.open=true;d.scrollIntoView({block:"center"});
};
samples.forEach(([name,lon,lat],i)=>{
 const b=document.createElement("button");b.textContent="ABC"[i]+"  "+name;
 b.onclick=()=>{
 centerX=lon;centerY=mercator(lat);scale=baseScale*4;redraw();selectPixel(width/2,height/2);
 field("viewport").scrollIntoView({block:"center"});
 };
 field("fpSamples").append(b);
});
async function obisCount(box,year,signal){
 const geometry="POLYGON(("+box.map(p=>p.join(" ")).join(",")+"))";
 const q=new URLSearchParams({geometry,startdate:year+"-01-01",enddate:year+"-12-31",size:"1"});
 const data=await requestJSON("https://api.obis.org/v3/occurrence?"+q,signal);
 if(!Number.isSafeInteger(data.total)||data.total<0)throw Error("Invalid OBIS count");
 return data.total;
}
