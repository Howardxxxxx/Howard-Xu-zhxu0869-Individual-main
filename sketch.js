// Setup
const COL_Y=[245,208,40],COL_R=[206,41,35],COL_B=[44,96,185],COL_C=[210, 205, 195],COL_K=[20];
const BAND_RATIO= 0.025, HEADER_TEXT= 'TIME-BASED CAT', EPS= 0.015, BUILD_DURATION= 12000, EAT_DURATION= 18000,ANIM_DUR = 600;
let vertsB= [], horzsB = [], filledCells = new Map();

let nextVerticalB = Math.random() < 0.5;

let animating= false;
let animStart= 0;
let animBand= null;
let action ='band';

let headerColors =[];
let headerLastUpdate = 0;
let cycleStart = 0;

let catImg;
let catPath =[];
let eatenCells = new Set();
let catPhaseStarted = false;
let catX = 0, catY = 0;
let catStartX = 0, catStartY = 0;

const CAT_EAT_PORTION =1.0, CAT_ENTRANCE_FRAC= 0.25, CAT_EAT_SPEED= 2.0;

function preload() {
  catImg = loadImage('cat.png');
}

function setup() {createCanvas(windowWidth, windowHeight);
  frameRate(60);
  noStroke();
  textFont('sans-serif');
  headerInit();
  headerColorsReset();
  timerNext();

  cycleStart = millis();
}

// Resize
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  headerLayout();
}

// Draw
function draw() {
  background(255);
  headerDraw();

  const now= millis();
  let elapsed = now - cycleStart;
  const total = BUILD_DURATION +EAT_DURATION;

  if(elapsed > total) {resetAllState();
    cycleStart =now;
    elapsed =0;
  }

  const inBuildPhase = elapsed <BUILD_DURATION;
  const inEatPhase= !inBuildPhase;

  if(inBuildPhase) {
    catPhaseStarted = false;
    eatenCells.clear();
  } else {
    updateCatState(elapsed);
  }

  cellsDrawPhase(inEatPhase);

  const t = bandThickness();
  drawBands(vertsB, horzsB, t, color(...COL_K));

  if(inEatPhase && catImg && catPath.length > 0) {
    imageMode(CENTER);
    const size = min(width, height) *0.12;
    image(catImg, catX, catY, size, size);
  }

  if(animating && action ==='band') {
    bandAnim(animBand, color(...COL_K), t);
  }

  if(now - headerLastUpdate > 1000) headerColorsReset();

  if(animating && (now - animStart) >= ANIM_DUR) {
    animating = false;
    finalizeBand(animBand);
    timerNext();
  }
}

// Measure
function bandThickness() { return min(width, height) * BAND_RATIO;}
// Timer
function timerNext() {setTimeout(() => beginNext(), 350);}

function inBuildPhaseNow() {
  const now= millis();
  const delta = now -cycleStart;
  return delta < BUILD_DURATION;
}
// Next
function beginNext() {
  if (!inBuildPhaseNow()) return;
  animStart = millis();
  animating = true;
  const haveCells = vertsB.length>= 2 && horzsB.length >= 2;
  action = haveCells ? (action=== 'band'?'fill':'band') :'band';

  if(action==='band'){animBand=nextBand();} 
  else {
    const fillsPerStep = 2;
    for(let n = 0; n < fillsPerStep; n++) {
      const f = cellPick();
      if(f) cellFinalize(f);
    }
    animating = false;
    timerNext();
  }
}

// Band
function nextBand() {
  const margin=0.05, vertical = nextVerticalB;
  nextVerticalB=!nextVerticalB;
  return {vertical,
    posRel:random(margin, 1 - margin),
    direction: random(['forward', 'backward'])};
}

// Animate
function bandAnim(b, col, t) {
  const p = constrain((millis()-animStart)/ANIM_DUR,0,1);
  fill(col);
  if(b.vertical){
    const x= b.posRel*width;
    const len=height*p;
    rectMode(CENTER);
    if(b.direction==='forward')rect(x,len/2,t,len);
    else rect(x, height -len/2,t,len);
  } else {
    const y= b.posRel*height;
    const len= width*p;
    rectMode(CENTER);
    if(b.direction==='forward') rect(len/ 2,y,len,t);
    else rect(width -len/2,y,len,t);
  }
}

