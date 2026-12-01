/* Each shot shares the same desk and flight coordinates, so the letter can
   lift, travel with the plane, land, and open again in either scroll direction. */
(() => {
  const clamp = v => Math.min(1,Math.max(0,v));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = (a,b,v) => {const n=clamp((v-a)/(b-a));return n*n*(3-2*n);};
  const frame = (scale,ax,ay,x,y,world=false) => ({scale,x:x-ax*scale,y:y-ay*scale,openWorld:world});
  window.createWilderDirector = function(stage) {
    const layers=Object.fromEntries(Array.from(stage.querySelectorAll('canvas[data-layer]'),c=>[c.dataset.layer,c]));
    let cache=new Map();
    let previous=new Set();
    function draw(shot,t,state){
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      const visible=new Set();
      const tall=w/h<.85, short=h<560&&w/h>1.45;
      const deskX=w*(tall?.5:.65),deskY=h*(tall?.70:short?.66:.70);
      const deskS=Math.min(w*(tall?.96:.67)/492,h*(tall?.44:short?.66:.56)/310,2.65);
      const planeS=Math.min(w*(tall?.77:.51)/268,h*.40/130,3.0);
      const calS=short?Math.min(w*.54/660,h*.66/417):Math.min(w*.94/690,h*.49/417,1.92);
      const shotId=shot.id;
      function paint(name,alpha,renderer,args,zoom=1){
        if(alpha<=.001)return;
        const c=layers[name];visible.add(name);
        c.style.opacity=String(Math.min(1,alpha));c.style.visibility='visible';
        c.style.transform=zoom===1?'none':'scale('+zoom+')';
        const key=JSON.stringify([w,h,devicePixelRatio,args]);
        if(cache.get(name)===key)return;
        renderer(c,...args);cache.set(name,key);
      }
      function room(place,alpha,drift=0,zoom=1,phase=0,pan=0){
        paint(place,alpha,window.drawWilderRoom,[{place,t:.6,drift,phase,light:0,pan}],zoom);
      }
      function post(kind,progress,x=deskX,y=deskY,scale=deskS,alpha=1,motion){
        const info={kind,t:progress,x,y,scale,date:state.date,names:['You',...state.names],offer:state.offer,price:state.price,decision:state.decision,...motion};
        paint('post',alpha,window.drawWilderPost,[info]);
      }
      function plane(x,y,scale,bank,progress,banner=false,alpha=1){
        paint('plane',alpha,window.drawWilderFlight,[progress,state.date,{centerX:x,centerY:y,scale,bank,banner}]);
      }
      // Follow the same sealed envelope from one desk to the other. The sling eyelets are
      // expressed on the envelope, so the load stays attached as the camera pulls back.
      function mailFlight(t,outbound){
        const sender=outbound?'flat':'agency', recipient=outbound?'agency':'flat';
        const direction=outbound?1:-1;
        const lift=ease(.10,.36,t), landing=ease(.62,.90,t);
        const air=lift*(1-landing), travel=ease(.15,.83,t);
        room('sky',1,outbound?travel:1-travel);
        room(sender,1-lift,0,1+.07*lift);
        room(recipient,landing,0,1+.07*(1-landing));

        const glider=planeS*(tall?.72:.78);
        const parcel=mix(deskS,glider*.42,air);
        const angle=-.035+direction*air*(.054*Math.sin(2*Math.PI*travel)-.045);
        const x=deskX+direction*air*w*.23*(travel-.5);
        // A short second touch after the envelope meets the receiving desk.
        const settle=Math.sin(Math.PI*ease(.88,.97,t))*(1-landing*.55);
        const y=mix(deskY,h*(tall?.64:.56),air)-air*h*.032*Math.sin(Math.PI*travel)-h*.011*settle;
        const grip=ease(0,.085,t)*(1-ease(.15,.29,t))+ease(.72,.86,t)*(1-ease(.91,1,t));
        post('handoff',.5,x,y,parcel,1,{angle,grip});

        if(air>0){
          const cos=Math.cos(angle), sin=Math.sin(angle);
          const pins=[-97,97].map(u=>[x+parcel*(u*cos+72*sin),y+parcel*(u*sin-72*cos)]);
          const bank=-.045+.08*Math.sin(2*Math.PI*travel);
          const sling=ease(.17,.33,t)*(1-ease(.67,.84,t));
          const scale=glider*(.82+.18*air);
          // The keel leads as the plane picks up speed. On descent the envelope swings forward.
          const hookX=x+direction*scale*(2+17*Math.sin(2*Math.PI*travel));
          const hookY=y-72*parcel-scale*(24+13*air);
          const px=hookX-direction*scale*(-45*Math.cos(bank)-27*Math.sin(bank));
          const py=hookY-scale*(-45*Math.sin(bank)+27*Math.cos(bank));
          paint('plane',sling,window.drawWilderFlight,[t,'',{centerX:px,centerY:py,scale,bank,
            direction,banner:false,mail:{pins,slack:1-air}}]);
        }
      }
      function suitcase(progress,x=deskX,y=deskY,alpha=1){
        const scale=Math.min(w*(tall?.925:.70)/764,h*(short?.66:.57)/490,2.24);
        const itinerary={names:['You',...state.names],offer:state.offer,price:state.price};
        paint('case',alpha,window.drawWilderValise,[progress,state.date,frame(scale,tall?469:456,349,x,y+h*.01),itinerary]);
      }
      const tableRun=w*1.18;
      function packingTable(payment,packing,phoneExit){
        const pan=tableRun*ease(.045,.97,payment);
        room('flat',1,0,1,0,pan);
        // The winning offer and the closed case sit at opposite ends of the same table.
        // Neither prop changes scale or opacity when the camera moves between them.
        if(deskX-pan+deskS*230>0)post('ballot',.87,deskX-pan,deskY);
        suitcase(packing,deskX+tableRun-pan);
        if(phoneExit<1){
          const lower=ease(.76,1,payment);
          const x=w*(tall?.53:.69)-w*(tall?.085:.12)*lower;
          const y=h*(tall?.64:short?.66:.61)+h*.048*lower;
          const scale=Math.min(w*(tall?.53:.30)/142,h*(short?.53:tall?.45:.60)/244,2.4);
          paint('checkout',1,window.drawWilderCheckout,[{t:payment,exit:phoneExit,x,y,scale,
            names:['You',...state.names],price:state.price,offer:state.offer,organiser:state.organiser,date:state.date}]);
        }
      }
      const wall=frame(calS,380,214,w*(short?.707:.5),h*(short?.51:.635));
      function calendars(progress,alpha=1,leave=0){
        paint('calendar-wall',alpha,window.drawWilderRoom,[{place:'calendar-wall',wall,t:.5,drift:0}]);
        paint('calendars',alpha,window.drawWilderCalendars,[progress,state.week,leave,wall]);
      }
      function chat(progress,alpha=1,slide=0){
        const scale=Math.min(tall?w*.86/270:w*.42/270,h*(short?.66:tall?.52:.67)/370);
        paint('chat',alpha,window.drawWilderChat,[{t:progress,x:deskX-slide*w*.25,y:h*(tall?.646:short?.54:.575),scale,date:state.date,names:state.names}]);
      }
      function journeyView(id,unfold,pan,alpha=1){
        if(id==='mountains'||id==='beach'){
          const coast=id==='beach'?1:0;
          paint('panorama',alpha,window.drawWilderPanorama,[coast,pan]);
          const base=tall?Math.min(w/438,h*.53/330):Math.min(w/733,h*.87/332);
          const scale=base*(1+.08*pan);
          const x=w*((short?.70:.53)-.062*pan);
          const y=h*(tall?.77:short?.87:.85);
          if(id==='mountains'){
            paint('mountains',alpha,window.drawWilderPopUp,[unfold,frame(scale,tall?393:464,357,x,y,true)]);
          }else{
            paint('beach',alpha,window.drawWilderBeach,[unfold,frame(scale,tall?554:475,364,x,y,true)]);
          }
        }else{
          paint(id,alpha,window.drawWilderIsland,[{place:id,t:unfold,pan,count:state.count}]);
        }
      }
      if(shotId==='idea'){
        calendars(ease(.04,.74,t));
      }else if(shotId==='invitation'){
        const arrive=ease(0,.16,t);
        room('flat',1);calendars(1,1-arrive);
        const opening=state.names.length?clamp((t-.25)/.75):0;
        post('invite',opening,deskX,deskY+(1-arrive)*h*.06,deskS,arrive);
      }else if(shotId==='group-chat'){
        room('flat',1);
        const enter=ease(0,.15,t),send=ease(.76,.98,t);
        chat(clamp(t/.82),enter*(1-send),send*.27);
        if(t<.16)post('handoff',.5,deskX-enter*w*.12,deskY,deskS,1-enter);
        else post('handoff',.5,deskX+w*.08*(1-send),deskY,deskS,send);
      }else if(shotId==='bureau'||shotId==='offers'){
        const outbound=shotId==='bureau',flightEnd=outbound?.47:.44;
        if(t<flightEnd)mailFlight(t/flightEnd,outbound);
        else{
          room(outbound?'agency':'flat',1);
          const read=clamp((t-flightEnd)/(1-flightEnd));
          // The friends return both offers to the envelope before reaching for the phone.
          post(outbound?'brief':'ballot',outbound?read:read*.87);
        }
      }else if(shotId==='shares'){
        packingTable(t,0,0);
      }else if(shotId==='tickets'){
        packingTable(1,t,clamp(t/.21));
      }else if(shot.art==='departure'){
        const launch=ease(.035,.41,t),ridge=ease(.28,.97,t),clear=ease(.77,1,t);
        journeyView('mountains',ridge,.13,1);
        room('flat',1-launch,0,1+.53*launch,0,tableRun);
        suitcase(1,deskX-w*.22*launch,deskY+h*.22*launch,1-launch);

        const s=planeS*(tall?.67:.83);
        const x=mix(-s*164,w*(tall?.70:.69),launch)+clear*w*1.22;
        const y=mix(h*.71,h*(tall?.48:.45),launch)-clear*h*.18;
        plane(x,y,s,-.14*(1-launch)-.075*clear,t,true);
      }else if(['mountains','beach','harbour','trail','midnight'].includes(shotId)){
        const order=['mountains','beach','harbour','trail','midnight'];
        const index=order.indexOf(shotId),enter=ease(0,.31,t);
        if(index>0&&enter<1){
          journeyView(order[index-1],1,1);
        }
        const rise=index?ease(0,.72,t):1;
        journeyView(shotId,rise,index?ease(.2,1,t):mix(.13,1,t),index?enter:1);
      }
      for(const name of previous){
        if(!visible.has(name)){layers[name].style.opacity='0';layers[name].style.visibility='hidden';}
      }
      previous=visible;
    }
    return {draw,refresh(){cache=new Map();}};
  };
})();
