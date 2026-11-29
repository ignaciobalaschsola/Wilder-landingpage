/* The mail that passes between friends and the travel bureau. All poses are scroll positions. */
(() => {
  'use strict';
  const ink='#321b22', forest='#416450', moss='#7c9981', cream='#fff5dc';
  const blush='#e55b7b', kraft='#d2b487', crease='#a98b65';
  const tau=Math.PI*2;
  const mix=(a,b,p)=>a+(b-a)*p;
  function ease(a,b,t){const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u);}
  function polygon(c,points,fill,edge){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=1;c.strokeStyle=edge;c.stroke();}
  }
  function line(c,x1,y1,x2,y2,color,width=1){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function circle(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function rule(c,x,y,w,color){
    c.save();c.setLineDash([2,3]);line(c,x,y,x+w,y,color,1);c.restore();
  }
  function label(c,str,x,y,size,color=ink,weight=550,width){
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    c.fillStyle=color;c.textBaseline='middle';c.textAlign='left';
    if(width)c.fillText(String(str),x,y,width);else c.fillText(String(str),x,y);
  }
  function grain(c,x,y,w,h){
    c.fillStyle='#634f352b';
    for(let i=0;i<65;i++){
      const u=((i*73+i*i*11)%401)/401,v=((i*189+19)%397)/397;
      c.fillRect(x+w*u,y+h*v,i%7===0?1.3:.65,.6);
    }
  }
  function stamp(c,x,y,w,h,coast=false){
    c.save();c.translate(x,y);c.rotate(.025);
    const rim=[];
    const teeth=(ax,ay,bx,by,count,nx,ny)=>{
      for(let i=0;i<count;i++){
        rim.push([mix(ax,bx,i/count),mix(ay,by,i/count)],
          [mix(ax,bx,(i+.3)/count),mix(ay,by,(i+.3)/count)],
          [mix(ax,bx,(i+.5)/count)+nx,mix(ay,by,(i+.5)/count)+ny],
          [mix(ax,bx,(i+.7)/count),mix(ay,by,(i+.7)/count)]);
      }
    };
    teeth(0,0,w,0,8,0,1.8);teeth(w,0,w,h,7,-1.8,0);teeth(w,h,0,h,8,0,-1.8);teeth(0,h,0,0,7,1.8,0);
    polygon(c,rim,'#fff7db','#ad976e');
    c.translate(4,4);const sw=w-8,sh=h-8;
    c.fillStyle=coast?'#b6caba':'#e7d0a7';c.fillRect(0,0,sw,sh);
    circle(c,sw*.72,sh*.27,sh*.115,blush);
    polygon(c,[[0,sh*.72],[sw*.20,sh*.32],[sw*.34,sh*.54],[sw*.51,sh*.16],[sw*.8,sh*.78],[sw,sh*.51],[sw,sh],[0,sh]],'#6e8b76');
    polygon(c,[[sw*.51,sh*.16],[sw*.47,sh*.85],[sw*.8,sh*.78]],forest);
    polygon(c,[[0,sh*.76],[sw*.4,sh*.67],[sw,sh*.76],[sw,sh],[0,sh]],coast?'#89bba6':'#b7be9d');
    line(c,4,sh*.88,sw*.54,sh*.85,'#f8e5b7',1.3);
    c.restore();
  }
  function postmark(c,x,y,s=1){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.16);
    c.strokeStyle='#456b5ab3';c.lineWidth=1.2;
    for(const r of [13,10]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
    polygon(c,[[-6,2],[6,-4],[-1,5],[-2,1]],'#4c7563');
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(10,-5+i*4);c.bezierCurveTo(19,-11+i*4,26,2+i*4,38,-5+i*4);c.stroke();
    }
    c.restore();
  }
  function wax(c,x,y,r){
    const pts=[];
    for(let i=0;i<32;i++){
      const a=i*tau/32,rr=r*(.96+.032*Math.sin(5*a)+.026*Math.cos(7*a));
      pts.push([x+rr*Math.cos(a),y+rr*Math.sin(a)]);
    }
    polygon(c,pts,'#aa4861','#8f4458');
    circle(c,x-.35,y-1,r*.83,blush);
    c.strokeStyle='#bc4864';c.lineWidth=1;c.beginPath();c.arc(x-.35,y-1,r*.66,0,tau);c.stroke();
    polygon(c,[[x-r*.50,y],[x+r*.49,y-r*.32],[x+r*.01,y+r*.45],[x-r*.055,y+r*.05]],'#ffd2be');
  }
  const body=[[-180,-80],[177,-80],[180,-76],[179,82],[-177,82],[-180,78]];
  function back(c,open){
    polygon(c,body.map(([x,y])=>[x+1.5,y+3]),'#a58b69');
    polygon(c,body,kraft,'#aa916d');
    polygon(c,[[-177,-78],[177,-78],[160,-41],[0,32],[-137,-28]],'#a68b69');
    if(open>.5){
      const tip=-79+108*Math.cos(Math.PI*open);
      polygon(c,[[-179,-79],[-3,tip],[2,tip],[178,-79]],'#e8d9b6','#b19774');
      // The lining is printed on the inside of the hinge.
      polygon(c,[[-166,-81],[0,tip+6],[163,-81]],'#a4b8a0');
      c.save();c.beginPath();c.moveTo(-166,-81);c.lineTo(0,tip+6);c.lineTo(163,-81);c.closePath();c.clip();
      for(let i=-200;i<202;i+=16)line(c,i,-83,i+75,-184,'#c8d2b7',2);
      c.restore();
      line(c,-177,-79,177,-79,'#927b5c',1.5);
    }
  }
  // Paper slipping into the pocket disappears behind its bottom seam.
  function clipToPocket(c){
    c.beginPath();c.rect(-700,-500,1400,579);c.clip();
  }
  function pocket(c,open){
    // The notch allows the card to visibly travel into the paper pocket.
    polygon(c,[[-180,-78],[0,17],[178,-78],[179,81],[-178,81]],'#e6cca4','#ad9270');
    polygon(c,[[-179,-78],[0,15],[-177,80]],'#e7cfa9');
    polygon(c,[[178,-77],[179,81],[0,15]],'#d9bb94');
    polygon(c,[[-177,81],[-19,-8],[-8,-13],[5,-14],[17,-9],[178,81]],'#f1dab3','#bca17e');
    line(c,-174,79,-19,-7,'#fceaca',1.5);line(c,16,-7,176,79,'#f9e4c0',1.2);
    grain(c,-166,25,330,48);
    if(open<.5){
      const tip=-79+108*Math.cos(Math.PI*open);
      polygon(c,[[-179,-80],[178,-80],[9,tip-4],[1,tip],[-7,tip-3]],'#d4b58d');
      polygon(c,[[-179,-81],[178,-81],[9,tip-7],[1,tip-3],[-7,tip-6]],'#eddbbb','#b29a77');
      if(open<.28){
        c.save();c.globalAlpha*=1-ease(.05,.28,open);wax(c,1,tip-6,12.5);c.restore();
      }
    }
  }
  function address(c,recipients,date){
    polygon(c,body.map(([x,y])=>[x+1.5,y+3]),'#ab906f');
    polygon(c,body,'#f3e2be','#b7a17d');
    c.save();c.beginPath();c.rect(-175,-77,349,154);c.clip();
    for(let i=-198,n=0;i<198;i+=14,n++){
      const color=n%2?'#708f7a':'#d9777f';
      polygon(c,[[i,-76],[i+6,-76],[i+2,-71],[i-4,-71]],color);
      polygon(c,[[i,71],[i+6,71],[i+2,76],[i-4,76]],color);
    }
    c.restore();grain(c,-165,-60,330,125);
    label(c,'Wilder',-154,-49,15,forest,730);
    stamp(c,109,-61,47,49);postmark(c,99,-31,.85);
    label(c,'TO',-150,-9,10,'#75614a',700);
    label(c,recipients,-150,15,32,ink,620,280);
    line(c,-151,36,106,36,'#b7a68a',1);
    label(c,date,-150,53,15,forest,580);
  }
  function letter(c,content,date,count){
    c.fillStyle='#c3ab82';c.fillRect(-149,3,298,132);
    c.fillStyle=cream;c.fillRect(-150,0,298,132);
    polygon(c,[[129,0],[148,0],[148,19]],'#e4d6b7');line(c,129,0,148,19,'#c6b695',.75);
    label(c,'Wilder',-130,17,13,forest,730);line(c,-129,30,128,30,'#c8b998');
    if(content==='brief'||content==='write'){
      label(c,'Group trip brief',-130,56,26,ink,650);
      label(c,count+' travellers  ·  '+date,-130,86,17,forest,610,247);
      label(c,'Coast & trails  ·  Up to €400 each',-130,108,14,'#645846',500,247);
    }else{
      label(c,'Away together?',-130,58,30,ink,650);
      label(c,date,-130,87,21,forest,650,230);
      label(c,'Up to €400 each  ·  Are you in?',-130,110,15,'#625543',500);
    }
    rule(c,-137,121,268,'#d8c8a9');
  }
  function illustration(c,x,y,w,h,coast){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
    c.fillStyle=coast?'#dbe1cd':'#e6d7ae';c.fillRect(0,0,w,h);
    circle(c,w*.76,h*.28,h*.14,blush);
    polygon(c,[[0,h],[0,h*.57],[w*.17,h*.35],[w*.28,h*.55],[w*.52,h*.08],[w*.59,h*.27],[w*.7,h*.44],[w*.8,h*.27],[w,h*.72],[w,h]],'#819d86');
    polygon(c,[[w*.52,h*.08],[w*.47,h*.91],[w*.7,h*.77]],'#50755e');
    if(coast){
      polygon(c,[[0,h*.73],[w,h*.59],[w,h],[0,h]],'#8eb7a3');
      polygon(c,[[w*.29,h],[w*.46,h*.77],[w*.94,h*.68],[w,h*.65],[w,h]],'#e9d4a9');
    }else{
      polygon(c,[[0,h*.7],[w*.27,h*.51],[w*.62,h*.83],[w*.89,h*.66],[w,h*.74],[w,h],[0,h]],'#617e65');
      polygon(c,[[w*.22,h],[w*.47,h*.78],[w*.41,h*.71],[w*.55,h*.64],[w*.43,h*.72],[w*.5,h*.78],[w*.33,h]],'#e8d5ad');
    }
    c.restore();
  }
  function offerCard(c,title,coast,selected){
    c.fillStyle='#b4a182';c.fillRect(-93,2,186,133);
    c.fillStyle=cream;c.fillRect(-93,0,186,132);
    c.fillStyle=coast?'#dce5d5':'#e5d8b1';c.fillRect(-90,3,180,24);
    label(c,selected?'GROUP CHOICE':'SEALED OFFER',-81,15,10,forest,710);
    illustration(c,-82,36,164,43,coast);
    label(c,title,-82,97,20,ink,625,164);
    label(c,'Lofoten  ·  '+(coast?'€350':'€390')+' each',-82,117,13,forest,610,140);
    postmark(c,63,114,.44);
  }
  function printedTicket(c,name,date,offer,price){
    c.fillStyle='#b19e7c';c.fillRect(-126,2,254,85);
    c.fillStyle=cream;c.fillRect(-127,0,254,85);
    c.fillStyle='#bbd2b9';c.fillRect(68,0,59,85);
    c.fillStyle='#567b65';c.fillRect(-127,0,195,5);
    label(c,name,-115,20,15,ink,650,105);label(c,'Wilder',10,19,12,forest,720,49);
    label(c,'Lofoten',-115,47,25,ink,670);label(c,offer,-115,70,13,forest,580,173);
    c.save();c.setLineDash([2.5,2.8]);line(c,68,0,68,85,'#9e9677');c.restore();
    const days=date.replace(/\s+.*$/,'');
    label(c,days,74,22,16,forest,710,48);label(c,date.replace(/^\S+\s*/,''),74,39,12,forest,600,47);
    label(c,price,74,56,12,ink,620,48);
    for(let i=0,x=75;i<15;i++,x+=3)line(c,x,65,x,77,forest,i%3===0?1.7:.8);
  }
  function bankNote(c,name,price,index){
    const variants=[['#d6dfb8','#628475'],['#bed5c0','#558678'],['#e2d4ac','#877b55']];
    const [face,print]=variants[index%variants.length];
    c.fillStyle='#ad9d7d';c.fillRect(-88,1,178,66);
    c.fillStyle=face;c.fillRect(-89,0,178,65);
    c.strokeStyle=print;c.strokeRect(-85,4,170,57);c.strokeRect(-82,7,164,51);
    // Engraved rosette on each illustrative contribution slip.
    c.save();c.translate(54,32);c.strokeStyle=print;c.lineWidth=.7;
    for(let k=0;k<10;k++){c.rotate(Math.PI/10);c.beginPath();c.ellipse(0,0,20,8,0,0,tau);c.stroke();}
    circle(c,0,0,9,face);
    polygon(c,[[-6,1],[6,-4],[-1,5],[-1,1]],print);c.restore();
    label(c,price,-73,24,22,forest,680,98);label(c,name==='You'?'Your share':name+'’s share',-73,45,12,forest,580,103);
  }
  function fareText(input){
    return typeof input==='number'?'€'+input.toLocaleString('en-GB'):String(input||'');
  }
  function guestNames(list){
    const guests=(Array.isArray(list)?list:['You','Ana','Leo']).filter(Boolean).map(String);
    return ['You',...guests.filter((v,i)=>v.toLowerCase()!=='you'&&guests.indexOf(v)===i)];
  }
  function invitation(c,t,kind,data){
    const brief=kind==='brief'||kind==='write';
    const flip=brief?0:ease(0,.16,t);
    const open=ease(brief?0:.14,.34,t)*(1-ease(.84,1,t));
    const atAgency=kind==='brief';
    const out=atAgency?ease(.04,.25,t):ease(.23,.47,t);
    const returning=atAgency?ease(.78,.97,t):ease(.72,.935,t);
    const pass=!brief&&data.decision==='pass';
    if(!brief&&flip<.5){
      c.save();c.scale(1-2*flip,1);address(c,data.to,data.date);c.restore();return;
    }
    c.save();
    if(!brief&&flip<1)c.scale(Math.max(.005,2*flip-1),1);
    c.translate(0,41*open);back(c,open);
    c.save();
    clipToPocket(c);
    const rise=out*(pass?1:1-returning);
    c.translate(pass?-245*returning:0,mix(-26,-203,rise)-(pass?18*returning:0));
    c.rotate(-.022*rise+(pass?-.32*returning:0));
    c.globalAlpha*=1-(pass?returning:0);
    if(rise>.002){
      const turn=atAgency?ease(.40,.63,t):0;
      c.scale(Math.max(.012,Math.abs(Math.cos(Math.PI*turn))),1);
      if(turn<.5)letter(c,kind,data.date,data.names.length);
      else{
        c.scale(1.45,1);
        offerCard(c,'Fjord & coast',true,false);
      }
    }
    c.restore();pocket(c,open);c.restore();
  }
  function ballot(c,t,data){
    const open=ease(0,.16,t)*(1-ease(.94,1,t));
    const reveal=ease(.08,.32,t);
    const decision=ease(.60,.77,t);
    const closing=ease(.90,.985,t);
    c.save();c.translate(0,41*open);back(c,open);
    c.save();clipToPocket(c);
    const best=data.trails?1:0;
    // Both offers are readable side by side before the group's pick rises above the pocket.
    for(const i of [1-best,best]){
      const chosen=i===best,side=i?1:-1;
      const lift=reveal*(1-closing)*(chosen?1:1-decision);
      if(lift<.001)continue;
      c.save();
      const offset=side*mix(18,101,reveal)*(chosen?1-decision:1);
      c.translate(offset,mix(-20,i?-185:-194,lift)-8*decision*Number(chosen));
      c.rotate(side*.074*lift*(1-decision));
      if(chosen)c.scale(1+.16*decision,1+.06*decision);
      offerCard(c,i?'Cabins & trails':'Fjord & coast',!i,chosen&&decision>.58);
      c.restore();
    }
    c.restore();pocket(c,open);c.restore();
  }
  function payments(c,t,data){
    const open=ease(0,.2,t)*(1-ease(.83,.99,t));
    c.save();c.translate(0,38*open);back(c,open);
    const count=data.names.length;
    for(let i=0;i<count;i++){
      const segment=(.86-.13)/count,start=.13+i*segment;
      const insert=ease(start+segment*.27,start+segment,t);
      const appears=ease(.045+i*.018,.19+i*.018,t);
      if(appears<=0||insert>=1)continue;
      const side=(i-(count-1)/2);
      c.save();c.globalAlpha*=appears;
      c.translate(mix(side*73,0,insert),mix(-151-Math.abs(side)*12+8*i,-11,insert));
      c.rotate(side*.098*(1-insert));bankNote(c,data.names[i],data.price,i);
      if(i===count-1 && t>start-.17){
        const reach=ease(start-.17,start-.017,t)*(1-ease(start+segment*.58,start+segment*.91,t));
        if(reach>.03)window.paintWilderHand(c,'share',78+(1-reach)*560,30+(1-reach)*110,.83,reach);
      }
      c.restore();
    }
    pocket(c,open);c.restore();
  }
  function tickets(c,t,kind,data){
    const dispatch=kind==='dispatch', open=dispatch?ease(0,.18,t)*(1-ease(.8,.98,t)):ease(.01,.23,t);
    const lift=dispatch?0:ease(.6,.92,t);
    c.save();c.translate(0,40*open+33*lift);back(c,open);
    const n=data.names.length;
    for(let i=0;i<n;i++){
      const slot=n===1?.5:i/(n-1),side=slot-.5;
      const start=dispatch?.21+slot*.33:.15+slot*.12;
      const slide=ease(start,dispatch?start+.25:start+.30,t);
      const out=dispatch?1-slide:slide;
      if(out<=.002)continue;
      const peel=dispatch?ease(0,.13,t):1;
      c.save();c.globalAlpha*=peel;
      c.translate(side*42*out,mix(-25,-207+slot*61,out)-53*lift);
      c.rotate(-side*.07*out);printedTicket(c,dispatch?'Traveller '+(i+1):data.names[i],data.date,data.offer,data.price);
      if(!dispatch && i===n-1){
        const reach=ease(.385,.595,t)*(1-ease(.86,.998,t));
        if(reach>.03)window.paintWilderHand(c,'ticket',122+(1-reach)*565,54+(1-reach)*103,.90,reach);
      }
      c.restore();
    }
    pocket(c,open);c.restore();
  }
  window.drawWilderPost=function drawWilderPost(canvas,state={}){
    const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
    const density=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2400000/(width*height)));
    const pw=Math.max(1,Math.floor(width*density)),ph=Math.max(1,Math.floor(height*density));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const scale=Number.isFinite(state.scale)?state.scale:Math.min(width/490,height/340);
    const x=Number.isFinite(state.x)?state.x:width/2,y=Number.isFinite(state.y)?state.y:height/2;
    c.setTransform(pw/width*scale,0,0,ph/height*scale,x*pw/width,y*ph/height);
    c.lineJoin='round';c.lineCap='round';
    const t=Math.max(0,Math.min(1,state.t||0)),kind=state.kind;
    const names=guestNames(state.names);
    const offer=String(typeof state.offer==='string'?state.offer:state.offer?.title||'Fjord & coast');
    const data={names,to:names.slice(1).join(' + ')||'Your friends',date:String(state.date||''),offer,
      price:fareText(state.price??state.offer?.price),trails:/trail|cabin/i.test(offer),decision:state.decision};
    c.save();c.rotate(kind==='carry'?.025:-.035);
    if(kind==='address'){
      const arrives=ease(0,.48,t);c.translate(0,mix(24,0,arrives));c.rotate(-.055*(1-arrives));
      const size=mix(.81,1,arrives);c.scale(size,size);address(c,data.to,data.date);
    }else if(kind==='carry'||kind==='handoff'){
      if(kind==='carry')c.scale(.346,.346);
      back(c,0);pocket(c,0);
    }else if(kind==='invite'||kind==='brief'||kind==='write')invitation(c,t,kind,data);
    else if(kind==='ballot')ballot(c,t,data);
    else if(kind==='shares')payments(c,t,data);
    else if(kind==='pack'){
      for(let i=0;i<names.length;i++){
        c.save();
        const offset=i-(names.length-1)/2;
        c.translate(offset*31,-107+i*24);c.rotate(offset*.07);
        printedTicket(c,names[i],data.date,data.offer,data.price);c.restore();
      }
    }
    else if(kind==='dispatch'||kind==='tickets')tickets(c,t,kind,data);
    c.restore();
  };
})();
