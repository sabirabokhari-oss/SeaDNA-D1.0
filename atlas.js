const coastline = [[[51.36,24.21],[51.43,24.25],[51.51,24.27],[51.56,24.31],[51.62,24.29],[51.68,24.24],[51.75,24.19],[51.82,24.14],[51.87,24.13],[51.94,24.14],[52.02,24.17],[52.14,24.15],[52.24,24.15],[52.28,24.15],[52.34,24.12],[52.44,24.12],[52.5,24.15],[52.56,24.17],[52.6,24.19],[52.64,24.18],[52.66,24.15],[52.7,24.12],[52.77,24.12],[52.84,24.1],[52.96,24.09],[53.06,24.12],[53.14,24.1],[53.25,24.11],[53.35,24.12],[53.43,24.13],[53.48,24.14],[53.53,24.16],[53.61,24.17],[53.67,24.15],[53.73,24.2],[53.8,24.18],[53.88,24.2],[53.96,24.18],[54.03,24.2],[54.08,24.24],[54.14,24.25],[54.18,24.3],[54.24,24.28],[54.31,24.3],[54.37,24.32],[54.43,24.34],[54.47,24.37],[54.49,24.43],[54.53,24.47],[54.56,24.52],[54.6,24.55],[54.61,24.59],[54.65,24.64],[54.68,24.71],[54.71,24.75],[54.75,24.78],[54.78,24.81],[54.83,24.85],[54.9,24.91],[54.96,24.94],[55.05,25.03],[55.05,23.74],[51.36,23.74]],[[52.26,24.54],[52.28,24.55],[52.31,24.52],[52.32,24.48],[52.3,24.46],[52.27,24.48]],[[52.53,24.3],[52.54,24.36],[52.57,24.41],[52.61,24.4],[52.63,24.37],[52.62,24.33],[52.58,24.3]],[[53.07,24.57],[53.06,24.6],[53.08,24.63],[53.1,24.61],[53.1,24.58]],[[53.19,24.24],[53.22,24.27],[53.25,24.27],[53.29,24.23],[53.28,24.2],[53.22,24.21]],[[53.65,24.25],[53.68,24.35],[53.74,24.37],[53.8,24.34],[53.88,24.29],[53.89,24.27],[53.85,24.24],[53.76,24.22],[53.69,24.23]],[[51.82,24.24],[51.86,24.28],[51.89,24.27],[51.91,24.23],[51.86,24.22]],[[54.31,24.4],[54.32,24.45],[54.35,24.48],[54.38,24.49],[54.4,24.46],[54.44,24.42],[54.45,24.4],[54.41,24.38],[54.35,24.39]],[[54.38,24.51],[54.43,24.56],[54.48,24.58],[54.5,24.55],[54.49,24.52],[54.44,24.49]],[[54.5,24.45],[54.52,24.49],[54.56,24.52],[54.6,24.5],[54.6,24.46],[54.56,24.42]],[[54.42,24.46],[54.44,24.5],[54.47,24.5],[54.48,24.46],[54.46,24.43]]];

