// Draw the scene in landscape coordinates so the weather and terrain scale together.
const palettes = {
  morning: ['#8dbac5','#f2dcb7','#f9c595','#fff2bf','#9daeb2','#758f93','#54787a','#386263','#244c50','#a5c0ba','#f8ddb1'],
  sunset: ['#7f82ac','#ecb2a3','#f6a278','#ffdaad','#a392a5','#977d8d','#786b80','#585a70','#394959','#bb9b9a','#f6bd9e'],
  night: ['#1d2d4d','#485273','#7a7386','#fff0c9','#666c86','#565c76','#414c65','#344658','#213641','#566476','#aaacc2']
};

function noise(i) {
  const value = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export function paint(canvas, { phase, clouds, rain, clock }) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  if (!ctx || !width || !height) return;
  ctx.setTransform(width / 800, 0, 0, height / 390, 0, 0);
  const c = palettes[phase];
  function fill(points, color) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function oval(x,y,rx,ry,color) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  }
  const sky = ctx.createLinearGradient(0,0,0,305);
  sky.addColorStop(0,c[0]); sky.addColorStop(.72,c[1]); sky.addColorStop(1,c[2]);
  ctx.fillStyle=sky; ctx.fillRect(0,0,800,390);
  if (phase === 'night') {
    for(let i=0;i<65;i++) oval(noise(i)*800,noise(i+80)*180,1.2,1.2,'#fff5d5ad');
  }
  const sunX=phase==='sunset'?250:548;
  const sunY=phase==='sunset'?155:88;
  const glow=ctx.createRadialGradient(sunX,sunY,15,sunX,sunY,92);
  glow.addColorStop(0,c[3]+'b0'); glow.addColorStop(1,c[3]+'00');
  oval(sunX,sunY,92,92,glow); oval(sunX,sunY,phase==='night'?18:29,phase==='night'?18:29,c[3]);

  clouds.forEach((amount,i) => {
    if (amount < .005) return;
    ctx.save(); ctx.globalAlpha = amount*.76;
    const x=[110,364,660][i]+Math.sin(clock*.06+i)*8+(1-amount)*110;
    const y=[79,114,68][i]; const scale=[1,.73,.87][i];
    ctx.translate(x,y); ctx.scale(scale,scale);
    const cloud=rain?'#8d9ea5':phase==='night'?'#8893aa':'#fff3d8';
    ctx.beginPath(); ctx.moveTo(-76,4);
    ctx.bezierCurveTo(-74,-3,-57,-4,-46,-5);ctx.bezierCurveTo(-43,-18,-29,-15,-24,-15);
    ctx.bezierCurveTo(-14,-45,18,-39,26,-19);ctx.bezierCurveTo(41,-23,48,-11,49,-8);
    ctx.bezierCurveTo(76,-10,88,1,91,5);ctx.bezierCurveTo(56,10,-19,13,-76,4);
    ctx.fillStyle=cloud;ctx.fill();ctx.restore();
  });
  // Alpine ridges, snowfields and the valley that opens onto the lake.
  fill([[0,155],[80,183],[146,154],[205,172],[279,121],[315,147],[373,96],[411,145],[440,133],[487,176],[551,139],[598,169],[672,121],[720,150],[800,117],[800,300],[0,300]],c[4]);
  fill([[305,155],[373,96],[402,133],[385,124],[378,130],[370,112],[356,132],[353,125]],'#f4e7d5a3');
  fill([[249,145],[279,121],[305,140],[286,132],[280,139],[275,130]],'#f6e9d490');
  fill([[0,159],[53,173],[111,204],[170,187],[219,199],[273,154],[318,181],[348,158],[402,205],[466,166],[509,191],[574,152],[621,182],[709,150],[800,169],[800,300],[0,300]],c[5]);
  fill([[0,177],[75,191],[123,218],[201,204],[267,215],[325,194],[374,215],[420,207],[468,219],[521,193],[572,186],[639,203],[699,170],[800,146],[800,294],[0,294]],c[6]);
  const shore=x=>245+13*Math.sin(x*.008)+6*Math.sin(x*.023)-.00017*(x-380)**2;
  function pine(x,base,h,w,color) {
    fill([[x,base-h],[x+w*.48,base-h*.59],[x+w*.19,base-h*.63],[x+w*.82,base-h*.31],[x+w*.41,base-h*.36],[x+w,base],[x-w,base],[x-w*.41,base-h*.36],[x-w*.82,base-h*.31],[x-w*.19,base-h*.63],[x-w*.48,base-h*.59]],color);
  }
  const near=[];
  for(let x=0;x<=800;x+=4){near.push([x,shore(x)]);pine(x,shore(x)+1,4+noise(x)*11,3,c[7]);}
  fill([...near,[800,305],[0,305]],c[7]);
  const water=ctx.createLinearGradient(0,247,0,390);
  water.addColorStop(0,c[10]);water.addColorStop(.45,c[9]);water.addColorStop(1,c[6]);
  fill([[0,269],[140,259],[300,262],[448,253],[661,251],[800,246],[800,390],[0,390]],water);
  for(let i=0;i<175;i++){
    const y=265+noise(i+85)*125,x=noise(i+22)*800;
    ctx.fillStyle=i%3===0?c[10]+'99':c[6]+'52';
    ctx.fillRect(x,y,3+noise(i+380)*25*(y-229)/110,.8+noise(i)*.8);
  }
  fill([[0,218],[42,244],[125,269],[228,280],[284,288],[163,287],[81,282],[0,281]],c[8]);
  fill([[800,239],[762,250],[718,260],[631,271],[570,272],[640,276],[800,267]],c[7]);
  for(let i=0;i<53;i++){const x=i*4.2;pine(x,243+x*.19,9+(1-x/235)*(12+noise(i+7)*34),3+noise(i)*3,c[8]);}
  fill([[0,334],[51,341],[84,356],[137,368],[178,390],[0,390]],c[8]);
  fill([[800,287],[759,299],[714,330],[654,345],[598,366],[543,390],[800,390]],c[8]);
  for(let i=0;i<26;i++){const x=600+i*9;pine(x,373-(x-600)*.37,13+(x-600)*.33+noise(i)*32,4+noise(i)*6,c[8]);}
  pine(760,326,113,17,c[8]);pine(32,354,78,14,c[8]);
  if(rain){
    ctx.fillStyle='#40515c29';ctx.fillRect(0,0,800,390);ctx.strokeStyle='#e9eef291';ctx.lineWidth=1.4;ctx.beginPath();
    for(let i=0;i<85;i++){const y=(noise(i+11)*430+clock*160)%430-20,x=noise(i+300)*820-y*.08;ctx.moveTo(x,y);ctx.lineTo(x-3,y+9);}
    ctx.stroke();
  }
}
