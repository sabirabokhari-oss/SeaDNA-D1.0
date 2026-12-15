const scene = document.querySelector(".hero");
const sceneAnimals = document.querySelector("#ocean-animals");
const cards = document.querySelector("#cards");
const filters = document.querySelector("#filters");
const results = document.querySelector("#results");
const profile = document.querySelector("#profile");
const profileContent = document.querySelector("#profile-content");
const profileClose = document.querySelector("#close-profile");
const motion = document.querySelector("#motion");
const layerOptions = document.querySelector("#layers");
const layerInfo = document.querySelector("#layer-info");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let selectedSpecies = 0;
let profileTrigger;
let motionOverride;

const lookup=document.querySelector("#lookup");
const zone=document.querySelector("#zone");
const order=document.querySelector("#order");
const more=document.querySelector("#more-species");
const allGroup="All species";
let chosenGroup=allGroup;
let matches=species;
let shown=12;
const photos=new Map();
const photoQueue=new Set();
let busy=false;
const statusNames={lc:"Least concern",nt:"Near threatened",vu:"Vulnerable",en:"Endangered",cr:"Critically endangered",dd:"Data deficient"};
function paintPhoto(animal){
  const record=photos.get(animal.id);
  if(!record)return;
  for(const holder of document.querySelectorAll('[data-photo="'+animal.id+'"]')){
    if(record.url&&!holder.querySelector("img")){
      const image=new Image();
      image.alt=animal.name;
      image.onload=()=>{
        if(!holder.isConnected)return;
        holder.replaceChildren(image);
        const credit=document.createElement("small");
        credit.textContent=record.credit;
        holder.append(credit);
      };
      image.src=record.url;
    }
  }
  const info=document.querySelector("#photo-info");
  if(info&&species[selectedSpecies]===animal){
    info.replaceChildren();
    if(record.status){
      const line=document.createElement("p");
      line.textContent="Global status via iNaturalist · "+record.status;
      info.append(line);
    }
    if(record.taxon){
      const a=document.createElement("a");
      a.href="https://www.inaturalist.org/taxa/"+record.taxon;
      a.target="_blank";
      a.rel="noopener";
      a.textContent="iNaturalist species and media";
      a.className="text-link";
      info.append(a);
    }
  }
}
async function processPhotos(){
  if(busy)return;
  busy=true;
  while(photoQueue.size){
    const animal=photoQueue.values().next().value;
    photoQueue.delete(animal);
    if(photos.has(animal.id)||!document.querySelector('[data-photo="'+animal.id+'"]'))continue;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7000);
    try{
      const params=new URLSearchParams({q:animal.scientific,rank:"species",is_active:true,per_page:10});
      const response=await fetch("https://api.inaturalist.org/v1/taxa?"+params,{signal:controller.signal});
      if(!response.ok)break;
      const taxon=(await response.json()).results.find(t=>t.name===animal.scientific);
      const photo=taxon?.default_photo;
      const record={taxon:taxon?.id};
      if(["cc0","cc-by","cc-by-sa"].includes(photo?.license_code)&&photo.attribution&&photo.medium_url?.startsWith("https://")){
        record.url=photo.medium_url;
        record.credit=photo.attribution;
      }
      const status=taxon?.conservation_status;
      if(status&&!status.place_id&&/IUCN/i.test(status.authority||""))record.status=statusNames[status.status?.toLowerCase()];
      photos.set(animal.id,record);
      paintPhoto(animal);
    }catch{break}
    finally{clearTimeout(timer)}
    await new Promise(resolve=>setTimeout(resolve,1100));
  }
  busy=false;
}
function requestPhoto(animal){
  if(photos.has(animal.id))return paintPhoto(animal);
  photoQueue.add(animal);
  processPhotos();
}
const art = animal => `<img src="assets/${animal.id}.png" alt="">`;
const badge=animal=>animal.status?`<span class="badge" data-status="${animal.status}">${conservation[animal.status]}</span>`:`<span class="badge">${animal.group} · ${animal.zone}</span>`;
const link = ([label, url]) => `<a class="text-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

function showProfile(index, trigger) {
  selectedSpecies = index;
  const animal = species[index];
  profileContent.innerHTML = `
    <div class="profile-art">${art(animal)}</div>
    <h2 id="profile-title">${animal.name}</h2>
    <p class="profile-subtitle"><i class="scientific">${animal.scientific}</i>${badge(animal)}</p>
    <p>${animal.about}</p>
    <dl class="facts">
      <div><dt>Habitat</dt><dd>${animal.habitat}</dd></div>
      <div><dt>Nutrition</dt><dd>${animal.diet}</dd></div>
      <div><dt>In UAE waters</dt><dd>${animal.local}</dd></div>
      <div><dt>${animal.position?"Key threats":"Group pressures"}</dt><dd>${animal.threats}</dd></div>
    </dl>
