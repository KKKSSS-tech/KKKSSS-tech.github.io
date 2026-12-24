import {$,t,ctx,sheet,disc,at,tau,shape,point,action,note,saveImage} from './paper.js';

const colors=['#cb3f42','#f5794c','#239589','#123f51','#e1a41d','#945885'];
const names=[t('Poppy','ポピー','Mohn'),t('Peach','桃','Pfirsich'),t('Jade','ひすい','Jade'),t('Ink','墨','Tinte'),t('Honey','はちみつ','Honig'),t('Plum','すもも','Pflaume')];
function petal(c,i) {
  if(i===0) {
    shape(c,'M 0 -60 Q -67 -136 0 -257 Q 67 -136 0 -60',colors[0]);
    shape(c,'M0 -76 Q 32 -126 0 -229Z',colors[1]);
    shape(c,'M0 -91 L0 -201',null,'#ffe39e',3);
    for(const s of [-1,1]){
      shape(c,'M0 -82 Q'+s*85+' -155 '+s*77+' -190 Q'+s*34+' -176 0 -82',colors[2]);
      disc(c,s*46,-200,6,colors[4]);disc(c,s*33,-229,4,colors[1]);
    }
    disc(c,0,-273,7,colors[4]);
  } else if(i===1){
    shape(c,'M0 -34 Q-49 -80 0 -143 Q49 -80 0 -34','#fff1d5',colors[3],3);
    shape(c,'M0 -51 Q-31 -74 0 -124 Q31 -74 0 -51', colors[4]);disc(c,0,-78,8,colors[3]);
  } else {
    shape(c,'M0 -6 Q -23 -31 0 -69 Q23 -31 0 -6',colors[3]);
    disc(c,0,-42,4,'#fff3ce');
  }
}
function brush(c,stroke,count){
  const pts=stroke.points;
  if(!pts.length)return;
  c.strokeStyle=stroke.color;c.fillStyle=stroke.color;c.lineWidth=stroke.width;
  c.beginPath();
  for(let n=0;n<count;n++){
    c.save();c.rotate(tau*n/count);
    for(const dir of [1,-1]){
      const [x,y]=pts[0];
      if(pts.length===1){c.moveTo(dir*x+stroke.width/2,y);c.arc(dir*x,y,stroke.width/2,0,tau);}
      else {
        c.moveTo(dir*x,y);
        for(let i=1;i<pts.length;i++)c.lineTo(dir*pts[i][0],pts[i][1]);
      }
    }
    c.restore();
  }
  if(pts.length===1)c.fill();else c.stroke();
}
export function draw(canvas,model={sample:true,strokes:[]},count=8) {
  const c=ctx(canvas);
  sheet(c,'#f9e6c6','#fffae7');
  at(c,300,300,1,()=>{
    if(model.sample){
      for(let layer=0;layer<3;layer++){
        for(let k=0;k<count;k++){
          c.save();c.rotate((k+(layer===1 ? .5 : 0))*tau/count);petal(c,layer);c.restore();
        }
      }
      disc(c,0,0,22,colors[4]);disc(c,0,0,13,colors[0]);disc(c,0,0,5,'#fff1d0');
    }
    for(const s of model.strokes)brush(c,s,count);
  });
}
function start(canvas){
  let strokes=[{flower:true}],future=[],ink=0,width=9,count=8,active=null,line=null,frame=0;
  $('panel').innerHTML='<div class="row" id="inks">'+names.map((name,i)=>'<button id="ink'+i+'" aria-label="'+name+'"><span></span></button>').join('')+'</div>'+
    '<div class="row"><label for="petalCount">'+t('Petals','花びら','Blütenblätter')+'</label><select id="petalCount">'+[4,6,8,12].map(n=>'<option>'+n+'</option>').join('')+'</select>'+
    '<label for="width">'+t('Brush','太さ','Pinsel')+'</label><input type="range" id="width" min="2" max="26" value="9"></div>'+
    '<div class="row">'+action('undo',t('Undo','戻す','Zurück'))+action('redo',t('Redo','やり直す','Wiederholen'))+'</div>'+
    '<div class="row">'+action('clear',t('Blank page','白紙にする','Leeres Blatt'))+action('stamp',t('Add a ring','花を重ねる','Ring hinzufügen'))+'</div>'+
    '<div class="row">'+action('save',t('Save PNG','PNGを保存','PNG speichern'),true)+action('shareArt',t("Share drawing", "絵を共有", "Bild teilen"))+'</div>'+
    '<p class="help">'+t("Share a drawing or save it as a PNG.", "絵はそのまま共有するか、PNGで保存できます。", "Teile dein Bild oder speichere es als PNG.")+'</p>';
  const base=document.createElement('canvas');
  base.width=canvas.width; base.height=canvas.height;
  function preview(){
    frame=0;
    if(active===null)return;
    const c=ctx(canvas);
    c.drawImage(base,0,0,600,600);
    at(c,300,300,1,()=>brush(c,line,count));
  }
  function redraw(){
    const last=strokes.findLastIndex(s=>s.empty);
    draw(canvas,{sample:last<0&&strokes[0]?.flower,strokes:strokes.slice(last+1).filter(s=>s.points)},count);
    $('undo').disabled=!strokes.length;$('redo').disabled=!future.length;
    $('clear').disabled=!strokes.length||!!strokes.at(-1)?.empty;
    $('petalCount').value=count;
    names.forEach((v,i)=>$('ink'+i).setAttribute('aria-pressed',ink===i));
    frame=0;
  }
  function add(s){
    const visible=strokes.length-strokes.findLastIndex(item=>item.empty)-1;
    if(visible>=240 && !s.empty){
      note(t('Page full. Save or undo a stroke.','紙がいっぱいです。保存するか、1つ戻してください。','Blatt voll. Speichere oder nimm einen Strich zurück.'));
      return false;
    }
    strokes.push(s);future=[];note('');redraw();return true;
  }
  names.forEach((v,i)=>{$('ink'+i).onclick=()=>{ink=i;redraw();};});
  $('width').oninput=e=>width=+e.target.value;
  $('petalCount').onchange=e=>{count=+e.target.value;redraw();};
  $('undo').onclick=()=>{if(strokes.length)future.push(strokes.pop());redraw();};
  $('redo').onclick=()=>{if(future.length)strokes.push(future.pop());redraw();};
  $('clear').onclick=()=>add({empty:true});
  $('stamp').onclick=()=>{
    const radius=42+(strokes.length*43)%206,pts=[];
    for(let i=0;i<=50;i++){
      const a=Math.PI*i/50;
      pts.push([Math.sin(a)*radius*.24,-radius+Math.cos(a)*radius*.21]);
    }
    add({points:pts,color:colors[ink],width});
  };
  canvas.onpointerdown=e=>{
    if(active!==null||e.button!==0)return;
    const pts=[point(e).map(x=>x-300)];
    base.getContext('2d').drawImage(canvas,0,0);
    line={points:pts,color:colors[ink],width};
    if(!add(line))return;
    active=e.pointerId;canvas.setPointerCapture(active);
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==active)return;
    if(line.points.length>=1500){
      note(t('Lift to start another stroke.','指を離して次の線を描けます。','Absetzen und einen neuen Strich beginnen.'));
      return;
    }
    const p=point(e).map(x=>x-300),q=line.points.at(-1);
    if(Math.hypot(p[0]-q[0],p[1]-q[1])<1.8)return;
    line.points.push(p);if(!frame)frame=requestAnimationFrame(preview);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
    if(active===e.pointerId){active=null;redraw();}
  };
  $('save').onclick=()=>{redraw();saveImage(canvas,'petal-press');};
  const share = $('shareArt');
  const example = new File([], 'petal-press.png', {type: 'image/png'});
  if (!navigator.share || !navigator.canShare?.({files: [example]})) {
    share.hidden = true;
    $('panel').querySelector('.help').textContent = t('Save the PNG before leaving this page.', 'ページを離れる前にPNGで保存してください。', 'Speichere das PNG, bevor du die Seite verlässt.');
  } else {
    share.onclick = async () => {
      if (active !== null) return;
      share.disabled = true;
      try {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('PNG unavailable');
        const file = new File([blob], 'petal-press.png', {type: 'image/png'});
        await navigator.share({files: [file]});
        note(t("The drawing is ready to share.", "共有画面を開きました。", "Bild zum Teilen bereit."));
      } catch (error) {
        if (error.name !== 'AbortError') note(t("Sharing is unavailable. Save the PNG instead.", "共有できませんでした。PNGで保存してください。", "Teilen nicht möglich. Speichere das Bild als PNG."));
      } finally {
        share.disabled = false;
      }
    };
  }
  redraw();
}
if($('studio'))start($('studio'));