const wetlands = "https://rsis.ramsar.org/sites/default/files/rsiswp_search/exports/Ramsar-Sites-annotated-summary-United-Arab-Emirates.pdf";
const categories = [
  [140,"Mangroves","#68efaa"],[149,"Seagrass","#82dbff"],[123,"Coral reefs","#ff907a"],
  [142,"Macroalgae","#d2b4ff"],[146,"Saltmarsh","#ffc5ed"],[127,"Protected areas","#ffcf73"],[141,"Marine habitats","#55e7e4"]
];
const associations = {
  "eastern-mangroves":[140,127], "sir-bani-yas":[140], "bu-tinah":[149,142,127],
  "ras-ghanada":[123,127], marawah:[127,140,149,123], "al-yasat":[127,149,123], "bul-syayeef":[127,140,149,146]
};
for (const site of habitatSites) {
  site.area="ad";
  site.layers=associations[site.id];
  if (site.id==="bul-syayeef") site.refs.push(["Ramsar habitat inventory",wetlands]);
  if (site.id==="ras-ghanada") site.refs.push(["Abu Dhabi Maritime guide","https://www.admaritime.ae/wp-content/uploads/2025/12/ABU_DHABI_MARITIME_MPA_Guide_2020.pdf#page=10"]);
}
for (const [id,name,location,lat,lon,layers,about] of [
  ["kalba","Khor Kalba","Sharjah · Gulf of Oman",24.998,56.363,[140,127],"Mature grey mangroves shelter the breeding grounds of the white-collared kingfisher near the east coast."],
  ["zorah","Al Zora","Ajman Creek",25.426,55.483,[140,127],"Mangrove stands meet mudflats and tidal creeks here. Greater flamingos visit during winter."],
  ["khor","Ras Al Khor","Dubai Creek",25.192,55.322,[140,127],"This sanctuary at the head of Dubai Creek contains lagoons, mangroves and tidal flats used by wintering waterbirds."],
  ["jabal","Jabal Ali","Dubai · southwest coast",24.949,54.934,[123,149,140,127],"Seagrass supports young fish, green turtles and dugongs. Reefs, mangroves and sandy shores share the sanctuary."],
  ["sir","Sir Bu Nair","Sharjah · offshore island",25.232,54.219,[123,127],"The island supports reef fish, coral communities and nesting hawksbill turtles."]
]) habitatSites.push({id,name,location,lat,lon,layers,about,area:"uae",refs:[["Ramsar UAE inventory",wetlands]]});

const one = selector=>document.querySelector(selector);
const atlas=one("#habitat-map");
const viewport=one("#viewport");
const canvas=one("#cartography");
const ctx=canvas.getContext("2d");
const pins=one("#map-pins");
const siteList=one("#map-sites");
const detail=one("#map-detail");
const active=new Set([140,149,123,142,146,127]);
let scope="ad", selected=habitatSites.find(site=>site.id==="bu-tinah"), visibleSites=[];
let width,height,centerX,centerY,scale,baseScale,refreshTimer;
const mercator=lat=>Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI;
const project=([lon,lat])=>[width/2+(lon-centerX)*scale,height/2+(centerY-mercator(lat))*scale];
const limit=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const layerName=id=>categories.find(row=>row[0]===id)[1];
const displayColor=site=>categories.find(([id])=>id===(site.layers.find(layer=>active.has(layer))??141))[2];
const siteMatches=(site,id)=>id===141 ? site.area==="ad" : site.layers.includes(id);
const inScope=site=>scope==="uae" || site.area==="ad";

one("#switches").innerHTML=categories.map(([id,name,color])=>
  `<label style="--tone:${color}"><input type="checkbox" value="${id}" ${active.has(id)?"checked":""}><i></i>${name}<small></small></label>`).join("");
function inspectSite(site) {
  selected=site;
  for(const button of atlas.querySelectorAll("[data-site]")) button.setAttribute("aria-pressed",String(button.dataset.site===site?.id));
  if(!site) {
    detail.innerHTML="<h3>Choose a layer</h3><p>Switch on one or more habitats to see matching sites.</p>";
    return;
  }
  detail.innerHTML=`<p class="eyebrow">Site guide</p><h3>${site.name}</h3><p class="muted">${site.location}</p>
  <div class="tags">${site.layers.map(id=>'<span>'+layerName(id)+'</span>').join("")}</div>
  <p>${site.about}</p><p class="muted">${site.lat.toFixed(3)}° N · ${site.lon.toFixed(3)}° E</p>
  <div class="links">${site.refs.map(link).join("")}</div>`;
}
function filterMap(){
  visibleSites=habitatSites.filter(site=>inScope(site)&&[...active].some(id=>siteMatches(site,id)));
  for(const input of one("#switches").querySelectorAll("input")){
    input.checked=active.has(+input.value);
    input.parentElement.querySelector("small").textContent=habitatSites.filter(site=>inScope(site)&&siteMatches(site,+input.value)).length;
  }
  one("#clear").textContent=active.size?"Clear all":"Select all";
  one("#map-count").textContent=visibleSites.length+" of "+habitatSites.filter(inScope).length+" sites";
  pins.innerHTML=visibleSites.map((site,i)=>`<button style="--tone:${displayColor(site)}" aria-label="${site.name}" title="${site.name}" data-site="${site.id}">${i+1}</button>`).join("");
  siteList.innerHTML=visibleSites.map((site,i)=>`<button data-site="${site.id}" style="--tone:${displayColor(site)}"><b>${i+1}</b> ${site.name}</button>`).join("");
  if(selected||!areaPoint)inspectSite(visibleSites.includes(selected)?selected:visibleSites[0]);
  redraw();
}
one("#switches").onchange=event=>{
  const input=event.target;
  if(input.checked) active.add(+input.value);
  else active.delete(+input.value);
  filterMap();
};
one("#clear").onclick=()=>{
  if(active.size) active.clear();
  else categories.forEach(([id])=>active.add(id));
  filterMap();
};
for (const container of [pins,siteList]) container.onclick=event=>{
  const target=event.target.closest("[data-site]");
  if(!target) return;
  const site=visibleSites.find(item=>item.id===target.dataset.site);
  inspectSite(site);
  chooseArea(site.lon,site.lat,site.name);
  if(container===siteList){
    centerX=site.lon;
    centerY=mercator(site.lat);
    scale=Math.max(scale,baseScale*2.5);
    redraw();
  }
  one("#evidence").scrollIntoView({block:"nearest"});
};

