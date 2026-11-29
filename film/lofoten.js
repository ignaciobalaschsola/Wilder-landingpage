/* An original cut-paper fjord. Every upright piece has a hinge on the same ticket. */
(() => {
  'use strict';

  const ink = '#2b1219';
  const paper = '#f2e5cf';
  const oat = '#e7d5b6';
  const biscuit = '#d6bc94';
  const pink = '#ec4274';
  const green = '#3fa77d';
  const tau = Math.PI * 2;
  const limit = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const interpolate = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

  // x goes east along the card. z goes toward the front edge. Heights are projected upward.
  function project(x, z, height = 0) {
    return [77 + x - z * 0.21, 274 + 0.061 * x + 0.56 * z - height];
  }

  function polygon(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function line(ctx, points, tint, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.strokeStyle = tint;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  const ground = points => points.map(([x, z, h]) => project(x, z, h));
  const footPath = [
    [10, 1], [831, 1], [842, 13], [842, 114], [836, 117], [832, 124], [831, 134],
    [833, 144], [837, 150], [842, 153], [842, 257], [831, 269], [9, 269],
    [0, 257], [0, 151], [6, 149], [11, 142], [12, 132], [10, 122], [6, 116],
    [0, 113], [0, 13]
  ];

  function hinge(t, from, to) {
    const f = limit((t - from) / (to - from));
    const a = (f * f * (3 - 2 * f)) * Math.PI * 0.495;
    return { rise: Math.sin(a), fold: Math.cos(a) };
  }

  function folded(x, z, height, joint) {
    return project(x, z + 0.51 * height * joint.fold, height * joint.rise);
  }

  function ticket(ctx) {
    const outline = ground(footPath);
    ctx.save();
    ctx.shadowColor = '#3c241b38';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 9;
    polygon(ctx, outline.map(([x, y]) => [x + 2, y + 5]), '#b59a71');
    ctx.restore();
    polygon(ctx, outline.map(([x, y]) => [x, y + 4]), '#ad9271');
    polygon(ctx, outline, paper, biscuit, 1.2);
    line(ctx, ground([[12, 264], [827, 264], [835, 255]]), '#fcf3e4', 1.2);
    ctx.save();
    ctx.setLineDash([2.4, 4]);
    for (const x of [25, 817]) line(ctx, ground([[x, 10], [x, 258]]), '#a59070', 1.2);
    ctx.restore();
    polygon(ctx, ground([[36, 13], [805, 13], [805, 247], [36, 247]]), '#ebddc2');
    for (let i = 0; i < 28; i++) {
      const x = 42 + i * 27.8;
      const z = 253 + (i % 3);
      line(ctx, ground([[x, z], [x + 6 + (i % 4), z]]), '#ccb89b', 0.65);
    }
  }

  // Invert the ground projection at the viewport corners to carry the water
  // right up to the screen edges during a pan, at any camera scale.
  function visibleGround(x,y,scale,width,height) {
    const corners=[[0,0],[width,0],[width,height],[0,height]].map(([px,py])=>{
      const dx=(px-x)/scale-77,dy=(py-y)/scale-274;
      const z=(dy-.061*dx)/(.56+.061*.21);
      return [dx+.21*z,z];
    });
    return {
      left:Math.min(36,...corners.map(p=>p[0]))-2,right:Math.max(805,...corners.map(p=>p[0]))+2,
      back:Math.max(100,Math.min(...corners.map(p=>p[1]))-2),front:Math.max(245,...corners.map(p=>p[1]))+2,
      stride:2**Math.max(0,Math.ceil(Math.log2(Math.sqrt(width*height/1_500_000)/scale)))
    };
  }
  function tide(ctx,world) {
    const basin = [[36, 63], [184, 54], [311, 73], [438, 64], [546, 51], [805, 57],
      [805, 236], [682, 237], [612, 242], [520, 237], [399, 244], [284, 239],
      [211, 241], [138, 235], [36, 239]];
    if(world){
      polygon(ctx,ground([[world.left,36],[world.right,36],[world.right,world.front],[world.left,world.front]]),'#88b8a2');
    }
    polygon(ctx, ground(basin), '#88b8a2');
    function current(back,front,tint){
      const sides=world?[[world.right,back.at(-1)[1]],[world.right,front[0][1]]]:[];
      const ends=world?[[world.left,front.at(-1)[1]],[world.left,back[0][1]]]:[];
      polygon(ctx,ground([...back,...sides,...front,...ends]),tint);
    }
    current([[36, 103], [176, 88], [257, 110], [372, 120], [530, 91], [670, 70], [805, 88]],
      [[805, 112], [651, 110], [473, 138], [281, 132], [127, 115], [36, 128]], '#6ba38b');
    current([[36, 202], [170, 183], [252, 189], [367, 164], [496, 171], [620, 153], [743, 158], [805, 148]],
      [[805, 177], [663, 174], [544, 184], [427, 188], [336, 181], [199, 210], [81, 204], [36, 215]], '#9ac5ad');
    ctx.save();
    ctx.globalAlpha=.19;
    polygon(ctx,ground([[41,160],[158,154],[246,162],[374,147],[461,152],[579,131],
      [681,135],[782,128],[695,142],[579,138],[462,158],[373,152],[251,169],[160,159]]),green);
    ctx.restore();

    for (let i = 0; i < 72; i++) {
      const x = 43 + (i * 101) % 724;
      const z = 110 + (i * 47) % 123;
      const length = 5 + (i * 13) % 36;
      const tint = ['#c5d8bc', '#a7cdb2', '#74a78d', '#619980'][i % 4];
      line(ctx, ground([[x, z], [x + length * .41, z - 1.3], [x + length, z]]), tint, i % 6 === 0 ? 1.6 : 1);
    }
    if(world){
      const dx=88*world.stride,dz=26*world.stride;
      const ripples=[new Path2D(),new Path2D()];
      for(let row=Math.floor(world.back/dz);row<=world.front/dz;row++){
        for(let col=Math.floor(world.left/dx);col<=world.right/dx;col++){
          const seed=Math.imul(row+13,73487)^Math.imul(col+19,19417);
          const x=(col+.14+((seed>>>8)&255)/390)*dx,z=(row+.15+(seed&255)/400)*dz;
          if(x>30&&x<815&&z<243)continue;
          const path=ripples[(seed>>>3)&1],length=10+((seed>>>4)&31);
          path.moveTo(...project(x,z));path.lineTo(...project(x+length*.4,z-1.1));path.lineTo(...project(x+length,z));
        }
      }
      ctx.lineWidth=1;
      ctx.strokeStyle='#a7cdb2';ctx.stroke(ripples[0]);
      ctx.strokeStyle='#74a78d';ctx.stroke(ripples[1]);
    }
    line(ctx, ground([[57, 230], [150, 218], [224, 223], [324, 200], [380, 202]]), '#c5d5b7', 1);
    line(ctx, ground([[553, 213], [621, 205], [662, 207], [711, 201]]), '#68967f', 1);
    line(ctx, ground([[416, 16], [416, 241]]), '#6d6c4933', 1);
    line(ctx, ground([[418, 16], [418, 241]]), '#fcf3dd55', 1);
  }

  const back = [
    [46,4], [82,43], [112,34], [161,100], [202,68], [236,107], [264,89], [307,143],
    [337,117], [379,173], [406,145], [449,167], [480,151], [525,212], [552,170],
    [582,187], [620,139], [665,181], [698,130], [735,159], [772,111], [800,69]
  ];
  const massif = [
    [189,4], [235,40], [259,37], [306,86], [331,73], [383,146], [401,134],
    [445,210], [461,190], [496,245], [512,236], [535,280], [550,246],
    [567,238], [595,181], [613,198], [634,160], [665,206], [686,178],
    [700,183], [724,154], [744,160], [776,106], [800,83]
  ];
  const front = [
    [42,17], [56,27], [84,49], [104,46], [145,114], [159,107], [188,152],
    [203,128], [219,126], [242,96], [259,105], [294,67], [319,76], [349,37],
    [375,42], [402,16], [430,3]
  ];
  const right = [[600,3],[642,22],[681,31],[706,63],[723,58],[752,94],[768,77],[785,80],[801,56]];
  const ridgePaint = {
    back: ['#baac8f','#d7c3a1','#efdab5','#b9ac8c','#e7d3b1','#c6b394'],
    main: ['#567d6b','#89a389','#b8b99b','#577665','#9dac90','#73917b'],
    near: ['#37644f','#688e72','#a7aa84','#51775c','#879a77','#477056'],
    head: ['#4d6b54','#7c8b66','#a1a27c','#5d785c','#95a484','#66805f']
  };

  // A common irregular crease row makes adjoining facets meet along continuous folds.
  function ridge(ctx, profile, z, joint, colors, snowLine = Infinity) {
    const peaks = [], folds = [], feet = [];
    for (let i = 0; i < profile.length; i++) {
      const [x, height] = profile[i];
      peaks.push(folded(x, z, height, joint));
      const jog = i === 0 || i === profile.length - 1 ? 0 : Math.sin(i * 1.67) * 9;
      folds.push(folded(x + jog, z + 8, height * (.38 + .13 * Math.sin(i * .92)), joint));
      feet.push(project(x + jog * .48, z + 17, 0));
    }
    polygon(ctx, [...peaks, ...feet.slice().reverse()], colors[0]);
    for (let i = 0; i < profile.length - 1; i++) {
      const up = profile[i+1][1] > profile[i][1];
      const top = up ? colors[2] : colors[0];
      polygon(ctx, [peaks[i], peaks[i+1], folds[i+(up?1:0)]], top);
      polygon(ctx, up ? [peaks[i],folds[i+1],folds[i]] : [peaks[i+1],folds[i+1],folds[i]], up ? colors[4] : colors[1]);
      polygon(ctx, [folds[i], folds[i+1], feet[i+1], feet[i]], up ? colors[1] : colors[3]);
      polygon(ctx, [folds[i+(up?1:0)], feet[i+1], feet[i]], up ? colors[5] : colors[0]);
      if ((i + 1) % 4 === 0) {
        const end = interpolate(folds[i], feet[i], .73);
        line(ctx, [interpolate(peaks[i], folds[i], .1), folds[i], end], '#faf0d44a', 1.15);
      }
      if (up && i % 3 === 0) {
        for (let j = 1; j <= 3; j++) {
          const a = interpolate(peaks[i+1], peaks[i], j * .075 + .1);
          const b = interpolate(peaks[i+1], folds[i+1], j * .09 + .12);
          line(ctx,[a,b],'#29483a36',.8);
        }
      }
    }
    for (let i = 1; i < profile.length-1; i++) {
      if (profile[i][1] < snowLine || profile[i][1] <= profile[i-1][1] || profile[i][1] <= profile[i+1][1]) continue;
      const left = interpolate(peaks[i], peaks[i-1], .45);
      const middle = interpolate(peaks[i], folds[i], .19);
      const edge = interpolate(peaks[i], peaks[i+1], .35);
      polygon(ctx,[peaks[i],left,interpolate(left,middle,.4),interpolate(peaks[i],folds[i],.1),middle], '#e8ddbf');
      polygon(ctx,[peaks[i],middle,edge], '#aeb9a0');
    }
    line(ctx, peaks, '#f5e5c885', .95);
  }

  function daylight(ctx, joint) {
    const center = folded(238,25,171,joint);
    const radius = 38;
    const squash = mix(.31, 1, joint.rise);
    // The sun is a printed paper disc with a narrow support behind the foothills.
    polygon(ctx,[folded(234,25,10,joint),folded(242,25,10,joint),
      folded(242,25,145,joint),folded(234,25,145,joint)],'#dfcfad');
    ctx.save();
    ctx.translate(...center);
    ctx.scale(1,squash);
    ctx.beginPath(); ctx.arc(0,0,radius,0,tau);ctx.fillStyle=pink;ctx.fill();
    ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.clip();
    for(let i=0;i<5;i++) line(ctx,[[-40,17+i*5],[40,17+i*5]],'#f5bea8',.8+i*.28);
    ctx.restore();
  }

  function beach(ctx, vertices) {
    const points = ground(vertices);
    polygon(ctx, points.map(([x,y])=>[x,y+3]), '#426555');
    polygon(ctx, points, '#b5ae89');
    const coast = points.slice(2);
    line(ctx,coast,'#e7dbba',2.2);
  }

  function pier(ctx,x,z,width,joint) {
    const depth=12;
    const at=(a,b,h)=>folded(a,b,h,joint);
    for(let i=0;i<=width;i+=22){
      line(ctx,[at(x+i,z+depth,11),at(x+i,z+depth,0)],'#674e40',2);
    }
    polygon(ctx,[at(x,z,11),at(x+width,z,11),at(x+width,z+depth,11),at(x,z+depth,11)], '#c9ac88');
    line(ctx,[at(x,z+depth,10),at(x+width,z+depth,10)],'#6e5c49',2);
    for(let i=4;i<width;i+=7)line(ctx,[at(x+i,z+1,11.2),at(x+i,z+depth-1,11.2)],'#9d866d',.7);
  }

  function cabin(ctx,x,z,w,length,h,joint,tint) {
    const at=(a,b,c)=>folded(x+a,z+b,c,joint);
    const floor=8, eaves=floor+h, peak=eaves+w*.39;
    const roof=at(w*.5,length+2.5,peak+1);
    const wall = tint === 'cream' ? oat : tint === 'dark' ? '#b35166' : pink;
    const side = tint === 'cream' ? '#b8966f' : tint === 'dark' ? '#792f49' : '#a7435b';
    for(const a of [1,w-1])line(ctx,[at(a,length,floor),at(a,length,0)],ink,2);
    polygon(ctx,[at(w,0,floor),at(w,length,floor),at(w,length,eaves),at(w,0,eaves)],side);
    polygon(ctx,[at(0,length,floor),at(w,length,floor),at(w,length,eaves),at(w*.5,length,peak),at(0,length,eaves)],wall);
    for(let a=4;a<w;a+=4.4)line(ctx,[at(a,length,floor+1),at(a,length,eaves-1)],'#563e3a50',.75);
    for(let d=6;d<length-3;d+=8){
      polygon(ctx,[at(w,d,eaves-5),at(w,d+4,eaves-5),at(w,d+4,eaves-11),at(w,d,eaves-11)],'#e2d3b4');
    }
    polygon(ctx,[at(-1.8,-2,eaves),at(w*.5,-2,peak+1),roof,at(-1.8,length+2.5,eaves)], '#62756a');
    polygon(ctx,[at(w*.5,-2,peak+1),at(w+2,-2,eaves),at(w+2,length+2.5,eaves),roof], '#374b45');
    line(ctx,[at(-1.8,length+2.5,eaves),roof,at(w+2,length+2.5,eaves)],'#fae2be',1.65);
    const cx=w*.49;
    polygon(ctx,[at(cx-3.5,length+.18,eaves-4),at(cx+3.5,length+.18,eaves-4),
      at(cx+3.5,length+.18,eaves-12),at(cx-3.5,length+.18,eaves-12)],'#374c43','#eee0c6',1.1);
    line(ctx,[at(cx,length+.2,eaves-4),at(cx,length+.2,eaves-12)],'#eee0c6',.85);
    if (w>29) {
      const a=w*.74;
      polygon(ctx,[at(a,length+.18,floor),at(a+4.5,length+.18,floor),at(a+4.5,length+.18,floor+8),at(a,length+.18,floor+8)],'#613947');
    }
  }

  function boat(ctx,x,z,joint) {
    const at=(a,b,h)=>folded(x+a,z+b,h,joint);
    const base=at(0,0,0);
    line(ctx,[[base[0]-16,base[1]+3],[base[0]+4,base[1]+4],[base[0]+22,base[1]+2]],'#dbe3ca',1.4);
    polygon(ctx,[at(-15,-3,2),at(14,-3,2),at(20,0,4),at(10,6,1),at(-10,6,1),at(-17,2,4)],'#693949');
    polygon(ctx,[at(-15,-3,4),at(13,-3,4),at(20,0,5),at(11,4,4),at(-12,4,4),at(-17,2,5)],'#e9dfc5');
    polygon(ctx,[at(-6,-2,5),at(5,-2,5),at(5,1,10),at(-6,1,10)],'#df6377');
    line(ctx,[at(-1,-1,10),at(-1,-1,21)],'#5d5d48',1.2);
  }

  function fieldShadows(ctx,joint) {
    ctx.save();
    ctx.globalAlpha=joint.rise*.09;
    polygon(ctx,ground([[44,111],[368,99],[521,53],[584,60],[761,82],[801,80],
      [788,119],[712,126],[638,111],[552,152],[408,147],[366,173],[228,142],[159,150],[43,136]]),'#263d31');
    ctx.restore();
  }

  function village(ctx,up) {
    beach(ctx,[[36,84],[318,93],[345,111],[319,124],[265,125],[247,145],[222,153],
      [194,149],[171,157],[130,150],[108,156],[82,146],[52,150],[36,146]]);
    beach(ctx,[[696,80],[805,79],[805,139],[783,141],[770,132],[752,135],[737,127],
      [700,130],[676,121],[648,120],[625,115],[652,107]]);
    polygon(ctx,ground([[37,101],[146,109],[205,106],[244,117],[311,112],[317,117],
      [246,122],[204,111],[147,114],[36,106]]),'#decdab');
    pier(ctx,110,141,111,up);
    pier(ctx,707,119,61,up);
    cabin(ctx,79,104,24,22,13,up,'cream');
    cabin(ctx,131,98,24,24,16,up,'dark');
    cabin(ctx,167,110,29,24,18,up,'cream');
    cabin(ctx,204,108,23,21,14,up,'pink');
    cabin(ctx,106,119,27,22,18,up,'pink');
    cabin(ctx,141,124,24,19,15,up,'dark');
    cabin(ctx,184,132,31,19,18,up,'pink');
    cabin(ctx,708,100,23,17,14,up,'cream');
    cabin(ctx,743,102,27,20,18,up,'dark');
    boat(ctx,243,173,up);
    boat(ctx,654,168,up);
    for(const [x,z,w] of [[339,124,20],[366,132,9],[619,123,14],[782,153,11]]) {
      polygon(ctx,ground([[x,z+4],[x+w*.28,z-1,2],[x+w*.61,z-3,3],[x+w,z+2],[x+w*.84,z+4]]),'#74836a');
    }
  }

  function drawWilderPopUp(canvas, fraction = 1, framing) {
    if (!canvas || !canvas.clientWidth || !canvas.clientHeight) return;
    const width=canvas.clientWidth, height=canvas.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(2_400_000/(width*height)));
    const pixelsW=Math.max(1,Math.floor(width*dpr)),pixelsH=Math.max(1,Math.floor(height*dpr));
    if(canvas.width!==pixelsW)canvas.width=pixelsW;
    if(canvas.height!==pixelsH)canvas.height=pixelsH;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,pixelsW,pixelsH);
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(width/938,height/493);
    const x=Number.isFinite(framing?.x)?framing.x:(width-938*scale)/2;
    const y=Number.isFinite(framing?.y)?framing.y:(height-493*scale)/2;
    const pixelX=pixelsW/width,pixelY=pixelsH/height;
    ctx.setTransform(scale*pixelX,0,0,scale*pixelY,x*pixelX,y*pixelY);
    ctx.lineJoin='round';ctx.lineCap='round';
    const t=limit(Number.isFinite(fraction)?fraction:1);
    const far=hinge(t,.0,.70),main=hinge(t,.10,.84),near=hinge(t,.22,.9),houses=hinge(t,.42,1);
    const world=framing?.openWorld?visibleGround(x,y,scale,width,height):null;
    if(!world)ticket(ctx);
    tide(ctx,world);
    fieldShadows(ctx,main);
    daylight(ctx,far);
    if(world)ridge(ctx,[[800,69],[825,64],[863,38],[879,42],[914,19],[952,11],[978,0]],22,far,ridgePaint.back);
    ridge(ctx,back,22,far,ridgePaint.back,170);
    if(world)ridge(ctx,[[800,83],[818,79],[851,50],[867,57],[890,32],[914,23],[937,0]],46,main,ridgePaint.main);
    ridge(ctx,massif,46,main,ridgePaint.main,174);
    if(world)ridge(ctx,[[-29,0],[-6,7],[9,5],[25,13],[42,17]],89,near,ridgePaint.near);
    ridge(ctx,front,89,near,ridgePaint.near,128);
    if(world)ridge(ctx,[[801,56],[825,49],[844,27],[865,29],[891,12],[913,0]],83,near,ridgePaint.head);
    ridge(ctx,right,83,near,ridgePaint.head);
    village(ctx,houses);
  }

  window.drawWilderPopUp = drawWilderPopUp;
})();