function finalizeBand(b){
  const pos= b.posRel;
  const vertical =b.vertical;

  if(vertical){
    vertsB.push(pos);
    mergeNear(vertsB);
    splitFilled('v',indexOfLine(vertsB, pos));
  } else{
    horzsB.push(pos);
    mergeNear(horzsB);
    splitFilled('h',indexOfLine(horzsB, pos));
  }
}

function mergeNear(arr) {
  arr.sort((a, b)=>a-b);
  const out =[];
  let i =0;
  while (i <arr.length) {
    let j =i+1;
    let s =arr[i];
    let c =1;
    while (j < arr.length && Math.abs(arr[j]-arr[i])<EPS) {
      s+= arr[j];
      c++;
      j++;
    }
    out.push(s/c);
    i = j;
  }

  arr.length =0;
  for(const v of out) arr.push(v);
}

function indexOfLine(arr, pos) {
  for(let i = 0; i < arr.length; i++){
    if(Math.abs(arr[i] - pos) <1e-4)return i;
  }
  return 0;
}

function splitFilled(ori,k) {
  const keys=[...filledCells.keys()];

  if(ori==='v') {
    for (const key of keys) {
      const [is, js]=key.split('|');
      const i=int(is), j=int(js);
      if (i===k-1) {
        const col= filledCells.get(key).color;
        const right=`${k}|${j}`;
        if (!filledCells.has(right)) filledCells.set(right,{color:col});
      }
    }
  } else{
    for (const key of keys) {
      const [is, js] = key.split('|');
      const i =int(is), j = int(js);
      if(j ===k - 1) {
        const col =filledCells.get(key).color;
        const bot =`${i}|${k}`;
        if(!filledCells.has(bot)) filledCells.set(bot,{color:col});
      }
    }
  }
}

function innerEdges() {
  const t=bandThickness();
  const vx=[...vertsB].sort((a, b)=> a - b);
  const hy=[...horzsB].sort((a, b)=>a-b);

  return{
    vx, hy, xL:vx.map(v =>v * width+t/2),
    xR: vx.map(v =>v * width-t/2),
    yT: hy.map(h =>h * height+t/2),
    yB: hy.map(h =>h * height-t/2)};
}

function cellPick() {
  if (vertsB.length< 2 || horzsB.length <2) return null;
  const E= innerEdges();
  const cands=[];

  for (let i=0; i<E.vx.length-1;i++) {
    const x1= E.xR[i],x2= E.xL[i + 1];
    if(x2-x1<=0) continue;
    for (let j=0; j<E.hy.length-1;j++) {
      const y1=E.yB[j], y2 =E.yT[j+1];
      if(y2-y1<=0) continue;

      const key=`${i}|${j}`;
      if(!filledCells.has(key)) cands.push({ i, j });
    }
  }

  if (cands.length === 0) return null;
  const ch =random(cands);
  const col =random([color(...COL_Y), color(...COL_R), color(...COL_B)]);
  return {i: ch.i, j: ch.j, color: col };
}

function cellFinalize(f) {
  if(f) filledCells.set(`${f.i}|${f.j}`, {color:f.color});
}

