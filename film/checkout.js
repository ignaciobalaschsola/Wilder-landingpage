/* A traveller authorises their own share on their phone. Friends' approvals arrive on the
   group screen; the payment completes only after all of them have authorised. */
(() => {
  'use strict';
  const ink='#302823', green='#315b49', pale='#f6f1e4', muted='#686653';
  const skin='#b87d5c', shadow='#936449', light='#d39a76';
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

  // The heel of the palm supports the lower corner. The sleeve and the thumb
  // are on opposite sides of the phone's silhouette, so the handset has thickness.
  function holdingHand(c){
    cut(c,'M-49 90 Q-37 120 -49 145 L-79 185 -131 160 -105 111 Q-98 92 -98 65 L-98 28 Q-98 17 -93 10 L-77 -9 Q-72 -15 -63 -12 L-55 4 54 -39 Q65 -45 72 -35 Q78 -29 74 -14 L63 50 Q62 79 46 102 L26 121 Q10 138 -12 145 L-42 155Z',skin);
    cut(c,'M-98 54 Q-93 80 -82 91 Q-74 100 -61 106 L-42 131 Q-35 139 -24 142 L-43 156 -76 180 -85 170 -64 143 Q-58 134 -65 126 L-91 102 Q-100 87 -98 54Z',shadow);
    cut(c,'M-62 139 Q-51 152 -34 158 L-66 207 -140 169 -113 127 Q-86 132 -62 139Z','#526d77');
    cut(c,'M-116 134 Q-77 143 -42 162 L-51 174 Q-84 158 -123 147Z','#779197');
    cut(c,'M-125 146 L-51 175 -117 365 -341 365Z','#617f88');
    cut(c,'M-114 155 Q-86 170 -75 185 L-170 334 -183 334Z','#54727c');
    line(c,'M-118 143 Q-76 153 -47 169','#adc0b6',1);
  }
  function grippingFingers(c){
    // Across the left bezel, the lower joint stays planted while the tip curls around the rim.
    cut(c,'M-97 46 Q-96 30 -92 21 L-80 -8 Q-76 -18 -68 -19 Q-61 -19 -61 -12 Q-61 -7 -65 3 L-73 28 Q-75 38 -78 48 Q-81 57 -87 58 Q-94 57 -97 46Z',skin);
    cut(c,'M-81 -6 Q-77 -17 -70 -17 Q-65 -18 -64 -13 Q-64 -9 -68 -1 L-74 13 Q-79 14 -81 10Z',light);
    cut(c,'M-76 -11 Q-71 -18 -67 -15 Q-65 -13 -68 -7 L-71 -2 Q-75 0 -78 -3Z','#daae92');
    line(c,'M-88 30 Q-83 29 -79 33',shadow,1);
    // Two fingertip pads peek around the far rail without covering the display.
    for(const [x,y,a] of [[66,-27,-.28],[67,-6,-.21],[66,15,-.14]]){
      c.save();c.translate(x,y);c.rotate(a);
      box(c,-1,-6,9,16,4.4,shadow);box(c,-.8,-6,7.8,14,3.8,skin);
      box(c,-.2,-4.8,4.6,7.5,2.1,light);c.restore();
    }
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
    box(c,-64.7,-119.1,128.8,235.6,12.7,pale);
  }
  function header(c){
    box(c,-63,-118,126,37,11,pale);
    box(c,-13,-115.3,25.5,4.8,2.4,'#303a32');dot(c,7,-112.95,1.05,'#768a7c');
    line(c,'M-53 -103 L-50.7 -95 -47.8 -100 -45 -95 -41.7 -103',green,2);
    text(c,'Wilder',-37,-98.6,11.3,720,green,44);
    // A small shackle remains fixed to the secure checkout header.
    line(c,'M45 -102.4 V-104.2 Q45 -107.9 48 -107.9 Q51 -107.9 51 -104.2 V-102.4',muted,1);
    box(c,43.7,-103,8.5,7.5,1.5,muted);dot(c,48,-100,1,pale);
  }
  function shareScreen(c,state,steps,press){
    const {names,price,offer,organiser}=state;
    text(c,offer,-54,-72,14.4,680,ink,109);
    text(c,organiser,-54,-56.5,9.3,480,muted,109);
    box(c,-54,-44.5,108,.8,0,'#d7cdb5');
    text(c,'Your share',-54,-31,10.3,540,muted,106);
    text(c,price,-54,-11.2,23.5,690,ink,106);
    // Each remote approval changes only that person's row. The charge is still pending.
    names.forEach((name,i)=>{
      const y=13+i*16.5;
      const done=steps[i]>=1;
      dot(c,-49,y,4.4,done?green:'#cec7b5');
      if(done)check(c,-49,y,3,'#f8f2de');
      text(c,name,-39,y,10.3,590,ink,40);
      text(c,done?'Authorised':'Pending',5,y,9.3,done?600:450,done?green:muted,49);
      if(steps[i]>0 && steps[i]<1){
        c.beginPath();c.arc(-49,y,4.4,-Math.PI/2,-Math.PI/2+2*Math.PI*steps[i]);
        c.lineWidth=1.6;c.strokeStyle=green;c.stroke();
      }
    });
    text(c,'Charged once everyone',-54,66,8.4,480,muted,106);
    text(c,'has authorised.',-54,76,8.4,480,muted,106);
    const mine=steps[0]>=1;
    const inset=press*.85;
    box(c,-54+inset,87+inset,108-2*inset,20.8-2*inset,6,mine?'#dce6d6':green);
    const button=mine?'Share authorised':'Authorise '+price;
    c.font='620 10.4px WilderOutfit, Outfit, sans-serif';
    const width=Math.min(c.measureText(button).width,96);
    text(c,button,-width/2,97.5+press*.5,10.4,620,mine?green:'#fff7e6',96);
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

  // The index pad meets the glass at the confirm button. The rest of the hand
  // follows the fingertip and never changes size during the press.
  function tappingHand(c,x,y,press){
    c.save();c.translate(x,y);c.rotate(-.08+.035*press);
    cut(c,'M74 25 Q86 24 96 30 L124 40 170 57 164 93 131 103 107 81 80 74 Q65 72 52 60 L36 45 Q29 40 24 34 L5 13 Q-2 6 -1 1 Q0 -3 5 -4 Q11 -4 17 2 L41 20 Q47 24 51 24 Q50 18 55 15 Q62 11 67 18 L73 24 Q71 17 77 16 Q83 16 87 22Z',skin);
    cut(c,'M3 -2 Q9 -4 16 2 L42 21 Q48 26 54 25 L60 28 Q49 30 39 23 L14 6 6 3 Q2 4 0 2Z',light);
    cut(c,'M2 -.7 Q6 -2.6 10 .8 L15 5 Q15 7 12 7 L3.7 3.8 Q.7 3.1 2 -.7Z','#e9c2a4');
    cut(c,'M22 30 Q32 33 40 41 L56 53 Q70 64 84 66 L107 69 129 82 125 92 105 81 79 74 Q66 71 52 60 L34 44Z','#ac744f');
    line(c,'M49 29 Q59 27 65 34 M61 23 Q68 24 72 30 M76 26 Q82 27 85 31','#ad7654',1.2);
    cut(c,'M109 65 Q120 52 124 39 L140 46 Q137 65 126 80 L113 89 101 81Z','#b7c1af');
    cut(c,'M133 43 Q153 48 180 56 L385 123 387 275 148 121 117 91 Q129 74 133 43Z','#617f88');
    cut(c,'M134 47 L145 52 Q140 76 129 93 L119 90 Q131 69 134 47Z','#82999f');
    c.restore();
  }

  window.drawWilderCheckout=function drawWilderCheckout(canvas,state={}){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const d=Math.min(devicePixelRatio||1,2,Math.sqrt(2400000/(w*h)));
    const pw=Math.max(1,Math.floor(w*d)),ph=Math.max(1,Math.floor(h*d));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const t=clamp(state.t??0),exit=ease(0,1,state.exit??0);
    if(exit===1)return;
    const names=state.names?.length?state.names:['You'];
    const content={...state,names,price:state.price??'',date:state.date??'',offer:state.offer??'',organiser:state.organiser??''};
    const scale=state.scale??Math.min(w*.53/142,h*.46/244);
    const arrival=1-ease(0,.20,t);
    const x=(state.x??w*.55)+exit*(w*.88+88*scale)+arrival*scale*12;
    const centreY=state.y??h*.63;
    // The top corner clears the moving hand before the first frame of the shared table pan.
    const offscreen=Math.max(0,h+6+140*scale-centreY);
    const y=centreY+arrival*offscreen+exit*h*.09;
    const contact=ease(.32,.365,t)*(1-ease(.386,.425,t));
    const tilt=-.031+.105*arrival+.14*exit+.009*contact;
    c.setTransform(scale*pw/w,0,0,scale*ph/h,x*pw/w,y*ph/h);
    c.lineJoin='round';c.lineCap='round';
    c.save();c.rotate(tilt);
    c.save();c.translate(3,10+arrival*5);c.scale(1.02,1);box(c,-69,-121,140,246,18,'#4e473126');c.restore();
    holdingHand(c);chassis(c);header(c);
    // Keep the initiator's tap on this device. The other authorisations arrive as remote updates.
    const steps=names.map((_,i)=>{
      const start=i===0?.37:(.46+.225*i/Math.max(1,names.length-1));
      return ease(start,start+.055,t);
    });
    // Let the last check land before the app replaces the pending approvals with the receipt.
    const allIn=names.length===1?.425:.74;
    const receipt=ease(allIn+.035,allIn+.108,t);
    if(receipt<1)shareScreen(c,content,steps,contact);
    if(receipt>0){
      // The receipt slides over the approvals within the glass. The secure header
      // and the home indicator stay fixed as the opaque sheet covers each row.
      c.save();c.beginPath();c.roundRect(-64.7,-119.1,128.8,235.6,12.7);c.clip();
      c.beginPath();c.rect(-65,-81,130,191);c.clip();
      c.translate(0,191*(1-receipt));
      c.fillStyle=pale;c.fillRect(-65,-81,130,192);
      if(receipt<1){c.fillStyle='#cec9b6';c.fillRect(-65,-81,130,1);}
      confirmation(c,content,receipt);c.restore();
    }
    box(c,-16.5,111.7,33,1.8,.9,'#a6a595');
    grippingFingers(c);
    const reach=ease(.22,.353,t)*(1-ease(.412,.555,t));
    if(reach>0)tappingHand(c,14+(1-reach)*(w/scale*.57+42),97.5+(1-reach)*27,contact);
    c.restore();
  };
})();
