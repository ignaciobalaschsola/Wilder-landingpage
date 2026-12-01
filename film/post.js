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
  // The flap pivots on the long top seam. Its wax stays on the outer face as the
  // paper rolls through edge-on and exposes the printed lining on the other side.
  function flap(c,open,inside){
    const hinge=-79, angle=open*2.88, depth=Math.cos(angle), lift=Math.sin(angle);
    const tip=hinge+108*depth, curl=lift*6, cx=-3*lift;
    if((depth<0)!==inside)return;
    const profile=(xOffset,yOffset)=>{
      c.beginPath();c.moveTo(-178+xOffset,hinge+yOffset);
      c.bezierCurveTo(-141+xOffset,hinge+26*depth-curl*.25+yOffset,-22+xOffset,tip-6*depth+yOffset,cx-7+xOffset,tip-1.6*depth+yOffset);
      c.quadraticCurveTo(cx+xOffset,tip+2*depth+yOffset,cx+8+xOffset,tip-2*depth+yOffset);
      c.bezierCurveTo(48+xOffset,tip-23*depth-curl*.2+yOffset,128+xOffset,hinge+34*depth+yOffset,177+xOffset,hinge+yOffset);
      c.closePath();
    };
    c.save();
    if(!inside){
      profile(1+lift*1.5,2+lift*7);c.fillStyle='rgba(92,65,41,'+(.18-.06*lift)+')';c.fill();
    }
    const g=c.createLinearGradient(0,hinge,0,tip+(depth<0?-1:1));
    g.addColorStop(0,inside?'#c5b899':'#e5d0ae');g.addColorStop(.24,inside?'#e7d8b8':'#f6e5c7');g.addColorStop(1,inside?'#f1e2c4':'#e5cdab');
    profile(0,0);c.fillStyle=g;c.fill();c.strokeStyle=inside?'#ab9674':'#b59a74';c.lineWidth=1;c.stroke();
    if(inside){
      c.save();profile(0,0);c.clip();c.translate(0,hinge);c.transform(1,0,0,depth,0,0);
      polygon(c,[[-167,3],[cx,100],[166,3]],'#aebda5');
      for(let x=-210;x<200;x+=17)line(c,x,3,x+75,107,'#cad2ba',1.8);
      c.restore();
    }else if(depth>.015){
      c.translate(cx,tip-depth*7);c.transform(1,0,-lift*.12,depth,0,0);wax(c,0,0,12.5);
    }
    c.restore();
    line(c,-176,hinge,176,hinge,inside?'#9b8768':'#d7c09d',1.25);
  }
  function back(c,open){
    polygon(c,body.map(([x,y])=>[x+1.5,y+3]),'#a58b69');
    polygon(c,body,kraft,'#aa916d');
    const lining=c.createLinearGradient(0,-80,0,20);
    lining.addColorStop(0,'#c7af86');lining.addColorStop(.22,'#ac906b');lining.addColorStop(1,'#917554');
    polygon(c,[[-177,-78],[177,-78],[160,-41],[0,32],[-137,-28]],lining);
    flap(c,open,true);
  }
  // The sewn seam is at -79 and the bottom fold at +82. A 132-unit sheet has
  // room to spare at both ends when its upper edge rests at -65.
  const seatedTop=-65, liftedTop=-240;
  function paintSheet(c,x,y,angle,paint){
    c.save();
    // Only aligned paper travels in the pocket. A sheet fully outside can pass
    // either side of the envelope. Hands are drawn separately in front of it.
    if(y>liftedTop){
      c.beginPath();c.rect(-168,liftedTop-12,336,70-(liftedTop-12));c.clip();
    }
    c.translate(x,y);c.rotate(angle);paint();c.restore();
  }
  function pocket(c,open){
    // Separate folds in front of the sheet occlude it as it moves through the opening.
    const paper=c.createLinearGradient(-165,-63,155,100);
    paper.addColorStop(0,'#f1daba');paper.addColorStop(.55,'#e7cda6');paper.addColorStop(1,'#d7b992');
    polygon(c,[[-180,-78],[0,17],[178,-78],[179,81],[-178,81]],paper,'#ad9270');
    polygon(c,[[-179,-78],[0,15],[-177,80]],'#e7cda6');
    polygon(c,[[178,-77],[179,81],[0,15]],'#dcc09a');
    polygon(c,[[-177,81],[-19,-8],[-8,-13],[5,-14],[17,-9],[178,81]],paper,'#bca17e');
    line(c,-174,79,-19,-7,'#fceaca',1.45);line(c,16,-7,176,79,'#f9e4c0',1.1);
    grain(c,-166,25,330,48);
    flap(c,open,false);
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
  // A travelling sheet bows across its free top edge. The ink and the crease stay
  // registered on the same stock while the lower portion is held by the envelope.
  function stock(c,half,height,bend){
    const path=(dx,dy)=>{
      c.beginPath();c.moveTo(-half+dx,dy+bend*.28);
      c.bezierCurveTo(-half*.42+dx,dy-bend,half*.48+dx,dy+bend*.8,half+dx,dy-bend*.22);
      c.lineTo(half+dx,height+dy);c.quadraticCurveTo(dx,height+dy+bend*.24,-half+dx,height+dy);c.closePath();
    };
    path(1.4,2+Math.abs(bend)*.32);c.fillStyle='#755f4042';c.fill();
    const paper=c.createLinearGradient(0,0,0,height);
    paper.addColorStop(0,'#fff9e6');paper.addColorStop(.24,cream);paper.addColorStop(1,'#f1e3c2');
    path(0,0);c.fillStyle=paper;c.fill();c.lineWidth=.85;c.strokeStyle='#c8b997';c.stroke();
  }
  function letter(c,content,date,count,bend=0){
    stock(c,149,132,bend);
    polygon(c,[[128,1],[148,-bend*.22],[148,19+Math.abs(bend)*.16]],'#e5d9bb');
    line(c,128,1,148,19+Math.abs(bend)*.16,'#c6b695',.75);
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
  function offerCard(c,title,coast,selected,bend=0){
    stock(c,93,132,bend);
    c.fillStyle=coast?'#dce5d5':'#e5d8b1';c.fillRect(-90,3,180,24);
    label(c,'SEALED OFFER',-81,15,10,forest,710);
    if(selected){
      c.save();c.globalAlpha*=selected;c.fillStyle='#d2decd';c.fillRect(-89,4,176,21);
      label(c,'GROUP CHOICE',-81,15,10,forest,710);c.restore();
    }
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
  window.paintWilderTicket=(c,name,date,offer,price)=>printedTicket(c,name,date,offer,fareText(price));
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
  function deskShadow(c,height){
    c.save();c.translate(2+height*4,78+height*4);c.scale(184+height*13,12+height*7);
    const shade=c.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'rgba(75,53,35,'+(.21-height*.07)+')');
    shade.addColorStop(.65,'rgba(75,53,35,.11)');shade.addColorStop(1,'rgba(75,53,35,0)');
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  }
  function paperGrip(c,x,y,angle,edge,reach,travel,pose,layer){
    if(reach<=0)return;
    const side=Math.sign(edge);
    c.save();c.translate(x,y);c.rotate(angle);c.scale(side,1);
    window.paintWilderHand(c,pose,Math.abs(edge)+travel*(1-reach),8+(1-reach)*34,.53,reach,layer);
    c.restore();
  }
  function invitation(c,t,kind,data){
    const agency=kind==='brief', invite=kind==='invite';
    const turn=invite?ease(0,.22,t):1;
    const airborne=Math.sin(Math.PI*turn);
    deskShadow(c,airborne);
    if(turn<1){
      // Turn the envelope over its long edge. Its full fore-edge and desk shadow
      // remain visible at the instant the address rolls away from the viewer.
      const depth=Math.cos(Math.PI*turn);
      c.save();c.translate(5*airborne,-18*airborne);
      c.transform(1,-.027*airborne,-.13*airborne,Math.max(.012,Math.abs(depth)),0,0);
      if(depth>0)address(c,data.to,data.date);else{back(c,0);pocket(c,0);}
      c.restore();
      return;
    }
    const open=ease(invite?.22:.01,invite?.38:.16,t)*(1-ease(.91,.995,t));
    const outStart=invite?.38:.16, outEnd=agency?.38:invite?.58:.43;
    const out=ease(outStart,outEnd,t), returning=ease(.73,.90,t);
    const pass=invite&&data.decision==='pass';
    const leave=agency?ease(.46,.69,t):pass?returning:0;
    const lift=out*(agency||pass?1:1-returning);
    const move=Math.sin(Math.PI*lift), slipping=Math.sin(Math.PI*leave);
    const transform=c.getTransform(), unit=Math.hypot(transform.a,transform.b);
    const leftOfDesk=-transform.e/unit-200, rightOfDesk=(c.canvas.width-transform.e)/unit+200;

    // Draw the letter straight out. Its lower edge clears the top seam before
    // a recipient turns it, carries it away, or aligns it again to put it back.
    const tip=ease(outEnd,outEnd+.06,t)*(agency||pass?1:1-ease(.66,.728,t));
    const sheetX=(agency?leftOfDesk:rightOfDesk)*leave;
    const sheetY=mix(seatedTop,liftedTop,lift)-5*move-8*slipping;
    const sheetAngle=-.026*tip-(agency?1:-1)*.075*slipping;
    const reach=ease(outStart-.10,outStart,t)*(agency||pass?1:1-ease(.80,.92,t));
    let quoteGrip;
    c.save();c.translate(0,10*open);back(c,open);
    if(leave<1){
      paintSheet(c,sheetX,sheetY,sheetAngle,()=>{
        letter(c,kind,data.date,data.names.length,5*move-4*slipping);
      });
    }
    if(agency && t>.47){
      // The agency brings both quotes across ABOVE the open flap. Once stacked
      // square to its opening, the pair descends together.
      const align=ease(.69,.755,t), insert=ease(.755,.90,t);
      for(const i of [1,0]){
        const side=i?1:-1, arrive=ease(.47+i*.023,.66+i*.022,t);
        const x=mix(mix(rightOfDesk,side*27,arrive),side*3,align);
        const y=mix(liftedTop-i*6,seatedTop-i*1.5,insert)-5*Math.sin(Math.PI*arrive);
        const angle=(side*.048+.065*(1-arrive))*(1-align);
        const bend=4*(Math.sin(Math.PI*arrive)+Math.sin(Math.PI*insert));
        paintSheet(c,x,y,angle,()=>offerCard(c,i?'Cabins & trails':'Fjord & coast',!i,0,bend));
        if(i===0)quoteGrip=[x,y,angle];
      }
    }
    pocket(c,open);
    paperGrip(c,sheetX,sheetY,sheetAngle,agency?-146:146,reach,agency?-leftOfDesk:rightOfDesk,agency?'share':'ticket');
    if(quoteGrip)paperGrip(c,...quoteGrip,90,1-ease(.81,.914,t),rightOfDesk,'ticket');
    c.restore();
  }
  function ballot(c,t,data){
    // Drawing, fanning, stacking and lowering happen in that order. At the end
    // of the shot (.87), both offers are seated for the move along the table.
    const open=ease(.005,.135,t)*(1-ease(.803,.87,t));
    const rise=ease(.135,.275,t), returnToPocket=ease(.69,.803,t);
    const lift=rise*(1-returnToPocket);
    const fan=ease(.275,.375,t)*(1-ease(.585,.69,t));
    const winner=data.trails?1:0, marked=ease(.462,.538,t);
    const reach=ease(.047,.135,t)*(1-ease(.768,.845,t));
    const transform=c.getTransform(), travel=c.canvas.width/Math.hypot(transform.a,transform.b);
    deskShadow(c,0);
    c.save();c.translate(0,10*open);back(c,open);
    for(const i of [1-winner,winner]){
      const chosen=i===winner,side=i?1:-1;
      const x=side*mix(3,102,fan);
      const y=mix(seatedTop-i*1.5,liftedTop-i*4,lift)-(chosen?5*marked*fan:0);
      const angle=side*.055*fan;
      const bend=side*4*(Math.sin(Math.PI*lift)+.6*Math.sin(Math.PI*fan));
      // Each friend pinches an outer edge. The palm sits behind the stock and the
      // thumb stays on top until the pocket supports the stack on its way down.
      const edge=side*91, hand=i?'ticket':'share';
      paperGrip(c,x,y,angle,edge,reach,travel,hand,'back');
      paintSheet(c,x,y,angle,()=>offerCard(c,i?'Cabins & trails':'Fjord & coast',!i,chosen?marked:0,bend));
      paperGrip(c,x,y,angle,edge,reach,travel,hand,'front');
    }
    pocket(c,open);c.restore();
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
    c.save();c.rotate(state.angle??(kind==='carry'?.025:-.035));
    if(kind==='address'){
      const arrives=ease(0,.48,t);c.translate(0,mix(24,0,arrives));c.rotate(-.055*(1-arrives));
      const size=mix(.81,1,arrives);c.scale(size,size);address(c,data.to,data.date);
    }else if(kind==='carry'||kind==='handoff'){
      if(kind==='carry')c.scale(.346,.346);
      back(c,0);pocket(c,0);
      if(state.grip>0){
        const away=1-state.grip;
        window.paintWilderHand(c,'ticket',177+away*460,22+away*96,.83,state.grip);
      }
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
