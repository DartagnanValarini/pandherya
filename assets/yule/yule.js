/* =========================================================
   YULE — tema sazonal do Pandherya
   Liga sozinho de 13/12 a 06/01 e desliga sozinho depois.
   Para testar fora da época: ?yule=1 (liga), ?yule=0 (desliga),
   ?yuledata=2026-12-25 (finge que hoje é essa data).
   ========================================================= */
(function(){
const YULE_CFG={
  inicio:{m:12,d:13},   // começa em 13/12
  fim:{m:1,d:6},        // termina em 06/01 (inclusive)
  solsticio:{m:12,d:21},
  // imagens da home durante o Yule, na ordem das abas (Cartografia, Personagens, Ordens & Casas, Biblioteca)
  imagens:['assets/yule/menu1.jpg','assets/yule/menu2.jpg','assets/yule/menu3.jpg','assets/yule/menu4.jpg'],
  posicoes:['4% 50%','50% 22%','50% 45%','50% 50%'],
  dbUrl:'https://twcqlcqeicjrtobirbro.supabase.co',
  dbKey:'sb_publishable_gyLd8obkOH959W2sE0Xs8g_OUnKSlLD',
  // músicas do Bardo (YouTube). Se um vídeo não puder tocar fora do YouTube, o Bardo pula para o próximo.
  faixas:[
    {t:'Helvegen',a:'Wardruna',v:'n90SVmnomdM'},
    {t:'Snake Pit Poetry',a:'Einar Selvik · Vikings',v:'fI9J3B2m29I'},
    {t:'Floki Appears to Kill Athelstan',a:'Trevor Morris · Vikings',v:'dGLvdCkRQbg'},
    {t:'Krigsgaldr',a:'Heilung',v:'K7ZqZVunCb4'},
    {t:'Rún',a:'Skáld',v:'s9NIBZfVBW4'},
    {t:'Trøllabundin',a:'Eivør',v:'Ne4kFBmDsXY'},
    {t:"The Vikings are Told of Ragnar's Death",a:'Trevor Morris · Vikings',v:'yflKcP-6OIQ'},
    {t:'Fehu',a:'Wardruna',v:'H6RCY-G-NlA'}
  ]
};

const q=new URLSearchParams(location.search);
let hoje=new Date();
if(/^\d{4}-\d{2}-\d{2}$/.test(q.get('yuledata')||'')){const [y,m,d]=q.get('yuledata').split('-').map(Number);hoje=new Date(y,m-1,d,12);}
const md=(m,d)=>m*100+d, hojeMd=md(hoje.getMonth()+1,hoje.getDate());
let ativo=hojeMd>=md(YULE_CFG.inicio.m,YULE_CFG.inicio.d)||hojeMd<=md(YULE_CFG.fim.m,YULE_CFG.fim.d);
if(q.get('yule')==='1')ativo=true;if(q.get('yule')==='0')ativo=false;

// fase da contagem
const anoSol=hoje.getMonth()===0?hoje.getFullYear()-1:hoje.getFullYear();
const sol=new Date(anoSol,YULE_CFG.solsticio.m-1,YULE_CFG.solsticio.d,12);
const dia=new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate(),12);
const dif=Math.round((sol-dia)/864e5); // >0 antes do solstício
let fase='fim',noite=0;
if(dif>0)fase='antes';else if(dif===0){fase='solsticio';noite=1;}else if(-dif<12){fase='noites';noite=1-dif;}

window.YULE={ativo,fase,noite,faltam:Math.max(0,dif)};
if(!ativo)return;
document.documentElement.classList.add('yule');
if(fase==='solsticio')document.documentElement.classList.add('yl-solst');

let store={};try{store=JSON.parse(localStorage.getItem('pandherya-yule')||'{}')||{};}catch(e){}
const salvar=()=>{try{localStorage.setItem('pandherya-yule',JSON.stringify(store));}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=(d,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true"${f?' style="fill:currentColor;stroke:none"':''}><path d="${d}"/></svg>`;

function iniciar(){
  const home=document.getElementById('v-inicio'),stage=document.getElementById('stage');
  if(!home||!stage)return;

  /* ---------- Home: imagens, runas, aurora, gelo, contagem ---------- */
  home.querySelectorAll('.panel>img').forEach((img,i)=>{if(YULE_CFG.imagens[i]){img.src=YULE_CFG.imagens[i];img.style.objectPosition=YULE_CFG.posicoes[i];}});
  const orn=home.querySelector('.title .orn');
  if(orn){const b=orn.querySelector('b');if(b){b.insertAdjacentHTML('beforebegin','<span class="yl-runa" aria-hidden="true">ᛃ</span>');b.insertAdjacentHTML('afterend','<span class="yl-runa" aria-hidden="true">ᛋ</span>');}}
  home.insertAdjacentHTML('afterbegin',`<div class="yl-aurora" aria-hidden="true"></div><svg class="yl-gelo" viewBox="0 0 1390 26" preserveAspectRatio="none" aria-hidden="true"><path d="${gelo()}" fill="#cfe4f5" fill-opacity=".55"/></svg>`);
  const tit=home.querySelector('.title');
  if(tit){
    let html='';
    if(fase==='antes')html=`<div class="yl-conta"><span class="brasa" aria-hidden="true"></span><span>${window.YULE.faltam===1?'Falta <b>1 dia</b>':`Faltam <b>${window.YULE.faltam} dias</b>`} para o Solstício · a noite mais longa</span><span class="d">21/12</span></div>`;
    else if(fase==='solsticio')html=`<div class="yl-conta solst"><span class="r" aria-hidden="true">ᛋ</span><span>Hoje é a noite mais longa do ano · <b>o sol volta</b></span></div>`;
    else if(fase==='noites')html=`<div class="yl-conta"><span><b>${noite}ª</b> das 12 Noites de Yule</span><span class="yl-noites" role="img" aria-label="${noite} de 12 noites">${Array.from({length:12},(_,i)=>`<i class="${i<noite?'on':''}"></i>`).join('')}</span></div>`;
    if(html)tit.insertAdjacentHTML('beforeend',html);
  }

  /* ---------- Neve (só na home) ---------- */
  const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(store.neve===undefined)store.neve=!reduz;
  const cv=document.createElement('canvas');cv.className='yl-neve';cv.setAttribute('aria-hidden','true');
  const bt=document.createElement('button');bt.type='button';bt.className='yl-neve-btn';
  stage.append(cv,bt);
  const ctx=cv.getContext('2d');let fl=[],raf=0,W=0,H=0;
  function tam(){const r=stage.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dp;cv.height=H*dp;ctx.setTransform(dp,0,0,dp,0,0);
    const n=Math.round(Math.min(140,W*H/9000));fl=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()*2.2,v:.35+Math.random()*.9,o:.35+Math.random()*.5,f:Math.random()*6.28}));}
  function passo(){ctx.clearRect(0,0,W,H);for(const p of fl){p.y+=p.v;p.f+=.01;p.x+=Math.sin(p.f)*.35;if(p.y>H+4){p.y=-4;p.x=Math.random()*W;}
      ctx.globalAlpha=p.o;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fillStyle='#e8f2ff';ctx.fill();}raf=requestAnimationFrame(passo);}
  function atualizaNeve(){const naHome=!home.hidden;document.documentElement.classList.toggle('yl-home',naHome);
    bt.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M4 7l16 10M20 7L4 17M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>Neve: ${store.neve?'ligada':'desligada'}`;
    bt.setAttribute('aria-pressed',store.neve?'true':'false');bt.setAttribute('aria-label',`Neve: ${store.neve?'ligada':'desligada'}`);
    const liga=store.neve&&naHome;cv.hidden=!liga;
    if(liga&&!raf){tam();passo();}if(!liga&&raf){cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,W,H);}}
  bt.addEventListener('click',()=>{store.neve=!store.neve;salvar();atualizaNeve();});
  addEventListener('resize',()=>{if(raf)tam();});
  new MutationObserver(atualizaNeve).observe(home,{attributes:true,attributeFilter:['hidden']});
  atualizaNeve();

  /* ---------- Jólakötturinn ---------- */
  gato(home);

  /* ---------- O Bardo ---------- */
  bardo(stage);
}

function gelo(){let d='M0 0H1390V4',x=1390;const pts=[];
  while(x>0){const w=30+((x*7)%34),h=8+((x*13)%17);pts.push(`L${x-6} 4 ${x-6-w/4} ${4+h} ${x-6-w/2} 4`);x-=w;}
  return d+' '+pts.join(' ')+' L0 4Z';}

function gato(home){
  const panels=home.querySelectorAll('.panel');if(!panels.length)return;
  const n=Math.floor(dia/864e5)%panels.length,p=panels[n];
  const spots=[['right:38px','bottom:96px'],['left:30px','bottom:140px'],['right:30px','top:42%'],['left:40px','bottom:70px']];
  const s=spots[n%spots.length];
  const b=document.createElement('button');b.type='button';b.className='yl-olhos';b.setAttribute('aria-label','Dois olhos brilhando no escuro');
  b.setAttribute('style',s.join(';'));b.innerHTML='<span></span><span></span>';
  b.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();
    if(!store.vis){store.vis=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());salvar();}
    let total=null;try{const r=await fetch(`${YULE_CFG.dbUrl}/rest/v1/rpc/yule_gato_achou`,{method:'POST',headers:{apikey:YULE_CFG.dbKey,'Content-Type':'application/json'},body:JSON.stringify({p_visitante:store.vis})});if(r.ok)total=await r.json();}catch(err){}
    const m=document.getElementById('modal');if(!m)return;
    m.innerHTML=`<div class="yl-gato" role="dialog" aria-modal="true" aria-labelledby="yl-gato-t">
      <svg width="120" height="96" viewBox="0 0 120 96" fill="none" stroke="#f6c27a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M30 86c-6-18-2-38 10-50l-6-24 18 14c5-1 11-1 16 0l18-14-6 24c12 12 16 32 10 50"/><path d="M30 86h60"/><path d="M48 50l6 3 M72 50l-6 3"/><circle cx="50" cy="46" r="2.5" fill="#f5c542" stroke="none"/><circle cx="70" cy="46" r="2.5" fill="#f5c542" stroke="none"/><path d="M57 60l3 3 3-3"/><path d="M90 80c14 0 20-10 16-22"/></svg>
      <h2 id="yl-gato-t">Você achou o Jólakötturinn</h2>
      <p>O gato de Yule do folclore islandês. Você está entre os poucos que o viram neste inverno.</p>
      ${total?`<span class="cont">Achado por ${total} ${total==1?'aventureiro':'aventureiros'}</span>`:''}
      <button type="button" data-yl-fechar>FECHAR</button></div>`;
    m.hidden=false;const f=m.querySelector('[data-yl-fechar]');f.focus();
    const fechar=()=>{m.hidden=true;m.innerHTML='';b.focus();};
    f.addEventListener('click',fechar);m.addEventListener('click',ev=>{if(ev.target===m)fechar();},{once:true});
  });
  p.appendChild(b);
}

function bardo(stage){
  const F=YULE_CFG.faixas;let i=Math.min(Math.max(0,store.faixa|0),F.length-1),player=null,pronto=false,tocando=false,erros=0;
  const el=document.createElement('section');el.className='bardo'+(store.aberto?' aberto':'');el.setAttribute('aria-label','O Bardo — música');
  const P='M7 4l13 8-13 8z',PA='M7 5h4v14H7zM13 5h4v14h-4z';
  el.innerHTML=`<div class="bd-bar"><button type="button" class="bd-play" aria-label="Tocar">${svg(P,1)}</button>
    <div class="bd-txt"><div class="bd-k">O BARDO</div><div class="bd-t"></div></div>
    <button type="button" class="bd-ico bd-abre" aria-label="Abrir lista de músicas" aria-expanded="${store.aberto?'true':'false'}">${svg('M4 6h16M4 12h16M4 18h10')}</button></div>
    <div class="bd-video"><div id="bd-yt"></div></div>
    <div class="bd-mais"><div class="bd-ctl">
      <button type="button" class="bd-ant" aria-label="Música anterior">${svg('M18 5L8 12l10 7zM6 5h2v14H6z',1)}</button>
      <button type="button" class="bd-prox" aria-label="Próxima música">${svg('M6 5l10 7-10 7zM16 5h2v14h-2z',1)}</button>
      <label style="display:flex;align-items:center;gap:6px;color:#8c90a0;font-size:11px">Volume <input type="range" class="bd-vol" min="0" max="100" value="${store.vol??60}"></label></div>
      <ol class="bd-lista">${F.map((f,k)=>`<li><button type="button" data-k="${k}"><span class="n">${k+1}</span><span style="min-width:0"><span class="tt">${esc(f.t)}</span><span class="a">${esc(f.a)}</span></span></button></li>`).join('')}</ol>
      <p class="bd-nota">Só toca quando você clicar em ▶. A música continua enquanto você navega pelo site.</p></div>`;
  stage.appendChild(el);
  const $=s=>el.querySelector(s),play=$('.bd-play');
  function marca(){$('.bd-t').textContent=`${F[i].a.split(' · ')[0]} — ${F[i].t}`;el.querySelectorAll('.bd-lista button').forEach(b=>b.classList.toggle('on',+b.dataset.k===i));
    play.innerHTML=svg(tocando?PA:P,1);play.setAttribute('aria-label',tocando?'Pausar':'Tocar');}
  marca();
  function api(){return new Promise(res=>{if(window.YT&&YT.Player)return res();const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res();};
    if(!document.querySelector('script[src*="youtube.com/iframe_api"]')){const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s);}});}
  async function criar(){if(player)return;el.classList.add('tem-video');await api();
    player=new YT.Player('bd-yt',{videoId:F[i].v,host:'https://www.youtube-nocookie.com',playerVars:{autoplay:1,playsinline:1,rel:0,modestbranding:1},
      events:{onReady:e=>{pronto=true;e.target.setVolume(store.vol??60);e.target.playVideo();},
        onStateChange:e=>{if(e.data===1){tocando=true;erros=0;}else if(e.data===2){tocando=false;}else if(e.data===0){ir(i+1);return;}marca();},
        onError:()=>{const b=el.querySelector(`.bd-lista button[data-k="${i}"]`);b&&b.classList.add('erro');if(++erros<F.length)ir(i+1);else{tocando=false;marca();}}}});}
  function ir(k){i=(k+F.length)%F.length;store.faixa=i;salvar();marca();if(player&&pronto)player.loadVideoById(F[i].v);else criar();}
  play.addEventListener('click',()=>{if(!player)return criar();if(!pronto)return;tocando?player.pauseVideo():player.playVideo();});
  $('.bd-prox').addEventListener('click',()=>ir(i+1));$('.bd-ant').addEventListener('click',()=>ir(i-1));
  $('.bd-abre').addEventListener('click',()=>{store.aberto=!el.classList.contains('aberto');el.classList.toggle('aberto',store.aberto);$('.bd-abre').setAttribute('aria-expanded',store.aberto?'true':'false');salvar();});
  $('.bd-vol').addEventListener('input',e=>{store.vol=+e.target.value;salvar();if(player&&pronto)player.setVolume(store.vol);});
  el.querySelectorAll('.bd-lista button').forEach(b=>b.addEventListener('click',()=>ir(+b.dataset.k)));
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
