// The head: a face shape fitted with ICT-FaceKit (MIT), drawn as clear glass with glass curls.
async function unpackHead(){const H=window.HEAD,n=H.v,m=H.t*3,z=Uint8Array.from(atob(H.data),c=>c.charCodeAt(0)),s=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());let o=0;const rd=c=>{const a=new Int32Array(c);let v=0;for(let i=0;i<c;i++){const q=s[o+i]|s[o+c+i]<<8;v=(v+((q>>1)^-(q&1)))<<16>>16;a[i]=v}o+=2*c;return a};
 const x=rd(n),y=rd(n),w=rd(n),U=rd(n),V=rd(n),ix=rd(m),P=[],T=[];for(let i=0;i<n;i++)P.push([x[i]/16000,y[i]/16000,w[i]/16000]);for(let i=0;i<m;i+=3)T.push([ix[i]&65535,ix[i+1]&65535,ix[i+2]&65535]);
 const N=P.map(()=>[0,0,0]);for(const[a,b,c]of T){const A=P[a],B=P[b],C=P[c],u=B.map((x,i)=>x-A[i]),v=C.map((x,i)=>x-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of[a,b,c])for(let k=0;k<3;k++)N[i][k]+=n[k]}
 for(const n of N){const l=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=l}
 H.mesh={P,N,T};H.uv=P.map((_,i)=>[U[i]/2000,V[i]/2000]);H.hair=curls({P,N,T:T.slice(0,H.skin)});H.data=null}
