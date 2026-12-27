{// The muscle view: a fatigue estimate from real workouts, and the controls around the 3D figure.
const $=i=>document.getElementById(i),NM={traps:'Traps',shoulders:'Shoulders',chest:'Chest',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',lats:'Lats',lowerback:'Lower back',abs:'Abs',obliques:'Obliques',hips:'Hip flexors',glutes:'Glutes',abductors:'Abductors',adductors:'Adductors',quads:'Quads',hamstrings:'Hamstrings',calves:'Calves'};
// Day 0 is 27 days before today; t is a day plus the time of day. Earlier workouts have negative days.
const H=self.HEALTH,W=H.workouts,NOW=self.nowT,EV=W.flatMap(w=>w.events.map(([k,n,why])=>[w.t,k,n,why]));
const sets=n=>n+' set'+(n==1?'':'s'),named=w=>w.sets.reduce((a,x)=>a+x[1],0),label=w=>w.kind=='run'?`Run, ${w.miles.toFixed(1)} mi`:w.kind=='strength'?(named(w)?`Strength, ${sets(named(w))}`:'Strength, no named sets'):w.title;
const HALF=2,load=(m,t)=>EV.reduce((a,e)=>e[1]==m&&e[0]<=t?a+e[2]*2**(-(t-e[0])/HALF):a,0),pct=l=>100*(1-Math.exp(-l/5));
const keys=Object.keys(NM),day=t=>{const[y,m,d]=H.first.split('-').map(Number);return new Date(y,m-1,d+Math.floor(t))};
let b=null,asked=false,t=NOW,sel=null,mono=false,rotT=-.5,play=0,raf=0,last=0,drag=null,on=false;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hex=v=>{const mix=(a,b,k)=>a.map((x,i)=>Math.round(x+(b[i]-x)*k)),c=x=>'rgb('+x+')';return mono?c(mix([125,136,178],[255,255,255],Math.min(1,v/85))):v<50?c(mix([122,125,158],[250,158,77],Math.max(0,(v-12)/38))):c(mix([250,158,77],[255,59,64],Math.min(1,(v-50)/40)))};
const word=v=>v>=70?'High':v>=40?'Moderate':v>=20?'Light':'Fresh';
$('ml').innerHTML=Array(6).fill('<button><span></span><i><u></u></i><b></b></button>').join('');
$('dd').innerHTML=Array.from({length:28},(_,d)=>{const s=EV.filter(e=>Math.floor(e[0])==d).reduce((a,e)=>a+e[2],0);return`<i style="height:${s?Math.max(18,Math.min(100,s/40*100)):7}%"></i>`}).join('');
function ui(){const F=keys.map(k=>[k,pct(load(k,t))]).sort((a,c)=>c[1]-a[1]);sel??=F[0][0];
 if(b)b.names.forEach((n,i)=>{b.state.f[i]=i?pct(load(n,t))/100:0});if(b)b.state.sel=b.names.indexOf(sel);
 [...$('ml').children].forEach((el,i)=>{const[k,v]=F[i];el.dataset.k=k;el.setAttribute('aria-pressed',k==sel);el.children[0].textContent=NM[k];el.querySelector('u').style.cssText=`width:${v}%;background:${hex(v)}`;el.children[2].textContent=Math.round(v)});
 const T=F[0],now=t>=NOW-.01,plural=!/chest|back/i.test(NM[T[0]]);$('mh').innerHTML=T[1]<20?'Everything is<br><span>fresh.</span>':`${NM[T[0]]} ${plural?'are':'is'}<br><span>most fatigued.</span>`;
 $('md').textContent=day(t).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});$('dl').textContent=now?'Today':day(t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
 const ws=W.filter(w=>w.day==Math.floor(t));$('wo').textContent=ws.map(label).join(' + ')||(now?'No workout yet':'Rest day');[...$('dd').children].forEach((el,i)=>el.className=i==Math.floor(t)?'on':'');
 const L=load(sel,t),v=pct(L),fresh=-Math.log(.8)*5,dd=L>fresh?HALF*Math.log2(L/fresh):0;$('mn').textContent=NM[sel];$('mp').textContent=word(v);$('mv').innerHTML=Math.round(v)+'<small>of 100 fatigue</small>';{const n=84,w=290,h=64,y=u=>h-3-pct(load(sel,u))/100*(h-6);let p='';for(let i=0;i<=n;i++){const u=i/n*NOW;p+=(i?'L':'M')+(i/n*w).toFixed(1)+' '+y(u).toFixed(1)}const x=Math.min(t,NOW)/NOW*w;$('ms').innerHTML=`<path d="${p}L${w} ${h}L0 ${h}Z" fill="#fff" fill-opacity=".10"/><path d="${p}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x} 0V${h}" stroke="#fff" stroke-opacity=".35"/><circle cx="${x}" cy="${y(Math.min(t,NOW))}" r="5" fill="${hex(v)}" stroke="#fff" stroke-width="1.5"/>`}
 $('mf').textContent=dd?`Fresh after about ${dd<1.5?Math.max(1,Math.round(dd*24))+' hours':Math.round(dd)+' days'} of rest.`:'Ready for work.';
 const c=EV.filter(e=>e[1]==sel&&e[0]<=t).map(e=>[e,e[2]*2**(-(t-e[0])/HALF)]).sort((a,c)=>c[1]-a[1]).slice(0,3);$('tn').textContent=NM[sel];$('tv').textContent=Math.round(v);$('tv').style.setProperty('--k',hex(v));$('tf').textContent=$('mf').textContent.replace('Fresh after about','Fresh in about').replace(' of rest','');$('th').textContent=T[1]<20?'Muscles are fresh.':`${NM[T[0]]} ${plural?'are':'is'} tired.`;$('mx').innerHTML=c.map(([e])=>`<div><dt>${e[3]}</dt><dd>${day(e[0]).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</dd></div>`).join('')||'<div><dt>Nothing in this window</dt></div>'}
const icon=()=>{$('pl').innerHTML=play?'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>'};
function frame(ts){raf=0;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;let go=false;
 if(play){t=Math.min(NOW,t+dt*2);$('tm').value=t;if(t>=NOW){play=0;icon()}ui();if(!calm)rotT+=dt*.28;go=true}
 if(b){const d=rotT-b.state.rot;b.state.rot+=calm||drag?d:d*Math.min(1,dt*7);if(Math.abs(d)>.002)go=true;b.state.mono=+mono;b.draw()}
 if(go&&on)kick()}
const kick=()=>{if(!raf){raf=requestAnimationFrame(frame)}};
$('ml').onclick=e=>{const k=e.target.closest('button');if(k)choose(k.dataset.k)};
const BACK=['traps','lats','lowerback','glutes','hamstrings','calves','triceps'];
function choose(k,stay){sel=k;if(!stay)face(BACK.includes(k)?2.62:-.5);ui();kick()}
function face(r){const T=Math.PI*2;rotT=r+Math.round((rotT-r)/T)*T;last=performance.now();kick()}
$('fr').onclick=()=>face(-.5);$('bk').onclick=()=>face(2.62);
$('tm').oninput=e=>{play=0;icon();t=+e.target.value;ui();kick()};
$('pl').onclick=()=>{play=!play;if(play&&t>NOW-.2)t=0;icon();last=performance.now();kick()};
const st=document.querySelector('.stage');st.onpointerdown=e=>{drag={x:e.clientX,r:rotT,m:0};st.setPointerCapture(e.pointerId)};
st.onpointermove=e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(d));rotT=drag.r+d*.009;kick()};
st.onpointerup=e=>{if(drag&&drag.m<5&&b){const r=st.getBoundingClientRect(),i=b.pick(e.clientX-r.left,e.clientY-r.top);if(i)choose(b.names[i],true)}drag=null};st.onpointercancel=()=>drag=null;
// One figure, shared by Today and Muscles. It loads after the page has painted.
function getBody(){if(asked)return;asked=true;const s=document.createElement('script');s.src='body.js';s.onload=async()=>{await new Promise(r=>{const h=document.createElement('script');h.src='head-data.js';h.onload=h.onerror=r;document.head.append(h)});try{await unpackBody()}catch{$('ld').textContent='This browser can\'t show the 3D body.';return}b=Body3D($('b3'),document.querySelector('.gl'));$('ld').textContent=b?'':'This browser can\'t show the 3D body.';if(b)b.state.rot=rotT;st.classList.add('in');ui();last=performance.now();kick()};s.onerror=()=>{asked=false;$('ld').textContent='The 3D body didn\'t load. Reload to try again.'};document.body.append(s)}
const PAGES={today:'top',recovery:'mus',running:'run'};
function route(){const k=location.hash.slice(1),h=PAGES[k]?k:'today',id=PAGES[h];on=id=='top'||id=='mus';for(const p of Object.values(PAGES))$(p).hidden=p!=id;
 document.querySelectorAll('.rail a,.tabs a').forEach(a=>{const c=a.getAttribute('href')=='#'+h;a.className=c?'on':'';c?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(c&&k)a.parentNode.scrollLeft=a.offsetLeft-a.parentNode.clientWidth/2+22});
 play=0;icon();scrollTo(0,0);if(on){$(id).querySelector('.top').after(st);if(id=='top'){t=NOW;$('tm').value=t}last=performance.now();ui();kick();if(!asked)(self.requestIdleCallback||setTimeout)(getBody)}if(self.layout)layout()}
addEventListener('hashchange',route);const rs=new ResizeObserver(kick);rs.observe(st);icon();ui();{const S=W.filter(w=>w.day>=0),u=S.reduce((a,w)=>a+w.unknown,0),n=u+S.reduce((a,w)=>a+named(w),0);$('un').textContent=u?`${u} of ${H.site?'my':'your'} ${n} sets had no exercise name in Garmin, so they aren't counted.`:''}$('tm').max=NOW;$('tm').value=NOW;route();
self.mview={set:(d,s)=>{t=d;$('tm').value=d;if(s)sel=s;ui();kick()},all:()=>Object.fromEntries(keys.map(k=>[k,Math.round(pct(load(k,t)))])),ready:()=>!!b};}
