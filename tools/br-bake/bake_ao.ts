// Rebake whenever prefabs.ts / world.ts building layout changes:  npx tsx tools/br-bake/bake_ao.ts
import fs from 'fs';
import { World } from '../../src/br/shared/world.ts';
import { forEachQuad } from '../../src/br/shared/structMesh.ts';
import { makeRng } from '../../src/br/shared/rng.ts';
const w=new World();const B=w.box;let total=0;forEachQuad(w,()=>total++);console.log('quads',total);
const inside=(x:number,y:number,z:number)=>{let r=false;w.forBoxes(x,z,x,z,(i:number)=>{const k=i*6;if(w.boxMat[i]>=0&&!w.boxRound[i]&&x>B[k]&&x<B[k+3]&&y>B[k+1]&&y<B[k+4]&&z>B[k+2]&&z<B[k+5])r=true});return r};
const R=makeRng(1);const NR=Number(process.env.RAYS||20);// stratified cosine hemisphere set
const dirs:number[][]=[];for(let i=0;i<NR;i++){const u=(i+.5)/NR,ph=i*2.399963;const r=Math.sqrt(u);dirs.push([r*Math.cos(ph),Math.sqrt(1-u),r*Math.sin(ph)])}
const bits=Buffer.alloc((total+7)>>3);const ao:number[]=[];let i=0,vis=0;const cache=new Map<string,number>();const t0=Date.now();
forEachQuad(w,q=>{const id=i++;const c=[0,1,2].map(k=>(q.p[k]+q.p[3+k]+q.p[6+k]+q.p[9+k])/4);const e=.012;
 // hidden if centre and near-corners are buried in another solid or below terrain
 let hid=true;for(let k=0;k<5&&hid;k++){const p=k===4?c:[0,1,2].map(j=>q.p[k*3+j]*.92+c[j]*.08);const x=p[0]+q.n[0]*e,y=p[1]+q.n[1]*e,z=p[2]+q.n[2]*e;if(!inside(x,y,z)&&y>w.heightAt(x,z)-.03)hid=false}
 if(hid)return;bits[id>>3]|=1<<(id&7);vis++;
 const n=q.n;const up=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];let t=[up[1]*n[2]-up[2]*n[1],up[2]*n[0]-up[0]*n[2],up[0]*n[1]-up[1]*n[0]];const l=Math.hypot(...t);t=t.map(v=>v/l);const s=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]];
 for(let v=0;v<4;v++){const p=[0,1,2].map(j=>q.p[v*3+j]*.90+c[j]*.10);const key=p.map(x=>x.toFixed(1)).join()+n.map(x=>x.toFixed(1)).join();let a=cache.get(key);if(a===undefined){let sum=0,ws=0;const ox=p[0]+n[0]*.05,oy=p[1]+n[1]*.05,oz=p[2]+n[2]*.05;const rot=R()*6.28,cr=Math.cos(rot),sr=Math.sin(rot);for(const d of dirs){const dx=d[0]*cr-d[2]*sr,dz=d[0]*sr+d[2]*cr;const D=[t[0]*dx+n[0]*d[1]+s[0]*dz,t[1]*dx+n[1]*d[1]+s[1]*dz,t[2]*dx+n[2]*d[1]+s[2]*dz];// sky contributes most, ground bounce a little
   const sky=D[1]>-.05;const wgt=sky?1:.45;ws+=wgt;const h=w.raycast(ox,oy,oz,D[0],D[1],D[2],24);if(!h)sum+=wgt;else sum+=wgt*(h.kind===0?.55:.16+.30*Math.min(1,h.t/16))}a=Math.max(4,Math.min(255,Math.round(255*Math.pow(sum/ws,.95))));cache.set(key,a)}ao.push(a)}
});
const head=Buffer.alloc(4);head.writeUInt32LE(bits.length,0);const out=Buffer.concat([head,bits,Buffer.from(ao)]);fs.writeFileSync(new URL('../../public/assets/br/struct_ao.bin',import.meta.url),out);console.log('visible',vis,'bytes',out.length,'s',(Date.now()-t0)/1000);
