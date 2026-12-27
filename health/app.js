{// Today's cards and the two Recovery charts, from data.js. Missing values say so; nothing is filled in.
const $=i=>document.getElementById(i),pad=n=>String(n).padStart(2,'0'),local=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const H=self.HEALTH??={first:'2000-01-01',today:null,now:27,sync:{},ready:{score:null,missing:['data']},hrv:{days:[]},rhr:{days:[]},sleep:{},load:null,workouts:[],problems:[]};
const date=(s,o)=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',o)},clock=d=>d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
const now=new Date(),old=H.today!==local(now),and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
// The figure shows this moment on the day the data is from.
self.nowT=old?H.now:Math.max(H.now,27+(now.getHours()*60+now.getMinutes())/1440);

// Notices
{const w=[],say=(...n)=>{const p=document.createElement('p');p.append(...n);w.push(p)},link=(t,h)=>Object.assign(document.createElement('a'),{textContent:t,href:h});
if(!H.today)say('No data yet. The first sync hasn\'t finished.');
else if(old)say(`These numbers are from ${date(H.today,{weekday:'long',month:'long',day:'numeric'})}. Today's sync hasn't run yet.`);
const k=H.sync.errorKind;
if(k=='key')say('Garmin refused your key. ',link('Make a new one','https://connect.garmin.com/app/settings/personalApiToken'),', then save it in ~/.config/garmin-mcp/api-key.');
else if(k=='offline')say('The last sync couldn\'t reach Garmin. It tries again every hour until 10 PM.');
else if(k=='pause')say('Garmin asked for a pause. The next hourly sync tries again.');
else if(k)say('The last sync stopped with an error. Details are in sync.log.');
const n=H.problems.reduce((a,p)=>a+p.n,0),stuck=H.problems.reduce((a,p)=>a+p.stuck,0);
if(n)say(`${and(H.problems.map(p=>`${p.n} ${({hrv:'HRV',summary:'resting HR'})[p.type]??p.type} day${p.n==1?'':'s'}`))} didn't load. ${stuck==n?'Garmin failed five times, so I stopped trying.':'They retry once a day.'}`);
if(H.site)w.length=0;$('warn').hidden=!w.length;$('warn').append(...w);$('dot').classList.toggle('bad',!!w.length);
$('sync').textContent=H.sync.ok?`Synced ${local(new Date(H.sync.ok))==local(now)?'':new Date(H.sync.ok).toLocaleDateString('en-US',{month:'short',day:'numeric'})+', '}${clock(new Date(H.sync.ok))}`:''}

// Readiness
const R=H.ready,sign=(v,u='')=>v?(v>0?'+':'−')+Math.abs(v)+u:'usual',hm=h=>{const m=Math.round(h*60);return`${Math.floor(m/60)}h ${pad(m%60)}m`};
$('date').textContent=date(H.today??local(now),{weekday:'long',month:'long',day:'numeric'});
if(R.score==null){$('rb').textContent=R.few==null?'Waiting':'Not enough data';$('rv').textContent='–';$('ro').textContent='';$('ra').style.display='none';$('rh').textContent=R.few==null?'No readiness yet.':'Readiness needs more nights.'}
else{document.body.classList.add('b-'+R.band);$('rb').textContent=R.band;$('rv').textContent=R.score;$('ra').setAttribute('stroke-dasharray',R.score+' 100');$('rh').textContent=`Readiness is ${R.score}.`}
$('rw').textContent=R.missing?`Still waiting for ${R.missing[0]=='data'?'your data':'today\'s '+and(R.missing)}. ${H.site?'':'Sync your watch with Garmin Connect.'}`:R.few!=null?`It needs 14 nights of HRV and resting HR in the last 30 days. You have ${R.few}.`:'Compared with your last 30 days.';
{const row=(k,v,u,d)=>`<div><dt>${k}</dt><dd>${v==null?'–':v+u}${d?` <em>${d}</em>`:''}</dd></div>`,diff=x=>x.today!=null&&x.usual?sign(Math.round(x.today-x.usual.mean)):'',s=H.sleep;
$('rd').innerHTML=row('HRV',H.hrv.today,' ms',diff(H.hrv))+row('Resting HR',H.rhr.today,' bpm',diff(H.rhr))+row('Sleep',s.today==null?null:hm(s.today),'',s.today!=null&&s.usual?(d=>Math.abs(d)<60?sign(d,'m'):(d>0?'+':'−')+hm(Math.abs(d)/60))(Math.round((s.today-s.usual.mean)*60)):'')}

// Load target
{const L=H.load,T=H.target,top=Math.max(200,(L??0)*1.12);
$('lp').textContent=T?T.join(' to '):'No target yet';$('lv').innerHTML=(L??'–')+'<small>so far today</small>';
if(T){$('lu').style.left=T[0]/top*100+'%';$('lu').style.width=(T[1]-T[0])/top*100+'%'}else $('lu').hidden=true;
$('li').style.width=(L??0)/top*100+'%';$('li').hidden=!L;
$('lt').textContent=L==null?'Today\'s workouts haven\'t synced.':!T?'The target needs today\'s readiness.':L>T[1]?`${L-T[1]} past the range. You're done for today.`:L>=T[0]?(L?`In range. You can add up to ${T[1]-L}.`:`Keep it to ${T[1]} or less. Rest is fine.`):`Add ${T[0]-L} to ${T[1]-L} more to land in range.`}

// Bedtime
{const tm=m=>{m=(m+1440)%1440;const h=Math.floor(m/60);return[(h%12||12)+':'+pad(m%60),h<12?'AM':'PM']},wk=$('wk');
const bed=()=>{const[a,b]=tm(+wk.value-465);$('bt').innerHTML=`${a}<small>${b}</small>`;$('wp').textContent='Up at '+tm(+wk.value).join(' ')};
try{wk.value=localStorage.wake||510}catch{}wk.oninput=()=>{bed();try{localStorage.wake=wk.value}catch{}};bed()}

// HRV and resting HR, 31 days; the band is the usual range
const tip=(e,t)=>{const q=$('tip');q.textContent=t;q.style.opacity=1;q.style.left=Math.min(innerWidth-170,e.clientX+12)+'px';q.style.top=e.clientY-38+'px'};
const S={hrv:['ms','nights','h'],rhr:['bpm','days','r']};
for(const[k,[u,what,i]]of Object.entries(S)){const x=H[k];$(i+'p').textContent=x.today==null?'Waiting':x.usual?sign(Math.round(x.today-x.usual.mean),' '+u):'';$(i+'n').innerHTML=(x.today??'–')+`<small>${u}</small>`;$(i+'s').textContent=x.usual?`Usual range ${Math.round(x.usual.mean-x.usual.sd)} to ${Math.round(x.usual.mean+x.usual.sd)}, last 30 ${what}`:'Not enough data for a usual range'}
self.charts=()=>document.querySelectorAll('.ch').forEach(s=>{const k=s.dataset.k,a=H[k].days,U=H[k].usual,v=a.filter(x=>x!=null),w=s.clientWidth,h=112;if(!v.length||!w)return;
 const lo=Math.min(...v,U?U.mean-U.sd:1e9)-1,hi=Math.max(...v,U?U.mean+U.sd:0)+1,X=i=>i/(a.length-1)*(w-8)+2,Y=v=>h-4-(v-lo)/(hi-lo)*(h-10);
 // One curve per unbroken run of days, so a gap stays a gap.
 let line='',area='';for(let i=0;i<a.length;i++){if(a[i]==null)continue;let j=i;while(a[j+1]!=null)j++;const q=n=>a[Math.max(i,Math.min(j,n))];let p=`M${X(i)} ${Y(a[i])}`;if(i==j)p+='h.01';
  for(let n=i+1;n<=j;n++){const e=(X(n)-X(n-1))/3;p+=`C${X(n-1)+e} ${Y(a[n-1]+(a[n]-q(n-2))/6)} ${X(n)-e} ${Y(a[n]-(q(n+1)-a[n-1])/6)} ${X(n)} ${Y(a[n])}`}
  line+=p;if(j>i)area+=p+`L${X(j)} ${h}L${X(i)} ${h}Z`;i=j}
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=`<defs><linearGradient id="f${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--${k})" stop-opacity=".42"/><stop offset="1" stop-color="var(--${k})" stop-opacity=".03"/></linearGradient></defs>${U?`<rect x="0" y="${Y(U.mean+U.sd)}" width="${w}" height="${Y(U.mean-U.sd)-Y(U.mean+U.sd)}" rx="7" fill="#fff" fill-opacity=".13"/>`:''}<path d="${area}" fill="url(#f${k})"/><path d="${line}" fill="none" stroke="var(--${k})" stroke-width="2" stroke-linecap="round"/>${a.at(-1)==null?'':`<circle cx="${X(a.length-1)}" cy="${Y(a.at(-1))}" r="5" fill="#fff" style="filter:drop-shadow(0 0 7px var(--${k}))"/>`}`;
 s.onpointermove=e=>{const i=Math.max(0,Math.min(a.length-1,Math.round((e.offsetX-2)/(w-8)*(a.length-1)))),g=a.length-1-i;tip(e,(g?g+(g==1?' day ago':' days ago'):'Today')+': '+(a[i]==null?'no data':Math.round(a[i])+' '+S[k][0]))};s.onpointerleave=()=>$('tip').style.opacity=0});
self.layout=()=>{if(!$('mus').hidden)charts()};new ResizeObserver(layout).observe(document.body);


// Pick up a newer sync, or a new day, while the page stays open.
const check=()=>{if(document.hidden)return;const s=document.createElement('script');s.src='data.js?'+Date.now();s.onload=()=>{const n=self.HEALTH;self.HEALTH=H;s.remove();if(n.built!=H.built||(H.today!==local(new Date()))!=old)location.reload()};s.onerror=()=>s.remove();document.head.append(s)};
setInterval(check,3e5);document.addEventListener('visibilitychange',check);
}
