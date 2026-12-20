import {$, t, tau, ctx, sheet, disc, shape, limit, action, slide, note, copyLink} from './paper.js';

export function draw(canvas, bpm=96, pattern=[2,1,1,1], beat=-1) {
  const c=ctx(canvas), ink='#1b2934', cream='#fff1d2', orange='#ff6136';
  sheet(c,'#ed542d','#ff9b55');
  // Printed dial with a brass edge and individual beat pips.
  for(let x=15;x<600;x+=19) for(let y=15;y<600;y+=19) disc(c,x,y,1.1,'#7b2b232b');
  disc(c,300,315,260,'#8b361f60'); disc(c,300,303,260,ink);
  disc(c,300,300,254,'#d5a274'); disc(c,300,300,251,cream);
  c.save(); c.translate(300,300);
  for(let i=0;i<=42;i++){
    c.save(); c.rotate((-0.36+i*0.72/42)*tau);
    c.fillStyle=i%6===0?ink:'#997f6d';
    c.fillRect(-1.7,-232,3.4,i%6===0?18:8);
    if(i%6===0) {
      c.font='bold 17px monospace';c.fillStyle=ink;c.textAlign='center';
      c.fillText(30+i*5,0,-192);
    }
    c.restore();
  }
  c.save();c.rotate((-0.36+(bpm-30)*0.72/210)*tau);
  shape(c,'M-9 -164 L0 -240 L9 -164Z',orange);c.restore();
  disc(c,0,0,171,'#d8b78c');disc(c,0,0,166,ink);
  c.fillStyle=cream;c.textAlign='center';c.font='800 111px system-ui';
  c.fillText(String(bpm),0,18);
  c.font='bold 20px monospace';c.fillStyle='#ffac6b';c.fillText('B P M',0,63);
  for(let i=0;i<pattern.length;i++){
    const x=(i-(pattern.length-1)/2)*Math.min(36,216/pattern.length);
    disc(c,x,199,beat===i?15:11,beat===i?orange:ink);
    if(!pattern[i])disc(c,x,199,8,cream);
    if(pattern[i]===2)disc(c,x,199,4,beat===i?cream:orange);
  }
  c.restore();
}
function start(canvas) {
  const preset=/^#(\d{2,3})-([012]{2,8})$/.exec(location.hash);
  let bpm=preset?limit(+preset[1],30,240):96;
  let bars=preset&&/[12]/.test(preset[2])?[...preset[2]].map(Number):[2,1,1,1];
  let generation=0,audio,bus,task=0,anim=0,playing=false,next=0,beat=0,shown=-1,requests=[],taps=[];
  const play=t('Start','再生','Start'), stop=t('Stop','停止','Stopp');
  const labels=[t('rest','休み','Pause'),t('click','普通','Klick'),t('accent','強拍','Akzent')];
  $('panel').innerHTML='<div class="digits"><output id="speed" for="tempo"></output> BPM</div>'+
    '<div class="step">'+action('minus','−')+'<input id="tempo" type="range" min="30" max="240" aria-label="BPM">'+action('plus','+')+'</div>'+
    '<div class="row">'+action('start',play,true)+action('tap',t('Tap tempo','タップで測る','Tempo tippen'))+'</div>'+
    '<div class="row">'+slide('beats',t('Beats per bar','1小節の拍数','Schläge pro Takt'),2,8,bars.length)+'<output id="meter" for="beats"></output></div>'+
    '<div id="steps"></div><p class="help">'+t('Tap a beat to switch between click, accent and rest. Tap tempo twice or more to set the pace.','拍を押すと普通・強拍・休みの順に切り替わります。「タップで測る」を2回以上押すとテンポが決まります。','Tippe auf einen Schlag für Klick, Akzent oder Pause. Tippe das Tempo mindestens zweimal.')+'</p>'+
    action('share',t('Copy rhythm link','このリズムのリンクをコピー','Rhythmus-Link kopieren'));
  const refresh=()=>draw(canvas,bpm,bars,shown);
  function update(){
    $('tempo').value=bpm;$('speed').value=bpm;
    $('beats').value=bars.length;$('meter').value=bars.length;
    $('minus').disabled=bpm===30;$('plus').disabled=bpm===240;
    if ($('steps').childElementCount!==bars.length) {
      $('steps').replaceChildren(...bars.map((n,i)=>{
        const b=document.createElement('button');
        b.onclick=()=>{
          if(bars[i]===2 && bars.filter(Boolean).length===1){
            bars[i]=1;
            note(t('One beat must sound.','1拍は音を残します。','Ein Schlag muss hörbar bleiben.'));
          } else bars[i]=(bars[i]+1)%3;
          update();
        };
        return b;
      }));
    }
    bars.forEach((n,i)=>{
      const b=$('steps').children[i]; b.textContent=['–','●','◆'][n];
      b.setAttribute('aria-label',(i+1)+' '+labels[n]); b.dataset.level=n;
    });
    refresh();
  }
  // Schedule sound against the audio clock. Visual redraws never drive the tempo.
  const clock=()=>audio ? audio.currentTime : performance.now()/1000;
  function schedule() {
    const now=clock();
    if(next<now) next=now+0.015;
    while(next<now+0.11) {
      beat%=bars.length;
      const level=bars[beat];
      if(level && audio){
        const osc=audio.createOscillator(),gain=audio.createGain();
        osc.frequency.value=level===2?1200:760;
        gain.gain.setValueAtTime(0.0001,next);
        gain.gain.exponentialRampToValueAtTime(level===2 ? .19 : .12,next+.002);
        gain.gain.exponentialRampToValueAtTime(.0001,next+.045);
        osc.connect(gain); gain.connect(bus); osc.start(next);osc.stop(next+.05);
      }
      requests.push([next,beat]); next+=60/bpm;beat=(beat+1)%bars.length;
    }
  }
  function paint(){
    while(requests.length && requests[0][0]<=clock()){
      shown=requests.shift()[1];refresh();
    }
    anim=requestAnimationFrame(paint);
  }
  function halt(){
    generation++;playing=false;clearInterval(task);cancelAnimationFrame(anim);
    if(bus)bus.disconnect();requests=[];shown=-1;beat=0;
    $('start').textContent=play;$('start').setAttribute('aria-pressed','false');refresh();
  }
  $('minus').setAttribute('aria-label',t('Decrease tempo','テンポを下げる','Tempo verringern'));
  $('plus').setAttribute('aria-label',t('Increase tempo','テンポを上げる','Tempo erhöhen'));
  $('start').onclick=async()=>{
    if(playing){halt();return;}
    playing=true;
    const ticket=++generation;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      await audio.resume();
      if(ticket!==generation)return;
      if(audio.state!=='running')throw new Error('paused');
      bus=audio.createGain();bus.connect(audio.destination);
    }catch{
      if(ticket!==generation)return;
      audio?.close().catch(()=>{});audio=null;
    }
    if(!playing||document.hidden)return halt();
    next=clock()+.05;schedule();task=setInterval(schedule,25);paint();
    $('start').textContent=stop;$('start').setAttribute('aria-pressed','true');
    note(audio?'':t('Audio unavailable. Follow the beat on the dial.','音声が使えません。文字盤の拍に合わせてください。','Kein Ton verfügbar. Folge dem Takt auf der Anzeige.'));
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  window.addEventListener('pagehide',halt);
  function change(x){bpm=limit(Math.round(x),30,240);update();}
  $('tempo').oninput=e=>change(+e.target.value);
  $('minus').onclick=()=>change(bpm-1); $('plus').onclick=()=>change(bpm+1);
  $('beats').oninput=e=>{
    const len=+e.target.value;
    while(bars.length<len)bars.push(1);
    bars.length=len;
    if(!bars.some(Boolean))bars[0]=2;
    update();
  };
  $('tap').onclick=()=>{
    const now=performance.now();
    if(taps.length && now-taps.at(-1)>2100)taps=[];
    taps.push(now);taps=taps.slice(-6);
    if(taps.length>1)change(60000*(taps.length-1)/Math.max(now-taps[0],1));
    note(taps.length>1?bpm+' BPM':t('Tap again','もう一度タップ','Noch mal tippen'));
  };
  window.addEventListener('hashchange',()=>{
    const incoming=/^#(\d{2,3})-([012]{2,8})$/.exec(location.hash);
    if(!incoming||!/[12]/.test(incoming[2]))return;
    halt();taps=[];bars=[...incoming[2]].map(Number);change(+incoming[1]);note('');
  });
  $('share').onclick=()=>copyLink(bpm+'-'+bars.join(''));
  update();
}
if($('studio'))start($('studio'));
