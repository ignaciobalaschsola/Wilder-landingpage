/* One sheet folded into a glider, with the invitation's date strip in tow. */
(() => {
  'use strict';

  const ink = '#2b1219';
  const pink = '#ec4274';
  const stock = '#f2e5cf';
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
    const free = Math.max(0, Math.min(1, (ribbonRight - x) / (ribbonRight - ribbonLeft)));
    // A gust reaches the bridle first. The free tail follows later and moves further.
    const wave = time * tau * 1.65 - free * 5.2;
    const flutter = Math.sin(wave) + .30 * Math.sin(1.9 * wave - .7);
    return {
      y: 29 + 10 * free + Math.sin(time * 4.7) * 2 + (1.3 + 9 * free) * flutter,
      height: 15.8 + 4.7 * Math.sin(Math.PI * free) - free * (1.2 + 2.4 * Math.cos(wave))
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
    const wash=ctx.createLinearGradient(ribbonLeft,0,ribbonRight,0);
    wash.addColorStop(0,'#c3335d');wash.addColorStop(.24,'#ed537e');
    wash.addColorStop(.60,pink);wash.addColorStop(.87,'#f35c87');wash.addColorStop(1,'#c83866');
    polygon(ctx, [...top,...bottom.slice().reverse()], wash);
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

  function towline(ctx, end, time) {
    const x = ribbonRight - 5, junction = [-97, end.y - 1];
    for (const y of [end.y - end.height * .64, end.y + end.height * .64]) {
      crease(ctx, [[x,y],junction], '#674e49', 1.2);
      disc(ctx, x, y, 2.5, '#994a4f');
      disc(ctx, x, y, 1.25, stock);
    }
    const sag = 3.8 + 2.8 * (1 + Math.sin(time * tau * 1.2));
    ctx.beginPath();ctx.moveTo(...junction);
    ctx.bezierCurveTo(-82,end.y+sag,-59,28+sag*.5,-45,27);
    ctx.lineWidth=1.6;ctx.strokeStyle='#665042';ctx.stroke();
    disc(ctx,...junction,1.55,'#ac805e');
  }

  // A single folded sheet, projected from above and a little behind its left tip.
  // The wings share the nose and centre crease, so their widths and lighting change
  // together in a bank. The bridle eye stays fixed to the bottom of the fold.
  function paperPlane(ctx, roll, time) {
    const cos=Math.cos(roll), sin=Math.sin(roll);
    function project([length, span, height]){
      const aboveEye=height+22;
      const across=span*cos-aboveEye*sin, up=span*sin+aboveEye*cos;
      return [length-.17*across, 27-.10*(length+45)+.49*across-.86*up];
    }
    const nose=[159,0,9], creaseTail=[-51,0,1], keel=[-45,0,-22];
    const far=[-96,-103,10], near=[-97,107,9];
    const flex=Math.sin(time*8.6)*1.8;
    far[2]+=flex;near[2]-=flex*.7;
    const face=(points,color)=>polygon(ctx,points.map(project),color);
    const line=(points,color,width)=>crease(ctx,points.map(project),color,width);
    const light=ctx.createLinearGradient(-98,44,124,-27);
    light.addColorStop(0,'#e1c49b');light.addColorStop(.35,'#f4e3bf');light.addColorStop(1,'#fff5dc');
    // Far wing, folded edge and the tucked triangular pocket beneath the spine.
    face([far,nose,creaseTail], '#6f9c86');
    face([far,[-90,-76,7],nose], '#acd4ae');
    face([[-90,-76,7],[-75,-40,4],nose], '#87b89a');
    line([far,nose], '#d9e8bc', 1.5);
    line([far,creaseTail], '#4c7865', 1);
    face([creaseTail,[-64,0,-5],keel,nose], '#826d59');
    face([[-53,0,-11],keel,nose], '#b69872');
    line([keel,nose], '#d7b986', 1);
    // The nearer leaf shows the original cream stock and the printed edge of the sheet.
    face([near,creaseTail,nose],light);
    face([[near[0],near[1]-1,near[2]],[-83,79,6],nose], '#e5cda6');
    face([[near[0],near[1]-1,near[2]],[-94,96,7],nose], '#c9ae85');
    face([[-67,27,3],creaseTail,nose], '#fff0d3');
    line([near,nose], '#a58a69', 1.1);
    line([near,creaseTail], '#c3a47f', 1.1);
    line([creaseTail,nose], '#fff8e4', 1.6);
    line([[100,6,8],nose], '#fdf9e7', 1.25);
    // Small blocks of Wilder ink align with the back edge and foreshorten with the wing.
    face([[-93,96,8],[-90,90,7],[-66,82,7],[-70,89,7]], '#e84772');
    face([[-89,87,7],[-87,83,7],[-62,75,6],[-65,79,6]], '#518e76');
    line([[-65,27,3],[-45,27,3],[-30,36,4],[-14,36,4],[-7,31,4]],
      'rgba(77,119,107,.42)', .85);
    for(const stop of [[-65,27,3],[-30,36,4],[-7,31,4]]){
      const [x,y]=project(stop);
      disc(ctx,x,y,1.25,'#739b85');disc(ctx,x,y,.55,'#faeacc');
    }
    // The brass eye hangs below the spine, visible in profile where the line is tied.
    disc(ctx,-45,27,2.7,'#705a42');disc(ctx,-45.3,26.8,1.6,'#edcb90');
    disc(ctx,-45,27,.75,'#63523e');
  }

  window.drawWilderFlight = function drawWilderFlight(canvas, progress=0, dateText='', framing) {
    if(!canvas || !canvas.clientWidth || !canvas.clientHeight)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const ratio=window.WilderPaper.density(w, h, canvas.wilderMagnification);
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
    const pitch=framing?.bank??(-.06+.075*Math.sin((t-.29)*Math.PI));
    const roll=framing?.roll??(-.12+.32*Math.sin((t-.15)*tau));
    ctx.rotate(pitch);
    ctx.lineJoin='round';ctx.lineCap='round';
    if(framing?.banner!==false){
      // The trailing strip responds to the turn with some lag about the actual tow eye.
      ctx.save();ctx.translate(-45,27);ctx.rotate(-pitch*.7 + .034*Math.sin(t*tau-.8));
      ctx.translate(45,-27);
      const end=ribbon(ctx,t,dateText);
      towline(ctx,end,t);ctx.restore();
    }
    paperPlane(ctx,roll,t);
  };
})();
