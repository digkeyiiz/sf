const {chromium}=require('playwright');const fs=require('fs');const cp=require('child_process');const SF='/home/claude/digkeyiiz/sf/';
cp.execSync(`${SF}node_modules/.bin/esbuild bake.js --bundle --outfile=out.js --format=iife --loader:.jpg=dataurl --loader:.png=dataurl --loader:.glb=dataurl --log-level=error`,{cwd:__dirname,stdio:'inherit'});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('PE',e.message));
fs.writeFileSync(__dirname+'/i.html','<html><body><script src="out.js"></script></body></html>');await p.goto('file://'+__dirname+'/i.html');const r=await p.evaluate(()=>window.bake());
const O=SF+'public/assets/br/';const w=(n,d)=>fs.writeFileSync(O+n,Buffer.from(d.replace(/^data:[^,]+,/,''),'base64'));
w('veg.bin',r.bin);fs.writeFileSync(O+'veg.json',JSON.stringify(r.head));w('veg_color.jpg',r.vegColor);w('veg_alpha.jpg',r.vegAlpha);w('imp_color.jpg',r.impColor);w('imp_normal.jpg',r.impNormal);console.log(JSON.stringify(r.stat),r.rocks);await b.close()})()
