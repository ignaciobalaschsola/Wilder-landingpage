/* A paper hand enters from the right. The pinch, not the wrist, is the origin. */
(() => {
  'use strict';
  const skin={
    ticket:{base:'#cf9a74',light:'#ddb08a',lit:'#e7bd98',shade:'#bb8867',deep:'#a67558',nail:'#e0b398',crease:'#b78163',coat:'#627d6c',fold:'#536e60',rim:'#a3ad91',seam:'#9ca58a'},
    share:{base:'#aa795a',light:'#bf8d69',lit:'#ce9c76',shade:'#956a50',deep:'#845f4a',nail:'#c49476',crease:'#986b51',coat:'#9b796d',fold:'#876b61',rim:'#c2a18b',seam:'#bf9d8a'}
  };
  const pieces=new Map();
  function path(d){
    if(!pieces.has(d))pieces.set(d,new Path2D(d));
    return pieces.get(d);
  }
  function cut(c,d,colour){c.fillStyle=colour;c.fill(path(d));}
  function score(c,d,colour,width=1){
    c.strokeStyle=colour;c.lineWidth=width;c.stroke(path(d));
  }
  function sleeve(c,k){
    // The forearm broadens to the elbow, then the upper sleeve bends towards
    // the shoulder with parallel sides, even in a very wide camera framing.
    cut(c,'M125 25 Q150 26 180 38 Q270 55 353 90 Q374 98 392 111 Q407 120 424 134 L3633 2295 3582 2375 377 225 Q349 206 329 194 Q234 146 169 105 Q141 88 119 80Z',k.coat);
    cut(c,'M140 31 Q234 43 325 84 L379 110 Q302 87 223 73Z',k.fold);
    cut(c,'M164 95 Q233 124 293 147 Q322 159 358 187 L389 221 Q360 205 330 189 Q241 148 164 95Z',k.fold);
    score(c,'M350 112 Q375 126 391 149 M369 127 Q387 140 399 155',k.fold,2.1);
    cut(c,'M124 24 L147 32 132 86 111 76 Z',k.rim);
    cut(c,'M139 30 L147 32 132 86 125 83 Z',k.fold);
    score(c,'M142 34 L130 80',k.seam,.9);
    // A folded shirt cuff sits between skin and the green wool sleeve.
    cut(c,'M116 26 L126 28 114 79 105 73 Z','#e5d4b2');
    cut(c,'M116 63 L118 69 114 79 105 73 Z','#cdbb9c');
  }
  function fingers(c,k){
    // Three fingertips curl loosely into the palm behind the index finger.
    cut(c,'M64 6 Q54 7 49 15 L48 24 Q47 32 51 38 L58 45 Q63 48 67 44 L76 29 83 20 Z',k.shade);
    cut(c,'M68 22 Q59 25 54 32 L54 39 60 48 Q64 52 69 49 L78 38 83 26 Z',k.deep);
    cut(c,'M74 27 Q64 35 62 40 L64 48 70 54 Q75 57 80 50 L86 38 90 30 Z',k.shade);
    cut(c,'M82 35 Q77 38 72 45 L73 51 79 55 Q84 56 89 49 L95 41 Z',k.deep);
    cut(c,'M53 18 L57 14 63 16 58 24 55 29 51 28 Z',k.light);
    cut(c,'M58 34 Q58 28 64 25 L67 26 61 34 60 37 Z',k.base);
    cut(c,'M69 40 Q69 36 74 33 L77 33 71 42 Z',k.base);
  }
  function palmAndFingers(c,k) {
    sleeve(c,k);fingers(c,k);
    // The index arcs around the paper; the narrow opening between finger and thumb
    // keeps the grasp readable against the cream stationery.
    cut(c,'M119 28 Q107 25 100 19 L86 8 Q75 -1 66 -4 L48 -14 Q43 -17 36 -16 L19 -13 Q13 -13 8 -9 L.2 -3.3 Q-2.5 -.7 -.5 1.2 Q2.7 3.2 7.6 1.8 L21.6 -3.2 37.3 -4.5 Q42 -4.3 46.6 -.5 L58 10 65 22 Q70 34 72 47 L82 59 103 72 Q108 75 114 74 L126 29 Z',k.base);
    cut(c,'M0 -2.1 L10 -10.2 20 -13 37 -16 47 -14 61 -7 55 -5.1 42 -10.6 23 -8.3 11.5 -4.1 4 1 Z',k.lit);
    cut(c,'M22 -3.3 L36.6 -5.7 43.5 -4.7 56 4.2 64.5 13.8 66 22 58 10 46 -.5 38 -4.2 Z',k.shade);
    cut(c,'M53 -9.5 L65 -5.5 78 .8 92 13 86 17 73 9.4 63 -2.6 Z',k.light);
    cut(c,'M86 16 L100 20 111 25 120 28 111 36 98 29 Z',k.light);
    cut(c,'M84 35 L100 27 113 32 103 47 95 53 76 51 Z',k.light);
    cut(c,'M97 51 L111 42 119 34 114 66 111 72 104 70 98 63 Z',k.shade);
    score(c,'M35 -6.3 Q37 -8 38 -9.8',k.crease,.76);
    score(c,'M40 -6.4 L41 -8.4',k.crease,.51);
    score(c,'M69 6.6 Q72 5.2 75.5 6.5',k.crease,.8);
    score(c,'M83 19 Q86.3 17.8 89 17.6',k.crease,.65);
  }
  function thumb(c,k,flex,articulate) {
    // When the pinch opens, the thumb swings away from the index at its joint in the palm.
    c.save();
    if(articulate){c.translate(66,40);c.rotate(-.27*(1-flex));c.translate(-66,-40);}
    c.transform(1,0,0,1-.047*flex,0,0);
    cut(c,'M0 .3 Q-2.5 1.3 -1.6 5.0 Q.8 9.4 4.1 12.0 L14.1 20.5 Q19.0 24.4 26 25.4 L39.2 31.5 Q49.4 38.8 55.7 45.1 Q63.3 54.6 74.7 60.1 Q85.6 65.1 97.0 66.1 L109.5 71.1 117.5 50.2 Q109.3 49.0 102.1 41.4 Q96.6 33.1 88.1 29.4 Q75.2 24.3 64.3 28.6 L51 28.9 36 20.6 24.4 15.2 12.3 4.5 Q6.8 .2 0 .3 Z',k.base);
    cut(c,'M0 .4 Q6.5 .3 12 4.5 L24.3 15.1 36 20.5 51.5 28.7 66 28.0 62.3 33.0 50 33.6 34.2 25.9 20.4 21.3 10 11.7 Z',k.light);
    cut(c,'M54.2 40.2 L71 48.3 86.8 55.4 97.4 55.6 109.5 61.7 110 71.1 97 66.2 81.6 63.0 70.5 57.8 61.7 52.0 Z',k.shade);
    cut(c,'M73 31.6 L86.6 29.4 94.7 33.9 85.1 35.7 74.7 41.5 62.7 39.3 Z',k.light);
    // A small nail and two tiny knuckle creases catch the same window light.
    cut(c,'M1.1 1.2 Q4.3 .9 8.9 3.5 L14.1 7.8 Q14.6 9.5 12.9 10.2 L8.5 9.1 3.1 5.2 Q1.8 3.7 1.1 1.2 Z',k.nail);
    score(c,'M3.2 2.1 Q7.7 2.7 10.4 5.2',k.lit,.73);
    score(c,'M23.7 18.4 Q22.3 20.5 21.5 21.8 M26.6 19.4 L25.1 21.5',k.crease,.75);
    score(c,'M69.2 44.7 Q75.1 40.3 80.3 39',k.crease,.77);
    c.restore();
    score(c,'M111.3 45.4 Q112.7 40.5 115.1 37',k.crease,.75);
  }
  // Draw in the paper slip's local coordinates so the pinch follows its edge
  // through its actual rotation, lift and withdrawal.
  window.paintWilderHand=function paintWilderHand(c,pose,x,y,size,flex,layer){
    c.save();c.translate(x,y);c.scale(size,size);
    c.rotate((pose==='share'?-.11:-.045)+.024*(flex-.5));
    c.lineCap='round';c.lineJoin='round';
    if(layer!=='front')palmAndFingers(c,skin[pose]);
    if(layer!=='back')thumb(c,skin[pose],flex,Boolean(layer));
    c.restore();
  };
})();
