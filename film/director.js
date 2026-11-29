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
      function room(place,alpha,drift=0,zoom=1,phase=0){
        paint(place,alpha,window.drawWilderRoom,[{place,t:.6,drift,phase,light:0}],zoom);
      }
      function post(kind,progress,x=deskX,y=deskY,scale=deskS,alpha=1){
        const info={kind,t:progress,x,y,scale,date:state.date,names:['You',...state.names],offer:state.offer,price:state.price,decision:state.decision};
        paint('post',alpha,window.drawWilderPost,[info]);
      }
      function plane(x,y,scale,bank,progress,banner=false,alpha=1){
        paint('plane',alpha,window.drawWilderFlight,[progress,state.date,{centerX:x,centerY:y,scale,bank,banner}]);
      }
      // Follow the fold across the landscape. The agency is always east of home.
      function mailFlight(progress,outbound){
        const sender=outbound?'flat':'agency',recipient=outbound?'agency':'flat';
        const sign=outbound?1:-1;
        const take=ease(.04,.32,progress),land=ease(.65,.94,progress);
        const outside=take*(1-land),pass=ease(.12,.84,progress);
        room('sky',1,outbound?pass:1-pass,1,0);
        room(sender,1-take,0,1+.10*take);
        room(recipient,land,0,1+.10*(1-land));
        const scale=mix(deskS*.47,planeS*.80,outside);
        const holdX=w*(tall?.52:.65)+sign*w*.10*(pass-.5);
        const holdY=h*(tall?.62:.55)-Math.sin(pass*Math.PI)*h*.035;
        const x=mix(deskX,holdX,outside),y=mix(deskY,holdY,outside);
        const catchUp=ease(0,.18,progress),leave=ease(.84,1,progress);
        const px=mix(mix(outbound?-190*scale:w+190*scale,x+sign*25*scale,catchUp),outbound?w+190*scale:-190*scale,leave);
        const py=mix(deskY-h*.035,y-46*scale,catchUp)-leave*h*.14;
        post('handoff',.5,x,y,mix(deskS,scale*.29,outside));
        paint('plane',1,window.drawWilderFlight,[progress,'',{centerX:px,centerY:py,scale,bank:-.06+.04*Math.sin(progress*Math.PI*2),banner:false,direction:sign}]);
      }
      function suitcase(progress,x=deskX,y=deskY,alpha=1){
        const scale=Math.min(w*(tall?.96:.72)/764,h*.43/267,2.24);
        paint('case',alpha,window.drawWilderValise,[0,'',frame(scale,456,349,x,y+progress*h*.035)]);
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
          // The friends keep the winning offer on the table until the checkout cut.
          post(outbound?'brief':'ballot',outbound?read:read*.87);
        }
      }else if(shotId==='shares'){
        room('flat',1);
        post('shares',ease(0,.95,t));
      }else if(shotId==='tickets'){
        room('home',1);
        suitcase(.3,deskX,deskY);
        // A match cut from the green contribution slips to named green tickets.
        // Tickets slide behind the suitcase in one movement before the plane lifts off.
        const tuck=ease(.26,.89,t);
        post('pack',1,deskX-tuck*w*.025,deskY-mix(h*.055,0,tuck),deskS*mix(.94,.32,tuck),1-ease(.53,.91,t));
      }else if(shot.art==='departure'){
        const launch=ease(.035,.41,t),ridge=ease(.28,.97,t),clear=ease(.77,1,t);
        journeyView('mountains',ridge,.13,1);
        room('home',1-launch,launch*.12,1+.53*launch);
        suitcase(.3,deskX-w*.22*launch,deskY+h*.22*launch,1-launch);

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
