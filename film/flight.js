/* One sheet folded into a glider, with the invitation's date strip in tow. */
(() => {
  'use strict';

  const ink = '#2b1219';
  const pink = '#ec4274';
  const stock = '#f2e5cf';
  const biscuit = '#d6bc94';
  const tau = Math.PI * 2;

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function crease(ctx, points, tint, weight = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = tint;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function disc(ctx, x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const ribbonLeft = -314;
  const ribbonRight = -119;
  function ribbonShape(x, time) {
    const u = Math.max(0, Math.min(1, (x - ribbonLeft) / (ribbonRight - ribbonLeft)));
    const phase = u * 5.2 - time * 6.7;
    const height = 17.3 + 3.4 * Math.sin(Math.PI * u);
    return {
      y: 27 + 12 * (1-u) + Math.sin(phase) * (6.8 - 3.9 * u),
      height
    };
  }
  function ribbon(ctx, time, dateText) {
    const left = ribbonShape(ribbonLeft, time);
    // A reverse fold reveals the darker unprinted face at the swallowtail.
    polygon(ctx, [
      [ribbonLeft+13,left.y-11], [ribbonLeft-25,left.y-22],
      [ribbonLeft-20,left.y-6], [ribbonLeft-32,left.y+6],
      [ribbonLeft+13,left.y+18]
    ], '#b63158');
    polygon(ctx, [[ribbonLeft,left.y+left.height],[ribbonLeft+13,left.y+18],
      [ribbonLeft+13,left.y+5]], '#8a2949');

    const top=[],bottom=[];
    for(let i=0;i<=36;i++){
      const x=ribbonLeft+(ribbonRight-ribbonLeft)*i/36;
      const s=ribbonShape(x,time);
      top.push([x,s.y-s.height]);bottom.push([x,s.y+s.height]);
    }
    polygon(ctx, [...top,...bottom.slice().reverse()].map(([x,y])=>[x,y+1.5]), '#a83255');
    polygon(ctx, [...top,...bottom.slice().reverse()], pink);
    crease(ctx,top,'#fa86a2',1.15);
    crease(ctx,bottom,'#d13363',.85);
    // Narrow shading at the ends shows the thin paper twisting in the air.
    const end=ribbonShape(ribbonRight,time);
    polygon(ctx,[[ribbonLeft,left.y-left.height],[ribbonLeft+11,top[2][1]],
      [ribbonLeft+7,bottom[2][1]],[ribbonLeft,left.y+left.height]],'#d63865');
    polygon(ctx,[[ribbonRight-11,top[34][1]],[ribbonRight,end.y-end.height],
      [ribbonRight,end.y+end.height],[ribbonRight-14,bottom[34][1]]],'#e03a69');

    // Each letter follows the local slope of the paper. Motion is sampled
    // from scroll position alone, so the fold retraces when scrolling back.
    const text=String(dateText || '').trim().toLocaleUpperCase('en');
    const availableWidth=ribbonRight-ribbonLeft-33;
    let size=26;
    ctx.font='650 '+size+'px WilderOutfit, Outfit, system-ui, sans-serif';
    const spacing=.7;
    const measured=ctx.measureText(text).width+Math.max(0,text.length-1)*spacing;
    if(measured>availableWidth)size*=availableWidth/measured;
    ctx.font='650 '+size+'px WilderOutfit, Outfit, system-ui, sans-serif';
    const letters=Array.from(text);
    const widths=letters.map(letter=>ctx.measureText(letter).width);
    const length=widths.reduce((sum,w)=>sum+w,0)+Math.max(0,widths.length-1)*spacing;
    let cursor=(ribbonLeft+ribbonRight-length)/2-2;
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    letters.forEach((letter,i)=>{
      const x=cursor+widths[i]/2;
      const s=ribbonShape(x,time);
      const slope=(ribbonShape(x+1,time).y-ribbonShape(x-1,time).y)/2;
      ctx.save();ctx.translate(x,s.y+1);ctx.rotate(Math.atan(slope));
      ctx.fillText(letter,0,0);ctx.restore();
      cursor+=widths[i]+spacing;
    });
    return end;
  }

  function towline(ctx, end) {
    const x = ribbonRight - 5;
    const bridleX = -98, bridleY = end.y - 2;
    for (const y of [end.y-10,end.y+10]) {
      disc(ctx,x,y,2.45,'#862d49');
      disc(ctx,x,y,1.4,stock);
      crease(ctx,[[x,y],[bridleX,bridleY]],'#705a46',1.2);
    }
    ctx.beginPath();
    ctx.moveTo(bridleX,bridleY);
    ctx.quadraticCurveTo(-74,29,-49,12);
    ctx.lineWidth=1.6;ctx.strokeStyle='#63503f';ctx.stroke();
  }

  function paperPlane(ctx) {
    const tip=[160,-36], ridge=[-50,7], keel=[-45,31];
    const far=[-108,-60], near=[-100,69];
    // Far wing in the fjord greens, its rolled trailing edge catching light.
    polygon(ctx,[far,tip,ridge], '#91ac91');
    polygon(ctx,[far,[-70,-48],tip], '#b9c6aa');
    polygon(ctx,[[-70,-48],[-51,-35],tip], '#a3b99c');
    polygon(ctx,[[-51,-35],tip,ridge], '#799981');
    crease(ctx,[far,tip],'#d4d8b9',1.45);
    crease(ctx,[far,ridge],'#617e68',1.15);
    // The tuck below the spine explains the triangular cross-section.
    polygon(ctx,[[-60,1],tip,keel,[-59,13]], '#626f5c');
    polygon(ctx,[ridge,tip,keel], '#ab997c');
    polygon(ctx,[[-56,13],tip,[-46,21]],biscuit);
    crease(ctx,[[-56,13],tip],'#e1cfb3',1.15);
    // The broad, warm near wing sits in front of the folded keel.
    polygon(ctx,[near,ridge,tip], '#816e59');
    polygon(ctx,[[near[0],near[1]-2],ridge,tip], '#f8ecd3');
    polygon(ctx,[[near[0],near[1]-2],[-82,48],tip], '#e4ceaa');
    polygon(ctx,[[-82,48],[-71,33],tip], '#efddbe');
    polygon(ctx,[[-71,33],ridge,tip], '#fff1d7');
    crease(ctx,[near,tip],'#b29977',1.15);
    crease(ctx,[ridge,tip],'#fff6df',1.8);
    crease(ctx,[near,ridge],'#cebc9a',1.15);
    // A coloured fold on the wingtip is visible when the plane banks.
    polygon(ctx,[[near[0]+8,near[1]-9],[-91,57],[-64,55]],'#dd4870');
    crease(ctx,[[-89,56],[-69,54]],'#f68aa0',.8);
    disc(ctx,-51,12,2.15,'#907954');
    disc(ctx,-51,12,1.05,stock);
  }

  window.drawWilderFlight = function drawWilderFlight(canvas, progress=0, dateText='', framing) {
    if(!canvas || !canvas.clientWidth || !canvas.clientHeight)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const ratio=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(2_400_000/(w*h)));
    const pw=Math.max(1,Math.floor(w*ratio)),ph=Math.max(1,Math.floor(h*ratio));
    if(canvas.width!==pw)canvas.width=pw;
    if(canvas.height!==ph)canvas.height=ph;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pw,ph);
    const t=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));
    const tracked=Number.isFinite(framing?.centerX);
    if(!tracked&&(t===0||t===1))return;
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(w/(w<=400?600:675),h/177);
    const centerY=Number.isFinite(framing?.centerY)?framing.centerY:h*.51-8*scale;
    const logicalW=w/scale;
    // The long glide near the centre leaves time to read the dates.
    const drift=.17*t+.83*(.5+4*Math.pow(t-.5,3));
    const x=tracked?framing.centerX/scale:-176+(logicalW+545)*drift;
    const y=tracked?centerY:centerY+scale*(15*(1-Math.sin(t*Math.PI))-14*(t-.5));
    const pixelX=pw/w,pixelY=ph/h;
    if(framing?.mail){
      const bank=framing.bank, sign=framing.direction;
      const hookX=x*scale+sign*scale*(-45*Math.cos(bank)-27*Math.sin(bank));
      const hookY=y+scale*(-45*Math.sin(bank)+27*Math.cos(bank));
      ctx.setTransform(pixelX,0,0,pixelY,0,0);
      ctx.lineWidth=Math.max(1,scale*1.1);ctx.lineCap='round';ctx.strokeStyle='#705942';
      for(const [pinX,pinY] of framing.mail.pins){
        ctx.beginPath();ctx.moveTo(hookX,hookY);
        ctx.quadraticCurveTo((hookX+pinX)/2,(hookY+pinY)/2+scale*(2+12*framing.mail.slack),pinX,pinY);
        ctx.stroke();
        // A brass spring clip straddles the top edge of the envelope. The empty
        // jaws ride with the sling on approach and open again at delivery.
        ctx.save();ctx.translate(pinX,pinY);ctx.rotate(framing.mail.angle);ctx.scale(scale,scale);
        const spread=(1-framing.mail.grip)*2.5;
        polygon(ctx,[[-3.4,-3.3],[2.5,-4],[3.6+spread,3.8],[.8+spread,4.7],[-.1,-.8]],'#826641');
        polygon(ctx,[[-3.8,-2.8],[-1.1,-3.7],[.7,3.4],[-1.8,4.5]],'#d6b46d');
        crease(ctx,[[-3.4,-2.5],[-1.4,3.3]],'#f6d79a',.8);
        disc(ctx,-.7,-2.4,1.3,'#755c3f');ctx.restore();
      }
    }
    ctx.setTransform(pixelX*scale,0,0,pixelY*scale,x*scale*pixelX,y*pixelY);
    if(framing?.direction===-1)ctx.scale(-1,1);
    ctx.rotate(framing?.bank??((-.05+.078*Math.sin((t-.29)*Math.PI))*Math.cos(t*.8)));
    ctx.lineJoin='round';ctx.lineCap='round';
    if(framing?.banner!==false){
      const end=ribbon(ctx,t,dateText);
      towline(ctx,end);
    }
    paperPlane(ctx);
  };
})();
