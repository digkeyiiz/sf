import * as THREE from 'three';
import { Tree } from '../package/src/lib/tree.js';
import { TreePreset } from '../package/src/lib/presets/index.js';
import barkOak from '../package/src/lib/assets/bark/oak_color_1k.jpg';
import barkPine from '../package/src/lib/assets/bark/pine_color_1k.jpg';
import barkWillow from '../package/src/lib/assets/bark/willow_color_1k.jpg';
import leafOak from '../package/src/lib/assets/leaves/oak_color.png';
import leafAsh from '../package/src/lib/assets/leaves/ash_color.png';
import leafPine from '../package/src/lib/assets/leaves/pine_color.png';
import grassTuft from '../dl/grass_billboard.png';
const LAYER={oakBark:0,pineBark:1,palmBark:2,oakLeaf:3,ashLeaf:4,pineLeaf:5,frond:6,banana:7,grass:8,N:9}; const TS=512;
function rngf(a){return()=>{a|=0;a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const load=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
function frondTex(){const[c,g]=cv(TS,TS);const R=rngf(5);g.lineCap='round';
 for(let pass=0;pass<2;pass++)for(let i=0;i<74;i++){const t=i/74,y=TS*(1-t*.985)-3;const w=Math.sin(Math.PI*Math.min(1,.12+t*.9))**.7*TS*.47;for(const s of[-1,1]){const L=w*(.86+R()*.2),dy=-TS*(.055+.07*t)-R()*9;const x0=TS/2,x1=TS/2+s*L,y1=y+dy;const l=22+R()*16;g.fillStyle=`hsl(${74+R()*22},${38+R()*20}%,${l+(pass?4:-5)}%)`;const m=.42;g.beginPath();g.moveTo(x0,y+3);g.quadraticCurveTo(x0+s*L*m,y+dy*m-5.5,x1,y1);g.quadraticCurveTo(x0+s*L*m,y+dy*m+6.5,x0,y+5);g.fill()}}
 g.strokeStyle='#7d8a3c';g.lineWidth=6;g.beginPath();g.moveTo(TS/2,TS);g.lineTo(TS/2,TS*.04);g.stroke();return c}
function bananaTex(){const[c,g]=cv(TS,TS);const R=rngf(9);const hw=y=>Math.sin(Math.PI*Math.min(1,.05+.95*(y/TS)))**.55*TS*.34;
 g.beginPath();for(let y=0;y<=TS;y+=4)g.lineTo(TS/2-hw(y),y);for(let y=TS;y>=0;y-=4)g.lineTo(TS/2+hw(y),y);g.closePath();g.save();g.clip();g.fillStyle='#4f7a2a';g.fillRect(0,0,TS,TS);
 for(let i=0;i<220;i++){const y=R()*TS*1.2;for(const s of[-1,1]){g.strokeStyle=`hsla(${80+R()*20},${45+R()*15}%,${24+R()*22}%,.55)`;g.lineWidth=1+R()*3;g.beginPath();g.moveTo(TS/2,y);g.lineTo(TS/2+s*TS*.4,y-TS*.13);g.stroke()}}g.restore();
 g.globalCompositeOperation='destination-out';for(let i=0;i<13;i++){const y=TS*(.12+R()*.8),s=R()<.5?-1:1;g.beginPath();g.moveTo(TS/2+s*TS*(.05+R()*.12),y+20);g.lineTo(TS/2+s*TS*.42,y-TS*.09);g.lineTo(TS/2+s*TS*.42,y-TS*.09+5+R()*14);g.fill()}g.globalCompositeOperation='source-over';
 g.strokeStyle='#b7c77a';g.lineWidth=8;g.beginPath();g.moveTo(TS/2,TS);g.lineTo(TS/2,8);g.stroke();return c}
// ---- geometry assembly
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.l=[];this.i=[]}
 add(p,n,u,ao,wind,layer){const k=this.p.length/3;this.p.push(...p);this.n.push(...n);this.u.push(...u);this.c.push(ao,wind);this.l.push(layer);return k}}