const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// Where hair grows: 1 on the scalp, 0 on the face. The hairline dips at the temples and runs down behind the ears.
function scalp(p){const x=Math.abs(p[0]),y=p[1],z=p[2];const front=1.708-.50*Math.max(0,x-.030)-40*(Math.max(0,x-.045)**2);const line=z>.030?front:z>0?Math.max(front,1.664):z>-.050?1.653:1.570;return y-line}
// Soft curls: about 640 locks, each a bundle of fine strands that share one loose spiral. Long and blown out at the back.
function curls({P,N,T}){let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,mx=(a,b,t)=>a+(b-a)*t;
 const C=[],A=[];let tot=0;for(const t of T){const c=[0,1,2].map(k=>(P[t[0]][k]+P[t[1]][k]+P[t[2]][k])/3);if(Math.abs(c[0])>.0745&&c[1]<1.650&&c[2]>-.082)continue;if(scalp(c)<0)continue;const u=P[t[1]].map((x,i)=>x-P[t[0]][i]),v=P[t[2]].map((x,i)=>x-P[t[0]][i]),n=[N[t[0]],N[t[1]],N[t[2]]].reduce((a,b)=>a.map((x,i)=>x+b[i]/3),[0,0,0]);if(n[0]*c[0]+n[1]*(c[1]-1.66)+n[2]*c[2]<0)continue;tot+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);C.push({t,n});A.push(tot)}
 const pos=[],tan=[],wid=[],ix=[],SEG=26,LOCKS=640,FINE=8;
 for(let q=0;q<LOCKS;q++){const r=(q+R())/LOCKS*tot;let lo=0,hi=A.length-1;while(lo<hi){const m=lo+hi>>1;A[m]<r?lo=m+1:hi=m}const{t,n}=C[lo];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}const p=P[t[0]].map((x,i)=>x+a*(P[t[1]][i]-x)+b*(P[t[2]][i]-x));
  const y=p[1],z=p[2],sx=Math.sign(p[0])||1,top=sst(1.680,1.715,y),back=sst(-.035,-.075,z),low=1-sst(1.60,1.675,y),mul=back*low,side=(1-top)*(1-back),front=sst(.02,.06,z);
  const len=(.046*top*(1+.15*front)+.015*side+back*(1-top)*mx(.046,.056,low))*(.82+.36*R()),rad=mx(.0075,.0105,top)*(.75+.5*R())*(1-.62*side)*(1-.18*mul),turns=mx(1.15,1.2,mul)*(.8+.45*R())*(side>.5?.5:1),ph=R()*6.283,hand=R()<.5?-1:1;
  // Lift off the crown, stay short above the ears, then sweep back, down and out into the mullet.
  const lift=.95*top+.14*side+back*(1-top)*mx(1.0,.85,low),d=n.map(x=>x*lift+(R()-.5)*(.7*top+.22));d[1]-=.75*(1-top)*(1-.25*back);
  const g=[p[0]*3+(R()-.5)*.6+sx*.10*mul,-.8-.55*(1-top),z>.02?(q%3==0?1.5:.8)*top-.5*(1-top):-.35],flick=[sx*(.45+Math.abs(p[0])*7)*mul,.50*mul,-.95*mul];
  const path=[];let c=p.map((x,i)=>x+n[i]*.001);for(let i=0;i<=SEG;i++){const s=i/SEG,k2=sst(.45,1,s),e=d.map((x,k)=>x*(1-s*.8)+g[k]*s*(.95-.25*top)*(1-.55*k2*mul)+flick[k]*k2),l=Math.hypot(...e)||1,f=e.map(x=>x/l);path.push({c,f,s});c=c.map((x,k)=>x+f[k]*len/SEG)}
  // Keep one steady frame along the lock so the spiral stays round.
  let u=[path[0].f[1]*.3-path[0].f[2],path[0].f[2]*.2-path[0].f[0]*.3,path[0].f[0]-path[0].f[1]*.2];const fr=path.map(({f})=>{const k=u[0]*f[0]+u[1]*f[1]+u[2]*f[2];u=u.map((x,i)=>x-k*f[i]);const l=Math.hypot(...u)||1;u=u.map(x=>x/l);return[u,[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]]]});
  const tone=Math.floor(R()*7);
  for(let j=0;j<FINE;j++){const fly=j==FINE-1&&q%2==0,oa=R()*6.283,or=Math.sqrt(R())*(fly?.0042:.0026),dp=(R()-.5)*(fly?1.3:.55),dr=1+(R()-.5)*(fly?.7:.32),dl=.86+.2*R(),w=(fly?.00022:.00058+.00026*R()),dep=.45+.55*R(),id=Math.min(7,Math.max(0,tone+Math.floor(R()*3)-1));
   const pts=path.map(({c,s},i)=>{const[u,v]=fr[i],an=ph+dp+hand*turns*6.283*s,ra=rad*dr*sst(0,.4,s)*(1-.12*s),ob=or*(.5+.7*s);return c.map((x,k)=>mx(p[k],x,dl)+ra*(Math.cos(an)*u[k]+Math.sin(an)*v[k])+ob*(Math.cos(oa)*u[k]+Math.sin(oa)*v[k]))}),base=pos.length/4;
   pts.forEach((c,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(SEG,i+1)];let f=b.map((x,k)=>x-a[k]);const l=Math.hypot(...f)||1;f=f.map(x=>x/l);const s=i/SEG,ww=w*(1-.8*sst(.55,1,s));for(const h of[-1,1]){pos.push(...c,s*.999+id);tan.push(...f);wid.push(h*ww,dep)}});
   for(let i=0;i<SEG;i++){const a=base+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}}
 return{pos:new Float32Array(pos),tan:new Float32Array(tan),wid:new Float32Array(wid),ix:new Uint32Array(ix)}}
