// desfaz a transparência do círculo; só o anel da borda e o desenho da seta são interpolados
const sharp=require(process.cwd()+'/node_modules/sharp');
const [,,inp,out,alpha,...cs]=process.argv;const A=+alpha;
(async()=>{const {data,info}=await sharp(inp).removeAlpha().raw().toBuffer({resolveWithObject:true});
const W=info.width,H=info.height,d=Float64Array.from(data),mask=[];
for(const c of cs){const [a,b,r]=c.split(',').map(Number);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=Math.hypot(x+.5-a,y+.5-b);if(q>r+1)continue;
  const i=(y*W+x)*3;const dir=a<W/2?-1:1,px=x+.5,py=y+.5,seg=(x1,y1,x2,y2)=>{const L=(x2-x1)**2+(y2-y1)**2,u=Math.max(0,Math.min(1,((px-x1)*(x2-x1)+(py-y1)*(y2-y1))/L));return Math.hypot(px-x1-u*(x2-x1),py-y1-u*(y2-y1));};const tx=a+dir*3.3,bx=a-dir*2.4;const glyph=Math.min(seg(bx,b-5,tx,b),seg(tx,b,bx,b+5))<1.9;
  if(q>r-1.2||glyph)mask.push([x,y]);
  else for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,(data[i+k]-255*A)/(1-A)));}}
for(const [x,y] of mask)for(let k=0;k<3;k++)d[(y*W+x)*3+k]=60;
for(let n=0;n<1500;n++)for(const [x,y] of mask)for(let k=0;k<3;k++){let s=0,q=0;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;s+=d[(Y*W+X)*3+k];q++;}d[(y*W+x)*3+k]=s/q;}
await sharp(Buffer.from(d.map(Math.round)),{raw:{width:W,height:H,channels:3}}).png().toFile(out);
const v=(x,y)=>[...data.slice((y*W+x)*3,(y*W+x)*3+3)];console.log('dentro',v(1,282),v(3,274),v(449,282),'fora',v(1,269),v(1,296),v(455,282));
})();
