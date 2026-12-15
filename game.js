(()=>{
const L=window.cakeLayers, intro=document.querySelector('#scene');
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const order=(a,b)=>L[a].name.localeCompare(L[b].name,'zh',{numeric:true});
const cake=[range(30,39),range(43,53),range(67,76),[...range(56,64),...range(92,103)].sort(order),[...range(79,89),106].sort(order)];
const table=[range(2,12),range(15,19),range(354,361),range(364,367)];
const translations={
 zh:['font-zh','装饰第#个纸杯蛋糕吧！','一二三四','再做一些点缀吧！','太好了！好精致的\n纸杯蛋糕，那家伙\n一定会很开心的～','上一步','下一步','纸杯 奶油层 奶油边 装饰层 装饰点缀 桌布 桌垫 摆件 贴纸'],
 en:['font-latin','Decorate the # cupcake!',['first','second','third','fourth'],'Add some finishing touches!',"Wow! Such lovely\ncupcakes! He’s going\nto love them!",'Back','Next','Cups Frosting Piping Toppers Accents Tablecloth Mat Props Stickers'],
 ja:['font-ja','#個目のカップケーキを飾ろう！','１２３４','もう少し飾りつけよう！','やった！きれいな\nカップケーキだ！\nあいつもきっと喜ぶよ～','戻る','次へ','カップ クリーム 絞り 飾り トッピング テーブルクロス マット 小物 シール'],
 ko:['font-ko','# 번째 컵케이크를 꾸며 보자!','첫두세네','장식을 조금 더 해 보자!','와! 정말 정교한\n컵케이크야! 동생이\n정말 좋아하겠어~','이전','다음','컵 크림 테두리 장식 토핑 식탁보 매트 소품 스티커']
};
const chosen=new Set([2,15,...range(22,25),30,41,111,122,192,203,273,284]);
const positions=new Map(),pieces=new Map();
let step=0,tab=0,zoom,labels,lang,stage,ui,finale;
const url=i=>'./game/'+L[i].file+'.png';
function add(parent,tag,cls=''){
 const el=document.createElement(tag);el.className=cls;parent.append(el);return el;
}
function place(el,{x,y,w,h},z){
 Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',zIndex:z});return el;
}
function art(parent,i){
 const el=place(add(parent,'img','piece'),L[i],i);
 el.alt='';el.draggable=false;el.src=url(i);el.dataset.layer=i;return el;
}
function button(parent,rect,z,label,fn){
 const el=place(add(parent,'button'),rect,z);el.setAttribute('aria-label',label);el.onclick=fn;return el;
}
function fit(parent,i,str,size,width){
 const a=L[i],el=add(parent,'div','caption');
 el.style.zIndex=i;el.style.width='max-content';el.textContent=str;el.style.fontSize=size+'px';
 while(el.scrollWidth>width&&size>14)el.style.fontSize=--size+'px';
 el.style.left=(a.x+a.w/2)+'px';el.style.top=(a.y+a.h/2)+'px';el.style.transform='translate(-50%,-50%)';return el;
}
function resize(){
 zoom=Math.min(innerWidth/750,innerHeight/1334);stage.style.setProperty('--zoom',zoom);
 const tray=ui.querySelector('.tray');if(tray)tray.style.width=Math.min(869,375+innerWidth/zoom/2-46)+'px';
}
function sticker(el,i){
 let start;
 el.classList.add('sticker');
 el.onpointerdown=e=>{
  if(step!==4||!e.isPrimary)return;
  el.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,el.offsetLeft,el.offsetTop];
 };
 el.onpointermove=e=>{
  if(!start||!el.hasPointerCapture(e.pointerId))return;
  const {w,h}=L[i],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const x=clamp(start[2]+(e.clientX-start[0])/zoom,48-w,702);
  const y=clamp(start[3]+(e.clientY-start[1])/zoom,174-h,1005);
  positions.set(i,{x,y});place(el,{x,y,w,h},i);
 };
 el.onlostpointercapture=()=>start=null;
}
function display(){
 for(const [i,el] of pieces)if(!chosen.has(i)){el.remove();pieces.delete(i)}
 for(const i of chosen)if(!pieces.has(i)){
  const el=art(stage,i);pieces.set(i,el);
  if(i>=364){sticker(el,i);if(positions.has(i))place(el,{...L[i],...positions.get(i)},i)}
 }
 for(const [i,el] of pieces)if(i>=364)el.style.pointerEvents=step===4?'auto':'none';
}
function drag(tray){
 let origin=null,dragging=false;
 tray.onpointerdown=e=>{
  dragging=false;if(e.pointerType==='touch'||e.button!==0)return;
  origin=[e.clientX,tray.scrollLeft];
 };
 tray.onpointermove=e=>{
  if(!origin||!(e.buttons&1))return;
  const dx=e.clientX-origin[0];
  if(Math.abs(dx)>4){dragging=true;tray.setPointerCapture(e.pointerId)}
  if(dragging)tray.scrollLeft=origin[1]-dx/zoom;
 };
 tray.onpointerup=tray.onpointercancel=()=>origin=null;
 tray.addEventListener('click',e=>{if(dragging){e.stopPropagation();dragging=false}},true);
 tray.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();tray.scrollLeft+=e.deltaY/zoom}};
}
function menu(){
 ui.replaceChildren();
 const last=step===4,groups=last?table:cake,offset=last?0:step*81;
 const base=last?445-7*tab:403-8*tab,icons=last?456:415,grid=last?451:410;
 for(let i=base;i<=base+groups.length;i++)art(ui,i);
 const names=labels[7].split(' ');
 groups.forEach((_,n)=>{
  art(ui,icons+n);
  const id=base+[groups.length-1,0,1,2,3][n],a=L[id];
  const btn=button(ui,{x:a.x-12,y:a.y-18,w:a.w+24,h:85},461,names[n+(last?5:0)],()=>{tab=n;menu()});
  btn.setAttribute('aria-pressed',n===tab);
 });
 const tray=place(add(ui,'div','tray'),{x:46,y:1136,w:704,h:191},grid);
 drag(tray);
 const ids=groups[tab].map(i=>i+offset);
 ids.forEach((id,n)=>{
  const cell=grid+n%4,a=L[cell],name=names[tab+(last?5:0)]+' '+(n+1);
  const btn=button(tray,{...a,x:a.x-46+820*Math.floor(n/4),y:a.y-1136},cell,name,()=>{
   if(chosen.has(id)){
    chosen.delete(id);positions.delete(id);
    if(tab===0||(last&&tab===1))chosen.add(ids[0]);
   }
   else{
    if(tab<2||(!last&&tab===2))ids.forEach(v=>chosen.delete(v));
    chosen.add(id);
   }
   display();Array.from(tray.children).forEach((b,k)=>b.setAttribute('aria-pressed',chosen.has(ids[k])));
  });
  btn.className='option';btn.style.background='url('+url(cell)+') center/contain no-repeat';
  btn.setAttribute('aria-pressed',chosen.has(id));
  const img=add(btn,'img');img.alt='';img.draggable=false;img.src=url(id);
 });
 art(ui,463);art(ui,464);
 const title=last?labels[3]:labels[1].replace('#',labels[2][step]);
 const heading=fit(ui,[469,472,479,484,489][step],title,lang==='zh'?40:36,lang==='zh'?L[[469,472,479,484,489][step]].w+10:550);
 heading.setAttribute('role','heading');heading.setAttribute('aria-live','polite');
 function nav(id,dir){
  art(ui,id);const a=L[id];
  button(ui,{x:a.x-24,y:a.y-24,w:a.w+48,h:a.h+48},490,labels[dir<0?5:6],()=>{
   step+=dir;tab=0;display();if(step===5)finish();else menu();
  });
 }
 if(step)nav([0,473,477,482,487][step],-1);
 nav([468,474,478,483,488][step],1);resize();
}
function finish(){
 ui.classList.add('faded');ui.inert=true;
 finale=add(stage,'div','ending faded');finale.style.zIndex=492;
 art(finale,492);art(finale,494);
 const text=fit(finale,493,labels[4],lang==='zh'?33:29,lang==='zh'?272:309);
 const chars=Array.from(labels[4]);text.replaceChildren();
 for(const c of chars){
  const span=add(text,'span');span.textContent=c;span.style.visibility='hidden';
 }
 requestAnimationFrame(()=>requestAnimationFrame(()=>finale.classList.remove('faded')));
 let index=0;
 const timer=setInterval(()=>{
  text.children[index++].style.visibility='visible';
  if(index===chars.length)clearInterval(timer);
 },50);
 function dismiss(){
  clearInterval(timer);finale.classList.add('faded');rain();
  window.removeEventListener('click',dismiss);window.removeEventListener('keydown',key);
 }
 function key(e){if(e.key==='Enter'||e.key===' ')dismiss()}
 setTimeout(()=>{window.addEventListener('click',dismiss);window.addEventListener('keydown',key)},100);
}
function rain(){
 const box=add(document.body,'div');box.id='streamers';
 const rand=Math.random;
 function drop(){
  const i=498+Math.floor(rand()*7),img=add(box,'img');
  img.src=url(i);img.alt='';img.style.width=L[i].w*zoom+'px';img.style.left=rand()*100+'%';
  const drift=rand()*130-65;
  const frames=Array.from({length:31},(_,k)=>{
   const t=k/30;
   const x=drift*t+Math.sin(t*2*Math.PI)*22;
   const y=(innerHeight+120)*t-60;
   return {transform:`translate(${x}px,${y}px) rotate(${570*t}deg)`};
  });
  img.animate(frames,{duration:1800+rand()*1700}).onfinish=()=>img.remove();
 }
 for(let i=0;i<22;i++)setTimeout(drop,rand()*1300);
 setInterval(drop,165);
}
const track='./game/music.mp3';
const music=new Audio();music.loop=true;music.preload='auto';
// The local preview server may not support byte ranges. A complete Blob is seekable.
const ready=location.protocol==='file:'?Promise.resolve(track):
 fetch(track).then(response=>{
  if(!response.ok)throw Error(response.status);
  return response.blob();
 }).then(blob=>URL.createObjectURL(blob)).catch(()=>track);
const loaded=ready.then(src=>{music.src=src});
document.addEventListener('cupcake:dialog',()=>{
 const gestures=['click','keydown','touchend'];
 function play(){
  for(const event of gestures)document.addEventListener(event,play,true);
  music.play().then(()=>{
   for(const event of gestures)document.removeEventListener(event,play,true);
  }).catch(()=>{/* 浏览器限制自动播放时，等待用户操作。 */});
 }
 music.addEventListener('ended',()=>{music.currentTime=0;play()});
 loaded.then(play);
},{once:true});
document.addEventListener('cupcake:start',e=>{
 lang=e.detail.locale;labels=translations[lang];
 stage=add(document.body,'main',labels[0]+' enter');stage.id='bakery';
 ui=add(stage,'div','controls');ui.style.zIndex=369;
 display();menu();window.addEventListener('resize',resize);
 intro.inert=true;
 setTimeout(()=>intro.classList.add('depart'),180);
 setTimeout(()=>stage.classList.remove('enter'),460);
 setTimeout(()=>intro.hidden=true,740);
},{once:true});
})();