function treeGeo(preset,seed,height,leafLayer,barkLayer,opt,lod){
 const t=new Tree();const j=JSON.parse(JSON.stringify(TreePreset[preset]));j.seed=seed;Object.assign(j.leaves,opt.leaves||{});if(opt.branch)for(const k in opt.branch)Object.assign(j.branch[k],opt.branch[k]);j.bark.textured=false;t.loadFromJson(j);
 const B=t.branchesMesh.geometry,L=t.leavesMesh.geometry;B.computeBoundingBox();L.computeBoundingBox();const H=Math.max(B.boundingBox.max.y,L.boundingBox.max.y),s=height/H;const g=new Geo();
 const lp=L.attributes.position,lu=L.attributes.uv;const cc=new THREE.Vector3(),ext=new THREE.Vector3();const bb=L.boundingBox;bb.getCenter(cc);bb.getSize(ext).multiplyScalar(.5);cc.y=bb.min.y+(bb.max.y-bb.min.y)*(opt.pine?.3:.42);
 // branches: split into connected tubes via index scan; drop thin ones on low LOD
 const bp=B.attributes.position,bn=B.attributes.normal,bu=B.attributes.uv,bi=B.index;const comp=new Int32Array(bp.count).fill(-1);const parent=new Int32Array(bp.count).map((_,i)=>i);const find=a=>{while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a]}return a};
 for(let i=0;i<bi.count;i+=3){const a=find(bi.getX(i)),b=find(bi.getX(i+1)),c=find(bi.getX(i+2));parent[b]=a;parent[find(c)]=find(a)}
 const cbox=new Map();const v=new THREE.Vector3();for(let i=0;i<bp.count;i++){const r=find(i);if(!cbox.has(r))cbox.set(r,{b:new THREE.Box3(),n:0});const o=cbox.get(r);o.b.expandByPoint(v.fromBufferAttribute(bp,i));o.n++}
 const sizes=[...cbox.entries()].map(([r,o])=>[r,o.b.getSize(new THREE.Vector3()).length()]).sort((a,b)=>b[1]-a[1]);const keepN=lod===0?(opt.keep0||1e9):(opt.keep1||12);const keep=new Set(sizes.slice(0,keepN).map(x=>x[0]));
 const map=new Map();for(let i=0;i<bi.count;i++){const a=bi.getX(i);if(!keep.has(find(a)))continue;let k=map.get(a);if(k===undefined){v.fromBufferAttribute(bp,a);const hh=v.y/H;const r=Math.hypot(v.x,v.z)/Math.max(ext.x,ext.z);k=g.add([v.x*s,v.y*s,v.z*s],[bn.getX(a),bn.getY(a),bn.getZ(a)],[bu.getX(a)*(opt.barkU||1),bu.getY(a)*(opt.barkV||.12)],Math.min(1,.62+.38*Math.min(1,r*1.4+(1-hh)*.5)),hh*hh*.35,barkLayer);map.set(a,k)}g.i.push(k)}
 // leaves: quads of 4 verts, optional thinning with enlargement
 const quads=lp.count/4;const dbl=opt.dbl===false?1:2;const step=lod===0?(opt.leafStep0||1):(opt.leafStep1||4);const grow=lod===0?(opt.grow0||1):(opt.grow1||1.9);const R=rngf(seed+lod);
 for(let q=0;q<quads;q+=dbl){const id=q/dbl;if(id%step)continue;const nq=(lod===1)?1:dbl;for(let d=0;d<nq;d++){const b=(q+d)*4;if(b+3>=lp.count)break;const base=new THREE.Vector3();for(const k of[1,2])base.add(v.fromBufferAttribute(lp,b+k));base.multiplyScalar(.5);const idx=[];const ph=R();
  for(let k=0;k<4;k++){v.fromBufferAttribute(lp,b+k).sub(base).multiplyScalar(grow).add(base);const n=new THREE.Vector3((v.x-cc.x)/ext.x,(v.y-cc.y)/ext.y*.9+.18,(v.z-cc.z)/ext.z);const depth=Math.min(1,n.length());n.normalize();const ao=Math.min(1,.30+.70*Math.pow(depth,1.5))*(.72+.28*Math.min(1,v.y/H*1.3));idx.push(g.add([v.x*s,v.y*s,v.z*s],[n.x,n.y,n.z],[lu.getX(b+k),lu.getY(b+k)],ao*(.88+.12*ph),Math.min(1,.35+.5*v.y/H+(k===0||k===3?.15:0)),leafLayer))}
  g.i.push(idx[0],idx[1],idx[2],idx[0],idx[2],idx[3])}}
 return g}
