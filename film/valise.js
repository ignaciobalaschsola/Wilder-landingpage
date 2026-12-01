/* The leather travel case. The tray, hinge, moving lid and tickets share one projection. */
(() => {
  'use strict';
  const W = 704, D = 222, LID = 30, TAU = Math.PI * 2;
  const depthUnit = 1.27, latchX = [172.5, 557.5];
  const gold = '#bd9855', lightMetal = '#ead3a0';
  const leather = '#614536', leatherShade = '#4e382c';
  const previousFrames = new WeakMap();
  const clamp = n => Math.max(0,Math.min(1,n));
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p);}
  function project(x,z,h=0) {
    return [183+.83*x-.25*z*depthUnit+.026*h,212+.055*x+.59*z*depthUnit-.88*h];
  }

  // Map local craft patterns onto the actual planes of the model.
  function face(c, map, paint) {
    const [x,y]=map(0,0), u=map(1,0), v=map(0,1);
    c.save(); c.transform(u[0]-x,u[1]-y,v[0]-x,v[1]-y,x,y);
    paint(); c.restore();
  }
  function shape(c,d,fill,stroke,width=1) {
    const path = typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
    return path;
  }
  function rect(c,x,y,w,h,r,fill,stroke,weight=1) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);return shape(c,p,fill,stroke,weight);
  }
  function dot(c,x,y,rx,ry,fill,stroke,width=1) {
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,TAU);shape(c,p,fill,stroke,width);
  }
  function line(c,x1,y1,x2,y2,tint,width=1){
    const p=new Path2D();p.moveTo(x1,y1);p.lineTo(x2,y2);shape(c,p,null,tint,width);
  }
  function stitch(c,path,tint='#e2c293',width=1.2,step=5) {
    c.save();c.setLineDash([step,step*.88]);shape(c,path,null,tint,width);c.restore();
  }
  function outline(w,h,r=14){
    const p=new Path2D();p.roundRect(0,0,w,h,r);return p;
  }
  function patina(c, width, height, count, tint) {
    c.fillStyle=tint;
    for(let i=1;i<=count;i++){
      const x=((i*157 + (i*i%191)*13)%997)/997*width;
      const y=((i*97 + (i*i%181)*19)%991)/991*height;
      c.fillRect(x,y,i%6===0?1.75:.85,i%5===0?.95:.55);
    }
  }
  function brassPin(c,x,y,s=1){
    dot(c,x,y,2.8*s,2.8*s,'#8b6d42','#674a34',.7*s);
    dot(c,x-.3*s,y-.5*s,1.85*s,1.75*s,lightMetal);
    line(c,x-1.2*s,y+.9*s,x+1.1*s,y-.9*s,'#97764c',.7*s);
  }
  function leatherStrap(c,x,h,w=43){
    rect(c,x+3,0,w,h,1,'#583c2d58');
    rect(c,x,0,w,h,1,leather,leatherShade,1.2);
    rect(c,x+2,0,3,h,0,'#b08960');
    rect(c,x+w-3,0,2,h,0,'#604631');
    for(const side of [x+6,x+w-6]){
      const p=new Path2D();p.moveTo(side,2);p.lineTo(side,h-2);
      stitch(c,p,'#dfc399',1.25,4);
    }
    line(c,x+8,1,x+8,h-1,'#ac876075',.8);
  }
  function guard(c,x,y,sx,sy){
    c.save();c.translate(x,y);c.scale(sx,sy);
    shape(c,'M0 17Q0 0 18 0H70Q61 9 56 23Q48 46 27 54Q10 59 0 67Z','#795740','#634632',1.15);
    shape(c,'M3 16Q3 3 18 3H61Q56 10 51 23Q44 41 26 49Q11 55 4 58',null,'#aa845a',1.8);
    stitch(c,new Path2D('M5 58Q14 51 26 47Q44 39 50 23L58 6'),'#d0ad7d',1.3,3.6);
    brassPin(c,15,15,1.25);brassPin(c,37,14,.85);
    c.restore();
  }
  function suitcaseTop(c,lid){
    face(c,(x,z)=>lid(x,z,LID),()=>{
      const p=outline(W,D,17);
      shape(c,p,'#ae7953','#76533c',1.4);
      c.save();c.clip(p);
      shape(c,'M0 0H704V34Q465 50 180 27L0 48Z','#e4ba8926');
      shape(c,'M0 201Q219 175 403 189Q548 208 704 175V222H0Z','#8e5d4033');
      patina(c,W,D,270,'#69462e33');
      const seam=new Path2D();seam.roundRect(8,8,W-16,D-16,12);
      shape(c,seam,null,'#866042',2.0);
      const inside=new Path2D();inside.roundRect(13,13,W-26,D-26,9);
      stitch(c,inside,'#dbb788',1.0,4);
      // Thin pressed channels are formed in the shell itself.
      for(const z of [36,184]){
        line(c,31,z,W-31,z,'#936b4d',1.1);line(c,31,z-1.6,W-31,z-1.6,'#cea179',1.2);
      }
      c.restore();
    });
  }
  function topStraps(c,lid){
    face(c,(x,z)=>lid(x,z,LID+.8),()=>{
      c.save();c.clip(outline(W,D,17));
      leatherStrap(c,151,D);leatherStrap(c,536,D);
      guard(c,0,0,1,1);guard(c,W,0,-1,1);guard(c,0,D,1,-1);guard(c,W,D,-1,-1);
      c.restore();
    });
  }
  function groundedShadow(c){
    face(c,(x,z)=>project(x,z,-63),()=>{
      rect(c,5,4,W+13,D+8,15,'#513a2824');
      rect(c,3,3,W+7,D+4,15,'#513a2826');
      rect(c,2,2,W+2,D+1,14,'#5a41345c');
    });
  }
  function sidePanel(c,lid){
    face(c,(z,d)=>lid(W,z,d),()=>{
      rect(c,0,1,D,LID-1,4,'#825c42','#6c4e3a',1.2);
      line(c,7,5,D-7,5,'#78583e',3);
    });
    face(c,(x,d)=>lid(x,D,d),()=>{
      rect(c,0,0,W,LID,5,'#ac7d57','#6b4f3c',1.45);
      line(c,5,3,W-5,3,'#694b37',3);line(c,9,LID-3,W-9,LID-3,'#edcf9f',1.1);
      for(const x of [151,536])leatherStrap(c,x,LID);
      for(const x of latchX){
        rect(c,x-12,6,24,14,2,gold,'#715638',1);
        rect(c,x-8,8,16,5,1.2,'#674d35',lightMetal,1.4);
        brassPin(c,x-9,15,.6);brassPin(c,x+9,15,.6);
      }
      for(const x of [0,W-48])rect(c,x,0,48,LID,4,'#805c41');
    });
  }
  function bodyFront(c){
    face(c,(z,down)=>project(W,z,-down),()=>{
      rect(c,0,0,D,62,6,'#8b6347','#644a39',1.4);
      rect(c,0,2,D,5,2,'#80664c');line(c,8,55,D-8,55,'#d6bc94',1.4);
      for(const z of [11,D-48])rect(c,z,40,38,19,4,'#7c6047');
    });
    face(c,(x,down)=>project(x,D,-down),()=>{
      rect(c,0,0,W,62,6,'#a17350','#71513c',1.4);
      rect(c,3,0,W-6,5,2,'#72543d');line(c,6,7,W-6,7,'#f4d7aa',1.4);
      line(c,10,55,W-10,55,'#97764f',2);line(c,10,58,W-10,58,'#e2c296',.9);
      patina(c,W,62,65,'#805e4033');
      for(const x of latchX){
        leatherStrap(c,x-21.5,62);
        rect(c,x-17,8,34,41,5,'#8f724b','#5f4b36',1.3);
        rect(c,x-15,9,30,37,4,'#c5a267',lightMetal,1.4);
        rect(c,x-10,15,20,20,2,'#806644');
        brassPin(c,x-10,40,.9);brassPin(c,x+10,40,.9);
      }
      for(const x of [0,W-50]){
        const flip=x===0?1:-1;
        c.save();c.translate(x===0?0:W,0);c.scale(flip,1);
        shape(c,'M0 14Q9 13 18 21Q27 29 32 38Q36 46 53 54L49 62H8Q0 62 0 55Z','#806047','#6c4f3c',1);
        brassPin(c,12,47,1.0);c.restore();
      }
      handle(c);
    });
  }
  function handle(c){
    for(const x of [273,429]){
      rect(c,x-16,13,32,17,4,gold,'#6f573d',1);
      brassPin(c,x-11,20,.85);brassPin(c,x+11,20,.85);
      rect(c,x-6,12,12,11,3,leatherShade,lightMetal,1.6);
      rect(c,x-6,19,12,14,4,'#846942','#d5b477',2.5);
    }
    const shapePath='M270 27Q275 22 281 29L298 48Q307 53 320 54Q350 58 383 54Q397 53 406 47L422 28Q427 22 433 27Q437 30 433 37L418 58Q411 66 395 69Q347 76 308 68Q294 65 287 57L271 38Q266 32 270 27Z';
    c.save();c.translate(2,3);shape(c,shapePath,'#624a345a');c.restore();
    shape(c,shapePath,'#715039','#5d402f',1.5);
    shape(c,'M273 29Q276 26 280 31L295 49Q307 61 349 62Q391 63 405 53L423 31Q427 26 430 29',null,'#ab8057',3.5);
    stitch(c,new Path2D('M286 46Q298 64 320 65Q355 70 388 65Q406 62 418 46'),'#d0ae81',1.1,3.5);
  }
  // The tag lies on the upper panel, tied around the right-hand wrap strap.
  function baggageTag(c,lid){
    face(c,(x,z)=>lid(x,z,LID+2),()=>{
      const cord='M553 53Q571 34 575 51Q576 59 566 69Q559 76 555 81';
      shape(c,cord,null,'#755235',3.4);
      shape(c,cord,null,'#e2caaa',1.8);
      c.save();c.translate(556,81);c.rotate(.36);
      const tag='M-7 -13L5 -23H82Q87 -23 87 -18V19Q87 23 82 23H5L-7 13Z';
      c.save();c.translate(2,3);shape(c,tag,'#60452e58');c.restore();
      shape(c,tag,'#ecdbaf','#8d7854',1.3);
      rect(c,72,-22,11,44,1,'#567462');
      dot(c,1,0,3.8,4,'#9b815b');dot(c,1,0,2.3,2.4,'#6c553d');
      c.fillStyle='#425d4e';c.textBaseline='middle';c.textAlign='center';
      c.font='bold 14px Georgia, serif';c.fillText('WILDER',40,0);
      c.restore();
    });
  }
  function lidPoint(x,z,h,angle){
    const cos=Math.cos(angle),sin=Math.sin(angle);
    return project(x,z*cos-h*sin/depthUnit,z*depthUnit*sin+h*cos);
  }
  function openLid(c,angle,inside){
    // Both hinge pins sit on z=0, h=0. The left hand follows this same projection.
    const lid=(x,z,h=0)=>lidPoint(x,z,h,angle);
    sidePanel(c,lid);
    if(inside){
      face(c,(x,z)=>lid(x,z),()=>{
        rect(c,0,0,W,D,14,'#745744','#593e30',2);
        rect(c,10,9,W-20,D-18,11,'#aa8e65','#dfc19a',2);
        rect(c,19,17,W-38,D-34,9,'#7c7961','#826f53',2);
        for(let z=32;z<D-18;z+=22)line(c,26,z,W-26,z,'#c7c1a21b',1.8);
        // The addressed travel envelope and passport are seated behind the
        // pocket's stitched lip. All three turn on the same pair of hinges.
        c.save();c.translate(265,156);c.scale(1,-1);c.rotate(-.068);
        rect(c,-99,-30,204,88,2,'#645a4580');
        rect(c,-101,-32,202,87,2,'#f3dfb9','#a58a61',1.3);
        line(c,-96,-28,96,-28,'#fff0d3',1.5);
        rect(c,65,-24,24,17,1,'#78917e','#a6a688',1);
        shape(c,'M66 -9L72 -15 76 -12 82 -18 88 -10V-8H66Z','#d4d7b1');
        c.font='600 8px WilderOutfit, sans-serif';c.textAlign='left';c.fillStyle='#567362';
        c.fillText('WILDER POST',-88,-17);
        c.font='italic 15px Georgia, serif';c.fillStyle='#5e4d3e';c.fillText('For the travellers',-85,3);
        line(c,-85,10,-16,10,'#b09876',1);c.restore();
        c.save();c.translate(520,115);c.rotate(-.08);
        rect(c,-3,-5,89,61,4,'#604c3880');rect(c,1,1,83,56,3,'#e1cba5');
        rect(c,0,0,82,55,3,'#78544d','#63423b',1.5);
        rect(c,5,4,72,46,2,null,'#ad8d70',.9);
        dot(c,41,38,7.5,7.5,null,'#ddc294',1.4);
        shape(c,'M34 38L46 42 39 34 39 38Z','#dcc095');c.restore();
        const pocket=new Path2D('M46 35 H651 V127 Q566 111 468 129 Q278 158 46 128 Z');
        shape(c,pocket,'#596859','#495849',1.5);
        stitch(c,new Path2D('M51 128 Q273 153 468 125 Q571 109 646 123'),'#c8c0a3',1.5,5);
      });
    }else{
      suitcaseTop(c,lid);topStraps(c,lid);baggageTag(c,lid);
    }
  }

  function clipToRim(c){
    const corners=[project(9,8),project(W-9,8),project(W-9,D-8),project(9,D-8)];
    c.beginPath();corners.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
  }
  function tray(c,angle){
    face(c,(x,z)=>project(x,z),()=>{
      rect(c,0,0,W,D,9,'#785941','#5e4433',2);
      rect(c,6,6,W-12,D-12,7,'#a58a66','#c4a982',1.5);
    });
    c.save();
    // Drawing the well through the opening gives it actual depth behind the leather rim.
    clipToRim(c);
    face(c,(x,d)=>project(x,7,-d),()=>rect(c,0,0,W,54,0,'#83775d'));
    face(c,(z,d)=>project(8,z,-d),()=>rect(c,0,0,D,53,0,'#88765a'));
    face(c,(x,z)=>project(x,z,-50),()=>{
      rect(c,8,7,W-16,D-14,4,'#b8b199','#807c66',2);
      const seam=new Path2D();seam.roundRect(17,15,W-34,D-30,4);stitch(c,seam,'#ded7ba',1.4,6);
      for(let x=28;x<W-18;x+=17)line(c,x,11,x,D-12,'#827c6527',1);
      const shade=c.createLinearGradient(0,5,0,D);
      shade.addColorStop(0,'rgba(49,43,33,'+(.34-.15*Math.sin(angle))+')');shade.addColorStop(.83,'rgba(49,43,33,0)');
      rect(c,8,7,W-16,D-14,4,shade);
    });
    c.restore();
    for(const x of [115,W-156]){
      face(c,(u,z)=>project(x+u,z,1),()=>{
        rect(c,0,-1,42,12,2,gold,'#715638',1);
        line(c,1,1,40,1,lightMetal,3);brassPin(c,6,7,.82);brassPin(c,35,7,.82);
      });
    }
  }

  // Both brass catches swing forward about horizontal pins. Their tips follow
  // this projection from the lid keepers down onto the lower half of the case.
  function claspPoint(x,u,v,release) {
    const angle=.07+2.55*release;
    return project(x+u,D+(5+v*Math.sin(angle))/depthUnit,-21+v*Math.cos(angle));
  }
  function claspMetal(c,x,release) {
    face(c,(u,v)=>claspPoint(x,u,v,release),()=>{
      rect(c,-12,-4,24,36,3,'#b59256','#6c5134',1.3);
      rect(c,-9,5,18,23,2.1,lightMetal);
      rect(c,-6,16,12,8,1.3,'#80633f');
      line(c,-7,8,7,8,'#fcdf9c',1.6);
      line(c,-11,28,11,28,'#ffe7ac',1.9);
    });
    face(c,(u,v)=>project(x+u,D+5,-21+v),()=>{
      rect(c,-15,-2.8,30,5.6,2,gold,'#715638',1);line(c,-12,1.1,12,1.1,lightMetal,1.2);
    });
  }
  function supportStays(c,angle) {
    // At full travel the leather check straps take the load of the lid.
    for(const x of [25,W-25]){
      const top=lidPoint(x,102,0,angle),base=project(x,62,-4);
      const slack=15*(1-Math.sin(angle*.85));
      const d=new Path2D();d.moveTo(...top);
      d.quadraticCurveTo((top[0]+base[0])/2+(x<W/2?1:-1)*slack,(top[1]+base[1])/2+slack*1.5,...base);
      shape(c,d,null,'#644b37',5);shape(c,d,null,'#ad8860',2.4);
      for(const pin of [top,base])dot(c,pin[0],pin[1],3.1,2.5,gold,'#755838',.8);
    }
  }

  function packedClothing(c) {
    c.save();clipToRim(c);
    face(c,(x,z)=>project(x,z,-35),()=>{
      // The folded sweater has a collar, ribbed hem and a sleeve turned across the front.
      rect(c,13,16,283,187,13,'#44576081');
      rect(c,14,12,283,184,12,'#4e6770','#455b60',2);
    });
    face(c,(x,z)=>project(x,z,-16),()=>{
      const knit=new Path2D('M17 33 Q17 17 34 17 L104 14 Q151 33 202 14 L281 19 Q296 21 297 36 L293 170 Q291 183 275 186 L34 190 Q18 189 16 173Z');
      shape(c,knit,'#69858b','#4a6268',1.8);
      c.save();c.clip(knit);
      shape(c,'M61 11Q108 20 154 30Q199 29 224 13L232 20Q207 48 160 51Q118 53 73 32Z','#4a626b');
      shape(c,'M72 12Q112 32 155 36Q193 37 221 17',null,'#93a8a6',3);
      for(let x=28;x<295;x+=9)line(c,x,35,x-5,190,'#b1bdb233',1.15);
      shape(c,'M21 75Q78 64 145 79L191 100 161 143Q88 130 23 144L8 138Z','#435f6752');
      shape(c,'M14 66Q85 55 146 75L191 93 164 129Q89 116 16 129Z','#789297','#556e73',1.6);
      shape(c,'M151 76L193 90 166 130 132 122Z','#5a757c','#4f676d',1.1);
      for(let i=0;i<8;i++)line(c,153+i*4.3,79+i*1.4,136+i*4.2,120+i*1.05,'#acc0ba',1.3);
      shape(c,'M13 163Q132 171 296 156V192H12Z','#617a81');
      for(let x=22;x<298;x+=6.2)line(c,x,164,x-1,190,'#9bada94d',1.3);
      c.restore();
    });
    face(c,(x,z)=>project(x,z,-28),()=>{
      // A soft-sided document organiser fits alongside the sweater.
      rect(c,314,16,360,182,12,'#695541','#69543d',1.4);
      rect(c,310,10,360,181,11,'#aa7857','#785d42',1.8);
      const track=new Path2D();track.roundRect(318,17,345,167,9);
      shape(c,track,null,'#cfb596',4);stitch(c,track,'#715a44',1.4,3);
      rect(c,324,22,333,155,8,'#bd8b65','#9c7454',1.2);
      const seam=new Path2D();seam.roundRect(330,27,321,144,6);stitch(c,seam,'#dfba8c',1.1,4.2);
      rect(c,630,17,14,7,2,lightMetal,'#765c3e',1);
      shape(c,'M639 20Q649 19 655 24L662 35Q662 39 658 38L648 28Q645 25 639 25Z','#aa864a','#795f3f',1.2);
    });
    c.restore();
  }
  function keeper(c,raised) {
    // A cloth loop is stitched at either end. The short centre section rises
    // over the paper as it slips underneath.
    face(c,(x,z)=>project(x,z,-26+raised*2.7),()=>{
      shape(c,'M420 21L445 21 451 176 426 176Z','#594f3c35');
      shape(c,'M417 20L441 19 447 176 422 177Z','#767c60','#575d49',1);
      shape(c,'M420 21L425 176 M438 21L444 175',null,'#bbc1a5',1.3);
      for(let z=25;z<175;z+=7)line(c,418+(z-20)*.033,z,440+(z-20)*.037,z-.8,'#647055',1.3);
      for(const z of [25,172])line(c,418+(z-20)*.033,z,441+(z-20)*.034,z-.4,'#d7c6a3',1.5);
    });
  }
  function lidShadow(c,angle) {
    // Project the shadow of the front lip down onto the contents. Its boundary
    // sweeps towards the hinge and back again with the physical panel.
    const z=D*Math.cos(angle)+(.18/depthUnit)*(D*depthUnit*Math.sin(angle)+28);
    if(z<7)return;
    c.save();clipToRim(c);
    face(c,(x,d)=>project(x,d,-20),()=>{
      const g=c.createLinearGradient(0,z-16,0,z+10);
      g.addColorStop(0,'#382f273e');g.addColorStop(1,'#382f2700');
      rect(c,4,0,W-6,z+11,3,g);
    });
    c.restore();
  }
  function moveHand(a,b,t,arc=0){
    return [mix(a[0],b[0],t),mix(a[1],b[1],t)-arc*Math.sin(Math.PI*t)];
  }
  function grip(c,point,facing,angle,flex,layer){
    c.save();c.translate(...point);c.rotate(angle);c.scale(facing,1);
    window.paintWilderHand(c,'ticket',0,0,.91,flex,layer);
    c.restore();
  }
  function jacketSection(c,start,end,near,far,upper) {
    const dx=end[0]-start[0],dy=end[1]-start[1],length=Math.hypot(dx,dy);
    if(length<1)return;
    c.save();c.transform(dy/length,-dx/length,dx/length,dy/length,...start);
    const cuff=far*.85;
    shape(c,`M${-near} 0 Q${-near} ${-near} 0 ${-near} Q${near} ${-near} ${near} 0
      L${far} ${length} Q${far} ${length+cuff} 0 ${length+cuff}
      Q${-far} ${length+cuff} ${-far} ${length}Z`,'#637f73');
    shape(c,`M${-near*.88} ${length*.06} Q${-near*.64} ${length*.34} ${-far*.84} ${length*.83}
      L${-far*.91} ${length} Q${-far*.39} ${length*.76} ${-near*.28} ${length*.21}Z`,upper?'#49695f':'#5a776c');
    shape(c,`M${near*.88} ${length*.14}Q${near*.65} ${length*.29} ${far*.81} ${length*.65}`,null,'#94a795',1.1);
    if(!upper){
      shape(c,`M${-near*.88} 6Q${-near*.32} ${near*.48} ${near*.36} ${near*.37}
        M${-near*.77} 15Q${-near*.28} ${near*.64} ${near*.18} ${near*.59}`,null,'#547164',2);
    }
    c.restore();
  }
  function liftingHand(c,point,holding,angle,flex,shoulder,reach) {
    // The wrist stays outside the left edge. Four curled fingers take the load
    // as the thumb moves from the catch to the near face of the leather lip.
    const turn=.10+angle*.34, size=1.18, cos=Math.cos(turn),sin=Math.sin(turn);
    const wrist=[point[0]+size*(-80*cos-54*sin),point[1]+size*(-80*sin+54*cos)];
    const dx=shoulder[0]-wrist[0],dy=shoulder[1]-wrist[1];
    const distance=Math.max(1,Math.hypot(dx,dy)),ux=dx/distance,uy=dy/distance;
    const lowerArm=282,upperArm=320;
    const along=Math.min(lowerArm,Math.max(-lowerArm,(lowerArm**2-upperArm**2+distance**2)/(2*distance)));
    const bend=Math.sqrt(Math.max(0,lowerArm**2-along**2));
    const elbow=[wrist[0]+ux*along-uy*bend,wrist[1]+uy*along+ux*bend];
    // At rest both joints are just outside the picture. The elbow unfolds from
    // that position while the hand reaches, then stays a fixed distance from the wrist.
    const bendIn=ease(0,.70,reach);
    elbow[0]=mix(shoulder[0],elbow[0],bendIn);elbow[1]=mix(shoulder[1]+40,elbow[1],bendIn);
    jacketSection(c,shoulder,elbow,51,39,true);
    jacketSection(c,elbow,wrist,38,24,false);
    c.save();c.translate(...point);c.rotate(turn);c.scale(size,size);
    shape(c,'M-89 34L-101 42 -71 86 -59 76Z','#a0aa94','#657466',1.1);
    shape(c,'M-84 30L-90 34 -60 76 -52 69Z','#dfcfb5');
    shape(c,'M-84 31Q-68 28 -55 18L-40 1Q-33 -5 -24 -4L-13 -2 -5 -1 0 2 -2 9 -20 16Q-17 20 -24 30L-35 45Q-40 50 -54 52L-65 67Q-75 56 -84 31Z','#cb9470','#ab785c',1);
    shape(c,'M-78 35Q-63 28 -51 22L-39 6Q-33 0 -26 1L-14 3 -18 8 -34 11 -43 26 -57 39 -71 45Z','#dca985');
    const curl=holding*.72+flex*.28;
    for(let i=3;i>=0;i--){
      const ox=-i*7.3,oy=i*2.7;
      c.save();c.translate(ox,oy);c.rotate(-.08*i);
      shape(c,'M-29 5Q-21 -10 -10 -10L-2 -10Q4 -9 5 -4L5 2Q5 6 1 7Q-2 8 -4 5L-5 0 -12 1Q-17 3 -23 12Z',
        i%2?'#c79370':'#daad88','#ad795e',.75);
      shape(c,'M-2 -7Q2 -7 3 -4L3 -.8Q2.7 1.5 .6 1.8L-1.6 -.2Z','#e7bfa1');
      c.restore();
    }
    c.save();c.rotate(-.24*(1-curl));
    shape(c,'M-51 26Q-44 15 -32 15L-18 17Q-13 17 -8 12L-4 7Q-1 4 2 6Q5 8 3 12L-4 23Q-10 30 -21 29L-29 29Q-35 37 -48 40Z','#d5a07a','#b37e60',1);
    shape(c,'M-4.3 8Q0 3.8 2 7Q3 9 -.5 13L-3.5 15Q-6 14 -6 12Z','#e9c2a1');
    c.restore();shape(c,'M-58 41Q-52 46 -49 47 M-44 9L-48 14 M-43 13L-46 17',null,'#b78569',1);
    c.restore();
  }

  function packedStack(c,itinerary,date,stack){
    const {x,z,height,lower,tuck}=stack;
    itinerary.names.forEach((name,i)=>{
      const fan=i-(itinerary.names.length-1)/2;
      const pitch=(.91+fan*.016)*(1-lower);
      const yaw=-.025+fan*mix(.073,.051,lower);
      const cos=Math.cos(yaw),sin=Math.sin(yaw);
      // The unsupported corners droop. During touchdown the far edge meets
      // the organiser first and the bend runs back towards the fingers.
      const bend=(1-lower)*14+Math.sin(Math.PI*lower)*19;
      function point(u,v,onCloth=false){
        const dx=(u-122)*1.01,dy=(v-43)*.94;
        const dz=dy*Math.cos(pitch);
        const fall=bend*clamp((122-u)/249)**2;
        const floor=-26.9+i*.73;
        const h=Math.max(floor,height-dy*Math.sin(pitch)-fall+i*.73);
        const clearance=Math.max(0,h-floor);
        return project(x+dx*cos-dz*sin+(onCloth?clearance*.13:0),
          z+dx*sin+dz*cos+(onCloth?clearance*.09:0),onCloth?floor-.6:h);
      }
      c.save();clipToRim(c);
      c.fillStyle='rgba(57,42,30,'+(.065+.12*lower)+')';
      c.beginPath();
      for(const [j,[u,v]] of [[-128,-1],[129,-1],[129,87],[-128,87]].entries()){
        const pt=point(u,v,true);if(j)c.lineTo(...pt);else c.moveTo(...pt);
      }
      c.closePath();c.fill();c.restore();
      // Render the print as vectors even on the bend: a short overlap keeps
      // fine type and the cream paper continuous across the adjoining planes.
      const strips=bend>4?5:bend>.6?3:1, span=258/strips;
      for(let j=0;j<strips;j++){
        const from=-128+j*span, a=point(from,-1), b=point(from+span,-1), v=point(from,88);
        c.save();c.transform((b[0]-a[0])/span,(b[1]-a[1])/span,(v[0]-a[0])/89,(v[1]-a[1])/89,...a);
        if(strips>1){c.beginPath();c.rect(-.8,-5,span+1.6,100);c.clip();}
        c.translate(-from,1);window.paintWilderTicket(c,name,date,itinerary.offer,itinerary.price);
        c.restore();
      }
    });
    if(tuck>0)keeper(c,tuck);
  }

  function drawWilderValise(canvas,fraction=0,date='',framing,itinerary){
    if(!canvas || !canvas.clientWidth || !canvas.clientHeight)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(2_400_000/(width*height)));
    const w=Math.max(1,Math.floor(width*dpr)),h=Math.max(1,Math.floor(height*dpr));
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(width/906,height/493);
    const x=Number.isFinite(framing?.x)?framing.x:(width-906*scale)/2;
    const y=Number.isFinite(framing?.y)?framing.y:(height-493*scale)/2;
    const t=clamp(fraction);
    const frame=[w,h,dpr,x,y,scale,t,date,itinerary?.offer,itinerary?.price,...(itinerary?.names||[])];
    const previous=previousFrames.get(canvas);
    if(canvas.width===w && canvas.height===h && previous?.length===frame.length && frame.every((n,i)=>n===previous[i]))return;
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    c.setTransform(scale*dpr,0,0,scale*dpr,x*dpr,y*dpr);
    c.lineCap='round';c.lineJoin='round';
    const leftRelease=ease(.198,.246,t)*(1-ease(.913,.95,t));
    const rightRelease=ease(.232,.28,t)*(1-ease(.926,.967,t));
    const opening=ease(.288,.461,t),closing=ease(.764,.897,t);
    // The leather stops check the lid's momentum. On closing, the rim seats and
    // settles before the two catches are pushed home in turn.
    const recoil=.035*Math.sin(Math.PI*ease(.455,.507,t));
    const seat=t>.897 && t<.914 ? .012*Math.sin(Math.PI*ease(.897,.914,t)) : 0;
    const angle=(1.68*opening+recoil)*(1-closing)+seat;
    const inside=angle>Math.atan2(.59+.25*.055/.83,.88+.026*.055/.83);
    // The rim hides the entire well once the lid seats. Its slight settling
    // motion must not redraw any packed documents on a closed or latched case.
    const revealInterior=angle>0 && closing<1;
    const frameLeft=-x/scale, frameBottom=(height-y)/scale, offRight=(width-x)/scale+65;
    const nearLeft=project(26,D*.6,0)[0]-frameLeft<310;
    const shoulder=nearLeft?[frameLeft-90,Math.min(frameBottom-20,506)]:[148,frameBottom+52];
    const leftClasp=claspPoint(latchX[0],0,29,leftRelease);
    const rightClasp=claspPoint(latchX[1],0,29,rightRelease);
    const lidGrip=lidPoint(9,D*.58,8,angle);
    const holdingLid=ease(.247,.288,t)*(1-ease(.899,.918,t));
    const approach=ease(.123,.197,t)*(1-ease(.954,.999,t));
    const rest=[shoulder[0]-(nearLeft?60:0),shoulder[1]+(nearLeft?16:65)];
    const left=moveHand(rest,
      moveHand(leftClasp,lidGrip,holdingLid,14),approach,19);
    const leftFlex=.94*approach-.34*Math.sin(holdingLid*Math.PI);
    const leftAngle=-.12-.41*opening*(1-closing)-.06*holdingLid;

    const incoming=ease(.348,.51,t), lower=ease(.495,.642,t), tuck=ease(.641,.708,t);
    const startX=(offRight+335-project(0,104,121)[0])/.83;
    const stack={
      x:mix(startX,705,incoming)-84*tuck,
      z:mix(91,106,lower)-5*tuck,
      height:mix(144,-26.9,lower)+9*Math.sin(lower*Math.PI),
      lower,tuck
    };
    const contact=project(stack.x,stack.z,stack.height);
    const brace=project(633,D,-14);
    let right,rightAngle,rightFlex;
    if(t<.348){
      const reach=ease(.16,.23,t),fetch=ease(.281,.347,t);
      const atClasp=moveHand([offRight,rightClasp[1]+31],rightClasp,reach,16);
      right=moveHand(atClasp,[offRight+300,rightClasp[1]-38],fetch,36);
      rightAngle=mix(.14,-.12,fetch);rightFlex=reach*(1-fetch*.90);
    }else{
      const clear=ease(.725,.817,t),secure=ease(.841,.923,t),away=ease(.971,.999,t);
      const target=moveHand(brace,rightClasp,secure,7);
      right=moveHand(moveHand(contact,target,clear,29),[offRight+24,rightClasp[1]+60],away,13);
      rightAngle=mix(-.11+.18*lower,.05,clear);
      rightFlex=(1-ease(.712,.751,t)+.95*ease(.785,.825,t))*(1-away);
    }
    const packVisible=itinerary && t>=.348 && revealInterior;
    const holdingPapers=packVisible && t<.755;
    groundedShadow(c);
    if(inside)openLid(c,angle,true);
    if(revealInterior){
      tray(c,angle);packedClothing(c);keeper(c,0);
      if(inside)supportStays(c,angle);
    }
    if(holdingPapers)grip(c,right,1,rightAngle,rightFlex,'back');
    if(packVisible)packedStack(c,itinerary,date,stack);
    if(revealInterior)lidShadow(c,angle);
    if(!inside)openLid(c,angle,false);
    bodyFront(c);
    claspMetal(c,latchX[0],leftRelease);claspMetal(c,latchX[1],rightRelease);
    if(approach>0)liftingHand(c,left,holdingLid,leftAngle,leftFlex,shoulder,approach);
    if(t>.16 && t<.999)grip(c,right,1,rightAngle,rightFlex,holdingPapers?'front':'both');
    previousFrames.set(canvas,frame);
  }
  window.drawWilderValise=drawWilderValise;
})();