function cellsDrawPhase(inEatPhase) {
  if (vertsB.length < 2 || horzsB.length < 2) return;
  const E = innerEdges();
  for (const [key, e] of filledCells) {
    const [is, js] = key.split('|');
    const i = int(is), j = int(js);
    const x1 = E.xR[i], x2 = E.xL[i + 1];
    const y1 = E.yB[j], y2 = E.yT[j + 1];
    if(x2<=x1 || y2<=y1) continue;
    let colToUse=e.color;

    if(inEatPhase && eatenCells.has(key)) {
      colToUse = color(...COL_C);
    }
    fill(colToUse);
    rectMode(CORNER);
    rect(x1, y1, x2 - x1, y2 - y1);
  }
}
function updateCatState(elapsed) {
  const totalPhase= EAT_DURATION;
  const eatStart= BUILD_DURATION;
  const phaseTime= elapsed-eatStart;

  const entranceDur = totalPhase * CAT_ENTRANCE_FRAC;
  const eatDur = totalPhase - entranceDur;

  if(!catPhaseStarted) {
    catPhaseStarted = true;
    eatenCells.clear();
    catPath = [];
    if (vertsB.length<2 || horzsB.length<2 || filledCells.size===0) {
      return;
    }
    const E = innerEdges();
    const allCells = [];
    for (const [key, e] of filledCells) {
      const [is, js] = key.split('|');
      const i= int(is), j = int(js);

      const x1= E.xR[i], x2= E.xL[i + 1];
      const y1= E.yB[j], y2= E.yT[j + 1];
      if (x2<=x1 || y2<=y1) continue;

      const cx =(x1 + x2)/2;
      const cy =(y1 + y2)/2;

      allCells.push({key,cx,cy});
    }

    if(allCells.length ===0) return;

    allCells.sort((a, b)=>{
      if (a.cy===b.cy) return a.cx - b.cx;
      return a.cy-b.cy;
    });

    const targetCount =max(1,floor(allCells.length * CAT_EAT_PORTION));
    catPath =allCells.slice(0,targetCount);

    const first =catPath[0];
    const margin =min(width, height) * 0.2;
    catStartX = first.cx - margin-width *0.3;
    catStartY = first.cy;
    catX = catStartX;
    catY = catStartY;
  }

  if(catPath.length === 0) return;

  if (phaseTime < entranceDur) {
    const first = catPath[0];
    const t = constrain(phaseTime/entranceDur, 0, 1);
    catX = lerp(catStartX, first.cx, t);
    catY = lerp(catStartY, first.cy, t);
    return;
  }

  const tEat= phaseTime - entranceDur;

  const effectiveEatDur=(EAT_DURATION-entranceDur) /CAT_EAT_SPEED;
  const stepDuration=effectiveEatDur/catPath.length;

  const rawIndex = floor(tEat/stepDuration);

  if(rawIndex >= catPath.length) {
    for (const step of catPath) {
      eatenCells.add(step.key);
    }
    resetAllState();
    cycleStart = millis();
    return;
  }

  const idx =constrain(rawIndex,0,catPath.length-1);

  for (let i = 0; i<idx; i++) {
    eatenCells.add(catPath[i].key);
  }
  catX = catPath[idx].cx;
  catY = catPath[idx].cy;
}

function drawBands(verts, horzs, t, col) {
  rectMode(CENTER);
  fill(col);
  for (const x of verts) rect(x * width, height / 2, t, height);
  for (const y of horzs) rect(width / 2, y * height, width, t);
}


// Header
function headerInit() {
  const div=document.createElement('div');
  div.id='headerText'; div.style.display='flex'; div.style.justifyContent='center';
  div.style.fontFamily='sans-serif'; div.style.fontWeight='700';
  div.style.margin='10px 0'; document.body.prepend(div); headerLayout();
}

function headerLayout() {
  const div = document.getElementById('headerText');
  const fs  = Math.max(18, Math.min(42, Math.round(window.innerWidth / 28)));
  div.style.fontSize = fs + 'px';
}

function headerDraw() {
  const div = document.getElementById('headerText');
  let html = '';

  for (let i = 0; i < HEADER_TEXT.length; i++) {
    const c   = headerColors[i];
    const rgb = `rgb(${red(c)},${green(c)},${blue(c)})`;
    html += `<span style="display:inline-block;width:1.2em;text-align:center;color:${rgb}">${HEADER_TEXT[i]}</span>`;
  }
  div.innerHTML = html;
}

function headerColorsReset() {
  headerColors.length=0;
  for(let i=0;i<HEADER_TEXT.length;i++) headerColors.push(random([ color(...COL_Y), color(...COL_R), color(...COL_B), color(0) ]));
  headerLastUpdate=millis(); headerDraw();
}

function resetAllState() {
  vertsB = [];
  horzsB = [];
  filledCells.clear();

  nextVerticalB=Math.random()< 0.5;
  animating=false;
  action ='band';
  animBand=null;
  eatenCells.clear(); catPhaseStarted = false; catPath =[]; catX =catY=catStartX=catStartY=0;
  headerColorsReset(); timerNext();
}
