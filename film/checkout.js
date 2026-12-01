/* A traveller authorises their own share on their phone. Friends' approvals arrive on the
   group screen; the payment completes only after all of them have authorised. */
(() => {
  'use strict';
  const ink='#302823', green='#315b49', muted='#686653';
  const screen='#fdfcf9', violet='#514384', fieldLine='#c8c8c9';
  const skin='#b87d5c';
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};

  function cut(c,d,fill){
    c.fillStyle=fill;c.fill(new Path2D(d));
  }
  function line(c,d,stroke,width=1){
    c.strokeStyle=stroke;c.lineWidth=width;c.stroke(new Path2D(d));
  }
  function box(c,x,y,w,h,r,fill){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  }
  function dot(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  function text(c,str,x,y,size,weight,fill,width){
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    c.textAlign='left';c.textBaseline='middle';c.fillStyle=fill;
    c.fillText(str,x,y,width);
  }
  function check(c,x,y,size,colour){
    c.beginPath();c.moveTo(x-size*.65,y);c.lineTo(x-size*.18,y+size*.4);
    c.lineTo(x+size*.7,y-size*.5);c.strokeStyle=colour;c.lineWidth=size*.35;c.stroke();
  }

  // The left palm and the far knuckles sit behind the phone. A little finger
  // takes its weight along the bottom edge while the thumb steadies the near rail.
  function holdingHand(c){
    cut(c,'M-112 157 C-102 143 -93 126 -92 111 C-92 98 -98 84 -98 67 C-99 49 -95 36 -88 23 L-70 -7 C-62 -19 -43 -21 -24 -20 L34 -24 C48 -25 58 -31 65 -30 C71 -30 75 -27 76.6 -22.8 C77.7 -18.6 75.8 -15 74 -12 C80 -10 82 -3 80 4 L77 11 Q82 18 77 28 Q73 38 68 45 L59 77 C56 96 47 110 34 122 C23 133 7 138 -9 141 C-22 144 -36 153 -47 162 L-64 159 -106 143Z',skin);
    cut(c,'M69 -27 C74 -25 75 -20 71.8 -15.7 Q81 -9 77 1 Q73 6 72 12 Q79 17 73 27 L66 42 57 59 51 65 56 10Z','#9f6b51');
    cut(c,'M-97 66 C-93 91 -85 102 -70 109 C-63 116 -51 118 -36 126 C-22 133 -9 132 2 131 C-10 140 -22 140 -33 146 Q-45 152 -54 162 L-67 158 C-62 148 -63 141 -70 132 C-78 124 -86 119 -91 108 C-91 94 -98 85 -97 66Z','#a77052');
    // The cuff follows the wrist ellipse. The cloth opens gradually towards the elbow.
    cut(c,'M-108 138 C-93 143 -76 151 -55 154 L-47 159 Q-48 168 -61 179 L-136 364 -222 327 -127 162Z','#607f88');
    cut(c,'M-108 138 Q-84 149 -52 155 L-47 159 Q-49 166 -55 170 C-71 167 -96 158 -114 151Z','#8a9e9d');
    cut(c,'M-108 153 C-90 159 -71 164 -57 169 L-64 176 Q-89 170 -119 159Z','#506e77');
    line(c,'M-109 149 Q-89 159 -54 166','#b1c0b8',.8);
  }
  function grippingFingers(c){
    // The thumb has a fleshy base, an angled distal joint and a short nail.
    cut(c,'M-95 65 C-99 53 -97 40 -92 29 C-88 20 -82 12 -78 4 C-75 -3 -72 -11 -65 -14 C-61 -16 -57 -14 -56 -10 C-54 -5 -57 1 -60 7 C-64 13 -67 18 -68 25 C-69 36 -75 48 -82 53 C-88 58 -90 62 -90 68Z',skin);
    cut(c,'M-72 13 C-69 7 -67 2 -62 0 C-59 -1 -58 -4 -57 -6 C-57 0 -60 6 -63 11 C-67 17 -68 22 -69 28 Q-71 36 -76 40 C-73 32 -75 22 -72 13Z','#cd9270');
    cut(c,'M-67 -6 C-65 -11 -62 -13 -59 -12 C-55 -11 -56 -7 -58 -3 L-61 2 Q-63 4 -66 2 Q-70 1 -67 -6Z','#e7b997');
    line(c,'M-79 14 Q-76 12 -73 13 M-81 17 Q-79 16 -77 16','#a97456',.8);
    line(c,'M-92 62 C-89 51 -83 48 -79 46','#a77154',1);
    // The index lies high and obliquely; the longer middle pad reaches further
    // onto the bezel. Only the palmar edge of the ring finger clears the case.
    cut(c,'M76 -24 C73 -28 67 -30 62.5 -30.2 C59.7 -30.5 57.1 -29.1 57.3 -26.4 C57.3 -23.2 60.4 -21.4 64.8 -19.8 L70.8 -16.3 Q74.4 -13.6 76.2 -17.9 Q77.4 -21 76 -24Z',skin);
    cut(c,'M58.7 -26.7 C59.2 -29.3 61.6 -29.4 64.2 -28.3 Q67.1 -27 68.3 -24.9 L65 -22.6 Q62.6 -22.1 60 -24.1 Q58.7 -25.1 58.7 -26.7Z','#dca688');
    cut(c,'M79 -3 C78 -8 73 -12 69 -13 C65 -15 61 -13 60.1 -9 C59.5 -6 61 -3 64 0 C67 3 71 5 74 6 Q78 7 79 4Z','#bd8261');
    cut(c,'M61.6 -9.5 Q62.6 -13 66 -12 Q70 -11 71 -7 L68 -5 Q64 -4 62.1 -6Z','#e2ae90');
    cut(c,'M77 22 C76 18 72.8 13.3 69.2 12.7 C66.2 12.1 64.2 13.7 64.7 16.9 C65.3 20.7 68.1 24.7 71 27.1 L73 29 Q76.5 30.7 78.1 26.6Z','#ad7658');
    cut(c,'M65.9 16.9 Q65.1 13.8 67.7 13.6 Q71 13.9 73.1 18.3 Q72.5 20.7 70.7 20.7 Q68.5 20.5 65.9 16.9Z','#be8a69');
    // The curled little finger supports the lower rail without covering the glass.
    cut(c,'M-8 125.8 C0 125.8 12 124.8 19.5 123.8 C23.8 123.2 25.1 124.5 23.7 126.2 C21.6 129.5 15.5 132.1 9.8 132.7 C3 133.6 -5.2 133.3 -9.1 131.7 Q-13.6 129 -8 125.8Z','#b67c5c');
    line(c,'M7 131 Q14 132 21 129','#9c6a50',.8);
  }
  // Both scenes show this traveller holding the same device from behind the bezel.
  window.paintWilderPhoneGrip=(c,front)=>front?grippingFingers(c):holdingHand(c);

  function chassis(c){
    box(c,-69,-122,141,248,17,'#594e41');
    box(c,-71,-124,141,248,17,'#79867a');
    box(c,-69.8,-124,137.6,245,16,'#aab2a0');
    box(c,-68.1,-122.6,135,242,15,'#343c37');
    box(c,-72.3,-77,2.2,16,1,'#697568');box(c,-72.3,-54,2.2,21,1,'#697568');
    box(c,68.9,-59,2,24,1,'#566452');
    box(c,-64.7,-119.1,128.8,235.6,12.7,screen);
  }
  function header(c){
    box(c,-13,-115.3,25.5,4.8,2.4,'#303a32');dot(c,7,-112.95,1.05,'#768a7c');
    line(c,'M-49 -102 L-53 -98 -49 -94',green,1.5);
    text(c,'Wilder',-43,-98,11.3,720,green,46);
    line(c,'M45 -101 V-103.2 Q45 -106.6 47.8 -106.6 Q50.6 -106.6 50.6 -103.2 V-101',muted,1);
    box(c,43.8,-101.6,8,7.2,1.5,muted);dot(c,47.8,-98.6,1,screen);
    box(c,-64,-85,128,.7,0,'#e1ded6');
  }
  function field(c,x,y,w,h,edge,fill){
    box(c,x,y,w,h,3.8,edge);box(c,x+.85,y+.85,w-1.7,h-1.7,3,fill);
  }
  function centered(c,caption,y,size,weight,colour){
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    const width=Math.min(c.measureText(caption).width,100);
    text(c,caption,-width/2,y,size,weight,colour,100);
  }
  function checkoutForm(c,state,processing,press){
    const {price,offer,organiser}=state;
    text(c,organiser,-54,-73.5,10.4,610,ink,109);
    text(c,price,-54,-54.4,22,710,ink,108);
    text(c,offer+' · Your share',-54,-37.4,8.8,510,muted,109);
    text(c,'Email',-54,-21.5,9.7,600,ink,109);
    field(c,-54,-14.5,108,16.9,fieldLine,'#f3f3f0');
    text(c,'you@example.com',-48,-5.7,9.4,480,ink,94);
    text(c,'Payment method',-54,12.2,10.2,650,ink,109);
    field(c,-54,19.5,53,17.4,violet,'#f1eef9');
    box(c,-48,24.5,9.4,6.6,1.1,violet);box(c,-48,26.2,9.4,1.25,0,'#f1eef9');
    text(c,'Card',-34.4,28.6,9,630,violet,30);
    field(c,2,19.5,52,17.4,fieldLine,screen);
    cut(c,'M8 26 L13 22.8 18 26Z',muted);
    line(c,'M9.5 27.1 V30.3 M12.9 27.1 V30.3 M16.3 27.1 V30.3 M8.7 32 H17.2',muted,1.05);
    text(c,'Bank',22,28.6,9,510,muted,27);
    field(c,-54,39.6,108,20.2,fieldLine,screen);
    box(c,-49.2,44.1,20.5,11.3,2,'#e4e9f4');
    text(c,'VISA',-47.4,50,7.2,760,'#2d4378',16.6);
    text(c,'•••• 4242',-23.7,50,10.2,570,ink,57);
    line(c,'M40.5 48 L43.4 50.9 46.3 48','#646457',1.05);
    text(c,'Charged once everyone',-54,68.3,8.6,490,muted,109);
    text(c,'has authorised.',-54,78.1,8.6,490,muted,109);
    const inset=press*.85;
    box(c,-54+inset,87+inset,108-2*inset,20.8-2*inset,4.2,press>.28?'#42346f':violet);
    if(processing>0){
      const spin=-Math.PI*.5+processing*Math.PI*2;
      c.beginPath();c.arc(-30,97.5,3.7,spin,spin+Math.PI*1.52);c.lineWidth=1.5;c.strokeStyle='#ffffff';c.stroke();
      text(c,'Processing',-21,97.5,10.3,610,'#ffffff',64);
    }else{
      centered(c,'Pay '+price,97.5+press*.5,11.2,660,'#ffffff');
    }
  }
  function approvals(c,state,steps){
    const {names,price,offer}=state;
    dot(c,-44,-63,9.6,'#dfebdc');check(c,-44,-63,5.7,green);
    text(c,'Share authorised',-29,-63,11.1,660,green,83);
    text(c,offer,-54,-37,14.4,670,ink,109);
    text(c,price+' per person',-54,-21,9.9,540,muted,109);
    box(c,-54,-9.6,108,.8,0,'#d7cdb5');
    names.forEach((name,i)=>{
      const y=8.5+i*18.6,done=steps[i]>=1;
      dot(c,-49.2,y,4.6,done?green:'#deddd1');
      if(done)check(c,-49.2,y,3,'#f8f2de');
      else if(steps[i]>0){
        c.beginPath();c.arc(-49.2,y,4.6,-Math.PI/2,-Math.PI/2+2*Math.PI*steps[i]);
        c.lineWidth=1.5;c.strokeStyle=green;c.stroke();
      }
      text(c,name,-39,y,10.2,580,ink,44);
      text(c,done?'Authorised':'Pending',5,y,9.4,done?620:450,done?green:muted,49);
    });
    box(c,-54,63,108,.8,0,'#d7cdb5');
    text(c,'Charged once everyone',-54,77.4,9,480,muted,108);
    text(c,'has authorised.',-54,89.3,9,480,muted,108);
  }
  // The next opaque page moves over the last within the glass. The hardware,
  // navigation and home indicator stay planted while the phone changes state.
  function slidePage(c,reveal,draw){
    c.save();c.beginPath();c.roundRect(-64.7,-119.1,128.8,235.6,12.7);c.clip();
    c.beginPath();c.rect(-64,-84,128,194);c.clip();
    c.translate(0,194*(1-reveal));c.fillStyle=screen;c.fillRect(-64,-84,128,195);
    if(reveal<1){c.fillStyle='#cec9c2';c.fillRect(-64,-84,128,1);}
    draw();c.restore();
  }
  function confirmation(c,state,reveal){
    const {names,price,offer,date}=state;
    c.save();c.translate(0,4*(1-reveal));
    dot(c,0,-53,18,'#dbe7d4');
    check(c,0,-53,12*reveal,green);
    text(c,'Trip booked',-54,-17,18.6,700,green,108);
    text(c,offer,-54,5,13,640,ink,108);
    text(c,date,-54,21,10.7,480,muted,108);
    box(c,-54,34,108,.8,0,'#d7cdb5');
    names.forEach((who,i)=>{
      const y=49+i*17;
      text(c,who,-54,y,10.5,560,ink,42);
      text(c,'Paid '+price,0,y,10,600,green,55);
    });
    c.restore();
  }

  // A three-quarter view of the right hand. The index bends at both joints and
  // leads the tap; the folded fingers sit under its knuckle, along the palm.
  function tappingHand(c,x,y,press){
    c.save();c.translate(x,y);c.rotate(-.08+.05*press);
    if(press>0){
      c.save();c.globalAlpha=.18*press;c.fillStyle='#32273c';c.beginPath();c.ellipse(1.7,2.4,4.5,1.8,-.25,0,Math.PI*2);c.fill();c.restore();
    }
    const pad=-2-press*.65;
    cut(c,'M'+pad+' .1 C-2.6 -2.4 -.8 -4.7 3.2 -6.8 C9.8 -9.7 15.2 -13.6 21.3 -17.5 C24.5 -19.6 27.9 -24.4 33.1 -26.7 C42.4 -31.1 51.2 -35.6 59.1 -39.4 C64.2 -42.1 69.2 -44.4 73.8 -43.2 C78 -42.3 81.2 -38.5 85.4 -35.7 C96.1 -29.1 103.4 -22.3 114.2 -17.3 L144.6 -4.6 135.2 29.4 123.3 34 C114.8 30.7 109.9 26.4 103.2 22 C92.1 15.2 84 9.6 75.1 5.2 C69.2 2.6 65.6 1.8 62.9 4.4 C59 7.8 57.2 15.3 55 21.1 C53.6 25.5 51.6 28.4 48.8 28.2 Q45.9 27.8 44.9 25.5 C43.6 27.8 41.5 28 39.5 26.6 Q36.1 24.9 34.4 21.5 C32.3 19.6 30.1 15.2 28.7 10.8 C26.9 5.1 27.7 -.4 28.7 -7.4 L29.5 -12.7 C25 -11.2 22.2 -8.7 17.4 -5.6 C12.3 -2 8.6 .8 4.5 2.6 C1.5 4 -.6 3.5 '+pad+' .1Z',skin);
    // The three flexed fingers hang below the back of the hand. Each flank runs
    // from its knuckle into its neighbour; their pads curl back towards the palm.
    cut(c,'M30.1 -14.1 C29.5 -6.3 28.4 1.6 29.3 7.5 C30 13.6 32.7 18.5 35 20.6 C32.2 13.8 32.3 8.7 33.1 2.9 L35.7 -11.9Z','#a57054');
    cut(c,'M41.9 -14.1 C38.3 -11.4 36.8 -5.8 36 1.1 L34.8 10.4 C34.4 16.8 36.6 23.6 40.1 26.7 Q42.7 28.4 44.8 25.6 C41.7 21.9 40 17.1 40.4 12.1 C40.7 7.7 42.1 1.4 43.3 -2.3 Q45 -8.7 41.9 -14.1Z','#aa7355');
    cut(c,'M51.6 -4.1 C48.1 -.8 46.9 3.7 45.9 9.4 C44.5 16.7 44.6 22.8 47.4 26.8 Q49.5 29.5 52.2 26.9 C50.7 23.6 50.8 19.4 51.8 15.5 Q54 8 54.2 3.8 Q54.1 -.7 51.6 -4.1Z','#ad7658');
    line(c,'M34.4 21.5 C32.3 17.3 31.8 12.2 32.8 6 C33.8 -.1 34.4 -6.5 36.7 -11.6 Q39.3 -16.7 45.2 -19.4 M44.9 25.5 C41.8 20.7 41.4 15.3 42.6 9.2 C43.9 2.3 45.2 -2.2 48.5 -5.5','#96644c',1.15);
    line(c,'M34.2 16.2 Q33.3 11.6 34.1 6.7 Q35.5 -3 37.1 -7.3 M44.2 19.3 Q42.8 15.3 44 9.7 Q45.5 1.7 47.1 -1.7','#cd9673',1.05);
    line(c,'M53.8 -22.7 Q58.7 -25.8 62 -26.6 M66.2 -30.4 Q69.3 -32.1 72.7 -31.8','#bf8562',1);
    // In this angle the thumb tucks behind the fingers. Only its web remains
    // visible where the fingers meet the heel, so no loose fingertip crosses the palm.
    cut(c,'M61.9 4.8 Q67.2 -.3 75.8 3.6 C87.8 8.9 95.7 16 110.8 22.5 L126.1 26.5 123.7 33.1 Q115.6 30.4 104.1 22.4 C94.7 16.7 84.9 9.4 74.4 5.6 Q65.9 1.9 61.9 4.8Z','#a97256');
    cut(c,'M-.2 -1.3 Q.7 -4.3 5.4 -6.5 Q8.7 -8.3 10.6 -8.4 Q12.4 -8.3 12.1 -6.5 C11 -4 8.6 -2.7 6.2 -1.3 Q2.6 .7 .8 .6Z','#e5b899');
    line(c,'M19.5 -13.1 Q21.3 -14.1 23.1 -13.6 M28.1 -19.8 Q30 -20.6 32 -19.6','#a57054',.8);
    line(c,'M34.1 15.6 Q35.4 18.8 36.6 20.3 M39.5 19.8 Q41.4 22.2 42.1 24.2 M48.2 22.2 Q49.8 23.9 50.1 25.9','#cc9270',1.25);
    cut(c,'M119.7 -16 C130 -13.2 139 -10 146.4 -5.9 L155 -2.7 143.5 35.1 128.4 35.8 117.1 29.4 C123.8 15.4 126.2 -1.1 119.7 -16Z','#899e9d');
    cut(c,'M136 -11 C150.5 -6.6 169.8 .5 183.6 5.8 L397 89.2 367 160 159.8 63.8 125.9 36 C133.5 19.7 137.9 4.7 136 -11Z','#607f88');
    line(c,'M132.6 -9.2 Q135 12.2 123.5 32.4','#a5b4ac',1);
    c.restore();
  }

  window.drawWilderCheckout=function drawWilderCheckout(canvas,state={}){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const d=window.WilderPaper.density(w, h, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(w*d)),ph=Math.max(1,Math.floor(h*d));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const t=clamp(state.t??0),exit=ease(0,1,state.exit??0);
    if(exit===1)return;
    const names=state.names?.length?state.names:['You'];
    const content={...state,names,price:state.price??'',date:state.date??'',offer:state.offer??'',organiser:state.organiser??''};
    const scale=state.scale??Math.min(w*.53/142,h*.46/244);
    const arrival=1-ease(0,.14,t);
    const x=(state.x??w*.55)+exit*(w*.88+88*scale)+arrival*scale*12;
    const centreY=state.y??h*.63;
    // The top corner clears the moving hand before the first frame of the shared table pan.
    const offscreen=Math.max(0,h+6+140*scale-centreY);
    const y=centreY+arrival*offscreen+exit*h*.09;
    const contact=ease(.431,.465,t)*(1-ease(.489,.52,t));
    const tilt=-.031+.105*arrival+.14*exit+.009*contact;
    c.setTransform(scale*pw/w,0,0,scale*ph/h,x*pw/w,y*ph/h);
    c.lineJoin='round';c.lineCap='round';
    c.save();c.rotate(tilt);
    c.save();c.translate(3,10+arrival*5);c.scale(1.02,1);box(c,-69,-121,140,246,18,'#4e473126');c.restore();
    holdingHand(c);chassis(c);header(c);
    // One tap authorises the traveller's card. The next page shows the friends' separate approvals.
    const steps=names.map((_,i)=>{
      const start=i===0?.473:.565+.126*i/Math.max(1,names.length-1);
      return ease(start,start+.052,t);
    });
    const showApprovals=ease(.54,.615,t);
    const allIn=names.length===1?.615:.743;
    const receipt=ease(allIn+.035,allIn+.108,t);
    if(showApprovals<1)checkoutForm(c,content,ease(.473,.60,t),contact);
    if(showApprovals>0&&receipt<1)slidePage(c,showApprovals,()=>approvals(c,content,steps));
    if(receipt>0)slidePage(c,receipt,()=>confirmation(c,content,receipt));
    box(c,-16.5,111.7,33,1.8,.9,'#a6a595');
    grippingFingers(c);
    const reach=ease(.335,.455,t)*(1-ease(.495,.62,t));
    if(reach>0)tappingHand(c,31+(1-reach)*(w/scale*.57+42),97.5+(1-reach)*27,contact);
    c.restore();
  };
})();
