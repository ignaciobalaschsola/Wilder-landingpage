/* The leather travel case. The tray, hinge, moving lid and tickets share one projection. */
(() => {
  'use strict';
  const W = 704, D = 222, LID = 30, TAU = Math.PI * 2;
  const gold = '#bd9855', lightMetal = '#ead3a0';
  const leather = '#614536', leatherShade = '#4e382c';
  const previousFrames = new WeakMap();
  const clamp = n => Math.max(0,Math.min(1,n));
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p);}
  function project(x,z,h=0) { return [134+x-.26*z+.026*h, 232+.063*x+.62*z-.88*h]; }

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
    face(c,(x,z)=>project(x,z,-61),()=>{
      c.save();c.shadowBlur=9;c.shadowOffsetY=3;c.shadowColor='#412e2455';
      rect(c,0,1,W,D+3,15,'#72553f');c.restore();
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
      for(const x of [72,629]){
        rect(c,x-9,1,18,8,2,gold,'#715638',1);
        line(c,x-5,4,x+5,4,lightMetal,2);dot(c,x,4,2,1.3,'#63513a');
      }
      for(const x of [0,W-48])rect(c,x,0,48,LID,4,'#805c41');
    });
  }
  function bodyFront(c,release){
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
      for(const x of [151,536]){
        leatherStrap(c,x,62);const mid=x+21.5;
        rect(c,x-2,12,47,31,5,'#806840','#5f4b36',1.1);
        rect(c,x-.5,13,44,28,4,'#d8bc80','#eed7a0',1);
        rect(c,x+5,17,33,19,2,leatherShade,'#8a6d49',1);
        line(c,mid,14,mid,33,lightMetal,3.4);dot(c,mid,36,2.3,2.6,'#422f29');
        dot(c,mid,49,1.7,2.2,'#4c3429');
      }
      for(const x of [72,629]){
        rect(c,x-13,8,27,29,5,'#8f724b','#765b41',1);
        rect(c,x-11,10,23,23,4,'#c5a267',lightMetal,1);
        brassPin(c,x-7,14,.75);brassPin(c,x+8,14,.75);
        // Pivot the hasp clear of the seam before the lid lifts.
        c.save();c.translate(x,21);c.rotate((x<W/2?-1:1)*release*1.78);
        rect(c,-7,-24,15,31,3,'#b59155','#695238',1.1);
        rect(c,-4,-21,9,15,2,lightMetal);
        line(c,-5,3,5,3,'#e8c98f',2);c.restore();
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
    return project(x,z*cos-h*sin,z*sin+h*cos);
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
        // An empty document pocket is sewn to the lid lining.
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

  function clasp(side,release){
    const x=side<0?72:629, angle=side*release*1.78;
    return project(x+18*Math.sin(angle),D,-21+18*Math.cos(angle));
  }
  function moveHand(a,b,t,arc=0){
    return [mix(a[0],b[0],t),mix(a[1],b[1],t)-arc*Math.sin(Math.PI*t)];
  }
  function grip(c,point,facing,angle,flex,layer){
    c.save();c.translate(...point);c.rotate(angle);c.scale(facing,1);
    window.paintWilderHand(c,'ticket',0,0,.91,flex,layer);
    c.restore();
  }

  // The pinch travels with the right edge of every ticket until the stack is on the lining.
  // Lowering the wrist pitches the paper onto the tray. Its printed dimensions are fixed.
  function packedStack(c,itinerary,date,stack){
    const {x,z,height,lower}=stack;
    itinerary.names.forEach((name,i)=>{
      const fan=itinerary.names.length===1?0:i/(itinerary.names.length-1)-.5;
      const pitch=(.91+fan*.13)*(1-lower);
      const yaw=-fan*mix(.49,.37,lower)-.025;
      const cos=Math.cos(yaw),sin=Math.sin(yaw);
      function cardPoint(u,v,shadow=false){
        const dx=(u-122)*1.48,dy=(v-43)*1.48;
        const dz=dy*Math.cos(pitch);
        const h=height-dy*Math.sin(pitch)+i*.83*lower;
        const offset=shadow?Math.max(0,h+49):0;
        return project(x+dx*cos-dz*sin+offset*.13,z+dx*sin+dz*cos+offset*.1,shadow?-49:h);
      }
      c.save();clipToRim(c);
      face(c,(u,v)=>cardPoint(u,v,true),()=>{
        c.globalAlpha=.05+.13*lower;
        rect(c,-128,-1,257,88,1.3,'#493f35');
      });
      c.restore();
      face(c,(u,v)=>cardPoint(u,v),()=>{
        window.paintWilderTicket(c,name,date,itinerary.offer,itinerary.price);
      });
    });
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
    const release=ease(.222,.27,t)*(1-ease(.925,.978,t));
    const open=ease(.303,.438,t)*(1-ease(.735,.898,t));
    const angle=open*Math.PI*.565;
    const inside=angle>Math.atan2(.62+.26*.063,.88+.026*.063);
    // Keep both sleeves attached to their own edge, including while the camera pans to this table.
    const offLeft=-x/scale-140, offRight=(width-x)/scale+60;
    const leftClasp=clasp(-1,release), rightClasp=clasp(1,release);
    const lidGrip=lidPoint(35,D-5,16,angle);
    const holdingLid=ease(.27,.303,t)*(1-ease(.898,.925,t));
    const approach=ease(.125,.22,t);
    const left=moveHand([offLeft,leftClasp[1]+50],moveHand(leftClasp,lidGrip,holdingLid,7),approach,26);
    const leftFlex=.88*approach-.29*Math.sin(holdingLid*Math.PI);
    const leftAngle=-.12-.48*open-.08*holdingLid;

    const lower=ease(.507,.673,t);
    const incoming=ease(.351,.478,t);
    const stack={
      x:mix(offRight+410,489,incoming)+42*lower,
      z:mix(86,110,lower),
      height:mix(157,-48,lower)+9*Math.sin(lower*Math.PI),
      lower
    };
    const contact=project(stack.x,stack.z,stack.height);
    const brace=project(666,D,-16);
    let right, rightAngle, rightFlex;
    if(t<.351){
      // The payment handset leaves first. Both packing hands reach for their clasps
      // from outside the frame before the fastening turns.
      const reach=ease(.158,.222,t), fetch=ease(.27,.35,t);
      const atClasp=moveHand([offRight,rightClasp[1]+32],rightClasp,reach,14);
      right=moveHand(atClasp,[offRight+430,rightClasp[1]-38],fetch,36);
      rightAngle=mix(mix(.17,.055,reach),-.15,fetch);
      rightFlex=(.12+.88*reach)*(1-fetch*.90);
    }else{
      const clear=ease(.695,.784,t);
      const secure=ease(.817,.926,t);
      const target=moveHand(brace,rightClasp,secure,6);
      right=moveHand(contact,target,clear,43);
      rightAngle=mix(-.11+.17*lower,.04,clear);
      rightFlex=1-ease(.677,.724,t)+.94*ease(.765,.814,t);
    }
    const packVisible=itinerary&&t>=.351&&open>0;
    const holdingPapers=packVisible&&t<.70;
    const fingersBehindLid=holdingLid>.92;
    groundedShadow(c);
    // Forefingers tuck behind the edge they are holding, with thumbs resting on its face.
    // Once a hand is on a clasp or moving over the front rim, the whole wrist is in front.
    if(fingersBehindLid)grip(c,left,-1,leftAngle,leftFlex,'back');
    if(inside)openLid(c,angle,true);
    if(open>0)tray(c,angle);
    if(holdingPapers)grip(c,right,1,rightAngle,rightFlex,'back');
    if(packVisible)packedStack(c,itinerary,date,stack);
    if(!inside)openLid(c,angle,false);
    bodyFront(c,release);
    if(t>.125)grip(c,left,-1,leftAngle,leftFlex,fingersBehindLid?'front':'both');
    if(t>.158)grip(c,right,1,rightAngle,rightFlex,holdingPapers?'front':'both');
    previousFrames.set(canvas,frame);
  }
  window.drawWilderValise=drawWilderValise;
})();
