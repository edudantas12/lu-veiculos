const sharp=require(process.cwd()+'/node_modules/sharp');
const lat=-20.7239409,lng=-47.8953123,z=17,W=1200,H=800;
const n=2**z,px=(lng+180)/360*n*256,py=(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n*256;
const x0=px-W/2,y0=py-H/2;
(async()=>{const comp=[];
const tx0=Math.floor(x0/256),ty0=Math.floor(y0/256),tx1=Math.floor((x0+W)/256),ty1=Math.floor((y0+H)/256);
for(let tx=tx0;tx<=tx1;tx++)for(let ty=ty0;ty<=ty1;ty++){
 const r=await fetch(`https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`,{headers:{'User-Agent':'static-map-generator/1.0 (one-time render)'}});
 if(!r.ok)throw new Error('tile '+r.status);comp.push({input:await sharp(Buffer.from(await r.arrayBuffer())).removeAlpha().png().toBuffer(),left:(tx-tx0)*256,top:(ty-ty0)*256});}
const base=await sharp({create:{width:(tx1-tx0+1)*256,height:(ty1-ty0+1)*256,channels:3,background:'#eee'}}).composite(comp).png().toBuffer()
 .then(b=>sharp(b).extract({left:Math.round(x0-tx0*256),top:Math.round(y0-ty0*256),width:W,height:H}).png().toBuffer());
const pin=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<g transform="translate(${W/2},${H/2})"><ellipse cx="0" cy="2" rx="16" ry="6" fill="rgba(0,0,0,.3)"/>
<path d="M0 0 C-10 -22 -34 -36 -34 -62 A34 34 0 1 1 34 -62 C34 -36 10 -22 0 0Z" fill="#E11D2A" stroke="#7a0a12" stroke-width="3"/>
<circle cx="0" cy="-62" r="13" fill="#fff"/></g>
<g transform="translate(${W/2+48},${H/2-112})"><rect width="270" height="64" rx="14" fill="#0B0B0C"/><text x="20" y="42" font-family="Arial,Helvetica,sans-serif" font-size="32" font-weight="700" fill="#F5B700">Lu Veículos</text></g>
</svg>`;
await sharp(base).composite([{input:Buffer.from(pin)}]).png().toFile('src/assets/garagem/mapa-loja.png');console.log('ok',comp.length,'tiles')})();
