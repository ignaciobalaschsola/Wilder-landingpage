/* Three successive pages in the illustrated Lofoten trip. All cuts share the scroll clock. */
(() => {
  'use strict';

  const clamp = n => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, t) => {
    const n = clamp((t - a) / (b - a));
    return n * n * (3 - 2 * n);
  };
  const unfold = (t, a, b) => Math.sin(ease(a, b, t) * Math.PI / 2);
  const tau = Math.PI * 2;

  function path(c, pts) {
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
  }
  function cut(c, pts, color) {
    path(c, pts); c.closePath(); c.fillStyle = color; c.fill();
  }
  function crease(c, pts, color, weight = 1) {
    path(c, pts); c.lineWidth = weight; c.strokeStyle = color; c.stroke();
  }
  function disc(c, x, y, r, color) {
    c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = color; c.fill();
  }
  function ink(c, x, y, w, h, color) {
    c.fillStyle = color; c.fillRect(x, y, w, h);
  }
  function sky(c, w, h, colors) {
    const g = c.createLinearGradient(0, 0, 0, h * .83);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    ink(c, 0, 0, w, h, g);
  }
  function placed(c, x, y, sx, sy, draw) {
    c.save(); c.translate(x, y); c.scale(sx, sy); draw(c); c.restore();
  }

  // Distant folded scenery. The facets meet below the silhouette at an irregular crease.
  function ridge(c, w, h, profile, base, lift, shift, colors) {
    const top = profile.map(([u, height]) => [u * w + shift, base - height * h * lift]);
    const folds = top.map(([x, y], i) => [
      x + Math.sin(i * 1.8) * .013 * w,
      mix(base, y, .32 + .14 * Math.cos(i * 1.1))
    ]);
    cut(c, [...top, [top.at(-1)[0], base + 1], [top[0][0], base + 1]], colors[0]);
    for (let i = 1; i < top.length; i++) {
      const rising = top[i][1] < top[i - 1][1];
      const a = top[i - 1], b = top[i], f = folds[i - 1], g = folds[i];
      cut(c, [a, b, rising ? g : f], colors[rising ? 1 : 2]);
      cut(c, [rising ? a : b, g, f], colors[rising ? 3 : 0]);
      cut(c, [f, g, [g[0] + .006 * w, base], [f[0] + .006 * w, base]], colors[rising ? 0 : 3]);
    }
    crease(c, top, '#f9edcd70', .7);
  }

  const farCuts = [[-.22,.11],[-.08,.13],[.01,.096],[.055,.105],[.115,.07],[.18,.081],
    [.24,.036],[.30,.061],[.36,.046],[.415,.132],[.441,.104],[.492,.178],[.536,.121],
    [.57,.131],[.624,.204],[.65,.185],[.706,.262],[.733,.23],[.79,.257],[.83,.163],
    [.875,.19],[.92,.092],[1.02,.15],[1.1,.106],[1.25,.18]];
  const headland = [[-.25,.07],[-.1,.086],[.01,.033],[.11,.065],[.18,.038],[.26,.077],
    [.32,.045],[.381,.091],[.444,.045],[.485,.057],[.554,.019],[.624,.039],
    [.691,.017],[.76,.074],[.81,.062],[.885,.114],[.94,.092],[.995,.153],[1.22,.08]];

  function waterMarks(c, w, top, bottom, count, colors, pan) {
    const depth = bottom - top;
    for (let i = 1; i <= count; i++) {
      const u = ((i * 131 + (i * i % 19) * 13) % 509) / 509;
      const v = ((i * 113 + (i * i % 13) * 5) % 479) / 479;
      const x = ((u + pan * (.008 + .025 * v) + 1) % 1) * (w + 30) - 16;
      const y = top + depth * v, length = (3 + v * 17 + i % 15) * Math.min(1.8, w / 700);
      crease(c, [[x,y],[x + length * .37,y - .8],[x + length,y]],colors[i % colors.length], .6 + v);
    }
  }
  function gull(c, x, y, size, angle) {
    placed(c, x, y, size, size, () => {
      c.rotate(angle);
      cut(c, [[-12,-3],[-5,-2],[0,1],[4,-3],[10,-5],[5,-1],[1,3],[-2,2],[-6,0]], '#526658');
    });
  }

  // A rorbu has two cut wall planes, a corrugated roof and white frames.
  function rorbu(c, width, height, face, side) {
    const run = width * .82, end = width * .43, roof = height * .46;
    const gable = [[0,0],[end,3],[end,-height+3],[end*.48,-height-roof],[0,-height]];
    cut(c, [[end,3],[end+run,-5],[end+run,-height-5],[end,-height+3]], side);
    cut(c, gable, face);
    for (let x = 3; x < end; x += 4) {
      crease(c, [[x,-height+3],[x,1]], '#57273550', .7);
    }
    cut(c, [[end*.48-2,-height-roof],[end*.48+run,-height-roof-8],[end+run+3,-height-5],
      [end+1,-height+5]], '#435e55');
    for (let x = 4; x < run; x += 7) {
      crease(c, [[end*.48+x,-height-roof-x/run*8],[end+x,-height+3-x/run*8]], '#b2c6a965', .85);
    }
    crease(c, [[-2,-height+1],[end*.48,-height-roof],[end+2,-height+4]], '#f3e0b8', 2.3);
    crease(c, [[end+1,-height+5],[end+run+2,-height-3]], '#b5b59c', 1.2);
    const wx=end*.27, wy=-height*.63;
    ink(c,wx-1.8,wy-1.8,10.4,12.5,'#f1dbb8');
    ink(c,wx,wy,7,9,'#515e56');
    crease(c,[[wx+3.4,wy],[wx+3.4,wy+9]],'#e4d1ad',.9);
    crease(c,[[wx,wy+4.4],[wx+7,wy+4.4]],'#e4d1ad',.8);
    for(let x=9;x<run-2;x+=14){
      const px=end+x,py=-height*.68-x/run*8;
      cut(c,[[px,py],[px+6,py-.6],[px+6,py+5.8],[px,py+6.4]],'#ddccb0');
      ink(c,px+1.2,py+1,3.7,3.7,'#59645a');
    }
    cut(c,[[end+run*.65,-height-roof*.76-3],[end+run*.65,-height-roof-8],
      [end+run*.65+4,-height-roof-8],[end+run*.65+4,-height-roof*.76-3]],'#806f60');
  }

  function cutter(c, breeze) {
    // Wheelhouse and rigging stand away from the hull as separate paper leaves.
    crease(c,[[-84,8],[-35,-4],[42,-2],[104,-14]],'#504b3b',3);
    cut(c,[[-104,-4],[-71,0],[-31,2],[31,2],[77,-5],[113,-20],[105,-5],[89,12],[65,23],[5,29],[-51,22],[-91,11]],'#aa4b58');
    cut(c,[[-101,-4],[-67,1],[27,3],[77,-5],[113,-20],[111,-13],[79,0],[28,9],[-63,7],[-95,3]],'#f5dfb9');
    cut(c,[[-89,12],[-43,18],[15,21],[76,12],[105,-3],[88,13],[61,24],[5,29],[-51,22]],'#426d64');
    crease(c,[[-78,12],[-29,17],[23,17],[67,12]],'#efb2a1',1.1);
    cut(c,[[-49,-1],[-45,-30],[-38,-40],[-3,-44],[14,-27],[17,-1]],'#ead7ad');
    cut(c,[[-3,-44],[20,-43],[34,-27],[36,-3],[16,-1],[13,-28]],'#c8af88');
    cut(c,[[-45,-30],[-39,-39],[-5,-42],[6,-31],[4,-21],[-45,-21]],'#798e84');
    for(const x of [-32,-17])crease(c,[[x,-38],[x,-22]],'#ece0bd',2.3);
    cut(c,[[-48,-41],[-5,-48],[21,-47],[24,-43],[-4,-42],[-45,-35]],'#5d7266');
    for(const x of [-35,-21])ink(c,x,-15,7,8,'#946e64');
    cut(c,[[-20,-44],[-20,-57],[-13,-58],[-12,-45]],'#947660');
    crease(c,[[38,-1],[42,-102]],'#746343',3);
    crease(c,[[42,-100],[77,-4]],'#786d57',.95);
    crease(c,[[41,-90],[0,-43]],'#726754',.82);
    crease(c,[[41,-79],[-71,-1]],'#726754',.82);
    crease(c,[[41,-62],[80,-40],[86,-42]],'#8b7657',2.2);
    crease(c,[[79,-40],[82,-4]],'#74654d',.9);
    crease(c,[[23,-64],[57,-67]],'#746343',1.7);
    const flutter=2.8*Math.sin(breeze);
    cut(c,[[42,-99],[51,-98-flutter*.2],[63,-96+flutter],[56,-92+flutter*.7],[61,-88+flutter],[51,-91-flutter*.2],[42,-91]],'#d64d70');
    cut(c,[[42,-99],[52,-98-flutter*.2],[51,-91-flutter*.2],[42,-92]],'#e77c8a');
    crease(c,[[-78,-1],[-78,-14],[-49,-13]],'#ece0c7',1.4);
    crease(c,[[67,-5],[67,-16],[106,-27],[105,-16]],'#e9dab6',1.4);
    for(const x of [80,93])crease(c,[[x,-10-(x-80)*.35],[x,-20-(x-80)*.35]],'#e9dab6',1.2);
    for(const x of [-75,-61,48]){
      disc(c,x,5,4.5,'#46574f');disc(c,x,5,2.1,'#bb7466');
    }
  }

  function harbour(c, w, h, t, pan, count, harbourTime) {
    const s = Math.min(h / 640, w / 470);
    const backdrop = Number.isFinite(harbourTime);
    const drift = pan - .5, horizon = h * (backdrop ? .54 : .61);
    sky(c,w,h,backdrop ? ['#f5e8d4','#f4dac1','#e9c5ae'] : ['#f2e5cf','#f0e4c9','#e6dcc3']);
    if(backdrop) disc(c,w*.14,h*.27,Math.min(w,h)*.044,'#f3bc7d');
    ridge(c,w,h,farCuts,horizon,unfold(t,0,.39),drift*w*.029,['#a9b09a','#cfccb0','#9ca995','#bdc2a9']);
    ridge(c,w,h,headland,horizon+1,unfold(t,.055,.42),drift*w*.042,['#738f7b','#a1ae93','#657f70','#90a18a']);
    const seacolor = c.createLinearGradient(0,horizon,0,h);
    seacolor.addColorStop(0,'#84ad9a');seacolor.addColorStop(1,'#629d8f');
    ink(c,0,horizon,w,h-horizon,seacolor);
    waterMarks(c,w,horizon,h,128,['#cfe0c5','#a7cbb2','#4d8b7c','#80ae97'],backdrop ? .5*Math.sin(harbourTime) : drift);
    const dockY=backdrop ? h*.64 : h*.667;
    const x=(backdrop ? .18 : w/h<.82?.53:.65)*w+drift*w*.048;
    const farQuay=[[x-320*s,dockY+7*s],[x-244*s,dockY-1*s],[x+283*s,dockY-17*s],[x+316*s,dockY-12*s],[x+250*s,dockY-5*s],[x-235*s,dockY+10*s]];
    cut(c,farQuay,'#cbb798');
    crease(c,farQuay.slice(-2),'#5c6451',3*s);
    for(let n=-9;n<=9;n++){
      const px=x+n*27*s,py=dockY-n*1.1*s;
      crease(c,[[px,py],[px+.5*s,py+11*s]],'#6d6955',2.6*s);
      crease(c,[[px,py+14*s],[px-2.8*s,py+21*s]],'#719b89',2.1*s);
    }
    const buildings=[[-214,41,32,'#b85c6e','#a45a63'],[-157,46,44,'#dfb992','#c19b77'],
      [-96,49,38,'#e6657d','#b14f62'],[-32,72,50,'#c6556c','#a44b5c'],[59,48,40,'#e9cdab','#b5a47e'],
      [122,66,47,'#d95474','#a24a61'],[207,49,32,'#af6b6a','#945b5b']];
    for(let i=0;i<buildings.length;i++){
      const [u,bw,bh,f,side]=buildings[i];
      const px=x+u*s, py=dockY-u*.042*s;
      const open=unfold(t,.12+i*.014,.49+i*.014);
      placed(c,px,py,s,s*(.01+.99*open),()=>rorbu(c,bw,bh,f,side));
      cut(c,[[px+2*s,py+12*s],[px+bw*s,py+8*s],[px+bw*.73*s,py+12*s],[px+bw*.14*s,py+17*s]],'#b88e795c');
    }
    // Traditional timber drying frames at the end of the wharf.
    placed(c,x-262*s,dockY+4*s,s,s*(.015+.985*unfold(t,.12,.51)),()=>{
      for(let i=0;i<4;i++){
        const xx=i*13;
        crease(c,[[xx,0],[xx+11,-23],[xx+20,-1]],'#837253',2);
      }
      crease(c,[[11,-23],[50,-25]],'#9e8761',2.4);
      crease(c,[[4,-10],[58,-13]],'#9e8761',1.6);
    });
    const swell=backdrop ? harbourTime : (t*.24+pan*.76)*tau;
    const boatX=w*(backdrop ? .855 : w/h<.82?.58:.63)+drift*37*s+2.6*s*Math.sin(swell-.4);
    const boatY=h*.81+2.4*s*Math.sin(swell+.3);
    const boatScale=s*(backdrop ? 1.03 : 1.40);
    const roll=.032*Math.sin(swell+.68)+.01*Math.sin(2*swell);
    placed(c,boatX,boatY,boatScale,boatScale,()=>{
      // The hull displaces the surface. Its reflection breaks where ripples cross it.
      for(let i=0;i<7;i++){
        const x=-76+i*11+3.4*Math.sin(swell+i), y=25+i*1.9;
        const length=107-i*11;
        cut(c,[[x,y],[x+length*.46,y-1.7],[x+length,y-2.7],[x+length*.81,y-.4],[x+8,y+1.5]],
          i<3?'#3e756a8a':i%2?'#a783745c':'#608e7e8c');
      }
      c.rotate(roll);cutter(c,swell*2.35);
    });
    // A nearby jetty frames the hull, separated from it by a sagging mooring line.
    const jettyX=w*.16+drift*w*.072, jettyY=h*.865;
    cut(c,[[-w*.15,h*1.02],[jettyX,jettyY],[jettyX+91*s,jettyY+6*s],[w*.13,h*1.03]],'#a78c6a');
    cut(c,[[jettyX+91*s,jettyY+6*s],[jettyX+91*s,jettyY+14*s],[w*.14,h*1.04],[w*.13,h*1.03]],'#79654f');
    for(let i=0;i<12;i++){
      const u=i/12, dx=mix(jettyX,-w*.15,u), dy=mix(jettyY,h*1.02,u);
      crease(c,[[dx,dy],[mix(jettyX+90*s,w*.13,u),mix(jettyY+6*s,h*1.03,u)]],'#7f694f',s*.95);
    }
    placed(c,jettyX+24*s,jettyY+11*s,s,s,()=>{
      // A coil laid flat on the planks casts its own thin shadow.
      for(let turn=0;turn<4;turn++){
        c.beginPath();c.ellipse(-turn*.28,turn*.12,12.4-turn*2.38,3.45-turn*.60,-.11,0,tau);
        c.strokeStyle='#866949';c.lineWidth=1.8;c.stroke();
        c.translate(0,-.38);c.strokeStyle='#d4b487';c.lineWidth=1.05;c.stroke();c.translate(0,.38);
      }
      crease(c,[[11,0],[17,1],[23,.5],[24,-1.5],[22,-2.7]],'#c8a97e',1.25);
      cut(c,[[-16,9],[-20,5],[-18,1],[-14,0],[-11,4],[-12,7]],'#b94f66');
      crease(c,[[-17.5,1],[-15.9,1],[-13,6]],'#f3d3a7',2.25);
    });
    const bollardX=jettyX+51*s;
    ink(c,bollardX,jettyY-10*s,7*s,13*s,'#655b49');
    ink(c,bollardX-2*s,jettyY-11*s,11*s,3*s,'#a18f6d');
    // The line meets the stern rail after the hull has rolled; its slack responds to the swell.
    const sternX=boatX+boatScale*(-78*Math.cos(roll)+13*Math.sin(roll));
    const sternY=boatY+boatScale*(-78*Math.sin(roll)-13*Math.cos(roll));
    const tieX=bollardX+4*s,tieY=jettyY-6*s;
    c.beginPath();c.moveTo(tieX,tieY);
    c.quadraticCurveTo(mix(tieX,sternX,.53),mix(tieY,sternY,.50)+(12+2*Math.cos(swell))*s,sternX,sternY);
    c.strokeStyle='#746849';c.lineWidth=1.35*s;c.stroke();
    const flight=backdrop ? Math.sin(harbourTime*.5) : 0;
    const gullX=backdrop ? .84 : .63;
    gull(c,w*gullX+drift*21*s+flight*28*s,h*(backdrop?.29:.41)-flight*4*s,s*.80,-.14+flight*.12);
    gull(c,w*(gullX+.04)+drift*19*s+flight*24*s,h*(backdrop?.275:.396)-flight*5*s,s*.48,.13+flight*.1);
  }

  function ribbon(c, points, widths, color) {
    const left=[],right=[];
    for(let i=0;i<points.length;i++){
      const from=points[Math.max(0,i-1)], to=points[Math.min(points.length-1,i+1)];
      const dx=to[0]-from[0],dy=to[1]-from[1],norm=Math.hypot(dx,dy)||1;
      const wx=-dy/norm*widths[i],wy=dx/norm*widths[i];
      left.push([points[i][0]+wx,points[i][1]+wy]);
      right.push([points[i][0]-wx,points[i][1]-wy]);
    }
    cut(c,[...left,...right.reverse()],color);
  }
  function hiker(c, color, phase, stride, tx, ty) {
    // During stance the boot travels back exactly as far as the hips travel uphill.
    // The other foot clears the ground and swings ahead for its next step.
    function foot(cycle) {
      const swing=Math.max(0,cycle*2-1);
      const along=stride*(cycle<.5?.25-cycle:-.25+.5*ease(0,1,swing));
      return [along*tx,along*ty-2.9*Math.sin(Math.PI*swing)];
    }
    const far=foot(phase),near=foot((phase+.5)%1);
    const hips=-11.8+.65*Math.cos(phase*tau*2);
    for(const [side,boot,pants] of [[-.7,far,'#586658'],[.7,near,'#43554a']]){
      const [x,y]=boot;
      crease(c,[[side,hips],[side+2.6+x*.43,hips*.5+y*.3],[x,y-1]],pants,2.7);
      crease(c,[[x-.7,y-.25],[x+2.3,y-.1]],'#493f37',1.8);
    }
    const poleTip=[far[0]+7,far[1]+ty*7];
    const handX=8+far[0]*.37;
    crease(c,[[handX,-19.8],[poleTip[0],poleTip[1]]],'#6d5949',1.05);
    c.save();c.translate(0,hips+12);
    cut(c,[[-3,-24],[2,-25],[5,-18],[3,-12],[-2,-11],[-4,-15]],color);
    cut(c,[[-3,-24],[-6,-23],[-8,-15],[-5,-13],[-2,-14]],'#a78962');
    crease(c,[[3,-22],[5,-16],[handX,-18.6]],color,2.3);
    disc(c,handX,-18.6,1.2,'#b78061');
    disc(c,1,-27.5,3.5,'#b78061');
    cut(c,[[-2.6,-27.7],[-2,-30.5],[0,-31.7],[3.3,-30.7],[4.4,-28.7],[1.8,-28.5]],'#594d43');
    c.restore();
  }
  function cairn(c, size) {
    placed(c,0,0,size,size,()=>{
      cut(c,[[-14,0],[-10,-5],[5,-8],[15,-3],[12,1]],'#666b5d');
      cut(c,[[-10,-5],[2,-9],[10,-7],[5,-5]],'#a2a289');
      cut(c,[[-8,-7],[-4,-12],[5,-13],[9,-9],[3,-7]],'#717565');
      cut(c,[[-4,-12],[1,-14],[5,-13],[3,-11]],'#bbba99');
      cut(c,[[-3,-13],[-1,-17],[3,-17],[5,-14],[1,-12]],'#737767');
    });
  }
  const greenSpine=[[-.16,.87],[.025,.85],[.12,.789],[.189,.775],[.236,.741],[.287,.745],
    [.359,.675],[.395,.69],[.467,.607],[.512,.622],[.569,.558],[.603,.554],
    [.662,.452],[.697,.411],[.735,.403],[.768,.44],[.81,.526],[.852,.568],
    [.876,.647],[.931,.715],[.974,.789],[1.20,.826]];
  const trailPoints=[[-.10,.983],[.075,.92],[.224,.87],[.281,.849],[.171,.831],
    [.218,.809],[.389,.776],[.449,.742],[.325,.748],[.389,.719],[.531,.682],
    [.566,.652],[.492,.656],[.532,.63],[.63,.597],[.655,.563],[.61,.563],
    [.636,.533],[.687,.502],[.704,.48],[.682,.477],[.702,.447],[.725,.418],[.728,.409]];

  function trail(c,w,h,t,pan,count){
    const s=Math.min(h/620,w/510),drift=pan-.5;
    sky(c,w,h,['#f2e5cf','#ece5cf','#d8dfc7']);
    ridge(c,w,h,farCuts,h*.625,unfold(t,0,.40)*.73,drift*w*.010,
      ['#c5c6ab','#ddd5b6','#b7bda4','#c8ceb0']);
    const high=.638*h;
    ink(c,0,high,w,h-high,'#9fbfa8');
    // Island chains appear below the hikers' high viewpoint.
    cut(c,[[-.08*w,h*.613],[.12*w,h*.626],[.182*w,h*.641],[.29*w,h*.651],[.343*w,h*.65],[.39*w,h*.671],
      [.259*w,h*.667],[.214*w,h*.656],[.117*w,h*.648],[-.04*w,h*.646]],'#819984');
    cut(c,[[-.07*w,h*.663],[.135*w,h*.656],[.21*w,h*.673],[.303*w,h*.677],[.363*w,h*.697],
      [.25*w,h*.693],[.149*w,h*.676],[.063*w,h*.682],[-.07*w,h*.68]],'#74917c');
    waterMarks(c,w,high,h*.85,58,['#c4d6ba','#b4ceb6','#89ae99'],drift);
    const rightRidge=[[-.12,0],[.32,0],[.48,.045],[.527,.033],[.59,.105],[.632,.073],
      [.71,.146],[.785,.118],[.865,.214],[.898,.194],[.945,.238],[1.04,.162],[1.16,.20]];
    ridge(c,w,h,rightRidge,h*.701,unfold(t,.03,.47),drift*w*.020,
      ['#89a58d','#c7c6a1','#759881','#a1b298']);
    const rise=.018+.982*unfold(t,.055,.532);
    // A phone sees a closer crop of the ridge; its rock never stretches into a spire.
    const ridgeWidth=Math.max(w,h*.90);
    const shift=(w-ridgeWidth)*.67+drift*w*.036;
    const at=([x,y])=>[x*ridgeWidth+shift,(.993-(.993-y)*rise)*h];
    const crest=greenSpine.map(at);
    const ground=[...crest,[w*1.23,h*1.035],[-w*.16,h*1.035]];
    const paints=['#b5b88c','#a6ae82','#969f77','#829473','#929c73','#b7b990','#8c9c77'];
    cut(c,ground,'#9aa77e');
    c.save();path(c,ground);c.closePath();c.clip();
    const knees=greenSpine.map(([x,y],i)=>at([x-.04+.033*Math.sin(i*1.47),y+(1.04-y)*(.37+.095*Math.cos(i*1.31))]));
    for(let i=1;i<crest.length;i++){
      const a=crest[i-1],b=crest[i],f=knees[i-1],g=knees[i];
      const bottomA=at([greenSpine[i-1][0]*1.13-.19,1.05]), bottomB=at([greenSpine[i][0]*1.13-.19,1.05]);
      cut(c,[a,b,g],paints[(i+1)%paints.length]);cut(c,[a,g,f],paints[(2*i)%paints.length]);
      cut(c,[f,g,bottomB,bottomA],paints[(i*3+2)%paints.length]);
    }
    // The summit has a pale rocky cap and a darker north face that drops to the fjord.
    const walls=[
      [[[.731,.401],[.766,.44],[.764,.51],[.87,.721],[.81,.649],[.743,.552]],'#87947d'],
      [[[.731,.401],[.743,.552],[.762,.601],[.75,.528],[.746,.465]],'#aeae90'],
      [[[.766,.44],[.811,.526],[.835,.626],[.921,.767],[.87,.721],[.764,.51]],'#657f72'],
      [[[.809,.524],[.85,.566],[.875,.637],[.929,.718],[.967,.811],[.912,.746],[.835,.626]],'#83917b'],
      [[[.85,.566],[.875,.637],[.878,.661],[.851,.62]],'#b2b498'],
      [[[.646,.53],[.675,.46],[.705,.416],[.736,.405],[.717,.429],[.689,.469]],'#cfca9f']
    ];
    for(const [vertices,tint] of walls)cut(c,vertices.map(at),tint);
    for(let i=1;i<156;i++){
      const u=((i*163)%337)/337,v=.452+((i*131)%347)/347*.568;
      const [x,y]=at([u,v]),size=(.52+v)*s*(1+i%3);
      crease(c,[[x,y],[x+size*1.2,y-size*.54],[x+size*2.5,y-size*.64]],i%3?'#687e6554':'#e3d5a875',.72*s);
    }
    // Fragments of higher ground break the fold into slabs of mica and moss.
    for(const [u,v,span] of [[.03,.938,20],[.14,.958,33],[.166,.949,9],[.381,.872,17],
      [.403,.874,8],[.552,.817,19],[.572,.82,7],[.688,.735,12],[.522,.717,7],
      [.605,.602,4],[.813,.925,24],[.825,.918,9],[.882,.989,14],[.97,.945,23]]){
      const [x,y]=at([u,v]),r=span*s;
      cut(c,[[x-r*.6,y-.09*r],[x-r*.33,y-.32*r],[x+.15*r,y-.38*r],[x+r*.55,y-.09*r],[x+.24*r,y+.09*r]],'#899175');
      cut(c,[[x-r*.6,y-.09*r],[x-r*.33,y-.32*r],[x+.15*r,y-.38*r],[x-.03*r,y-.22*r]],'#c0bf99');
      cut(c,[[x-.03*r,y-.22*r],[x+.15*r,y-.38*r],[x+r*.55,y-.09*r],[x+.24*r,y+.09*r]],'#98a184');
    }
    // On a portrait crop the first turn still leads in from the viewer’s feet.
    const portraitCrop=clamp((1-w/ridgeWidth)*2.5);
    const road=trailPoints.map(([u,v])=>{
      const p=at([u,v]);
      return [mix(p[0],u*w+drift*w*.036,portraitCrop*ease(.64,.90,v)),p[1]];
    });
    const roadWidths=road.map((_,i)=>s*(.69+6.8*(1-i/(road.length-1))**1.5));
    ribbon(c,road.map(([x,y])=>[x,y+1.9*s*rise]),roadWidths.map(n=>n*1.1),'#998c69');
    ribbon(c,road,roadWidths,'#dcca99');
    for(let i=1;i<road.length;i++){
      const a=road[i-1],b=road[i];
      for(const f of [.22,.61]){
        const x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);
        const d=roadWidths[i]*.36;
        crease(c,[[x-d,y+d*.3],[x+d*.8,y-d*.25]],'#ac9b78',.6*s);
      }
    }
    c.restore();crease(c,crest,'#e2dab68a',1.2*s);
    const advance=ease(.07,.96,pan);
    const party=[
      {segment:14,start:.18,travel:.65,size:.75,color:'#bf4f68'},
      {segment:15,start:.24,travel:.66,size:.69,color:'#e5d5a7'},
      {segment:18,start:.17,travel:.65,size:.59,color:'#526f64'}
    ];
    for(const {segment,start,travel,size,color} of (count===2?[party[0],party[2]]:party)){
      const a=road[segment],b=road[segment+1];
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),unit=s*size;
      const stride=11.4,along=start+advance*travel,phase=(advance*travel*len/(unit*stride)+segment*.23)%1;
      placed(c,mix(a[0],b[0],along),mix(a[1],b[1],along),Math.sign(dx)*unit,unit,
        ()=>hiker(c,color,phase,stride,Math.abs(dx)/len,dy/len));
    }
    const peak=at([.728,.408]);
    placed(c,...peak,s,s,()=>cairn(c,.64));
    gull(c,w*.60+drift*w*.024,h*.345,s*.6,-.13);
  }

  function seatedFriend(c,jacket,hair,lean,pose,gesture){
    // Keep the seat planted as one friend points towards the low sun and another leans in.
    c.rotate(lean+(pose===2?-.07:pose===1?-.038:.025)*gesture);
    cut(c,[[-5,-19],[1,-22],[7,-20],[9,-12],[8,-4],[3,-1],[-6,-2],[-8,-6]],jacket);
    cut(c,[[4,-20],[7,-18],[9,-9],[7,-4],[4,-3],[3,-7]],'#3d514b');
    const skin=['#b38b71','#886b57','#a67f66'][pose];
    disc(c,.6,-24.6,4.5,skin);
    cut(c,[[-4,-24],[-4.6,-27],[-2,-30],[1.5,-30.1],[4,-28],[5.3,-25.3],[3.4,-23.7],[1.8,-25]],hair);
    cut(c,[[-7,-7],[-3,-6],[0,-1],[-2,1],[-10,1],[-16,-5],[-19,-5],[-17,-9],[-14,-10]],'#374944');
    if(pose===1){
      const raise=ease(0,.55,gesture), point=ease(.45,1,gesture);
      const elbow=[-7-raise-3*point,-10-8*raise-2*point];
      const wrist=[-11+5*raise-14*point,-11-16*raise-4*point];
      crease(c,[[-4,-17],elbow,wrist],jacket,3.5);
      crease(c,[wrist,[wrist[0]-1.4-2*gesture,wrist[1]-.8-1.6*gesture]],skin,1.8);
    }else if(pose===2){
      crease(c,[[6,-17],[10,-10],[12,-2]],jacket,3.1);
      crease(c,[[12,-2],[14,-1]],skin,1.7);
      disc(c,4.9,-25.1,2.1,hair);
    }else{
      crease(c,[[-5,-15],[-8,-10],[-13,-10]],jacket,3.1);
      crease(c,[[-4,-27],[-1,-28],[3,-27]],'#677264',2.1);
    }
    cut(c,[[-18,-7],[-20,-6],[-22,0],[-26,1],[-25,3],[-19,2],[-16,-3]],'#344540');
  }

  const sunsetIslets=[[-.18,.058],[-.09,.06],[.005,.043],[.047,.053],[.095,.027],
    [.142,.036],[.208,.009],[.258,.018],[.326,.003],[.374,.005],[.401,0],
    [.488,0],[.508,.008],[.535,.011],[.569,.029],[.583,.022],[.622,.057],[.645,.042],
    [.676,.068],[.706,.04],[.727,.046],[.768,.002],[.815,0],[.864,.03],[.899,.018],
    [.935,.057],[.962,.041],[1.007,.078],[1.19,.056]];
  function midnight(c,w,h,t,pan,count){
    const s=Math.min(h/610,w/485),drift=pan-.5;
    // Let the view settle first. A final dolly across the cape approaches the
    // seated friends, while the distant horizon moves only a fraction as much.
    const push=ease(.72,1,Math.min(t,pan)),portrait=clamp((1.45-w/h)/.8);
    const nearZoom=1+mix(1.30,.69,portrait)*push;
    const horizon=h*(.615-.021*push);
    sky(c,w,h,['#ede3d4','#f3e1c8','#f0cba9','#e9ad98']);
    const light=unfold(t,0,.48);
    const sunX=w*((w/h<.81?.608:.65)-mix(.075,.087,portrait)*push)+drift*8*s;
    const radius=Math.min(h*.103,w*.126)*(1+.095*push);
    const centerY=horizon-radius*(.32+.83*light)-h*.009*ease(.55,1,t);
    // Slender cuts of cirrus catch the low light without covering the type area.
    const highCloud=(x,y,k)=>{
      placed(c,x,y,k,k,()=>{
        cut(c,[[-85,0],[-63,-1],[-40,-4],[-13,-4],[5,-5],[29,-2],[59,-1],[85,1],
          [33,2],[6,1],[-24,2],[-61,2]],'#dfc2ab');
        crease(c,[[-64,2],[-13,1],[25,1],[67,2]],'#f5deb8',1);
      });
    };
    highCloud(w*.756+drift*17*s,h*.377,.69*s);
    highCloud(w*.548+drift*11*s,h*.448,.30*s);
    c.save();c.translate(sunX,centerY);c.scale(1,.33+.67*light);
    c.beginPath();c.arc(0,0,radius,0,tau);c.fillStyle='#eb8f80';c.fill();c.clip();
    const glow=c.createLinearGradient(0,-radius,0,radius);
    glow.addColorStop(0,'#f3ad8c');glow.addColorStop(.53,'#ed8d81');glow.addColorStop(1,'#dc6580');
    ink(c,-radius,-radius,2*radius,2*radius,glow);
    const strips=[.11,.21,.31,.43,.57,.72,.90];
    for(const a of strips){
      const y=a*radius;
      cut(c,[[-radius,y],[radius,y-radius*.009],[radius,y+radius*(.012+a*.023)],[-radius,y+radius*(.012+a*.023)]],'#f6c29f');
    }
    c.restore();
    ridge(c,w,Math.min(h,w*1.08),sunsetIslets,horizon,unfold(t,.055,.478),drift*w*.015,
      ['#998e8b','#c4a69c','#9d9190','#aa9991']);
    const sea=c.createLinearGradient(0,horizon,0,h);
    sea.addColorStop(0,'#c9aea0');sea.addColorStop(.29,'#afaaa0');sea.addColorStop(.67,'#8c9a91');sea.addColorStop(1,'#758980');
    ink(c,0,horizon,w,h-horizon,sea);
    crease(c,[[0,horizon],[w,horizon]],'#efc9a7',1.25*s);
    waterMarks(c,w,horizon,h,130,['#d0c1a8','#a6afa1','#91998d','#ddc3ab'],drift);
    // Reflection widens toward the viewer. Each gold strip breaks across a different wave.
    for(let i=1;i<=48;i++){
      const f=i/49, d=.003+Math.pow(f,1.67)*.37;
      const cy=horizon+d*h;
      const width=(.26+.77*f)*radius*(.68+.29*Math.cos(i*2.3)+.18*Math.sin(i*.84));
      const cx=sunX+radius*(.06+.16*f)*Math.sin(i*1.69+t*.87);
      const thick=(.45+Math.pow(f,1.45)*2.6)*s;
      const colors=['#f6d3ac','#edc29c','#dfb392','#f1cc9f'];
      cut(c,[[cx-width,cy],[cx-width*.47,cy-thick*.4],[cx+width*.03,cy],
        [cx+width*.59,cy-thick*.42],[cx+width,cy],[cx+width*.6,cy+thick*.62],
        [cx-width*.18,cy+thick],[cx-width*.67,cy+thick*.4]],colors[i%4]);
      if(i%3===0)cut(c,[[cx+width*1.13,cy+thick*.3],[cx+width*1.55,cy],[cx+width*1.8,cy+thick*.7],[cx+width*1.2,cy+thick]],'#eac6a1');
    }
    const rockRise=.035+.965*unfold(t,.11,.55);
    const anchorX=.807-mix(.095,.083,portrait)*push;
    const anchorY=.837-.044*push;
    const rockAt=([u,v])=>[
      (anchorX+(u-.807)*nearZoom)*w+drift*w*.044,
      (anchorY+(1.025-(1.025-v)*rockRise-.837)*nearZoom)*h
    ];
    const land=[[-.15,.921],[-.022,.877],[.066,.878],[.104,.892],[.148,.894],
      [.205,.924],[.277,.931],[.299,.944],[.372,.946],[.429,.968],[.506,.956],
      [.55,.926],[.589,.923],[.646,.881],[.688,.87],[.754,.841],[.793,.842],
      [.832,.813],[.872,.806],[.911,.817],[.965,.804],[1.17,.749],[1.17,1.04],[-.15,1.04]];
    cut(c,land.map(rockAt),'#53645d');
    const foreground=[
      [[[-.12,.921],[.051,.881],[.096,.892],[.157,.9],[.205,.926],[.132,.918],[.024,.932]],'#ab9f84'],
      [[[.021,.935],[.116,.922],[.165,.927],[.209,.947],[.26,.956],[.161,.944]],'#728073'],
      [[[.45,.969],[.562,.925],[.588,.924],[.646,.886],[.685,.875],[.76,.843],[.788,.845],[.854,.816],[.871,.811],
        [.848,.839],[.796,.859],[.726,.871],[.668,.908],[.594,.933],[.535,.961]],'#b5a287'],
      [[[.63,.91],[.742,.864],[.796,.858],[.849,.836],[.904,.824],[.957,.808],[1.16,.758],[1.14,.791],
        [.963,.83],[.886,.849],[.805,.872],[.713,.88]],'#898d7b'],
      [[[.467,1.04],[.611,.968],[.665,.939],[.714,.934],[.83,.905],[.902,.876],
        [1.13,.825],[1.16,1.04]],'#425a53']
    ];
    for(const [vertices,color] of foreground)cut(c,vertices.map(rockAt),color);
    for(let i=0;i<42;i++){
      const x=.712+((i*43)%97)/97*.43, y=.913+((i*27)%71)/71*.13;
      const [px,py]=rockAt([x,y]), k=s*(.9+(i%4)*.7);
      crease(c,[[px-k,py],[px,py-k*1.1],[px+k*.7,py-k*.6]],'#81958190',.9*s);
    }
    const group=rockAt([.807,.837]);
    const groupScale=Math.min(w*.00335,h*.00213)*nearZoom;
    const seats=[[-27,6,.80,'#7c7770','#535b50',.05],[-3,1,.93,'#955c66','#484c46',-.05],
      [19,-3,.86,'#677e70','#544c48',.07]];
    const gesture=ease(.19,.62,pan)*(1-.66*ease(.73,1,pan));
    for(let i=count===2?1:0;i<seats.length;i++){
      const [x,y,k,jacket,hair,lean]=seats[i];
      placed(c,group[0]+x*groupScale,group[1]+y*groupScale,groupScale*k,groupScale*k,
        ()=>seatedFriend(c,jacket,hair,lean,i,gesture));
    }
    gull(c,w*.779+drift*15*s,h*.452,s*.59,-.2);
    gull(c,w*.813+drift*14*s,h*.438,s*.41,.13);
  }

  const scenes={harbour,trail,midnight};
  function drawWilderIsland(canvas,options={}){
    const draw=scenes[options.place];
    if(!canvas || typeof draw!=='function')return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h)return;
    const density=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(2_400_000/(w*h)));
    const pw=Math.max(1,Math.floor(w*density)),ph=Math.max(1,Math.floor(h*density));
    if(canvas.width!==pw)canvas.width=pw;
    if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(pw/w,0,0,ph/h,0,0);
    c.lineJoin='round';c.lineCap='round';
    const t=clamp(options.t??1);
    draw(c,w,h,t,clamp(options.pan??t),options.count===2?2:3,options.harbourTime);
  }
  window.drawWilderIsland=drawWilderIsland;
})();
