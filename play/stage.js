import {$,t,ctx,sheet,at,disc,shape,point,limit,tau,slide,action,reduced,saveImage,copyLink} from './paper.js';

const dark='#191c36', amber='#ffd781';
const figures=[t('Hare','うさぎ','Hase'),t('Bird','小鳥','Vogel'),t('Pine','もみの木','Tanne')];
const initial=()=>[
  [[178,407,98],[351,223,80],[461,412,100]],
  [[327,411,130],[135,184,95],[472,418,136]]
];
function puppet(c,n){
  if(n===0){
    disc(c,-46,-29,16,dark); disc(c,-11,-37,45,dark,54,.38);
    disc(c,21,-95,36,dark,28,.1);
    disc(c,10,-132,10,dark,51,-.57);disc(c,26,-137,10,dark,48,-.12);
    disc(c,34,-99,3,amber);
    disc(c,8,-4,36,dark,10);disc(c,27,-45,12,dark,28,-.88);
  }else if(n===1){
    shape(c,'M-23 -8 Q-73 -82 -91 -44 Q-64 -46 -31 10 L-59 24 L-33 23 Q5 27 27 -1 L45 -9 L28 -12 Q24 -38 -3 -19 Q-9 -65 -47 -82 Q-60 -78 -23 -8Z',dark);
    disc(c,17,-14,3,amber);
  }else {
    shape(c,'M-12 8 L-10 -48 H-83 L-44 -94 H-65 L-28 -139 H-45 L0 -218 L45 -139 H28 L65 -94 H44 L83 -48 H10 L12 8Z',dark);
  }
}
export function draw(canvas,poses=initial(),mix=0,guide=-1){
  const c=ctx(canvas);
  sheet(c,'#f59a6e','#413774');
  disc(c,302,261,167,'#ffe7a9');disc(c,302,261,142,'#fff2c5');
  for(let i=1;i<55;i++){
    const x=i*441.15%600,y=i*201.39%310;
    if(Math.hypot(x-302,y-261)>174){
      disc(c,x,y,1+i%3,'#ffdd8b',1+i%2);
      if(i%4===0)disc(c,x,y,1,'#fff2da',7);
    }
  }
  shape(c,'M0 370 Q120 232 323 379 Q428 291 600 274 V600 H0Z','#925978');
  shape(c,'M0 414 Q130 316 297 410 Q475 332 600 396 V600 H0Z','#49385c');
  shape(c,'M0 405 Q133 391 316 422 Q478 421 600 389 V600 H0Z',dark);
  for(let i=0;i<44;i++){
    const x=i*89%600,y=440+i*79%145;
    disc(c,x,y,3,'#64557f',7,i*.44);
    if(i%3===0)disc(c,x+5,y-8,2.6,amber);
  }
  for(const i of [2,0,1]){
    const a=poses[0][i],b=poses[1][i];
    const [x,y,size]=a.map((v,k)=>v+(b[k]-v)*mix);
    const dy=i===2?0:(i===0?-81:-36)*Math.sin(Math.PI*mix);
    at(c,x,y+dy,size/100,()=>{
      if(i===1)c.rotate(.34*Math.sin(tau*mix));
      puppet(c,i);
      if(guide===i){
        c.beginPath();c.strokeStyle='#f5a14e';c.lineWidth=3;c.setLineDash([7,8]);
        c.arc(0,i===1?-18:-87,i===1?85:125,0,tau);c.stroke();
      }
    });
  }
  for(const side of [1,-1]){
    c.save();if(side===-1){c.translate(600,0);c.scale(-1,1);}
    shape(c,'M0 0 H178 Q139 136 39 235 Q66 402 29 600 H0Z','#662639');
    shape(c,'M0 0 H127 Q74 157 18 234 Q55 440 0 540Z','#a23a42');
    shape(c,'M0 0 H78 Q53 142 0 185Z','#c75341');
    shape(c,'M0 224 L45 236 L42 253 L0 249Z',amber);
    shape(c,'M45 244 Q85 311 57 355',null,amber,4);disc(c,57,355,8,amber,12);
    c.restore();
  }
}
function start(canvas){
  let poses=initial(),mode=0,chosen=0,playing=false,anim=0,origin=0,selected=false;
  function readScene(){
   if(/^#scene-(\d{2,3}-){17}\d{2,3}$/.test(location.hash)){
    const values=location.hash.slice(7).split('-').map(Number);
    if(values.every((x,i)=>x>=[93,168,55][i%3] && x<=[507,466,145][i%3])){
      poses=poses.map(frame=>frame.map(()=>values.splice(0,3)));
      return true;
    }
   }
   return false;
  }
  readScene();
  window.addEventListener('hashchange',()=>{
    if(readScene()){mode=chosen=0;selected=false;stop();}
  });
  const play=t('Play scene','上演する','Abspielen');
  $('panel').innerHTML='<div class="row"><label for="who">'+t('Puppet','人形','Figur')+'</label><select id="who">'+
    figures.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></div>'+
    '<div class="row">'+action('first',t('Start pose','最初の姿','Startbild'))+action('last',t('End pose','最後の姿','Schlussbild'))+'</div>'+
    [['x',t('Across','左右','Waagrecht'),93,507],['y',t('Height','上下','Höhe'),168,466],['z',t('Size','大きさ','Größe'),55,145]].map(([id,label,a,b])=>'<div class="row">'+slide(id,label,a,b,a)+'</div>').join('')+
    '<div class="row">'+action('show',play,true)+action('save',t('Save PNG','PNGを保存','PNG speichern'))+'</div>'+
    action('share',t('Copy scene link','この舞台のリンクをコピー','Link zur Szene kopieren'))+
    action('reset',t('Original scene','元の舞台','Ausgangsszene'));
  const pose=()=>poses[mode][chosen];
  function update(){
    $('who').value=chosen;
    ['x','y','z'].forEach((id,k)=>$(id).value=pose()[k]);
    $('first').setAttribute('aria-pressed',mode===0);$('last').setAttribute('aria-pressed',mode===1);
    $('show').textContent=playing?t('Stop','止める','Stopp'):play;
    $('save').disabled=playing;
    if(!playing)draw(canvas,poses,mode,selected?chosen:-1);
  }
  function stop(){playing=false;cancelAnimationFrame(anim);update();}
  function tick(now){
    if(!playing)return;
    const u=Math.min(1,(now-origin)/4400);
    const mix=reduced.matches?(u<.25||u>=.75?0:1):(1-Math.cos(tau*u))/2;
    draw(canvas,poses,mix);
    if(u<1)anim=requestAnimationFrame(tick);
    else{mode=0;stop();}
  }
  $('who').onchange=e=>{chosen=+e.target.value;selected=true;stop();};
  $('first').onclick=()=>{mode=0;stop();};$('last').onclick=()=>{mode=1;stop();};
  ['x','y','z'].forEach((id,k)=>$(id).oninput=e=>{pose()[k]=+e.target.value;selected=true;stop();});
  function move(e){
    const [x,y]=point(e);
    pose()[0]=limit(Math.round(x),93,507);
    pose()[1]=limit(Math.round(y)+(chosen===1?15:70),168,466);
    update();
  }
  canvas.onpointerdown=e=>{
    stop();selected=true;
    const [x,y]=point(e);
    const ds=poses[mode].map(([a,b,z],i)=>Math.hypot(x-a,y-b+(i===1?15:70)*z/100));
    if(Math.min(...ds)<95)chosen=ds.indexOf(Math.min(...ds));
    canvas.setPointerCapture(e.pointerId);update();
  };
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e);};
  $('reset').onclick=()=>{poses=initial();chosen=mode=0;selected=false;stop();};
  $('show').onclick=()=>{
    if(playing)return stop();
    selected=false;playing=true;origin=performance.now();update();anim=requestAnimationFrame(tick);
  };
  $('share').onclick=()=>copyLink('scene-'+poses.flat(2).join('-'));
  $('save').onclick=()=>{selected=false;update();saveImage(canvas,'shadow-post-'+(mode+1));};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop();});
  update();
}
if($('studio'))start($('studio'));
