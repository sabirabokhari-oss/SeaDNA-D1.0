(()=>{
const el=id=>document.getElementById(id);
const norm=s=>s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim().split(" ").map(w=>w.length>3&&!/ss$/.test(w)?w.replace(/s$/,""):w).join(" ");
const training={
 diet:"eat eats food diet feeding feed feeds prey graze consume nutrition meal eat",
 habitat:"where live lives habitat habitats found location grow range coastal home distribution where",
 threats:"threat threats danger dangerous risk risks harm hurt affect impact bycatch pressure endangered decline fishing pollution",
 action:"protect protection help conserve conservation action actions save avoid reduce prevent restore preserve protect help"
};
// Classify short questions with a multinomial naive Bayes model.
const samples=Object.entries(training).map(([key,s])=>[key,norm(s).split(" ")]);
const vocab=new Set(samples.flatMap(s=>s[1]));
function intent(q){
 const words=q.split(" ").filter(w=>vocab.has(w));
 if(!words.length)return "about";
 return samples.map(([k,t])=>[k,words.reduce((a,w)=>a+Math.log((1+t.filter(v=>v===w).length)/(t.length+vocab.size)),0)]).sort((a,b)=>b[1]-a[1])[0][0];
}
const aliases={dugong:["sea cow"],hawksbill:["hawksbill"],"epinephelus-coioides":["hamour","hammour"]};
const docs=[...species,...habitatSites,...habitats].map(d=>({d,keys:[d.name,d.scientific,...(aliases[d.id]||[]),...({
 140:["mangrove"],149:["seagrass","sea grass"],123:["reef","coral"],127:["marine protected area","protected area","reserve"],142:["macroalgae"],146:["salt marsh"]
}[d.id]||[]),...(/^(Bu Tinah|Marawah|Al Yasat|Ras Ghanada|Sir Bani Yas)/.test(d.name)?[d.name.match(/^(Bu Tinah|Marawah|Al Yasat|Ras Ghanada|Sir Bani Yas)/)[0]]:[])].filter(Boolean).map(norm)}));
let last=[];
function answer(raw){
 const q=norm(raw),kind=intent(q),has=k=>(" "+q+" ").includes(" "+k+" ");
 const hits=docs.flatMap(({d,keys})=>keys.filter(has).map(k=>({d,k}))).sort((a,b)=>b.k.length-a.k.length);
 let found=[...new Set(hits.filter(h=>!hits.some(x=>x.k!==h.k&&(" "+x.k+" ").includes(" "+h.k+" "))).map(h=>h.d))];
 if(/\b(today|yesterday|currently|latest|live count|how many|population size|sighting|real time|recorded here|seen here)\b/.test(q))return [{title:"Observation data needed",body:"I can explain habitat associations. For dated records, select a point in Marine Atlas and check the survey dates and coverage. A record count cannot tell us population size.",atlas:true}];
 if(/\b(lifespan|weight|weigh|speed|length|old|price|long|temperature|forecast)\b/.test(q))return [{title:"Guide detail unavailable",body:"Try asking about diet, habitat or threats. The guide does not provide reliable measurements for that question."}];
 if(!found.length){
 const candidates=species.filter(s=>norm(s.name+" "+s.group).split(" ").some(w=>w.length>=3&&has(w)&&!["sea","gulf","indian","arabian","ocean","marine"].includes(w)));
 if(candidates.length===1)found=candidates;
 else if(candidates.length){last=[];return [{title:"Which species?",body:"Choose a profile to narrow your question.",choices:candidates}];}
 else if(last.length&&(kind!=="about"||/\b(it|they|their|them|there|its)\b/.test(q))&&/^(where|how|what|and|why|can|do|tell|their|its|diet|threat|habitat|protect|food|risk)\b/.test(q)&&q.split(" ").every(w=>vocab.has(w)||"where how what and why can do doe tell me more about i we to are is it they their them there its a the in uae abu dhabi".split(" ").includes(w)))found=last;
 }
 if(!found.length)return [{title:"I couldn’t match that question",body:"Try a species, habitat or atlas site by name. For example, ask about whale sharks, seagrass or Marawah."}];
 last=found.slice(0,3);
 return last.map(d=>{
 const refs=d.refs||[["Abu Dhabi SDI · "+d.name,arcgisService+"/"+d.id]];
 if(d.scientific){
 const body=({diet:d.diet,habitat:d.habitat+" "+d.local,threats:d.threats,action:d.threats})[kind]||d.about+" "+d.local;
 const action=kind==="action"?(/net|gear|capture|bycatch/i.test(d.threats)?"Compare reported fishing interactions with monitoring records and identify places to prioritise for bycatch prevention.":/reef|coral/i.test(d.threats)?"Avoid contact with coral and anchor away from reef habitat.":"Monitor habitat disturbance and share dated observations with local conservation teams."):"";
 return {title:d.name,body,action,refs,profile:species.indexOf(d)};
 }
 const sites=habitatSites.filter(s=>s.layers?.includes(d.id));
 const extra=sites.length?" Atlas examples include "+sites.map(s=>s.name).join(", ")+".":"";
 return {title:d.name,body:(d.about||d.notes)+extra,refs:[...refs,...sites.slice(0,2).flatMap(s=>s.refs.slice(0,1))],atlas:true,action:kind==="action"?"Check local protected-area guidance before visiting. Use repeat surveys to document changes in habitat extent.":""};
 });
}
const log=el("talk");
const bubble=el("ocean-chat"), panel=el("assistant");
let slide;
function toggleChat(open){
 slide?.cancel();
 panel.hidden=false;
 if(panel.animate&&!reduceMotion.matches){
   slide=panel.animate([{opacity:0,transform:"translateY(18px) scale(.94)"},{opacity:1,transform:"none"}],{duration:open?490:310,easing:open?"cubic-bezier(.2,.8,.28,1)":"ease-in",direction:open?"normal":"reverse"});
   slide.onfinish=()=>{panel.hidden=!open};
 }else panel.hidden=!open;
 bubble.setAttribute("aria-expanded",String(open));
 bubble.setAttribute("aria-label",(open?"Close":"Open")+" Ocean Assistant");
 (open?el("ask-text"):bubble).focus({preventScroll:true});
}
bubble.onclick=()=>toggleChat(bubble.getAttribute('aria-expanded')!=='true');
el("ask-close").onclick=()=>toggleChat(false);
panel.addEventListener("keydown",e=>{if(e.key==="Escape")toggleChat(false)});
panel.addEventListener("click",e=>{if(e.target.closest('a[href^="#"]'))toggleChat(false)});
if(location.hash==="#assistant")toggleChat(true);
function node(parent,tag,value,cls){
 const n=document.createElement(tag);n.textContent=value;n.className=cls||"";parent.append(n);return n;
}
function ask(q){
 q=q.trim();if(!q)return;
 el("ask-intro").hidden=true;const turn=node(log,"article","","exchange");
 node(turn,"p",q,"question");
 for(const r of answer(q)){
 const box=node(turn,"div","","reply");
 node(box,"h3",r.title);node(box,"p",r.body);
 if(r.action)node(box,"p","Suggested action · "+r.action,"suggestion");
 for(const s of r.choices||[])node(box,"button",s.name,"quiet").onclick=()=>ask(s.name);
 if(r.profile!==undefined){const b=node(box,"button","View species","quiet");b.onclick=()=>showProfile(r.profile,b)}
 if(r.atlas)node(box,"a","Open Marine Atlas →","text-link").href="#habitat-map";
 for(const [label,url] of r.refs||[]){const a=node(box,"a",label+" ↗","text-link");a.href=url;a.target="_blank";a.rel="noopener noreferrer"}
 }
 el("ask-text").value="";log.scrollTop=turn.offsetTop;
}
el("ask-form").onsubmit=e=>{e.preventDefault();ask(el("ask-text").value)};
el("ask-clear").onclick=()=>{last=[];el("ask-intro").hidden=false;log.replaceChildren();el("ask-text").value="";el("ask-text").focus()};
for(const b of document.querySelectorAll("#prompts button"))b.onclick=()=>ask(b.textContent);
for(const {d} of docs)node(el("ask-topics"),"option",d.name).value=d.name;
})();
if(window.visualViewport){
 const updatePhone=()=>{
 const v=window.visualViewport;
 document.documentElement.style.setProperty("--phone-height",v.height+"px");
 document.documentElement.style.setProperty("--keyboard",Math.max(0,innerHeight-v.height-v.offsetTop)+"px");
 };
 window.visualViewport.addEventListener("resize",updatePhone);
 window.visualViewport.addEventListener("scroll",updatePhone);
 updatePhone();
}