function palmGeo(seed,height,lod,o={}){const R=rngf(seed),g=new Geo();const sides=lod?5:8,segs=lod?5:12;const lean=(o.lean??.16)*height*(.6+R()*.8),az=R()*6.283,r0=o.r??.19;const pt=t=>new THREE.Vector3(Math.cos(az)*lean*t*t,height*t,Math.sin(az)*lean*t*t);
 let prev=null;if(!o.noTrunk)for(let i=0;i<=segs;i++){const t=i/segs,c=pt(t),r=r0*(t<.06?1.45-t*7:1-.38*t);const ring=[];for(let k=0;k<=sides;k++){const a=k/sides*6.283;ring.push(g.add([c.x+Math.cos(a)*r,c.y,c.z+Math.sin(a)*r],[Math.cos(a),0,Math.sin(a)],[k/sides*2,t*height*.55],.75+.25*Math.min(1,t*4),t*t*.5,LAYER.palmBark))}if(prev)for(let k=0;k<sides;k++)g.i.push(prev[k],ring[k],prev[k+1],prev[k+1],ring[k],ring[k+1]);prev=ring}
 const top=o.noTrunk?new THREE.Vector3():pt(1);const nf=o.fronds??(lod?11:19),fs=lod?3:6;for(let f=0;f<nf;f++){const a=f*2.399+R()*.4,tier=f/nf;const L=(o.len??3.5)*(.85+R()*.3),up=(o.up??1.05)-tier*(o.spread??1.35)+R()*.15,W=(o.wid??1.15)*(lod?1.25:1);const dir=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),side=new THREE.Vector3(-dir.z,0,dir.x);let p=top.clone(),ang=up;let pr=null;for(let i=0;i<=fs;i++){const t=i/fs;if(i){p=p.clone().addScaledVector(dir,Math.cos(ang)*L/fs);p.y+=Math.sin(ang)*L/fs;ang-=(o.droop??1.9)/fs*(.4+t)}
   const nrm=new THREE.Vector3(-Math.sin(ang)*dir.x,Math.cos(ang),-Math.sin(ang)*dir.z);const nn=nrm.clone().multiplyScalar(.7).add(dir.clone().multiplyScalar(.35)).normalize();const fold=(o.fold??.34);const row=[];for(const s of[-1,0,1]){const q=p.clone().addScaledVector(side,s*W/2).addScaledVector(nrm,s?-W*fold/2:0);const n2=nn.clone().addScaledVector(side,s*.35).normalize();row.push(g.add([q.x,q.y,q.z],[n2.x,n2.y,n2.z],[.5+s*.5,t],.5+.5*Math.min(1,t*1.6),.5+.5*t,o.leaf??LAYER.frond))}
   if(pr)for(let k=0;k<2;k++)g.i.push(pr[k],pr[k+1],row[k],pr[k+1],row[k+1],row[k]);pr=row}}
 return g}
