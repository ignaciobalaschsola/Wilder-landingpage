/* A companion to the mountain ticket. Each cut edge hinges along the underlying card. */
(() => {
  'use strict';

  const paper = '#f2e5cf', oat = '#e7d5b6', biscuit = '#d6bc94', pink = '#ec4274';
  const outline = [[10,1],[831,1],[842,13],[842,114],[836,117],[832,124],[831,134],[833,144],
    [837,150],[842,153],[842,257],[831,269],[9,269],[0,257],[0,151],[6,149],[11,142],
    [12,132],[10,122],[6,116],[0,113],[0,13]];
  const clamp = x => Math.min(1, Math.max(0, x));
  const mix = (a,b,t) => a+(b-a)*t;
  const point = (x,z,h=0) => [77+x-.21*z,274+.061*x+.56*z-h];
  const plane = points => points.map(v=>point(...v));

  function shape(c, points, color, stroke, width=1) {
    c.beginPath(); c.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) c.lineTo(...points[i]);
    c.closePath();c.fillStyle=color;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function line(c, points,color,width=1) {
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function hinge(progress,start,end) {
    const v=clamp((progress-start)/(end-start));
    const angle=(v*v*(3-2*v))*Math.PI*.495;
    return {rise:Math.sin(angle),fold:Math.cos(angle)};
  }
  const lifted=(x,z,height,joint)=>point(x,z+.51*height*joint.fold,height*joint.rise);

  function ticket(c) {
    const border=plane(outline);
    c.save();c.shadowColor='#3c241b38';c.shadowBlur=14;c.shadowOffsetY=9;
    shape(c,border.map(([x,y])=>[x+2,y+5]),'#b59a71');c.restore();
    shape(c,border.map(([x,y])=>[x,y+4]),'#ad9271');shape(c,border,paper,biscuit,1.2);
    line(c,plane([[12,264],[827,264],[835,255]]),'#fcf3e4',1.2);
    c.save();c.setLineDash([2.4,4]);
    for(const x of [25,817])line(c,plane([[x,10],[x,258]]),'#a59070',1.2);
    c.restore();
    shape(c,plane([[36,13],[805,13],[805,247],[36,247]]),'#d9c49d');
    for(let i=0;i<28;i++)line(c,plane([[42+i*27.8,253+i%3],[48+i*27.8+i%4,253+i%3]]),'#ccb89b',.65);
  }

  // The open ends of the cove taper into the two headlands. A deep central
  // sweep and three distinct water levels give the whitewater a readable edge.
  const shoreline=x=>{
    const t=clamp((x-36)/769);
    return 133+83*Math.sin(Math.PI*t)-46*t+3*Math.sin(t*Math.PI*5);
  };
  function visibleGround(x,y,scale,width,height) {
    const corners=[[0,0],[width,0],[width,height],[0,height]].map(([px,py])=>{
      const dx=(px-x)/scale-77,dy=(py-y)/scale-274;
      const z=(dy-.061*dx)/(.56+.061*.21);
      return [dx+.21*z,z];
    });
    return {
      left:Math.min(36,...corners.map(p=>p[0]))-2,right:Math.max(805,...corners.map(p=>p[0]))+2,
      back:Math.max(24,Math.min(...corners.map(p=>p[1]))-2),front:Math.max(245,...corners.map(p=>p[1]))+2,
      stride:2**Math.max(0,Math.ceil(Math.log2(Math.sqrt(width*height/1_500_000)/scale)))
    };
  }
  function contour(offset,wave=0,world) {
    const edge=Array.from({length:32},(_,i)=>{
      const x=mix(36,805,i/31);
      return [x,shoreline(x)+offset+wave*Math.sin(x*.037+.7)+wave*.33*Math.sin(x*.096)];
    });
    if(world)return [[world.left,edge[0][1]],...edge,[world.right,edge.at(-1)[1]]];
    return edge;
  }
  function strip(c,back,front,tint) {shape(c,plane([...back,...front.slice().reverse()]),tint);}
  function baseSea(c,world) {
    const left=world?.left??36,right=world?.right??805;
    shape(c,plane([[left,18],[right,18],[right,239],[left,239]]),'#74af9d');
    strip(c,[[left,18],[right,18]],contour(-104,4,world),'#508f82');
    strip(c,contour(-105,4,world),contour(-68,3,world),'#68a392');
    strip(c,contour(-67,3,world),contour(-31,1.6,world),'#8dc4af');
    strip(c,contour(-30,4,world),contour(1,1.5,world),'#b8d8be');
    for(let i=0;i<64;i++){
      const x=43+(i*109)%714;
      const z=26+(i*47)%103;
      if(z>shoreline(x)-28)continue;
      const w=5+(i*13)%28;
      line(c,plane([[x,z],[x+w*.45,z-1.3],[x+w,z-.3]]),['#afd2bd','#91c1a9','#8cbaa7','#73a494'][i%4],i%5===0?1.35:.85);
    }
  }
  function beach(c,world) {
    const shore=contour(0,2,world);
    const border=world?[[world.right,world.front],[world.left,world.front]]:[[805,241],[36,241]];
    shape(c,plane([...shore,...border]),'#dfc7a0');
    const dry=contour(9,1.4,world);
    shape(c,plane([...dry,...border]),'#f1ddae');
    strip(c,contour(4,1.4,world),dry,'#e4d3af');
    line(c,plane(shore),'#fbf1d9',2.4);
    const drift=[[485,241],[535,225],[583,213],[624,192],[682,178],[721,153],[805,139],
      [805,150],[726,164],[682,188],[628,199],[590,218],[550,224],[511,241]];
    shape(c,plane(drift),'#e8d1a4');
    for(let i=0;i<56;i++){
      const x=49+(i*103)%737,z=121+(i*59)%116;
      if(z<shoreline(x)+11)continue;
      line(c,plane([[x,z],[x+2.4+(i%5)*2.3,z-.65]]),i%3===0?'#bda77f':'#d2bc91',.78);
    }
    if(world){
      const dx=85*world.stride,dz=23*world.stride;
      const grains=new Path2D(),ripples=new Path2D();
      for(let row=Math.floor(world.back/dz);row<=world.front/dz;row++){
        for(let col=Math.floor(world.left/dx);col<=world.right/dx;col++){
          const seed=Math.imul(row+7,73487)^Math.imul(col+23,19417);
          const x=(col+.1+((seed>>>8)&255)/350)*dx,z=(row+.14+(seed&255)/375)*dz;
          if(x>31&&x<814&&z<242)continue;
          const water=z<shoreline(x)-24;
          if(!water&&z<shoreline(x)+10)continue;
          const path=water?ripples:grains,length=water?10+((seed>>>4)&15):2+((seed>>>6)&7);
          path.moveTo(...point(x,z));path.lineTo(...point(x+length,z-.7));
        }
      }
      c.lineWidth=.85;c.strokeStyle='#d2bc91';c.stroke(grains);
      c.strokeStyle='#a3cdb7';c.stroke(ripples);
    }
  }
  function breaker(c,from,to,offset,height,j) {
    const count=22,front=[],crest=[],rear=[],edge=[];
    for(let i=0;i<=count;i++){
      const t=i/count,x=mix(from,to,t);
      const z=shoreline(x)+offset+2.4*Math.sin(i*.84)+1.2*Math.cos(i*1.61);
      const lift=height*Math.pow(Math.sin(Math.PI*t),.55)*(.89+.13*Math.sin(i*1.6));
      front.push(point(x,z+5));rear.push(point(x,z-4));
      crest.push(lifted(x,z,lift,j));edge.push(lifted(x,z+.9,Math.max(0,lift-1.8),j));
    }
    shape(c,[...rear,...crest.slice().reverse()],'#95c9b5');
    shape(c,[...crest,...front.slice().reverse()],'#66a996');
    for(let i=0;i<count;i+=2){
      shape(c,[crest[i],crest[i+1],front[i+1],front[i]],i%4===0?'#7eb7a2':'#72ae9c');
    }
    shape(c,[...crest,...edge.slice().reverse()],'#edeed5');
    line(c,crest,'#faf4d9',1.15);
  }
  function crest(c,j) {
    // One strip curls back over itself. The changing hinge reveals its dark
    // underside, a pale folded lip, and the spray cut into its torn tip.
    const x=221,z=133;
    const at=(dx,dz,h=0)=>lifted(x+dx,z+dz,h,j);
    const base=[at(-11,14),at(36,19),at(79,20),at(130,17),at(153,12)];
    const top=[at(-11,14,0),at(10,6,6),at(29,2,16),at(45,-1,29),at(58,-3,39),
      at(70,-2,43),at(84,1,42),at(93,5,38),at(96,9,33)];
    shape(c,[...top,at(100,14,16),at(126,13,7),at(153,12),...base.slice().reverse()],'#73b4a2');
    shape(c,[top[1],top[4],at(48,18,0),base[1]],'#86c3aa');
    shape(c,[top[4],top[6],at(70,17,6),at(48,18,0)],'#68a995');
    shape(c,[top[6],top[8],at(90,12,15),at(78,14,8),at(72,16,8)],'#4b9085');
    shape(c,[top[5],top[6],top[7],top[8],at(89,9,34),at(83,6,37),at(73,1,39)],'#e7e7cb');
    line(c,top.slice(1),'#f5f0d5',1.7);
    shape(c,[at(78,20,4),at(97,15,11),at(105,15,10),at(113,12,12),
      at(126,14,6),at(145,14,5),at(154,12,1),at(123,18,3),at(97,18,5)],'#e3e4c7');
    line(c,[at(26,15,1),at(51,13,11),at(66,5,28),at(76,4,32)],'#a6d2b8',1.1);
  }
  const farIslands=[[46,0],[62,8],[89,12],[105,9],[129,18],[147,14],[168,17],[192,9],[220,6],[251,0]];
  const rightHead=[[539,0],[565,9],[589,13],[604,23],[623,26],[641,36],[657,43],[672,41],[697,61],
    [712,69],[726,67],[747,76],[761,89],[780,87],[794,99],[805,99]];
  const leftHead=[[36,78],[50,77],[68,64],[89,59],[108,48],[127,48],[143,39],[165,42],[180,34],
    [199,31],[215,23],[238,20],[252,12],[276,7],[289,0]];
  function headland(c,profile,z,j,colors) {
    const ridge=profile.map(([x,h])=>lifted(x,z,h,j));
    const seams=profile.map(([x,h],i)=>lifted(x+Math.sin(i*1.9)*6,z+7,h*(.34+.12*Math.sin(i)),j));
    const base=profile.map(([x],i)=>point(x+Math.sin(i*.97)*3,z+16));
    shape(c,[...ridge,...base.slice().reverse()],colors[0]);
    for(let i=0;i<ridge.length-1;i++){
      const high=profile[i+1][1]>profile[i][1];
      shape(c,[ridge[i],ridge[i+1],seams[i+(high?1:0)]],colors[high?2:1]);
      shape(c,[ridge[i+(high?0:1)],seams[i+1],seams[i]],colors[high?3:2]);
      shape(c,[seams[i],seams[i+1],base[i+1],base[i]],colors[high?0:4]);
    }
    line(c,ridge,'#eee4c6aa',.9);line(c,base,'#d4dfc5',1.05);
  }
  function sun(c,j) {
    const cx=357,z=24,h=119;
    shape(c,[lifted(cx-2.1,z,0,j),lifted(cx+2.1,z,0,j),lifted(cx+2.1,z,h,j),lifted(cx-2.1,z,h,j)],'#e2d4b4');
    c.save();c.translate(...lifted(cx,z,h,j));c.scale(1,mix(.31,1,j.rise));
    c.fillStyle=pink;c.beginPath();c.arc(0,0,33,0,Math.PI*2);c.fill();c.clip();
    for(let i=0;i<4;i++)line(c,[[-35,13+i*4.5],[35,13+i*4.5]],'#f3bda7',.9+i*.25);
    c.restore();
  }
  function rock(c,x,z,w,h,j) {
    const at=(dx,dz,height=0)=>lifted(x+dx,z+dz,height,j);
    const tip=at(w*.42,-4,h);const a=at(0,0),b=at(w*.3,5),d=at(w,1),e=at(w*.65,-4,h*.65);
    shape(c,[a,tip,b],'#a0aa8c');shape(c,[tip,e,d,b],'#697e70');shape(c,[b,d,at(w*.78,7)],'#526f61');
  }
  function towel(c,x,z,j) {
    const bed=[[x-29,z+3],[x+8,z-11],[x+23,z+8],[x-13,z+22]];
    shape(c,plane(bed.map(([px,pz])=>[px+1.5,pz+2])),'#c5ac87');
    shape(c,plane(bed),'#89b9a1');
    for(let i=1;i<=3;i++)line(c,plane([[x-23+i*7,z+3-i*2.5],[x-7+i*7,z+20-i*2.7]]),'#e2e3c1',1.25);
    for(let i=0;i<5;i++)line(c,plane([[x-28+i*3.7,z+3+i*4],[x-30+i*3.7,z+4.4+i*4]]),'#eee8ce',.9);

    const cx=x+22,cz=z-6,h=46,rad=37;
    const p=(a,b,hh)=>lifted(a,b,hh,j);
    shape(c,plane([[cx-14,cz+6],[cx+5,cz-5],[cx+40,cz-3],[cx+50,cz+5],[cx+24,cz+16]]),'#c4ad8994');
    line(c,[point(cx,cz),p(cx,cz,h+4)],'#8b755e',2.2);
    const hub=p(cx,cz,h+8);
    const rim=Array.from({length:8},(_,i)=>{
      const angle=i*Math.PI/4+.15;
      return p(cx+rad*Math.cos(angle),cz+rad*Math.sin(angle),h-8);
    });
    const colors=['#e0607b','#f2d2b2','#e84874','#efbd9f','#f07a87','#f3d8b5','#d0446a','#efb69d'];
    for(let i=0;i<8;i++){
      shape(c,[hub,rim[i],rim[(i+1)%8]],colors[i]);
      line(c,[rim[i],rim[(i+1)%8]],i<4?'#ae7070':'#f0d9ba',.82);
    }
    line(c,[hub,rim[5]],'#f7dfbb',.9);
  }
  function footprints(c) {
    const path=[[522,231],[537,226],[549,227],[562,221],[574,221],[585,216],[599,215],[611,209],[624,208]];
    path.forEach(([x,z],i)=>{
      const dx=2+(i%2)*.4;
      shape(c,plane([[x-dx,z],[x-.5,z-2.1],[x+dx,z-1],[x+dx+.4,z+.7],[x,z+2.1]]),'#b29e7b');
      shape(c,plane([[x-3.6,z+2.1],[x-2.7,z+1.5],[x-2,z+2.3],[x-2.9,z+3]]),'#bda983');
    });
  }
  function grass(c,x,z,size,j) {
    const root=point(x,z);
    for(let i=0;i<5;i++){
      const dx=(i-2)*size*.22,high=size*(.65+.35*Math.sin((i+1)*.64));
      shape(c,[root,lifted(x+dx,z-1,high,j),point(x+(i-2)*.65+1,z+.4)],i%2?'#9c9f77':'#788d70');
    }
  }
  function drawWilderBeach(canvas,fraction=1,framing) {
    if(!canvas || !canvas.clientWidth || !canvas.clientHeight)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(2_400_000/(width*height)));
    const pw=Math.max(1,Math.floor(width*dpr)),ph=Math.max(1,Math.floor(height*dpr));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(width/938,height/493);
    const x=Number.isFinite(framing?.x)?framing.x:(width-938*scale)/2;
    const y=Number.isFinite(framing?.y)?framing.y:(height-493*scale)/2;
    const pixelX=pw/width,pixelY=ph/height;
    c.setTransform(scale*pixelX,0,0,scale*pixelY,x*pixelX,y*pixelY);
    c.lineJoin='round';c.lineCap='round';
    const t=clamp(Number.isFinite(fraction)?fraction:1);
    const far=hinge(t,.02,.70),cape=hinge(t,.08,.78),near=hinge(t,.33,.9),shade=hinge(t,.44,1);
    const world=framing?.openWorld?visibleGround(x,y,scale,width,height):null;
    if(!world)ticket(c);
    baseSea(c,world);beach(c,world);
    sun(c,far);headland(c,farIslands,15,far,['#92a38e','#9eae98','#b9c0a4','#a2b09a','#7e9a89']);
    if(world)headland(c,[[805,99],[826,95],[851,111],[869,98],[896,96],[934,64],[959,70],[996,39],[1034,28],[1082,0]],27,cape,['#678777','#75907e','#b4b99a','#99ac91','#547767']);
    headland(c,rightHead,27,cape,['#678777','#75907e','#b4b99a','#99ac91','#547767']);
    if(world)headland(c,[[-173,0],[-151,12],[-117,21],[-99,36],[-75,33],[-46,53],[-21,47],[4,65],[36,78]],43,cape,['#5e7b65','#83957c','#adae8a','#90a183','#496e5b']);
    headland(c,leftHead,43,cape,['#5e7b65','#83957c','#adae8a','#90a183','#496e5b']);
    breaker(c,200,738,-65,9,hinge(t,.19,.78));
    crest(c,hinge(t,.25,.88));
    breaker(c,62,680,-36,14,hinge(t,.25,.86));
    breaker(c,134,777,-12,7,hinge(t,.35,.92));
    [[51,116,25,9],[69,122,16,5],[86,126,9,4],[749,89,22,7],[777,99,16,6],[733,98,10,4],
      [493,232,6,2],[781,179,13,4]].forEach(([x,z,w,h])=>rock(c,x,z,w,h,near));
    footprints(c);
    towel(c,648,190,shade);
    [[72,221,10],[79,226,7],[85,219,12],[44,212,5],[748,203,7],[758,200,11],[767,207,8]].forEach(([x,z,h])=>grass(c,x,z,h,near));
    line(c,plane([[416,19],[416,240]]),'#6d6c492b',1);
    line(c,plane([[418,19],[418,240]]),'#fcf3dd45',.9);
  }
  window.drawWilderBeach=drawWilderBeach;
})();
