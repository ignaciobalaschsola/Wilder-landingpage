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
  function groundedShadow(c,map=(x,z)=>project(x,z,-63),lift=0){
    face(c,map,()=>{
      if(lift>0){
        // The increasingly broad penumbra stays on the tabletop while the
        // near-black contact line falls away as soon as the feet clear it.
        for(const radius of [18,13,8,4]){
          const spread=radius*lift;
          rect(c,-spread,-spread,W+2*spread,D+2*spread,17+spread,
            'rgba(81,58,40,'+lift*.036+')');
        }
      }
      c.globalAlpha*=1-.91*lift;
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
  function bodyFront(c,map=project,carry=false){
    face(c,(z,down)=>map(W,z,-down),()=>{
      rect(c,0,0,D,62,6,'#8b6347','#644a39',1.4);
      rect(c,0,2,D,5,2,'#80664c');line(c,8,55,D-8,55,'#d6bc94',1.4);
      for(const z of [11,D-48])rect(c,z,40,38,19,4,'#7c6047');
    });
    face(c,(x,down)=>map(x,D,-down),()=>{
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
      handleMounts(c);
      if(!carry)handle(c);
    });
  }
  function handleMounts(c){
    for(const x of [273,429]){
      rect(c,x-16,13,32,17,4,gold,'#6f573d',1);
      brassPin(c,x-11,20,.85);brassPin(c,x+11,20,.85);
      rect(c,x-6,12,12,11,3,leatherShade,lightMetal,1.6);
      rect(c,x-6,19,12,14,4,'#846942','#d5b477',2.5);
    }
  }
  function handle(c){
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
  function lidSilhouette(angle){
    // Project the whole thickness. Each visible face can change as the lid
    // turns, so an underside-only stencil allows the arm into the leather.
    const corners=[];
    for(const x of [0,W])for(const z of [0,D])for(const h of [0,LID])
      corners.push(lidPoint(x,z,h,angle));
    corners.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    function boundary(points){
      const side=[];
      for(const p of points){
        while(side.length>1){
          const a=side[side.length-2],b=side[side.length-1];
          if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
          side.pop();
        }
        side.push(p);
      }
      side.pop();return side;
    }
    const contour=boundary(corners).concat(boundary(corners.reverse()));
    const cut=new Path2D();cut.rect(-10000,-10000,20000,20000);
    contour.forEach(([x,y],i)=>i?cut.lineTo(x,y):cut.moveTo(x,y));cut.closePath();
    return cut;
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

  function wellOpening(){
    const corners=[project(9,8),project(W-9,8),project(W-9,D-8),project(9,D-8)];
    const rim=new Path2D();corners.forEach(([x,y],i)=>i?rim.lineTo(x,y):rim.moveTo(x,y));
    rim.closePath();return rim;
  }
  function clipToRim(c){
    c.clip(wellOpening());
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
  function claspPoint(x,u,v,release,map=project) {
    const angle=.07+2.55*release;
    return map(x+u,D+(5+v*Math.sin(angle))/depthUnit,-21+v*Math.cos(angle));
  }
  function claspMetal(c,x,release,map=project) {
    face(c,(u,v)=>claspPoint(x,u,v,release,map),()=>{
      rect(c,-12,-4,24,36,3,'#b59256','#6c5134',1.3);
      rect(c,-9,5,18,23,2.1,lightMetal);
      rect(c,-6,16,12,8,1.3,'#80633f');
      line(c,-7,8,7,8,'#fcdf9c',1.6);
      line(c,-11,28,11,28,'#ffe7ac',1.9);
    });
    face(c,(u,v)=>map(x+u,D+5,-21+v),()=>{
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
  function keeper(c,engaged) {
    // The ends are sewn flat. Only the span over the ticket stock can rise.
    function edge(z,offset,shadow=0){
      const bow=ease(27,65,z)*(1-ease(139,169,z));
      return project(417+(z-20)*.034+offset+shadow,z,
        -26+(shadow?0:bow*(1.9+5.5*engaged)));
    }
    function binding(from,to,shadow){
      const path=new Path2D();path.moveTo(...edge(20,from,shadow));
      for(let z=24;z<177;z+=4)path.lineTo(...edge(z,from,shadow));
      path.lineTo(...edge(177,from,shadow));path.lineTo(...edge(177,to,shadow));
      for(let z=176;z>20;z-=4)path.lineTo(...edge(z,to,shadow));
      path.lineTo(...edge(20,to,shadow));path.closePath();return path;
    }
    shape(c,binding(0,25,2+engaged),'#594f3c45');
    shape(c,binding(0,25,0),'#747957','#525944',.82);
    shape(c,binding(1.7,3.1,0),'#b5bc99');
    shape(c,binding(21.3,22.7,0),'#b5bc99');
    for(let z=25;z<175;z+=5){
      const a=edge(z,4.3),b=edge(z-.45,20.2);
      line(c,...a,...b,'#626c50',.75);
    }
    for(const z of [24,27,169,172]){
      const a=edge(z,1.0),b=edge(z,24);
      line(c,...a,...b,'#d7c6a3',.95);
    }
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
  function liftingHand(c,point,holding,angle,flex,shoulder,reach,occluder) {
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
    c.save();
    if(occluder)c.clip(occluder,'evenodd');
    jacketSection(c,shoulder,elbow,51,39,true);
    jacketSection(c,elbow,wrist,38,24,false);
    c.save();c.translate(...point);c.rotate(turn);c.scale(size,size);
    caseGrip(c,holding,flex,true);c.restore();
    c.restore();
    // The opposing thumb alone rests on the visible lip. Wrist, cuff and
    // the hooked fingertips remain on the far side of the solid leather.
    c.save();c.translate(...point);c.rotate(turn);c.scale(size,size);
    claspThumb(c,holding);c.restore();
  }
  function caseGrip(c,holding,flex,separateThumb=false){
    shape(c,'M-89 33L-100 42 -71 84 -59 76Z','#96a18a','#607061',1.1);
    shape(c,'M-84 30L-90 34 -60 76 -53 69Z','#dfcfb5');
    // The metacarpals, web and proximal index form a continuous silhouette.
    // Knuckles on the outer binding disappear behind it; the broad thumb is
    // the only digit lying flat against the lining.
    const fingerY=-2-10*holding-3*(1-flex);
    shape(c,`M-86 31Q-73 26 -65 18L-51 -3Q-48 -10 -43 -11Q-41 -17 -35 -16
      Q-31 -21 -24 -19Q-18 -24 -12 -20L2 -14Q9 -12 12 ${fingerY-5}
      Q15 ${fingerY+1} 10 ${fingerY+4}Q7 ${fingerY+6} 2 ${fingerY+4}
      L-8 -3Q-4 3 -6 9Q-6 14 -11 17Q-10 23 -16 26Q-17 33 -24 35
      Q-33 48 -46 53L-54 57 -62 69Q-78 54 -86 31Z`,'#cf9b78','#ac7b60',1.05);
    shape(c,'M-83 32Q-64 25 -56 10Q-43 -13 -34 -13Q-40 -5 -44 6L-48 18Q-54 29 -64 38L-73 43Z','#daa987');
    shape(c,'M-43 0Q-37 -11 -29 -13Q-18 -16 -12 -13L-3 -9Q-10 -10 -18 -8Q-28 -7 -36 2Z','#dbac89');
    // Pads overlap in the natural order of the three folded fingers. The
    // creases end inside the skin, leaving the dorsal side unbroken.
    shape(c,'M-32 6Q-25 -5 -17 -7Q-9 -9 -6 -4Q-4 0 -7 5L-14 12 -23 15Q-22 8 -17 4Q-25 5 -30 12Z','#c28f70');
    shape(c,'M-34 15Q-25 3 -18 3Q-13 3 -13 7Q-14 12 -21 16L-29 22Z','#d4a17f');
    shape(c,'M-34 24Q-28 15 -22 14Q-18 13 -19 18Q-20 23 -28 26L-34 30Z','#c89372');
    shape(c,'M-36 32Q-31 25 -27 24Q-23 23 -23 27Q-25 32 -32 34Z','#c28e6f');
    shape(c,'M-46 6Q-41 -5 -36 -8 M-38 3Q-33 -5 -27 -8 M-23 -13Q-20 -16 -16 -15 M-21 -10L-17 -11 M-31 17Q-28 13 -25 12 M-32 26L-29 23',null,'#b78367',.85);
    if(!separateThumb)claspThumb(c,holding);
  }
  function claspThumb(c,holding){
    // Continuous first web and thenar pad. Over the clasp the thumb folds
    // across the three middle knuckles; along the lid it extends to the rim.
    const tipX=mix(-13,2,holding),tipY=mix(13,0,holding);
    shape(c,`M-65 27Q-58 21 -49 16Q-41 10 -32 8Q-20 5 ${tipX-9} ${tipY-4}
      Q${tipX-3} ${tipY-10} ${tipX+2} ${tipY-8}Q${tipX+8} ${tipY-5} ${tipX+4} ${tipY+2}
      Q${tipX} ${tipY+8} ${tipX-8} ${tipY+12}L-25 35Q-34 46 -46 48Q-55 49 -65 43Z`,'#d09b76');
    shape(c,`M-46 17Q-37 11 -29 10Q-15 7 ${tipX-7} ${tipY-4}
      Q${tipX} ${tipY-10} ${tipX+2} ${tipY-7}Q${tipX+6} ${tipY-4} ${tipX+1} ${tipY+1}
      L${tipX-9} ${tipY+7}Q-17 16 -28 19Q-36 23 -41 26Z`,'#dca985');
    c.save();c.translate(tipX,tipY);c.rotate(-.43);
    shape(c,'M-6 -4Q-2 -8 2 -6Q5 -5 3 -1Q2 3 -3 4L-6 4Q-8 1 -6 -4Z','#e7ba9a');
    c.restore();
    shape(c,`M${tipX+3} ${tipY+3}Q${tipX} ${tipY+8} ${tipX-8} ${tipY+12}
      L-25 35Q-32 43 -40 45 M-45 21Q-38 17 -34 17 M-66 44L-60 48`,null,'#b78365',.95);
  }

  // Cut the working sleeve as one silhouette around a flexed elbow. The
  // broad cuff, forearm and shoulder change direction without a hinged seam.
  function rightSleeve(c,wrist,edge,load){
    c.save();c.translate(...wrist);
    const ex=Math.max(306,edge-wrist[0]+90),ey=-119-.24*(ex-306),bend=14+17*(1-load);
    const outline=new Path2D();
    outline.moveTo(0,-18);outline.bezierCurveTo(41,-17,93,bend-5,139,bend+1);
    outline.bezierCurveTo(154,bend+3,163,bend-2,179,bend-16);
    outline.bezierCurveTo(215,bend-46,ex-44,ey-23,ex,ey-31);
    outline.lineTo(ex+16,ey+47);
    outline.bezierCurveTo(ex-29,ey+54,225,bend+19,187,bend+45);
    outline.bezierCurveTo(169,bend+59,157,bend+64,143,bend+59);
    outline.bezierCurveTo(91,bend+41,49,32,0,20);outline.closePath();
    shape(c,outline,'#637e70');
    c.save();c.clip(outline);
    shape(c,`M0 16Q63 30 120 ${bend+39}Q154 ${bend+55} 185 ${bend+28}Q157 ${bend+61} 144 ${bend+57}L0 29Z`,'#536f61');
    shape(c,`M151 ${bend+20}Q185 ${bend+2} 208 ${bend-22}Q180 ${bend+16} 158 ${bend+31}Z`,'#526e60');
    shape(c,`M116 ${bend+9}Q137 ${bend+5} 152 ${bend+9} M143 ${bend+21}Q155 ${bend+9} 165 ${bend+8}`,null,'#78917f',1.8);
    shape(c,`M20 -9Q72 -2 115 ${bend+7}`,null,'#7f9784',1.4);
    c.restore();c.restore();
  }
  function pressRight(c,point,rightEdge,flex){
    c.save();c.translate(...point);
    rightSleeve(c,[76,36],rightEdge-point[0],flex);
    c.scale(-1,1);c.rotate(.20);caseGrip(c,0,flex);
    c.restore();
  }

  // The hand scoops in palm-up. The proximal fingers disappear behind the
  // leather, curl round its lower edge, then bring their pads onto its face.
  function carryingHand(c,point,rightEdge,angle,grip,back){
    c.save();c.translate(...point);c.rotate(angle);
    const wristY=16-6*grip;
    if(back){
      rightSleeve(c,[73,wristY],rightEdge-point[0],grip);
      c.save();c.translate(0,wristY);
      shape(c,'M69 -20L84 -19 82 22 65 21Z','#9aa58d','#657466',1.05);
      shape(c,'M65 -20L71 -20 69 21 62 20Z','#ead8bb');
      shape(c,'M68 -18Q49 -19 36 -20Q22 -28 10 -24L-20 -17Q-32 -14 -34 -8Q-37 -2 -32 6L-24 13Q-18 17 -8 19Q3 23 14 22L37 19Q50 15 65 18Z','#cf9975','#a87557',1.05);
      shape(c,'M65 15Q50 11 38 14L18 17Q5 21 -9 16L-25 7Q-16 20 -4 21Q14 28 37 19Q49 15 65 18Z','#bc8969');
      shape(c,'M-23 -12Q-10 -15 4 -19Q17 -23 28 -19L15 -15Q4 -14 -8 -9Z','#e6b390');
      shape(c,'M17 10Q25 13 32 10 M35 7Q44 4 52 5',null,'#b17f61',.85);
      c.restore();
    }else{
      // Each finger wraps a different point on the curved grip. The curl
      // starts at the heel of the palm; only the returning segment is near.
      for(let i=3;i>=0;i--){
        const curl=ease(.03*i,.76+.08*i,grip);
        const x=[-23,-11,2,14][i],s=[.95,1.04,1.0,.83][i];
        c.save();c.translate(x,[8.2,9.3,9.2,8.0][i]+(1-grip)*7);
        c.rotate(mix(1.13,-.11+.045*i,curl));c.scale(s,s);
        const tip=mix(-17,-10,curl);
        // Heel passes below the rail; the shadow under the returned tip
        // puts the short, fleshy segment visibly in front of the stitching.
        shape(c,`M-7 1Q-8 -5 -5 ${tip+2}Q-1 ${tip-4} 3 ${tip-2}
          Q8 ${tip} 8 ${tip+5}L8 4Q7 10 4 13Q1 15 -3 13Q-7 11 -7 6Z`,
          i%2?'#ce9671':'#d6a17b','#a87759',1.05);
        shape(c,`M-5 ${tip+4}Q-4 ${tip+.1} .4 ${tip-.3}
          Q5 ${tip-.3} 5 ${tip+3.4}L3 ${tip+7}Q-.5 ${tip+8} -4 ${tip+6}Z`,'#eac0a0');
        shape(c,'M-4 4Q0 6 4 3 M-3 7Q0 8 2 7',null,'#b98565',.8);
        shape(c,'M-4 11Q-.6 14 3 12',null,'#e1ac87',1.1);c.restore();
      }
      // The thumb presses the opposite, upper quadrant; the leather remains
      // visible between it and the pads. Its root continues into the wrist.
      c.save();c.translate(0,wristY);
      const thumbX=mix(18,9,grip),thumbY=mix(-17,-21,grip);
      shape(c,`M60 -11Q52 -11 45 -14Q38 -18 29 -21L${thumbX+9} ${thumbY-3}
        Q${thumbX+2} ${thumbY-6} ${thumbX-2} ${thumbY-2}
        Q${thumbX-6} ${thumbY+3} ${thumbX+1} ${thumbY+7}
        L26 -7Q34 0 42 0Q52 0 58 3Z`,'#d7a17b');
      shape(c,`M41 -15Q34 -19 28 -20L${thumbX+8} ${thumbY-3}
        Q${thumbX+1} ${thumbY-6} ${thumbX-2} ${thumbY-2}Q${thumbX-5} ${thumbY+2} ${thumbX+1} ${thumbY+6}
        L26 -8Q31 -4 35 -3`,null,'#ab795d',1.05);
      shape(c,`M${thumbX} ${thumbY-1}Q${thumbX+1} ${thumbY-4} ${thumbX+6} ${thumbY-2}
        L${thumbX+10} ${thumbY+1}L${thumbX+7} ${thumbY+4}Q${thumbX} ${thumbY+4} ${thumbX} ${thumbY-1}Z`,'#efc5a5');
      shape(c,'M27 -12Q27 -10 25 -9 M48 -9Q53 -7 56 -7',null,'#bc8969',.85);
      c.restore();
    }
    c.restore();
  }

  function carryAway(c,t,rightEdge){
    const reach=ease(0,.151,t),grip=ease(.141,.224,t),load=ease(.222,.278,t);
    const drag=ease(.256,.354,t),travel=ease(.326,.505,t),lift=ease(.326,.448,t);
    const slide=62*drag+(rightEdge+16-62)*travel;
    // The rear feet keep their contact while the front is pulled up. Once
    // airborne, the case rolls a little towards the loaded end of the handle.
    const pitch=.21*ease(.288,.432,t),roll=.052*ease(.307,.439,t);
    const cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    function model(x,z,h){
      const aboveFeet=h+62,depth=z*depthUnit;
      const rise=depth*sp+aboveFeet*cp;
      return [x*cr-rise*sr,(depth*cp-aboveFeet*sp)/depthUnit+13*drag,
        x*sr+rise*cr-62+108*lift];
    }
    function map(x,z,h=0){
      const p=project(...model(x,z,h));return [p[0]+slide,p[1]];
    }
    groundedShadow(c,(x,z)=>{
      const [u,v,h]=model(x,z,-62),clearance=h+62;
      const p=project(u+clearance*.28,v+clearance*.13,-63);
      return [p[0]+slide,p[1]];
    },lift);
    sidePanel(c,map);suitcaseTop(c,map);topStraps(c,map);baggageTag(c,map);
    bodyFront(c,map,true);
    for(const x of latchX)claspMetal(c,x,0,map);
    // The handle swivels on its two brass rings as the fingers take tension.
    const swivel=.70*load,cos=Math.cos(swivel),sin=Math.sin(swivel);
    function loop(x,down){
      return map(x,D+(down-24)*sin/depthUnit,-24-(down-24)*cos);
    }
    const gripPoint=loop(352,62),right=loop(385,62);
    const angle=Math.atan2(right[1]-gripPoint[1],right[0]-gripPoint[0]);
    const hand=moveHand([rightEdge+125,gripPoint[1]+50],
      [gripPoint[0]+5*(1-grip),gripPoint[1]+20*(1-grip)],reach,-6);
    if(reach>0)carryingHand(c,hand,rightEdge,angle,grip,true);
    face(c,loop,()=>handle(c));
    if(reach>0)carryingHand(c,hand,rightEdge,angle,grip,false);
  }

  function packedStack(c,itinerary,date,stack){
    const {x,z,height,lower}=stack;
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
  }

  function drawWilderValise(canvas,fraction=0,date='',framing,itinerary){
    if(!canvas || !canvas.clientWidth || !canvas.clientHeight)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const dpr=window.WilderPaper.density(width, height, canvas.wilderMagnification);
    const w=Math.max(1,Math.floor(width*dpr)),h=Math.max(1,Math.floor(height*dpr));
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(width/906,height/493);
    const x=Number.isFinite(framing?.x)?framing.x:(width-906*scale)/2;
    const y=Number.isFinite(framing?.y)?framing.y:(height-493*scale)/2;
    const t=clamp(fraction);
    const frame=[w,h,dpr,x,y,scale,t,framing?.departure,date,itinerary?.offer,itinerary?.price,...(itinerary?.names||[])];
    const previous=previousFrames.get(canvas);
    if(canvas.width===w && canvas.height===h && previous?.length===frame.length && frame.every((n,i)=>n===previous[i]))return;
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    c.setTransform(scale*dpr,0,0,scale*dpr,x*dpr,y*dpr);
    c.lineCap='round';c.lineJoin='round';
    if(framing?.departure>0){
      carryAway(c,framing.departure,(width-x)/scale);
      previousFrames.set(canvas,frame);
      return;
    }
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
    const lidGrip=lidPoint(-4,D-18,15,angle);
    const holdingLid=ease(.247,.288,t)*(1-ease(.899,.918,t));
    const approach=ease(.123,.197,t)*(1-ease(.954,.999,t));
    const rest=[shoulder[0]-(nearLeft?60:0),shoulder[1]+(nearLeft?16:65)];
    const left=moveHand(rest,
      moveHand(leftClasp,lidGrip,holdingLid,-16),approach,19);
    const leftFlex=.94*approach-.34*Math.sin(holdingLid*Math.PI);
    const leftAngle=-.12-.41*opening*(1-closing)-.06*holdingLid;

    const incoming=ease(.348,.51,t), lower=ease(.495,.642,t), tuck=ease(.641,.708,t);
    const startX=(offRight+335-project(0,104,121)[0])/.83;
    const stack={
      x:mix(startX,716,incoming)-95*tuck,
      z:mix(154,111,lower)-8*tuck,
      height:mix(144,-26.9,lower)+9*Math.sin(lower*Math.PI),
      lower,tuck
    };
    const contact=project(stack.x,stack.z,stack.height);
    const reset=[offRight+163,project(682,D+12,-14)[1]+25];
    let right,rightAngle,rightFlex;
    if(t<.348){
      const reach=ease(.16,.23,t),fetch=ease(.281,.347,t);
      const atClasp=moveHand([offRight,rightClasp[1]+31],rightClasp,reach,16);
      right=moveHand(atClasp,[offRight+300,rightClasp[1]-38],fetch,36);
      rightAngle=mix(.14,-.12,fetch);rightFlex=reach*(1-fetch*.90);
    }else{
      const clear=ease(.716,.798,t),secure=ease(.815,.923,t),away=ease(.971,.999,t);
      const returning=moveHand(reset,rightClasp,secure,15);
      right=moveHand(moveHand(contact,returning,clear,28),[offRight+80,rightClasp[1]+60],away,13);
      rightAngle=mix(-.08+.22*lower,.17,clear);
      rightFlex=(1-ease(.710,.765,t)+secure)*(1-away);
    }
    const packVisible=itinerary && t>=.348 && revealInterior;
    const paperHand=t>=.348 && t<=.807;
    const holdingPapers=packVisible && paperHand;
    groundedShadow(c);
    if(inside)openLid(c,angle,true);
    if(revealInterior){
      tray(c,angle);packedClothing(c);
      if(inside)supportStays(c,angle);
    }
    if(holdingPapers){
      c.save();clipToRim(c);
      grip(c,right,1,rightAngle,rightFlex,'back');c.restore();
    }
    if(packVisible)packedStack(c,itinerary,date,stack);
    if(revealInterior){
      // Drop the toes clear of the keeper, then feed them underneath. The
      // foreground weave occludes the printed stock throughout the slide.
      keeper(c,packVisible?ease(.10,.62,tuck):0);
      lidShadow(c,angle);
    }
    if(!inside)openLid(c,angle,false);
    bodyFront(c);
    claspMetal(c,latchX[0],leftRelease);claspMetal(c,latchX[1],rightRelease);
    if(approach>0){
      const occluder=holdingLid>.87?lidSilhouette(angle):null;
      liftingHand(c,left,holdingLid,leftAngle,leftFlex,shoulder,approach,occluder);
    }
    if(t>.16 && t<.999){
      if(holdingPapers){
        // The ticket hides a sliver of the index pad inside the well. Outside
        // the opening the entire hand is in front of the sidewall and stays.
        c.save();const exterior=wellOpening();exterior.rect(-10000,-10000,20000,20000);
        c.clip(exterior,'evenodd');grip(c,right,1,rightAngle,rightFlex,'back');c.restore();
        grip(c,right,1,rightAngle,rightFlex,'front');
      }else if(paperHand)grip(c,right,1,rightAngle,rightFlex,'both');
      else pressRight(c,right,offRight,rightFlex);
    }
    previousFrames.set(canvas,frame);
  }
  window.drawWilderValise=drawWilderValise;
})();