function rockGeo(seed,detail){const R=rngf(seed);const I=new THREE.IcosahedronGeometry(1,detail);const p=I.attributes.position;const planes=[];for(let i=0;i<16;i++){const n=new THREE.Vector3(R()*2-1,R()*1.7-.6,R()*2-1).normalize();planes.push([n,.52+R()*.36])}const sx=.8+R()*.5,sy=.55+R()*.35,sz=.8+R()*.4;const map=new Map(),V=[],idx=[];const v=new THREE.Vector3();
 const ns=[];for(let i=0;i<5;i++)ns.push([2.2+i*2.7,R()*9,R()*9,R()*9,.05/(1+i*.75)]);
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const key=[v.x,v.y,v.z].map(x=>x.toFixed(4)).join();let k=map.get(key);if(k===undefined){for(const[n,d]of planes){const q=v.dot(n);if(q>d)v.addScaledVector(n,(d-q)*.94)}const o=v.clone();for(const[f,a,b,c,w]of ns)v.multiplyScalar(1+w*Math.sin(o.x*f+a)*Math.sin(o.y*f*1.1+b)*Math.sin(o.z*f+c)*2);k=V.length;V.push(new THREE.Vector3(v.x*sx,(v.y+.45)*sy,v.z*sz));map.set(key,k)}idx.push(k)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(V.flatMap(q=>[q.x,q.y,q.z]),3));G.setIndex(idx);G.computeVertexNormals();const nn=G.attributes.normal;const g=new Geo();V.forEach((q,i)=>g.add([q.x,q.y,q.z],[nn.getX(i),nn.getY(i),nn.getZ(i)],[0,0],Math.min(1,.55+q.y*.9),0,0));g.i.push(...idx);return g}
window.bake=async()=>{
 const imgs=await Promise.all([barkOak,barkPine,barkWillow,leafOak,leafAsh,leafPine].map(load));const gi=await load(grassTuft);
 const layers=[...imgs.slice(0,3).map(i=>{const[c,g]=cv(TS,TS);g.drawImage(i,0,0,TS,TS);return c}),...imgs.slice(3).map(i=>{const[c,g]=cv(TS,TS);g.drawImage(i,0,0,TS,TS);return c}),frondTex(),bananaTex(),(()=>{const[c,g]=cv(TS,TS);g.drawImage(gi,0,0,TS,TS);return c})()];
 const data=new Uint8Array(TS*TS*4*LAYER.N);
 layers.forEach((c,k)=>{const d=c.getContext('2d').getImageData(0,0,TS,TS).data;// dilate colour under transparent texels
  if(k>2){const src=new Float32Array(TS*TS*4);for(let i=0;i<TS*TS;i++){const a=d[i*4+3]/255;src[i*4]=d[i*4]*a;src[i*4+1]=d[i*4+1]*a;src[i*4+2]=d[i*4+2]*a;src[i*4+3]=a}let cur=src;let w=TS;const pyr=[cur];while(w>1){const h=w/2,nx=new Float32Array(h*h*4);for(let y=0;y<h;y++)for(let x=0;x<h;x++)for(let q=0;q<4;q++)nx[(y*h+x)*4+q]=(cur[(y*2*w+x*2)*4+q]+cur[(y*2*w+x*2+1)*4+q]+cur[((y*2+1)*w+x*2)*4+q]+cur[((y*2+1)*w+x*2+1)*4+q])/4;pyr.push(nx);cur=nx;w=h}
   for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const i=(y*TS+x)*4;if(d[i+3]<250){let l=1,xx=x>>1,yy=y>>1,ww=TS>>1;while(l<pyr.length){const o=(yy*ww+xx)*4,a=pyr[l][o+3];if(a>.12||l===pyr.length-1){const f=d[i+3]/255;for(let q=0;q<3;q++)d[i+q]=d[i+q]*f+(a?pyr[l][o+q]/a:0)*(1-f);break}l++;xx>>=1;yy>>=1;ww>>=1}}}}
  // flip rows so v=0 is the bottom in the array texture
  for(let y=0;y<TS;y++)data.set(d.subarray((TS-1-y)*TS*4,(TS-y)*TS*4),(k*TS*TS+y*TS)*4)});
 const strip=(fn)=>{const[c,g]=cv(TS,TS*LAYER.N);const im=g.createImageData(TS,TS*LAYER.N);for(let i=0;i<TS*TS*LAYER.N;i++)fn(im.data,i*4,data);g.putImageData(im,0,0);return c.toDataURL('image/jpeg',.9)};
 const vegColor=strip((o,i,d)=>{o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2];o[i+3]=255}),vegAlpha=strip((o,i,d)=>{o[i]=o[i+1]=o[i+2]=d[i+3];o[i+3]=255});
 const S=[];const mk=(name,fn,meta)=>S.push({name,lods:[fn(0),fn(1)],...meta});
 mk('oakA',l=>treeGeo('Oak Medium',35729,11.5,3,0,{keep0:70,keep1:7,leafStep0:1,grow0:1.12,leafStep1:5,grow1:2.35,barkV:.11,leaves:{count:13,size:3.1}},l),{r:.42});
 mk('oakB',l=>treeGeo('Oak Medium',9127,14.5,3,0,{keep0:80,keep1:7,leafStep1:5,grow1:2.35,barkV:.11,leaves:{count:13,size:3.3}},l),{r:.5});
 mk('ash',l=>treeGeo('Ash Medium',36330,12.5,4,0,{keep0:70,keep1:7,leafStep1:5,grow1:2.3,barkV:.11,leaves:{count:12,size:3.2}},l),{r:.36});
 mk('pineA',l=>treeGeo('Pine Medium',13977,16,5,1,{pine:true,keep0:60,keep1:1,leafStep0:2,grow0:1.5,leafStep1:7,grow1:2.7,barkV:.3},l),{r:.36});
 mk('pineB',l=>treeGeo('Pine Medium',4411,12.5,5,1,{pine:true,keep0:60,keep1:1,leafStep0:2,grow0:1.5,leafStep1:7,grow1:2.7,barkV:.3},l),{r:.3});
 mk('palmA',l=>palmGeo(3,9.5,l),{r:.24}); mk('palmB',l=>palmGeo(8,7.2,l,{lean:.34}),{r:.22});
 mk('banana',l=>palmGeo(5,1.5,l,{lean:.08,r:.13,fronds:l?6:9,len:2.3,wid:.75,up:1.35,spread:.95,droop:1.75,fold:.25,leaf:LAYER.banana}),{r:0});
 mk('bushA',l=>treeGeo('Bush 1',1023,1.7,4,0,{keep0:12,keep1:0,leafStep0:1,leafStep1:4,grow1:2.1},l),{r:0});
 mk('bushB',l=>treeGeo('Bush 2',771,1.4,3,0,{keep0:12,keep1:0,leafStep1:4,grow1:2.1},l),{r:0});
 const rocks=[rockGeo(11,9),rockGeo(23,9),rockGeo(37,9),rockGeo(11,3),rockGeo(23,3),rockGeo(37,3)];
 // ---- impostors
 const renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});const tex=new THREE.DataArrayTexture(data,TS,TS,LAYER.N);tex.format=THREE.RGBAFormat;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.needsUpdate=true;
 const N=8,CELL=256,SS=3;const mat=m=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{t:{value:tex},m:{value:m}},vertexShader:`in vec2 aAO;in float aLayer;out vec2 vU;out float vL;out float vA;out vec3 vN;void main(){vU=uv;vL=aLayer;vA=aAO.x;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`precision highp float;precision highp sampler2DArray;uniform sampler2DArray t;uniform int m;in vec2 vU;in float vL;in float vA;in vec3 vN;out vec4 o;void main(){vec4 c=texture(t,vec3(vU,floor(vL+.5)));if(c.a<.4)discard;vec3 n=normalize(vN);if(m==0)o=vec4(c.rgb*vA,1.);else o=vec4(n*.5+.5,1.);}`});
 const mats=[mat(0),mat(1)];const nsp=S.length;const cols=[];const[ac,ag]=cv(CELL*N,CELL*nsp),[nc,ng]=cv(CELL*N,CELL*nsp);renderer.setSize(CELL*SS,CELL*SS,false);renderer.outputColorSpace=THREE.LinearSRGBColorSpace;const stat=[];
 S.forEach((sp,si)=>{const G=toB(sp.lods[0]);const bb=new THREE.Box3().setFromBufferAttribute(G.attributes.position);let rad=0;const p=G.attributes.position;for(let i=0;i<p.count;i++)rad=Math.max(rad,Math.hypot(p.getX(i),p.getZ(i)));const h=bb.max.y,half=Math.max(rad,h/2)*1.02;sp.imp={half,h};
  const sc=new THREE.Scene();const me=new THREE.Mesh(G,mats[0]);me.frustumCulled=false;sc.add(me);const cam=new THREE.OrthographicCamera(-half,half,half,-half,.1,200);
  for(let a=0;a<N;a++){const th=a/N*Math.PI*2;cam.position.set(Math.sin(th)*100,half,Math.cos(th)*100);cam.lookAt(0,half,0);for(const m of[0,1]){me.material=mats[m];renderer.setClearColor(0,0);renderer.render(sc,cam);(m?ng:ag).drawImage(renderer.domElement,0,0,CELL*SS,CELL*SS,a*CELL,si*CELL,CELL,CELL)}}
  stat.push([sp.name,sp.lods.map(g=>g.i.length/3),half.toFixed(1),h.toFixed(1)])});
 // merge alpha into normal map blue, dilate colour with blur passes
 const W=CELL*N,Hh=CELL*nsp;const A=ag.getImageData(0,0,W,Hh),B=ng.getImageData(0,0,W,Hh);const out=new Uint8ClampedArray(A.data);const solid=new Uint8Array(W*Hh);for(let i=0;i<W*Hh;i++)solid[i]=A.data[i*4+3]>100?1:0;
 for(let it=0;it<10;it++){const add=[];for(let y=1;y<Hh-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(solid[i])continue;let r=0,g=0,b=0,n=0;for(const o of[-1,1,-W,W])if(solid[i+o]){r+=out[(i+o)*4];g+=out[(i+o)*4+1];b+=out[(i+o)*4+2];n++}if(n)add.push(i,r/n,g/n,b/n)}for(let k=0;k<add.length;k+=4){const i=add[k];out[i*4]=add[k+1];out[i*4+1]=add[k+2];out[i*4+2]=add[k+3];solid[i]=1}}
 let mr=0,mg=0,mb=0,mn=0;for(let i=0;i<W*Hh;i++)if(solid[i]){mr+=out[i*4];mg+=out[i*4+1];mb+=out[i*4+2];mn++}
 for(let i=0;i<W*Hh;i++){if(!solid[i]){out[i*4]=mr/mn;out[i*4+1]=mg/mn;out[i*4+2]=mb/mn}out[i*4+3]=255;const a=A.data[i*4+3];const s=a>8;B.data[i*4]=s?B.data[i*4]:128;B.data[i*4+1]=s?B.data[i*4+2]:128;B.data[i*4+2]=a;B.data[i*4+3]=255}
 ag.putImageData(new ImageData(out,W,Hh),0,0);ng.putImageData(B,0,0);
 // ---- binary
 const head={species:[],rocks:[],layers:LAYER,texSize:TS,imp:{cell:CELL,n:N,rows:nsp}};const chunks=[];let off=0;const put=ta=>{const pad=(4-off%4)%4;if(pad){chunks.push(new Uint8Array(pad));off+=pad}const o=off;const u=new Uint8Array(ta.buffer,ta.byteOffset,ta.byteLength);chunks.push(u);off+=u.length;return o};
 const pack=g=>{const n=g.p.length/3;let m=0;for(const x of g.p)m=Math.max(m,Math.abs(x));const P=new Int16Array(n*4),Nn=new Int8Array(n*4),U=new Float32Array(n*2),C=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*4+k]=Math.round(g.p[i*3+k]/m*32767);Nn[i*4+k]=Math.round(Math.max(-1,Math.min(1,g.n[i*3+k]))*127)}U[i*2]=g.u[i*2];U[i*2+1]=g.u[i*2+1];C[i*4]=Math.max(0,Math.min(1,g.c[i*2]))*255;C[i*4+1]=Math.max(0,Math.min(1,g.c[i*2+1]))*255;C[i*4+2]=g.l[i]}const I=n>65535?new Uint32Array(g.i):new Uint16Array(g.i);return{n,ni:g.i.length,scale:m,p:put(P),nr:put(Nn),u:put(U),c:put(C),i:put(I),i32:n>65535}};
 for(const sp of S)head.species.push({name:sp.name,r:sp.r,h:sp.imp.h,half:sp.imp.half,lods:sp.lods.map(pack)});for(const r of rocks)head.rocks.push(pack(r));
 const total=new Uint8Array(off);let q=0;for(const c of chunks){total.set(c,q);q+=c.length}let bin='';for(let i=0;i<total.length;i+=32768)bin+=String.fromCharCode(...total.subarray(i,i+32768));
 return{head,bin:btoa(bin),vegColor,vegAlpha,impColor:ac.toDataURL('image/jpeg',.88),impNormal:nc.toDataURL('image/jpeg',.88),stat,rocks:rocks.map(r=>r.i.length/3)}};
function toB(g){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));G.setAttribute('aAO',new THREE.Float32BufferAttribute(g.c,2));G.setAttribute('aLayer',new THREE.Float32BufferAttribute(g.l,1));G.setIndex(g.i);return G}
