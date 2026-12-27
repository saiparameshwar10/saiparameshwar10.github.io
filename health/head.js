// The head: a face shape fitted with ICT-FaceKit (MIT), drawn as clear glass with glass curls.
async function unpackHead(){const H=window.HEAD,n=H.v,m=H.t*3,z=Uint8Array.from(atob(H.data),c=>c.charCodeAt(0)),s=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());let o=0;const rd=c=>{const a=new Int32Array(c);let v=0;for(let i=0;i<c;i++){const q=s[o+i]|s[o+c+i]<<8;v=(v+((q>>1)^-(q&1)))<<16>>16;a[i]=v}o+=2*c;return a};
 const x=rd(n),y=rd(n),w=rd(n),U=rd(n),V=rd(n),ix=rd(m),P=[],T=[];for(let i=0;i<n;i++)P.push([x[i]/16000,y[i]/16000,w[i]/16000]);for(let i=0;i<m;i+=3)T.push([ix[i]&65535,ix[i+1]&65535,ix[i+2]&65535]);
 const N=P.map(()=>[0,0,0]);for(const[a,b,c]of T){const A=P[a],B=P[b],C=P[c],u=B.map((x,i)=>x-A[i]),v=C.map((x,i)=>x-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of[a,b,c])for(let k=0;k<3;k++)N[i][k]+=n[k]}
 for(const n of N){const l=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=l}
 H.mesh={P,N,T};H.uv=P.map((_,i)=>[U[i]/2000,V[i]/2000]);H.hair=curls({P,N,T:T.slice(0,H.skin)});H.data=null}
