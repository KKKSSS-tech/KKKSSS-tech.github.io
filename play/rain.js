import {$,t,ctx,sheet,disc,shape,at,point,limit,copyLink,action,reduced} from './paper.js';

const puzzles=[
  {x:[129,230,324], wind:0, start:365},
  {x:[298,371,474], wind:-44, start:204},
  {x:[172,272,368], wind:64, start:354},
  {x:[195,293,401], wind:-92, start:412},
  {x:[100,194,312], wind:76, start:312},
  {x:[286,397,515], wind:-66, start:246}
];
function friend(c,n) {
  const coat=['#fff4d5','#e88b42','#9b5a46'][n],ink='#392e34';
  disc(c,0,51,43,'#0b394250',8);
  disc(c,0,14,31,coat,40);disc(c,0,21,19,'#fff3d7',26);
  for(const s of [-1,1]){
    disc(c,s*19,45,14,coat,10);
    if(n===0){
      disc(c,s*17,-56,12,coat,34,s*.15);
      disc(c,s*18,-62,5,'#efa69e',21,s*.15);
    }else if(n===1) {
      c.save();c.scale(s,1);
      shape(c,'M5 -40 L32 -65 L34 -21Z',coat);
      shape(c,'M17 -41 L28 -54 L30 -38Z','#9c5350');
      c.restore();
    }else{
      disc(c,s*27,-44,15,coat);disc(c,s*27,-44,9,'#6a3937');
    }
  }
  disc(c,0,-19,38,coat,33);
  if(n===1)for(let i=-1;i<=1;i++)disc(c,i*10,-44,2.5,ink,6,-i*.18);
  disc(c,0,-10,15,'#fff2d6',12);
  for(const s of [-1,1]){
    disc(c,s*15,-22,3.8,ink,5);disc(c,s*24,-12,6,'#eb9282',3.5);
  }
  disc(c,0,-14,4.8,ink,3.4);
  shape(c,'M0 -13 v5 q-5 5 -9 0 M0 -8 q5 5 9 0',null,ink,2);
  shape(c,'M-25 4 q25 12 50 0 l-4 15 q-24 7 -43 -1Z',['#e7583e','#336171','#f2bf49'][n]);
}
const caught=(x,pos,wind)=>Math.abs(x-pos-wind)<=119;
export function draw(canvas,level=0,pos=345,phase=0) {
  const c=ctx(canvas),{x,wind}=puzzles[level];
  sheet(c,'#e4f4da','#70bdbf');
  disc(c,470,117,86,'#fed477');
  for(const [u,v,z] of [[105,83,1.2],[354,120,.69],[543,144,.98]]){
    at(c,u,v,z,()=>shape(c,'M-110 15Q-114 -25 -65 -25Q-31 -103 33 -35Q79 -45 85 -5Q113 -4 116 15Z','#eaf7e8'));
  }
  shape(c,'M0 373 Q98 236 256 363 T600 307 V600 H0Z','#6cb1a1');
  shape(c,'M0 416 Q180 342 375 406 T600 389 V600 H0Z','#448e81');
  shape(c,'M0 479 Q256 417 600 473 V600 H0Z','#326a65');
  for(let i=0;i<58;i++){
    const u=(i*183.3)%600,v=493+i*33%106;
    disc(c,u,v,4,i%2?'#87c099':'#79b2a1',2); if(i%5===0)disc(c,u,v-5,3,'#fcd389');
  }
  const projected=pos+wind;
  shape(c,'M'+(pos-126)+' 242 h252 l'+wind+' 189 h-252Z','#fff3bb66');
  disc(c,projected,455,135,'#dec78c',29);
  disc(c,projected,451,136,'#fce9b2',27);
  for(let i=0;i<117;i++){
    const v=((i*103.21+phase)%445),u=(i*399.37+(v-242)*wind/189+700)%600;
    if(v>=236 && Math.abs(u-pos-(v-242)*wind/189)<127)continue;
    shape(c,'M'+u+' '+v+' l'+wind/14+' 13',null,'#edfffee5',3);
  }
  x.forEach((u,i)=>{
    at(c,u,405,1,()=>friend(c,i));
    disc(c,u,501,15,caught(u,pos,wind)?'#fcdb69':'#114c51');
    if(caught(u,pos,wind))shape(c,'M'+(u-7)+' 500 l5 6 10 -12',null,'#164d4a',3.5);
    else disc(c,u,501,4,'white');
  });
  at(c,pos,243,1,()=>{
    shape(c,'M-132 2 L-78 -42 0 -85 132 2Z','#c44838');
    shape(c,'M-132 2 L-61 -26 0 -85Z','#fc8960');
    shape(c,'M0 -85 L-60 1 H72Z','#ffcc60');
    shape(c,'M0 -85 L72 1 H132Z','#f26044');
    for(let j=0;j<6;j++){
      shape(c,'M'+(-132+j*44)+' 1 h44 q-22 47 -44 0',j%2?'#ffecb5':'#ea6548');
    }
    disc(c,0,-86,10,'#833932');
    shape(c,'M-31 -15 h62',null,'#803a34',4);
    shape(c,'M-23 -22 l-8 7 8 7 M23 -22 l8 7 -8 7',null,'#803a34',4);
  });
}
function start(canvas){
  let level=/^#garden-[1-6]$/.test(location.hash)?Number(location.hash.at(-1))-1:0;
  let pos=puzzles[level].start,playing=!reduced.matches,frame=0,phase=0;
  $('panel').innerHTML='<p id="round" class="eyeline"></p><div class="digits" role="status" id="dry"></div>'+
    '<div class="step">'+action('prev','←')+'<input id="pos" type="range" min="132" max="468" aria-label="'+t('Canopy','屋根の位置','Dachposition')+'">'+action('right','→')+'</div><p id="wind" class="help"></p>'+
    '<div class="row">'+action('hint',t('Hint','ヒント','Tipp'))+action('next','',true)+'</div><div class="row">'+action('motion','')+action('reset',t('Reset','やり直す','Zurücksetzen'))+'</div>'+
    action('share',t('Copy puzzle link','この庭のリンクをコピー','Rätsel-Link kopieren'));
  $('prev').setAttribute('aria-label',t('Move left','左へ','Nach links'));
  $('right').setAttribute('aria-label',t('Move right','右へ','Nach rechts'));
  function refresh(){
    const p=puzzles[level],hits=p.x.filter(x=>caught(x,pos,p.wind)).length;
    const labels=[t('Hare','うさぎ','Hase'),t('Cat','ねこ','Katze'),t('Bear','くま','Bär')];
    canvas.setAttribute('aria-label',p.x.map((x,i)=>labels[i]+' '+(caught(x,pos,p.wind)?t('dry','雨宿り中','trocken'):t('outside','屋根の外','draußen'))).join(' / '));
    $('round').textContent=t('Garden ','庭 ','Garten ')+(level+1)+' / '+puzzles.length;
    $('pos').value=pos;$('prev').disabled=pos===132;$('right').disabled=pos===468;
    $('dry').textContent=hits===3?t('All dry!','みんな屋根の下！','Alle im Trockenen!'):hits+t(' of 3 dry',' / 3 匹が雨宿り',' von 3 im Trockenen');
    $('wind').textContent=p.wind===0?t('Rain falls straight down.','雨は真下に降っています。','Der Regen fällt gerade nach unten.'):
      p.wind>0?t('Rain slants to the right ↘','雨は右下へ ↘','Regen von links ↘'):t('Rain slants to the left ↙','雨は左下へ ↙','Regen von rechts ↙');
    $('next').disabled=hits!==3;
    $('next').textContent=level===5?t('Play again','最初から','Noch einmal'):t('Next garden','次の庭','Weiter');
    $('motion').textContent=playing?t('Pause rain','雨を止める','Regen anhalten'):t('Animate rain','雨を動かす','Regen starten');
    draw(canvas,level,pos,phase);
  }
  function move(value){pos=limit(Math.round(value),132,468);$('say').textContent='';refresh();}
  window.addEventListener('hashchange',()=>{
    if(!/^#garden-[1-6]$/.test(location.hash))return;
    level=Number(location.hash.at(-1))-1;reset();
  });
  $('share').onclick=()=>copyLink('garden-'+(level+1));
  $('pos').oninput=e=>move(+e.target.value);
  $('prev').onclick=()=>move(pos-5);$('right').onclick=()=>move(pos+5);
  function reset(){move(puzzles[level].start);}
  $('next').onclick=()=>{level=(level+1)%puzzles.length;reset();};
  $('reset').onclick=reset;
  $('hint').onclick=()=>{
    const p=puzzles[level],delta=(p.x[0]+p.x[2])/2-p.wind-pos;
    $('say').textContent=$('next').disabled ? (delta<0?t('Move the roof left.','屋根を左へ。','Dach nach links.'):t('Move the roof right.','屋根を右へ。','Dach nach rechts.')):t('Ready!','できました！','Geschafft!');
  };
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(point(e)[0]);};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(point(e)[0]);};
  let prev=0;
  function loop(now){
    if(now-prev>45){phase=(phase+Math.min(85,now-prev)*.23)%445;prev=now;draw(canvas,level,pos,phase);}
    frame=requestAnimationFrame(loop);
  }
  function animate(){
    cancelAnimationFrame(frame);refresh();
    if(playing&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  $('motion').onclick=()=>{playing=!playing;animate();};
  reduced.onchange=()=>{if(reduced.matches){playing=false;animate();}};
  document.addEventListener('visibilitychange',animate);animate();
}
if($('studio'))start($('studio'));