<p class="art-note">AI-generated illustration · For visual reference only</p><div id="photo-info"></div>${animal.position?"":'<div class="reference-photo" data-photo="'+animal.id+'"></div>'}
<div class="links guide-links">${link(["UAE records on GBIF","https://www.gbif.org/occurrence/search?country=AE&q="+encodeURIComponent(animal.scientific)])}
${link(["Check IUCN assessment","https://www.iucnredlist.org/search?query="+encodeURIComponent(animal.scientific)+"&searchType=species"])}</div>
    <div class="links" aria-label="Profile sources">${animal.refs.map(link).join("")}</div>`;
  if(!animal.position)requestPhoto(animal);
  profile.scrollTop = 0;
  if (!profile.open) {
    profileTrigger = trigger;
    profile.showModal();
    profileClose.focus();
  } else {
    const heading = document.querySelector("#profile-title");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function renderCards(group=chosenGroup,keep=false){
  chosenGroup=group;
  if(!keep)shown=12;
  const words=lookup.value.toLowerCase().trim().split(/\s+/);
  matches=species.filter(animal=>{
    const names=[animal.name,animal.scientific,animal.about,animal.group,animal.zone].join(" ").toLowerCase();
    return (group===allGroup||animal.group===group)&&(!zone.value||animal.zone===zone.value)&&words.every(word=>names.includes(word));
  });
  if(order.value!=="default")matches.sort((a,b)=>a[order.value].localeCompare(b[order.value]));
  const page=matches.slice(0,shown);
  cards.innerHTML=page.map(animal=>`<li><button class="card" type="button" data-species="${species.indexOf(animal)}" aria-haspopup="dialog">
    <span class="card-art">${art(animal)}</span><span class="card-name">${animal.name}</span>
    <i class="scientific">${animal.scientific}</i>${badge(animal)}</button></li>`).join("");
  results.textContent=matches.length?("Showing "+page.length+" of "+matches.length+" matches · "+species.length+" UAE species"):"No matches. Try another name or reset your filters.";
  more.hidden=page.length===matches.length;
  for(const button of filters.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.group===group));

}
for(const habitat of new Set(species.map(animal=>animal.zone)))zone.add(new Option(habitat,habitat));
lookup.oninput=zone.onchange=order.onchange=()=>renderCards();
more.onclick=()=>{shown+=12;renderCards(chosenGroup,true)};
document.querySelector("#reset-guide").onclick=()=>{
  lookup.value=zone.value="";
  order.value="default";
  renderCards(allGroup);
};
function stepSpecies(direction){
  const list=sceneAnimals.contains(profileTrigger)?species.filter(item=>item.position):matches;
  const index=list.indexOf(species[selectedSpecies]);
  showProfile(species.indexOf(list[(index+direction+list.length)%list.length]));
}
for (const [index, animal] of species.filter(item=>item.position).entries()) {
  const [x, y, width, mobileX, mobileY, mobileWidth] = animal.position;
  sceneAnimals.insertAdjacentHTML("beforeend", `
    <button class="swimmer" type="button" data-species="${index}" aria-haspopup="dialog"
      style="--x:${x}%;--y:${y}%;--w:${width}%;--mx:${mobileX}%;--my:${mobileY}%;--mw:${mobileWidth}%;--period:${3.8 + index * .6}s;--delay:${-index * .7}s">
      <span class="swim-body">${art(animal)}<span class="swimmer-label">${animal.name}</span></span>
    </button>`);
}

const groups = [allGroup,...new Set(species.map(item=>item.group))];
filters.innerHTML = groups.map(group => `<button class="filter" type="button" data-group="${group}">${group}</button>`).join("");
filters.addEventListener("click", event => {
  const button = event.target.closest("[data-group]");
  if (button) renderCards(button.dataset.group);
});
renderCards("All species");

for (const container of [sceneAnimals, cards]) {
  container.addEventListener("click", event => {
    const trigger = event.target.closest("[data-species]");
    if (trigger) showProfile(Number(trigger.dataset.species), trigger);
  });
}
profileClose.addEventListener("click", () => profile.close());
profile.addEventListener("close", () => profileTrigger?.focus());
profile.addEventListener("click", event => {
  if (event.target !== profile) return;
  const box = profile.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) profile.close();
});
document.querySelector("#previous").addEventListener("click", () => stepSpecies(-1));
document.querySelector("#next").addEventListener("click", () => stepSpecies(1));

function updateMotion() {
  const paused = motionOverride ?? reduceMotion.matches;
  scene.classList.toggle("paused", paused);
  scene.classList.toggle("motion-opt-in", reduceMotion.matches && !paused);
  motion.textContent = paused ? "Play motion" : "Pause motion";
  motion.setAttribute("aria-pressed", String(paused));
}
motion.addEventListener("click", () => {
  motionOverride = !scene.classList.contains("paused");
  updateMotion();
});
reduceMotion.addEventListener("change", updateMotion);
updateMotion();

function renderLayer(id) {
  const layer = habitats.find(item => item.id === id);
  const endpoint = `${arcgisService}/${id}`;
  const viewer = `https://www.arcgis.com/home/webmap/viewer.html?url=${encodeURIComponent(endpoint)}`;
  const layerLinks = [["Open in ArcGIS", viewer], ["Layer metadata", endpoint]];
  if ([141, 142, 140, 123].includes(id)) {
    layerLinks.push(["Original catalog entry", `https://sdi.gov.abudhabi/sdi/search-details.html?id=${id}`]);
  }
  const imageUrl = new URL(arcgisService + "/export");
  imageUrl.search = new URLSearchParams({
    bbox: "51.4,23.7,55.1,25.3", bboxSR: "4326", imageSR: "3857", size: "880,470",
    layers: `show:${id}`, transparent: "true", format: "png32", f: "image"
  });
  layerInfo.innerHTML = `
    <span class="badge">SDI layer ${id} · Polygon</span>
    <h3>${layer.name}</h3>
    <p>${layer.notes}</p>
    <p class="muted">Habitat field <code>${layer.field}</code> · JSON, GeoJSON and PBF</p>
    <div class="links">${layerLinks.map(link).join("")}</div>
    <details class="layer-preview"><summary>Load live layer preview</summary><div class="layer-preview-content"></div></details>`;
  for (const option of layerOptions.querySelectorAll("button")) {
    option.setAttribute("aria-pressed", String(Number(option.dataset.layer) === id));
  }
  const preview = layerInfo.querySelector(".layer-preview");
  const content = preview.querySelector(".layer-preview-content");
  preview.addEventListener("toggle", () => {
    if (!preview.open || content.hasChildNodes()) return;
    content.textContent = "Loading the layer from Abu Dhabi SDI…";
    const image = new Image();
    image.alt = `${layer.name} polygon footprint across Abu Dhabi’s coastal waters`;
    image.width = 880;
    image.height = 470;
    const unavailable = () => { content.textContent = "The live layer is unavailable here. Open the ArcGIS viewer or check the layer metadata."; };
    const timeout = setTimeout(unavailable, 12000);
    image.addEventListener("load", () => {
      clearTimeout(timeout);
      const caption = document.createElement("span");
      caption.textContent = "Abu Dhabi coastal extent · Habitat polygons · Source: Abu Dhabi SDI";
      content.replaceChildren(image, caption);
    }, { once: true });
    image.addEventListener("error", () => {
      clearTimeout(timeout);
      unavailable();
    }, { once: true });
    image.src = imageUrl.href;
  });
}

layerOptions.innerHTML = habitats.map(layer => `<button class="layer-option" type="button" data-layer="${layer.id}">${layer.name}</button>`).join("");
layerOptions.addEventListener("click", event => {
  const button = event.target.closest("[data-layer]");
  if (button) renderLayer(Number(button.dataset.layer));
});
renderLayer(habitats[0].id);
document.querySelector("#source-list").innerHTML = sources.map(([label, url, notes]) =>
  `<li>${link([label, url])}<span> · ${notes}</span></li>`).join("");