const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// Where hair grows: 1 on the scalp, 0 on the face. The hairline dips at the temples and runs down behind the ears.
function scalp(p){const x=Math.abs(p[0]),y=p[1],z=p[2];const front=1.713-.15*Math.max(0,x-.030)-110*(Math.max(0,x-.040)**2);const line=z>.022?Math.max(front,1.668):z>-.050?1.652:1.566;return y-line}
// Loose waves: about 760 locks of fine strands. Pushed up and back off the forehead, swinging out over the temples, short above the ears, tapering into a short mullet.
function curls({P,N,T}){let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,mx=(a,b,t)=>a+(b-a)*t,nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 const C=[],A=[];let tot=0;for(const t of T){const c=[0,1,2].map(k=>(P[t[0]][k]+P[t[1]][k]+P[t[2]][k])/3);if(Math.abs(c[0])>.0790&&c[1]<1.654&&c[2]>-.070)continue;if(scalp(c)<0||c[2]>-.012&&c[2]<.040&&c[1]<1.680)continue;const u=P[t[1]].map((x,i)=>x-P[t[0]][i]),v=P[t[2]].map((x,i)=>x-P[t[0]][i]),n=nrm([N[t[0]],N[t[1]],N[t[2]]].reduce((a,b)=>a.map((x,i)=>x+b[i]/3),[0,0,0]));if(n[0]*c[0]+n[1]*(c[1]-1.66)+n[2]*(c[2]+.01)<0)continue;tot+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])*(1+.7*sst(1.69,1.71,c[1])*sst(.02,.05,c[2]));C.push({t,n});A.push(tot)}
 const pos=[],tan=[],wid=[],ix=[],SEG=28,LOCKS=780,FINE=10;
 for(let q=0;q<LOCKS;q++){const r=(q+R())/LOCKS*tot;let lo=0,hi=A.length-1;while(lo<hi){const m=lo+hi>>1;A[m]<r?lo=m+1:hi=m}const{t,n}=C[lo];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}const p=P[t[0]].map((x,i)=>x+a*(P[t[1]][i]-x)+b*(P[t[2]][i]-x));
  const y=p[1],z=p[2],part=p[0]-.012,sx=Math.sign(part)||1,X=Math.abs(p[0]),top=sst(1.682,1.712,y),back=sst(-.035,-.080,z)*(1-top),side=(1-top)*(1-back),low=1-sst(1.60,1.68,y),front=top*sst(.0,.055,z),out=sst(.0,.055,Math.abs(part));
  const len=(top*mx(.062,.094,front*.45+out*.55)+side*.013+back*mx(.050,.041,low))*(.80+.36*R())*(1-.30*sst(-.02,-.08,z)),rad=(top*mx(.0040,.0085,R())+side*.0008+back*.0034),turns=(top*mx(.6,1.2,R())+side*.3+back*.8),ph=R()*6.283,hand=R()<.5?-1:1,j3=()=>(R()-.5);
  // Three stretches: up off the scalp, over with the sweep, then down with a flick at the tip.
  const w=[j3(),j3(),j3()],rise=nrm(n.map((x,k)=>x*(.80*top+.35*side+.26*back)+[sx*.22*top*out,.42*front-.55*(1-top),(-.28*front)-.12*back][k]+w[k]*(.26*top+.12))),
   sweep=nrm([sx*(top*mx(.28,1.05,out)+.10*side)+p[0]*3*back,top*mx(.10,-.22,out)-1.0*(1-top),top*mx(-.80,-.42,out*front)-.20*back+.02].map((x,k)=>x+w[k]*.30*top)),
   fall=nrm([sx*(top*.36*out*(1-.6*sst(-.02,-.07,z)))+p[0]*1.2*back,-1.0,top*mx(-.34,.12,out*front)+.22*back].map((x,k)=>x+w[2-k]*.34*top)),
   flick=nrm([sx*(.95*top*mx(.5,1,out)+.12*side)+p[0]*4*back,.42*top-.75*(1-top),-.16*top-.32*back].map((x,k)=>x+w[(k+1)%3]*.7*top));
  const path=[];let c=p.map((x,i)=>x+n[i]*.001);for(let i=0;i<=SEG;i++){const s=i/SEG,k1=sst(.10,.42,s),k2=sst(.42,.78,s)*(top*(.25+.75*out)+1-top),k3=sst(.74,1,s)*(.55+.45*back);let f=rise.map((x,k)=>mx(mx(mx(x,sweep[k],k1),fall[k],k2),flick[k],k3));f=nrm(f);path.push({c,f,s});c=c.map((x,k)=>x+f[k]*len/SEG);
   // Keep locks outside the skull.
   const e=[c[0]/.084,(c[1]-1.668)/(c[1]>1.668?.096:.150),(c[2]+.014)/.104],l=Math.hypot(...e);if(l<1.03&&c[1]>1.60){const g=(1.03-l)*.6;c=[c[0]*(1+g),1.668+(c[1]-1.668)*(1+g),-.014+(c[2]+.014)*(1+g)]}}
  let u=[path[0].f[1]*.3-path[0].f[2],path[0].f[2]*.2-path[0].f[0]*.3,path[0].f[0]-path[0].f[1]*.2];const fr=path.map(({f})=>{const k=u[0]*f[0]+u[1]*f[1]+u[2]*f[2];u=nrm(u.map((x,i)=>x-k*f[i]));return[u,[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]]]});
  const tone=Math.floor(R()*7);
  for(let j=0;j<FINE;j++){const fly=j==FINE-1&&q%2==0&&top>.4,oa=R()*6.283,or=Math.sqrt(R())*(fly?.0060:.0046),dp=(R()-.5)*(fly?1.0:.4),dr=1+(R()-.5)*(fly?.9:.35),dl=.84+.2*R()+(fly?.06:0),wd=(fly?.00020:.00044+.00022*R()),dep=.45+.55*R(),id=Math.min(7,Math.max(0,tone+Math.floor(R()*3)-1));
   const pts=path.map(({c,s},i)=>{const[u,v]=fr[i],an=ph+dp+hand*turns*6.283*s**1.4,ra=rad*dr*sst(0,.5,s)*(1+.7*s*top),ob=or*(.55+.6*s)*(1-.35*sst(.7,1,s));return c.map((x,k)=>mx(p[k],x,dl)+ra*(Math.cos(an)*u[k]+Math.sin(an)*v[k])+ob*(Math.cos(oa)*u[k]+Math.sin(oa)*v[k]))}),base=pos.length/4;
   pts.forEach((c,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(SEG,i+1)];const f=nrm(b.map((x,k)=>x-a[k]));const s=i/SEG,ww=wd*(1-.8*sst(.55,1,s));for(const h of[-1,1]){pos.push(...c,s*.999+id);tan.push(...f);wid.push(h*ww,dep)}});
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
  float dif=sqrt(max(0.,1.-tl*tl)),sp=pow(sqrt(max(0.,1.-pow(dot(t,hv),2.))),24.),s2=pow(sqrt(max(0.,1.-pow(dot(t,h2),2.))),24.);
  vec3 rd=vec3(O.x,O.y-1.66,O.z);float dp=S2(.080,.108,length(rd*vec3(1.08,.98,.90)))*mix(1.,.8,S2(1.60,1.52,O.y));dp=max(dp,S2(1.60,1.54,O.y)*S2(-.06,-.11,O.z));dp*=.45+.55*cu;
  float a=S2(-.02,.14,s)*mix(.58,.70,dp)*(.85+.25*id)*mix(1.,.35,S2(.72,1.,s));vec3 c=mix(vec3(.035,.045,.13),vec3(.30,.36,.66),.04+.50*dif*dp*(.4+.6*id));
  o=vec4(c*a+(vec3(.86,.91,1.)*sp*.20+vec3(.50,.62,1.)*s2*.12)*mix(.08,1.,dp)*a*1.8,a);return;}
 vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),0.),fr=pow(1.-nv,2.4);
 if(far>.5){float a=.03+.10*fr;o=vec4(vec3(.42,.50,.82)*a,a)*fade;return;}
 float ax=abs(V.x),y=V.y,face=S2(.015,.05,O.z);vec2 m=vec2(ax,y);
 float fz=ns(vec3(O.x*1300.,O.y*380.,O.z*1300.)),bz=ns(vec3(O.x*850.+O.y*250.,O.y*300.,O.z*850.+4.));
 // Painted features, placed in the front view: x from the middle, y down from the nose.
 float bx=clamp((ax-.42)/1.42,0.,1.),bs=min(min(sg(m,vec2(.47,-1.12),vec2(.90,-1.215)),sg(m,vec2(.90,-1.215),vec2(1.24,-1.305))),min(sg(m,vec2(1.24,-1.305),vec2(1.52,-1.34)),sg(m,vec2(1.52,-1.34),vec2(1.80,-1.27))));
 float bt=.122*S2(-.18,.25,bx)*(1.-.45*S2(.72,1.,bx)),br=face*S2(bt+.035,bt-.045,bs)*(.72+.45*bz);
 float top=ax<.7?2.17:ax<1.0?mix(2.17,1.95,(ax-.7)/.3):ax<1.35?mix(1.95,1.42,(ax-1.)/.35):ax<1.86?mix(1.42,1.12,(ax-1.35)/.51):ax<2.15?mix(1.12,.55,(ax-1.86)/.29):.55;
 float jaw=S2(-.18,.30,y-top)*S2(-.044,-.028,O.z);jaw*=mix(.50,1.,S2(1.0,2.1,y));jaw*=1.-.45*face*S2(.24,.06,length((m-vec2(.34,2.27))*vec2(.8,1.3)));
 float md=min(min(sg(m,vec2(.12,.99),vec2(.42,.98)),sg(m,vec2(.42,.98),vec2(.86,1.20))),min(sg(m,vec2(.86,1.19),vec2(1.06,1.45)),sg(m,vec2(1.06,1.45),vec2(1.08,2.1))));
 float mo=face*S2(.215,.10,md)*mix(.92,.80,S2(1.2,1.6,y)),so=face*S2(.62,.36,ax)*S2(1.93,2.0,y)*S2(2.30,2.14,y)*.9;
 float lx=ax/.87,lt=ax<.17?mix(1.13,1.085,ax/.17):mix(1.085,1.46,pow((ax-.17)/.70,1.15)),lb=mix(1.90,1.48,pow(min(lx,1.),2.3)),lip=face*S2(-.03,.03,min(y-lt,lb-y))*step(lx,1.);
 float sb=S2(.026,.006,O.z)*S2(-.034,-.024,O.z)*S2(1.560,1.60,O.y)*S2(1.700,1.670,O.y)*step(.05,abs(O.x))*step(abs(O.x),.0790)*mix(.45,.85,S2(1.60,1.655,O.y));float bd=max(max(jaw,mo),max(so,sb))*(1.-lip);bd*=.55+.75*(bz*.55+fz*.45);
 float ey=part>1.5?1.:0.,iris=0.,pup=0.,glint=0.;if(ey>.5){vec2 q=vec2(ax-1.02,y+.875);float r=length(q);iris=S2(.190,.172,r);pup=S2(.088,.072,r);glint=S2(.035,.012,length(vec2(V.x-sign(V.x)*1.02+.045,y+.93)));}
 float w=(dot(n,L)+.30)/1.30,d=max(w,0.),d2=max(dot(n,L2),0.),hv=max(dot(n,normalize(L+v)),0.),hb=max(dot(n,normalize(L2+v)),0.);
 // Clear glass: thin in the middle, denser at the edges, with light catching the planes of the face.
 float fr0=1.713-.15*max(0.,abs(O.x)-.030)-110.*pow(max(0.,abs(O.x)-.040),2.),ln=mix(mix(1.566,1.652,S2(-.056,-.044,O.z)),max(fr0,1.668),S2(.012,.026,O.z)),sc=S2(-.012,.012,O.y-ln+(bz-.5)*.010)*(1.-step(.0790,abs(O.x))*step(O.y,1.652)*step(-.070,O.z));
 float a=.19+.42*fr+.20*d*d;vec3 c=mix(vec3(.13,.17,.37),vec3(.76,.82,1.),mix(d,d*d,.5)*.80+.08);float X=abs(O.x),hol=face*exp(-pow((X-.050+(O.y-1.590)*.25)/.013,2.)-pow((O.y-1.588)/.013,2.)),chk=face*exp(-pow((X-.053)/.013,2.)-pow((O.y-1.616-(X-.053)*.35)/.0055,2.)),jl=S2(-.03,.0,O.z)*S2(1.556,1.530,O.y)*S2(.012,.03,X);c*=1.-.10*hol;c+=vec3(.07,.08,.11)*chk*(.35+d);c*=1.-.14*jl;a=mix(a,mix(.60,.44,S2(1.68,1.71,O.y)),sc);c=mix(c,vec3(.050,.062,.165)*(.55+.9*fz),sc);
 vec3 ink=vec3(.055,.065,.17);float dk=clamp(max(br*1.05,bd*.95),0.,.90);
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