function Head3D(gl,sh){const H=window.HEAD,VS=`#version 300 es
 layout(location=0)in vec4 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;uniform float rot,zoom,cy,asp,part;out vec3 N,P,O;out float S;out vec2 V;
 void main(){vec3 q=p.xyz;S=p.w;V=uv;O=q;q.y-=cy;float c=cos(rot),k=sin(rot);mat3 R=mat3(c,0,-k,0,1,0,k,0,c);q=R*q;N=R*n;if(part>.5&&part<1.5){vec3 e=cross(N,normalize(vec3(-q.x,-q.y,5.-q.z)));q+=e/max(length(e),.25)*uv.x;}P=q;float z=5.-q.z;gl_Position=vec4(q.x*zoom*5./asp,q.y*zoom*5.,(z-3.5)/3.*z,z);}`,
 FS=`#version 300 es
 precision highp float;in vec3 N,P,O;in float S;in vec2 V;uniform float rot,part,far,zoom;out vec4 o;
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float S2(float a,float b,float x){return smoothstep(a,b,x);}
 float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
 void main(){vec3 v=normalize(vec3(-P.x,-P.y,5.-P.z)),L=normalize(vec3(-.55,.70,.62)),L2=normalize(vec3(.95,.10,-.30));
 float cut=O.y-(O.z>.03?1.508:1.508+(.03-O.z)*.62),fade=S2(.0,.022,cut+max(0.,O.z-.03)*.6);
 if(part>.5&&part<1.5){vec3 t=normalize(N);float s=fract(S),id=floor(S)/8.,cu=V.y,tl=dot(t,L),t2=dot(t,L2);vec3 hv=normalize(L+v),h2=normalize(L2+v);
  float dif=sqrt(max(0.,1.-tl*tl)),sp=pow(sqrt(max(0.,1.-pow(dot(t,hv),2.))),60.),s2=pow(sqrt(max(0.,1.-pow(dot(t,h2),2.))),24.);
  vec3 rd=vec3(O.x,O.y-1.66,O.z);float dp=S2(.080,.108,length(rd*vec3(1.08,.98,.90)))*mix(1.,.8,S2(1.60,1.52,O.y));dp=max(dp,S2(1.60,1.54,O.y)*S2(-.06,-.11,O.z));dp*=.45+.55*cu;
  float a=mix(.44,.58,dp)*(.8+.35*id)*mix(1.,.35,S2(.72,1.,s));vec3 c=mix(vec3(.035,.045,.13),vec3(.30,.36,.66),.04+.50*dif*dp*(.4+.6*id));
  o=vec4(c*a+(vec3(.86,.91,1.)*sp*.34+vec3(.50,.62,1.)*s2*.12)*mix(.08,1.,dp)*a*1.8,a);return;}
 vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),0.),fr=pow(1.-nv,2.4);
 if(far>.5){float a=.03+.10*fr;o=vec4(vec3(.42,.50,.82)*a,a)*fade;return;}
 float ax=abs(V.x),y=V.y,face=S2(.015,.05,O.z);vec2 m=vec2(ax,y);
 float fz=ns(vec3(O.x*1300.,O.y*380.,O.z*1300.)),bz=ns(vec3(O.x*850.+O.y*250.,O.y*300.,O.z*850.+4.));
 // Painted features, placed in the front view: x from the middle, y down from the nose.
 float bx=clamp((ax-.42)/1.5,0.,1.),bs=min(min(sg(m,vec2(.50,-1.17),vec2(.85,-1.25)),sg(m,vec2(.85,-1.25),vec2(1.27,-1.31))),min(sg(m,vec2(1.27,-1.31),vec2(1.60,-1.25)),sg(m,vec2(1.60,-1.25),vec2(1.90,-1.04))));
 float bt=.138*S2(-.15,.2,bx)*(1.-.70*S2(.62,1.,bx)),br=face*S2(bt+.03,bt-.04,bs)*(.72+.45*bz);
 float top=ax<1.25?1.50:ax<1.6?mix(1.50,1.28,(ax-1.25)/.35):ax<2.0?mix(1.28,.80,(ax-1.6)/.4):.80;
 float jaw=S2(-.10,.22,y-top)*S2(-.044,-.028,O.z);jaw*=1.-.62*S2(.62,.25,ax)*S2(2.42,2.15,y);jaw*=mix(.52,1.,S2(1.2,2.4,y));
 float md=min(min(sg(m,vec2(.10,.53),vec2(.65,.60)),sg(m,vec2(.65,.60),vec2(1.15,.83))),min(sg(m,vec2(1.15,.83),vec2(1.30,1.08)),sg(m,vec2(1.30,1.08),vec2(1.27,1.6))));
 float mo=face*S2(.14,.04,md)*mix(.9,.62,S2(.9,1.3,y)),so=face*S2(.42,.15,ax)*S2(1.72,1.80,y)*S2(2.0,1.88,y)*.6;
 float lx=ax/1.06,lt=mix(.70,1.02,pow(min(lx,1.),1.7)),lb=mix(1.68,1.06,pow(min(lx,1.),2.2)),lip=face*S2(-.03,.03,min(y-lt,lb-y))*step(lx,1.);
 float sb=S2(.012,-.006,O.z)*S2(-.036,-.028,O.z)*S2(1.570,1.60,O.y)*S2(1.672,1.650,O.y)*step(.05,abs(O.x))*.8;float bd=max(max(jaw,mo),max(so,sb))*(1.-lip);bd*=.55+.75*(bz*.55+fz*.45);
 float ey=part>1.5?1.:0.,iris=0.,pup=0.,glint=0.;if(ey>.5){vec2 q=vec2(ax-1.005,y+.79);float r=length(q);iris=S2(.190,.172,r);pup=S2(.088,.072,r);glint=S2(.035,.012,length(vec2(V.x-sign(V.x)*1.005+.045,y+.845)));}
 float w=(dot(n,L)+.30)/1.30,d=max(w,0.),d2=max(dot(n,L2),0.),hv=max(dot(n,normalize(L+v)),0.),hb=max(dot(n,normalize(L2+v)),0.);
 // Clear glass: thin in the middle, denser at the edges, with light catching the planes of the face.
 float fr0=1.708-.50*max(0.,abs(O.x)-.030)-40.*pow(max(0.,abs(O.x)-.045),2.),ln=O.z>.030?fr0:O.z>.0?max(fr0,1.664):O.z>-.050?1.653:1.570,sc=S2(-.006,.008,O.y-ln)*(1.-step(.0745,abs(O.x))*step(O.y,1.648)*step(-.082,O.z));
 float a=.19+.42*fr+.20*d*d;vec3 c=mix(vec3(.13,.17,.37),vec3(.76,.82,1.),mix(d,d*d,.5)*.80+.08);float X=abs(O.x),hol=face*exp(-pow((X-.050+(O.y-1.590)*.25)/.013,2.)-pow((O.y-1.588)/.013,2.)),chk=face*exp(-pow((X-.053)/.013,2.)-pow((O.y-1.616-(X-.053)*.35)/.0055,2.)),jl=S2(-.03,.0,O.z)*S2(1.556,1.530,O.y)*S2(.012,.03,X);c*=1.-.10*hol;c+=vec3(.07,.08,.11)*chk*(.35+d);c*=1.-.14*jl;a=mix(a,.34,sc);c=mix(c,vec3(.07,.085,.21),sc);
 vec3 ink=vec3(.055,.065,.17);float dk=clamp(max(br*1.05,bd*.82),0.,.90);
 a=mix(a,.80,dk);c=mix(c,ink+vec3(.10,.12,.2)*d,dk);
 a=mix(a,a+.10,lip);c=mix(c,vec3(.52,.52,.80)*(.35+.75*d),lip*.6);
 if(ey>.5){a=.42;c=vec3(.80,.85,1.)*(.35+.6*d);c=mix(c,vec3(.20,.26,.55),iris);a=mix(a,.78,iris);c=mix(c,vec3(.03,.035,.10),pup);}
 vec3 s=vec3(.92,.95,1.)*(pow(hv,42.)*.13+pow(hv,9.)*.07)+vec3(.55,.66,1.)*(fr*.36+pow(hb,10.)*.12);
 o=vec4(c*a+s*(1.-.7*dk)*(1.-.92*sc)+glint*.8,a)*(ey>.5?1.:fade);}`;
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 const u={};['rot','zoom','cy','asp','part','far'].forEach(n=>u[n]=gl.getUniformLocation(pr,n));
 const vao=(p,n,i,t)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);[[0,4,p],[1,3,n],[2,2,t]].forEach(([l,c,d])=>{if(!d)return;gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);gl.bindVertexArray(null);return a};
 const M=H.mesh,h=H.hair,ns=H.skin*3,A=vao(new Float32Array(M.P.flatMap(p=>[...p,0])),new Float32Array(M.N.flat()),new Uint32Array(M.T.flat()),new Float32Array(H.uv.flat())),B=vao(h.pos,h.tan,h.ix,h.wid);
 const D=[[A,0,ns,0],[A,2,M.T.length*3-ns,ns*4],[B,1,h.ix.length,0]];
 // which: 'far' = the back of the head seen through it, 'near' = face, eyes through the lids, then hair. two(fn) draws depth first, then colour.
 return(st,asp,far,two)=>{gl.useProgram(pr);for(const n of['rot','zoom','cy'])gl.uniform1f(u[n],st[n]);gl.uniform1f(u.asp,asp);gl.uniform1f(u.far,far?1:0);
  for(const[a,p,n,o]of far?[D[0]]:[D[0],D[1],D[2]]){gl.uniform1f(u.part,p);gl.bindVertexArray(a);two(()=>gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,o))}gl.bindVertexArray(null)}}
