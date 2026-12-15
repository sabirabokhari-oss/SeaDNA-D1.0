
const currentCanvas=one("#drift");
const water=currentCanvas.getContext("2d");
// A textured joint mesh per animal. Coordinates refer to the original guide portraits.
function rig(button,id){
 const img=button.querySelector("img"), canvas=document.createElement("canvas");
 const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)return;
 const program=gl.createProgram();
 function shader(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 varying vec2 tex;
 uniform float t,kind,aspect;
 void main(){
   tex=uv;
   float x=uv.x,y=uv.y;
   vec3 p=vec3(x,(y-.5)*aspect,0.);
   float aft=kind==4.?1.-x:x;
   float wave=sin(t-4.*aft);
   if(kind==0.){
     // Foreflipper shoulder, extended power stroke and folded recovery.
     float f=smoothstep(.42,.67,y)*smoothstep(.27,.39,x)*(1.-smoothstep(.72,.79,x));
     vec2 arm=p.xy-vec2(.68,-.06*aspect);
     float a=.34*sin(t)+.07*sin(2.*t);
     vec2 swing=mat2(cos(a),sin(a),-sin(a),cos(a))*arm;
     p.xy+=f*(swing-arm);
     p.z+=f*length(arm)*.34*cos(t);
     p.y+=smoothstep(.76,.86,x)*smoothstep(.38,.64,y)*.055*sin(t+.9);
     p.y+=(1.-smoothstep(.04,.3,x))*smoothstep(.43,.7,y)*.025*sin(t-1.);
   }else if(kind==5.){
     float edge=smoothstep(.07,.45,abs(y-.5));
     float roll=sin(t-5.*(1.-x));
     p.z+=edge*.16*roll;
     p.y+=edge*(.045*roll-(y-.5)*.09*roll*roll);
     p.y+=(1.-smoothstep(.0,.47,x))*.05*sin(t-6.*(1.-x));
   }else{
     float tail=smoothstep(.42,1.,aft);
     if(kind==2.){
       p.y+=tail*.091*wave;
       p.x-=tail*.018*wave*wave;
     }else{
       p.z+=tail*.145*wave;
       p.x+=(kind==4.?1.:-1.)*tail*.037*wave*wave;
       p.y+=tail*.012*cos(t-4.*aft);
     }
     float fin=smoothstep(.65,.96,y)*smoothstep(.27,.42,aft)*(1.-smoothstep(.69,.82,aft));
     p.y+=fin*.035*sin(t*.5);
     p.z+=fin*.042*cos(t*.5);
   }
   // Oblique view and perspective foreshortening.
   vec2 screen=vec2(p.x-.5+.31*p.z,(p.y-.24*p.z)/aspect)/(1.-.32*p.z);
   gl_Position=vec4(screen*vec2(2./1.24,-2./1.56),0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec2 tex; uniform sampler2D skin; uniform float sun;
 void main(){vec4 col=texture2D(skin,tex); float bands=sin(tex.x*19.+tex.y*7.+sun+sin(tex.y*9.-sun*.6)*1.4); float shine=smoothstep(.56,1.,bands)*(1.-tex.y)*.32; gl_FragColor=vec4(col.rgb+col.a*shine*vec3(.72,1.,.94),col.a);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const verts=[];
 for(let j=0;j<24;j++)for(let k=0;k<48;k++){
   const a=k/48,b=j/24,c=(k+1)/48,d=(j+1)/24;
   verts.push(a,b,c,b,a,d,c,b,c,d,a,d);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,"uv");
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const sun=gl.getUniformLocation(program,"sun");const time=gl.getUniformLocation(program,"t");
 gl.uniform1f(gl.getUniformLocation(program,"kind"),id);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const frame=document.createElement("span");frame.className="marine-frame";img.before(frame);frame.append(img,canvas);
 canvas.setAttribute("aria-hidden","true");
 let ready=false;
 canvas.addEventListener("webglcontextlost",()=>{ready=false;frame.classList.remove("rigged")});
 function init(){
   if(!img.naturalWidth)return;
   try{
     canvas.width=Math.min(innerWidth<741?400:920,img.naturalWidth*1.24);canvas.height=canvas.width*img.naturalHeight/img.naturalWidth*1.56/1.24;
     gl.viewport(0,0,canvas.width,canvas.height);
     gl.uniform1f(gl.getUniformLocation(program,"aspect"),img.naturalHeight/img.naturalWidth);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
     ready=gl.getError()===gl.NO_ERROR;
   }catch(e){ready=false}
 }
 if(img.complete)init();else img.addEventListener("load",init,{once:true});
 return t=>{
   if(!ready)return;
   gl.uniform1f(sun,elapsed*1.08+id*2.);gl.uniform1f(time,t);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,verts.length/2);
   frame.classList.add("rigged");
 };
}
const swimmers=[...sceneAnimals.children].map((button,i)=>{
 let paint;try{paint=rig(button,i)}catch(e){console.warn(e)}
 return {button,paint,body:button.querySelector(".marine-frame")||button.querySelector("img"),cycle:[5.8,6.8,6.2,4.9,5.4,5.9][i]};
});
let lastPaint=0;
const particles=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*2,speed:2+Math.random()*7}));
let elapsed=0,lastFrame=0,sceneWidth,sceneHeight;
function resizeOcean(){
  sceneWidth=scene.clientWidth;
  sceneHeight=scene.clientHeight;
  currentCanvas.width=sceneWidth;
  currentCanvas.height=sceneHeight;
}
new ResizeObserver(resizeOcean).observe(scene);
resizeOcean();
function animateOcean(now){
  requestAnimationFrame(animateOcean);
  const delta=Math.min((now-lastFrame)/1000,.05);
  lastFrame=now;
  if(scene.hidden||!sceneWidth||scene.classList.contains("paused")||profile.open||window.scrollY>sceneHeight+100)return;
  elapsed+=delta;
  const compact=sceneWidth<=740;
  const refresh=now-lastPaint>=(compact?41:32);
  if(refresh)lastPaint=now;
  swimmers.forEach(({button,body,cycle,paint},i)=>{
    const t=elapsed*2*Math.PI/cycle+i*1.71;
    const tide=elapsed*(.21+i*.012)+i*2.3;
    if(refresh)paint?.(t);
    if(button.matches(":focus-visible")||(matchMedia("(hover:hover)").matches&&button.matches(":hover")))return;
    const direction=[1,-1,-1,-1,1,1][i];
    const glide=Math.sin(tide)*Math.min(sceneWidth*(compact?.016:.021),42)+direction*3*Math.sin(t-.8);
    const lift=Math.sin(tide*1.31)*Math.min(sceneHeight*.014,12)+Math.sin(t-.6)*2.1;
    button.style.transform=(compact?"":"translate(-50%,-50%) ")+"translate3d("+glide+"px,"+lift+"px,0)";
    const scale=(compact?.9:.94)+.024*Math.sin(tide-.7);
    body.style.transform="rotate("+(direction*(1.6*Math.cos(tide)+.68*Math.sin(t)))+"deg) scale("+scale+")";
  });
  water.clearRect(0,0,sceneWidth,sceneHeight);
  lagoon(elapsed);
  for(const p of particles){
    p.y-=delta*p.speed/sceneHeight;
    if(p.y<0)p.y=1;
    water.beginPath();
    water.arc(p.x*sceneWidth+Math.sin(elapsed*.6+p.y*11)*12,p.y*sceneHeight,p.r,0,Math.PI*2);
    water.strokeStyle="rgba(208,255,248,.32)";
    water.stroke();
  }
}
requestAnimationFrame(animateOcean);
function lagoon(t){
 const c=water,w=sceneWidth,h=sceneHeight;
 c.save();
 c.globalCompositeOperation="screen";
 for(let j=0;j<24;j++){
  c.beginPath();
  for(let x=0;x<=w+8;x+=8){
   const y=3+j*2.6+Math.sin(x*.034+t*.68+j)*2+Math.sin(x*.013-t*.35+j*.24)*4;
   c.lineTo(x,y);
  }
  c.strokeStyle="rgba(197,255,244,"+(.14*(1-j/24))+")";c.stroke();
 }
 for(let i=0;i<8;i++){
  const x=w*(.55+i*.062+.024*Math.sin(t*.24+i)),dx=w*(-.39+i*.049+.05*Math.cos(t*.31+i));
  const g=c.createLinearGradient(x,0,x,h*.88);
  g.addColorStop(0,"rgba(215,255,247,"+(.032+.014*Math.sin(t*.64+i))+")");g.addColorStop(1,"transparent");
  c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+12,0);c.lineTo(x+dx+w*.1,h);c.lineTo(x+dx-w*.06,h);c.fill();
 }
 c.restore();
}
function reefFloor(){
 const bed=document.createElement("canvas");bed.className="reef";bed.setAttribute("aria-hidden","true");scene.insertBefore(bed,currentCanvas);
 const c=bed.getContext("2d");
 function render(){
 const w=scene.clientWidth;if(!w)return;
 bed.width=w*2;bed.height=320;c.scale(2,2);
 let seed=71;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function oval(x,y,a,b,color,r=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fill()}
 const sand=c.createLinearGradient(0,0,0,160);
 ["#6baea000","#68ad9988","#c9c599dd","#397b71","#083f43"].forEach((v,i)=>sand.addColorStop([0,.25,.52,.71,1][i],v));
 c.fillStyle=sand;c.fillRect(0,0,w,160);
 for(let i=0;i<w*4;i++){
 const x=rand()*w,y=rand()*108+45;
 oval(x,y,.3+rand()*1.5,.5,rand()<.5?"#f7efbd55":"#17464755");
 }
 for(let i=0;i<40;i++){
 const x=rand()*w,y=50+rand()*60;
 oval(x,y,rand()*34,1,"#c8fff52b",Math.sin(x)*.14)
 }
 for(const x of [w*.05,w*.91,w*.37]){
 for(let j=0;j<26;j++){
 const a=x+rand()*60-30,b=91+rand()*22,l=14+rand()*54;
 c.fillStyle=["#165e53","#438e66","#83af68","#206757"][j%4];
 c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a-5,b-l*.7,a+12*Math.sin(j),b-l);c.quadraticCurveTo(a+3,b-l*.5,a+4,b);c.fill()
 }}
 function pearl(x,y,r){
 oval(x+2,y+r*.77,r*1.25,r*.42,"#123e46a0");
 const g=c.createRadialGradient(x-r*.35,y-r*.43,0,x,y,r);
 ["white","#ffefd6","#c8b9ce","#547684","#ffe3b8"].forEach((v,i)=>g.addColorStop([0,.32,.64,.87,1][i],v));oval(x,y,r,r,g)
 }
 for(const f of [.23,.68]){
 const x=w*f,y=f<.5?88:75;
 oval(x,y+6,34,6,"#15393788");
 for(let i=0;i<21;i++)oval(x,y-9,2.8,20,i%2?"#dba78c":"#ffddb1",(i-10)*.136);
 oval(x,y,23,9,"#896275");oval(x,y-1,21,7,"#efc9bb");pearl(x,y-6,8);
 pearl(x+32,y+4,3.8);pearl(x+41,y+2,2.4)
 }
 for(let j=0;j<5;j++){
 c.save();c.translate(w*.49,86);c.scale(1,.56);c.rotate(j*Math.PI*.4);
 oval(10,0,16,5,"#d87a49");for(let i=1;i<6;i++)oval(i*4,0,1,1,"#ffdaa1");c.restore()
 }
 }
 new ResizeObserver(render).observe(scene);render()
}
reefFloor();