const mainland=coastline[0].slice(0,-3);
mainland.push([54.99,24.98],[55.14,25.09],[55.26,25.23],[55.34,25.31],[55.47,25.44],[55.57,25.55],[55.73,25.61],[55.83,25.70],[55.96,25.90],[56.05,26.07],[56.15,26.24],[56.35,26.38],[56.45,26.1],[56.37,25.78],[56.26,25.61],[56.36,25.45],[56.37,25.18],[56.35,24.98],[56.46,24.80],[56.73,24.48],[57.21,24],[58,23],[60,19],[49,19],[49,25],[50.8,25.95],[51.5,25.9],[51.62,25.1],[51.48,24.52],[51.27,24.34]);
function trace(coords){
  coords.forEach((point,index)=>{
    const [x,y]=project(point);
    if(index===0)ctx.moveTo(x,y);
    else ctx.lineTo(x,y);
  });
  ctx.closePath();
}
const inverseMercator=y=>Math.atan(Math.sinh(y*Math.PI/180))*180/Math.PI;
const tiles=new Map();
let overlays=[];
function draw(){
  if(atlas.hidden||!width)return;
  ctx.fillStyle="#094351";
  ctx.fillRect(0,0,width,height);
  ctx.fillStyle="#315952";
  ctx.strokeStyle="#68a59c";
  for(const ring of [mainland,...coastline.slice(1)]){
    ctx.beginPath();trace(ring);ctx.fill();ctx.stroke();
  }
  const base=one("#basemap").value;
  const satellite=base==="satellite";
  const z=limit(Math.ceil(Math.log2(scale*360/256)),5,14);
  const count=2**z, side=scale*360/count;
  const left=(centerX+180)*scale-width/2, top=(180-centerY)*scale-height/2;
  let loaded=0,requested=0;
  for(let x=Math.floor(left/side);base!=="local"&&x*side<left+width;x++){
    for(let y=Math.floor(top/side);y*side<top+height;y++){
      const key=z+"/"+x+"/"+y;
      if(!tiles.has(key)){
        const tile=new Image();
        tile.onload=()=>requestAnimationFrame(draw);
        tile.onerror=()=>requestAnimationFrame(draw);
        tile.src=satellite?"https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/"+z+"/"+y+"/"+x:"https://basemaps.cartocdn.com/dark_all/"+key+".png";
        tiles.set(key,tile);
        if(tiles.size>140)tiles.delete(tiles.keys().next().value);
      }
      const img=tiles.get(key);
      requested++;
      if(img.naturalWidth)loaded++;
    }
  }
  if(requested&&loaded===requested){
    ctx.globalAlpha=satellite?1:.85;
    for(let x=Math.floor(left/side);x*side<left+width;x++){
      for(let y=Math.floor(top/side);y*side<top+height;y++){
        ctx.drawImage(tiles.get(z+"/"+x+"/"+y),x*side-left,y*side-top,side+.6,side+.6);
      }
    }
    ctx.globalAlpha=1;
    one("#credit").innerHTML=satellite?"Esri · Vantor · Earthstar Geographics · GIS User Community":'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · <a href="https://carto.com/attributions" target="_blank" rel="noopener">© CARTO</a>';
  }else{
    one("#credit").textContent="Simplified regional coastline"+(requested?" · "+loaded+"/"+requested+" tiles":"");
    ctx.font="13px system-ui";
    ctx.fillStyle="#daeee4";
    ctx.textAlign="center";
    for(const [name,x,y] of [["Abu Dhabi",54.47,24.12],["Dubai",55.41,25.04],["Arabian Gulf",52.93,25],["Al Dhafra",53,23.85],["Fujairah",56.1,25.2],["UAE",54.95,23.8],["Oman",56.6,23.7],["Ras Al Khaimah",55.98,25.76]]){
      ctx.fillText(name,...project([x,y]));
    }
  }
  const kmPerPixel=111.32*Math.cos(inverseMercator(centerY)*Math.PI/180)/scale;
  const km=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(d=>d/kmPerPixel<100).pop()||.1;
  const ruler=one("#scale-bar");
  ruler.style.width=km/kmPerPixel+"px";
  ruler.textContent=km>=1?km+" km":Math.round(km*1000)+" m";
  ctx.globalAlpha=Number(one("#opacity").value)/100;
  for (const {color,features} of overlays){
    ctx.strokeStyle=color;ctx.fillStyle=color+"88";
    for (const {geometry} of features){
      if(!geometry)continue;
      const polygons=geometry.type==="Polygon"?[geometry.coordinates]:geometry.coordinates;
      for(const polygon of polygons){
        ctx.beginPath();polygon.forEach(trace);ctx.fill("evenodd");ctx.stroke();
      }
    }
  }
  ctx.globalAlpha=1;
  drawSelection();
}
let queryController;
async function loadBoundaries(){
  const status=one("#network");
  const controller=new AbortController();
  queryController=controller;
  const inverse=y=>Math.atan(Math.sinh(y*Math.PI/180))*180/Math.PI;
  const dx=width/scale/2,dy=height/scale/2;
  const bounds=[centerX-dx,inverse(centerY-dy),centerX+dx,inverse(centerY+dy)];
  const layers=categories.filter(([id])=>active.has(id));
  const timer=setTimeout(()=>controller.abort(),14000);
  const results=await Promise.allSettled(layers.map(async ([id,name,color])=>{
    const query=new URLSearchParams({where:"1=1",geometry:bounds.join(","),geometryType:"esriGeometryEnvelope",inSR:"4326",outSR:"4326",spatialRel:"esriSpatialRelIntersects",outFields:id===127?"OBJECTID,NAME_EN":"OBJECTID,HABITATTYPE",returnGeometry:"true",maxAllowableOffset:String(.55/scale),resultRecordCount:"600",f:"geojson"});
    const response=await fetch(arcgisService+"/"+id+"/query?"+query,{signal:controller.signal});
    if(!response.ok)throw Error(name);
    const data=await response.json();
    if(!Array.isArray(data.features))throw Error(name);
    return {id,name,features:data.features.filter(f=>["Polygon","MultiPolygon"].includes(f.geometry?.type)),color,partial:data.exceededTransferLimit||data.features.length>=600};
  }));
  clearTimeout(timer);
  if(queryController!==controller)return;
  overlays=results.filter(r=>r.status==="fulfilled").map(r=>r.value);
  one("#layer-report").replaceChildren();
  results.forEach((result,i)=>{
    const row=addLine(one("#layer-report"),layers[i][1],"div");
    const outcome=result.status==="fulfilled"?result.value:null;
    addLine(row,outcome?outcome.features.length+(outcome.partial?"+":""):"Offline","strong");
  });
  const total=overlays.reduce((n,l)=>n+l.features.length,0);
  const missing=results.flatMap((r,i)=>r.status==="rejected"?[layers[i][1]]:[]);
  status.textContent=overlays.length?total+" SDI features in view."+(overlays.some(l=>l.partial)?" Partial results. Zoom in for detail.":"")+(missing.length?" Unavailable layers: "+missing.join(", "):""):"SDI unavailable. Showing saved sites.";
  draw();
}
function redraw(){
  if(atlas.hidden||!width)return;
  clearTimeout(refreshTimer);
  queryController?.abort();
  queryController=null;
  one("#layer-report").replaceChildren();
  overlays=[];
  draw();
  const placed=[];
  [...pins.children].forEach((button,i)=>{
    const site=visibleSites[i];
    const [x,y]=project([site.lon,site.lat]);
    button.hidden=x<0||x>width||y<0||y>height;
    if(button.hidden)return;
    let px=x,py=y;
    for(let step=1;step<50&&placed.some(([a,b])=>Math.hypot(px-a,py-b)<32);step++){
      const radius=33*Math.ceil(step/8);
      px=limit(x+Math.cos(step*.785)*radius,16,width-16);
      py=limit(y+Math.sin(step*.785)*radius,16,height-16);
    }
    placed.push([px,py]);
    button.style.left=px+"px";button.style.top=py+"px";
    button.style.setProperty("--line",Math.hypot(x-px,y-py)+"px");
    button.style.setProperty("--angle",Math.atan2(y-py,x-px)+"rad");
  });
  const online=one("#live").checked&&active.size;
  one("#network").textContent=online?"Requesting SDI layers…":"SDI boundaries off";
  if(online)refreshTimer=setTimeout(loadBoundaries,480);
}
function fitMap(preserve=false){
  const keep=preserve===true&&baseScale;
  const ratioBefore=keep?scale/baseScale:1;
  if(atlas.hidden)return;
  width=viewport.clientWidth;height=viewport.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=width*ratio;canvas.height=height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const ad=scope==="ad";
  if(!keep)centerX=ad?53.27:54.18;
  if(!keep)centerY=mercator(ad?24.55:24.56);
  baseScale=Math.min((width-70)/(ad?3.35:5.45),(height-72)/(ad?1.65:4.3));
  scale=baseScale*ratioBefore;
  for(const button of one("#scope").children)button.setAttribute("aria-pressed",String(button.dataset.scope===scope));
  if(keep)redraw();else filterMap();
}
one("#scope").onclick=event=>{if(event.target.dataset.scope){scope=event.target.dataset.scope;fitMap();chooseArea(selected?.lon??54.3,selected?.lat??24.54,selected?.name)}};
one("#fit").onclick=fitMap;
one("#live").onchange=redraw;
function zoom(factor,x=width/2,y=height/2){
  const next=limit(scale*factor,baseScale,baseScale*64);
  centerX+=(x-width/2)*(1/scale-1/next);
  centerY-=(y-height/2)*(1/scale-1/next);
  scale=next;
  pan(0,0);
}
function pan(dx,dy){
  centerX=limit(centerX-dx/scale,51.3,56.7);
  centerY=limit(centerY+dy/scale,mercator(22.5),mercator(26.5));
  redraw();
}
function selectPixel(x,y){
  const lon=centerX+(x-width/2)/scale;
  const lat=inverseMercator(centerY-(y-height/2)/scale);
  chooseArea(lon,lat);
  const hits=[];
  for(const layer of overlays){
    for(const feature of layer.features){
      const shape=feature.geometry;
      const rings=shape.type==="Polygon"?[shape.coordinates]:shape.coordinates;
      const inside=rings.some(polygon=>{
        ctx.beginPath();
        polygon.forEach(trace);
        return ctx.isPointInPath(x*canvas.width/width,y*canvas.height/height,"evenodd");
      });
      if(inside){
        const attrs=feature.properties||{};
        const label=attrs.NAME_EN||attrs.HABITATTYPE||attrs.HabitatType;
        hits.push(layer.name+(label&&label!==layer.name?" · "+label:""));
      }
    }
  }
  detail.replaceChildren();
  addLine(detail,"Selected point","h3");
  addLine(detail,lat.toFixed(4)+"° N · "+lon.toFixed(4)+"° E");
  addLine(detail,hits.length?"SDI polygons at this point":"No match in the currently loaded polygons.");
  for(const label of new Set(hits))addLine(detail,label);
  addLine(detail,"The biodiversity comparison covers the outlined square.");
  const report=addLine(detail,"View comparison","button");
  report.onclick=()=>one("#evidence").scrollIntoView();
}
one("#plus").onclick=()=>zoom(1.55);
one("#minus").onclick=()=>zoom(1/1.55);
one("#basemap").onchange=()=>{tiles.clear();draw()};
one("#opacity").oninput=draw;
one("#expand").onclick=()=>{
  const open=atlas.classList.toggle("expanded");
  one("#expand").textContent=open?"Collapse":"Expand";
  one("#expand").setAttribute("aria-pressed",String(open));
  if(open)atlas.scrollIntoView();
};
canvas.addEventListener("wheel",e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  zoom(Math.exp(-limit(e.deltaY,-180,180)*.002),e.offsetX,e.offsetY);
},{passive:false});
canvas.onkeydown=e=>{
  const moves={ArrowRight:[-60,0],ArrowLeft:[60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};
  if(moves[e.key])pan(...moves[e.key]);
  else if(e.key==="+"||e.key==="=")zoom(1.5);
  else if(e.key==="-")zoom(1/1.5);
  else if(e.key==="Enter")selectPixel(width/2,height/2);
  else return;
  e.preventDefault();
};
const pointers=new Map();
const separation=([a,b])=>Math.hypot(a.x-b.x,a.y-b.y);
canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.offsetX,y:e.offsetY,moved:false});
  if(pointers.size===2)for(const point of pointers.values())point.moved=true;
};
canvas.onpointermove=e=>{
  const point=pointers.get(e.pointerId);
  if(!point)return;
  const dx=e.offsetX-point.x,dy=e.offsetY-point.y;
  if(!point.moved&&Math.hypot(dx,dy)<5)return;
  const pair=[...pointers.values()];
  const before=pair.length===2?separation(pair):0;
  Object.assign(point,{x:e.offsetX,y:e.offsetY,moved:true});
  if(before>0)zoom(separation(pair)/before,(pair[0].x+pair[1].x)/2,(pair[0].y+pair[1].y)/2);
  else pan(dx,dy);
};
canvas.onpointerup=e=>{
  const point=pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if(point&&!point.moved)selectPixel(e.offsetX,e.offsetY);
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
new ResizeObserver(()=>fitMap(true)).observe(viewport);
function route(){
  const hash=location.hash;
  const map=hash==="#habitat-map";
  const references=hash==="#sources"||hash==="#habitats";
  atlas.hidden=!map;
  
  one("#team").hidden=hash!=="#team";
  scene.hidden=map||references||hash==="#team";
  one("#species").hidden=scene.hidden;
  if(hash==="#species")scene.hidden=true;
  one("#sources").hidden=!references;
  one("#habitats").hidden=!references;
  for(const a of document.querySelectorAll("nav a")){
    a.toggleAttribute("aria-current",a.hash===(references?"#sources":hash||"#ocean"));
  }
  document.title="SeaDNA · "+(hash==="#team"?"Our Team":map?"Marine atlas":references?"Sources":"UAE Ocean Explorer");
  if(map){fitMap(true);if(!areaPoint)chooseArea(selected.lon,selected.lat,selected.name);}
  window.scrollTo({top:hash==="#habitats"?one("#habitats").offsetTop:0,behavior:"instant"});
}
one("main").insertBefore(one("#sources"),one("#habitats"));
one("#source-list").insertAdjacentHTML("beforeend","<li>"+link(["Ramsar UAE site inventory",wetlands])+" · Coastal wetland coordinates and habitat associations.</li>");
document.addEventListener("click",event=>{
 const a=event.target.closest('a[href^="#"]');
 if(!a||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button!==0)return;
 if(!["#ocean","#species","#habitat-map","#habitats","#sources","#team"].includes(a.hash))return;
 event.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,"",a.hash);
 changeSection();
});
addEventListener("hashchange",changeSection);
let pageFade;
function changeSection(){
 const main=one("main");
 pageFade?.cancel();
 if(reduceMotion.matches||!main.animate)return route();
 const dim={opacity:0,transform:"translateY(-8px)"};
 pageFade=main.animate([{opacity:1,transform:"none"},dim],{duration:210,easing:"ease-in"});
 pageFade.onfinish=()=>{
   route();
   pageFade=main.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:490,easing:"cubic-bezier(.18,.78,.24,1)"});
 };
}
route();
