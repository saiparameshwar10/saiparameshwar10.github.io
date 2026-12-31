// Figure adapted from Z-Anatomy (CC BY-SA 4.0), which builds on BodyParts3D, (c) DBCLS. body.js is shared under CC BY-SA 4.0.
// Draws the muscle figure. Body3D(canvas, glowCanvas) -> {set, turn, pick, draw, state}
// Unpack body.js: gzip, then planar deltas, into 16-byte vertices and 32-bit indices.
async function unpackBody(){
 const D=window.BODY,z=Uint8Array.from(atob(D.data),c=>c.charCodeAt(0)),s=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=D.verts,m=D.index,raw=new Uint8Array(n*16+m*4),p=new Int16Array(raw.buffer,0,n*8),ix=new Uint32Array(raw.buffer,n*16);let o=0;
 for(let k=0;k<3;k++){let v=0;for(let i=0;i<n;i++){const q=s[o+i]|s[o+n+i]<<8;v+=(q>>1)^-(q&1);p[i*8+k]=v}o+=2*n}
 for(const at of[6,7,8,9,10,11,12,13,14]){let v=0;for(let i=0;i<n;i++)raw[i*16+at]=v=v+s[o+i]&255;o+=n}
 let hi=0;for(let i=0;i<m;i++){const d=s[o+i]|s[o+m+i]<<8|s[o+2*m+i]<<16;ix[i]=hi-d;if(!d)hi++}
 // The head is drawn by head.js, so its plain version is dropped here.
 if(window.HEAD){await unpackHead();let k=D.muscle;for(let i=D.muscle;i<m;i+=3){const a=ix[i];if(raw[a*16+11]==3&&p[a*8+1]>24000)continue;ix[k++]=ix[i];ix[k++]=ix[i+1];ix[k++]=ix[i+2]}D.index=k}
 D.raw=raw;D.data=null}
function Body3D(cv,glow){
 const D=window.BODY,raw=D.raw,gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 if(!gl)return null;
 const VS=`#version 300 es
 layout(location=0)in vec3 p;layout(location=1)in vec2 g;layout(location=2)in vec4 n;layout(location=3)in vec3 ax;
 uniform float rot,zoom,cy,asp,mir,lay;uniform float f[18];uniform float sel;out vec3 N,P,O;out float H,Q,T;flat out vec3 A;flat out float K;
 void main(){vec3 m=vec3(mir,1,1),q=p*2.04794*m;O=q;q.y-=cy;float c=cos(rot),k=sin(rot);mat3 R=mat3(c,0,-k,0,1,0,k,0,c);q=R*q;N=R*(n.xyz*m);A=normalize(ax*m);P=q;
 int a=int(g.x+.5);H=f[a];K=float(int(n.w*127.+.5));T=g.y/255.;Q=a>0&&abs(g.x-sel)<.5?1.:0.;
 float z=5.-q.z;gl_Position=vec4(q.x*zoom*5./asp,q.y*zoom*5.,(z-3.5)/3.*z,z);if((lay>1.5&&lay<2.5&&K!=2.)||(lay>2.5&&K==2.))gl_Position=vec4(2,2,2,1);}`;
 const FS=`#version 300 es
 precision highp float;in vec3 N,P,O;in float H,Q,T;flat in vec3 A;flat in float K;uniform float mono,em,pulse,rot,lay;out vec4 o;
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fib(vec3 p){vec3 q=p-A*dot(p,A)*.955;return ns(q*190.)*.6+ns(q*420.+7.)*.4;}
 vec3 ramp(float h){vec3 a=vec3(.47,.48,.61),b=vec3(.98,.58,.26),c=vec3(1.,.17,.17);return h<.5?mix(a,b,smoothstep(.12,.5,h)):mix(b,c,smoothstep(.5,.88,h));}
 void main(){vec3 n=normalize(N),v=normalize(vec3(-P.x,-P.y,5.-P.z));if(dot(n,v)<0.)n=-n;bool mus=K<1.5,bone=K>1.5&&K<2.5;float td=mus?smoothstep(.25,.75,T):0.,F=.5;
 if(em>.5){}else if(mus){float e=.0016;F=fib(O);vec3 g=vec3(fib(O+vec3(e,0,0)),fib(O+vec3(0,e,0)),fib(O+vec3(0,0,e)))-F;float c=cos(rot),k=sin(rot);g=mat3(c,0,-k,0,1,0,k,0,c)*g;g-=n*dot(g,n);n=normalize(n-g*mix(.55,.28,td));}
 else{float s=ns(O*160.);F=s;}
 float nv=max(dot(n,v),0.),fr=pow(1.-nv,3.2);
 vec3 L=normalize(vec3(-.55,.70,.62)),L2=normalize(vec3(.95,.10,-.30));float w=(dot(n,L)+.25)/1.25,d=max(w,0.),d2=max(dot(n,L2),0.),hv=max(dot(n,normalize(L+v)),0.);
 float up=smoothstep(1.525,1.47,O.y);vec3 hot=mix(ramp(H*up),mix(vec3(.38,.43,.62),vec3(.86,.90,1.),smoothstep(.12,.85,H)),mono);float k=smoothstep(.12,.85,H)*up;
 vec3 skin=bone?vec3(.74,.78,.92):vec3(.56,.63,.88);
 vec3 ten=mix(vec3(.74,.75,.84),hot,.16+.12*k),base=mus?mix(hot*(.62+.62*F),ten*(.86+.24*F),td):skin*(.94+.12*F);
 vec3 sss=mus?hot*vec3(1.,.75,.8)*(1.-td):vec3(0.);
 vec3 amb=mix(vec3(.16,.18,.32),vec3(.36,.43,.66),n.y*.5+.5);
 vec3 c=base*(amb+vec3(1.12,1.04,.98)*d*d*1.15+vec3(.45,.56,1.)*d2*.65)+sss*.10*(1.-abs(2.*d-.8));
 c+=vec3(.9,.94,1.)*(pow(hv,46.)*mix(.34,.5,td)+pow(hv,9.)*.07)*(mus?1.:.4)+vec3(.60,.72,1.)*fr*.55;
 float kk=k*(1.-.8*td);if(mus)c+=hot*kk*(.22+.30*nv)*(1.-.7*mono);c+=Q*(vec3(1.)*(fr*.8+.05));
 if(em>.5){float e=mus?kk*kk*nv:0.;o=vec4(hot*e,e);return;}
 c=c*(1.+c*.12)/(1.+.34*c);
 // Clear glass: tired muscles hold more colour, fresh ones let more through, edges always catch light.
 float rim=pow(1.-nv,2.2),a=mus?mix(.27+.10*td,.70,kk)+.34*rim:bone?.30+.30*rim:.20+.42*rim;a=min(a,.94);
 float hd=O.y>1.45&&K<2.5?smoothstep(.016,-.006,O.y-(O.z>.03?1.508:1.508+(.03-O.z)*.62)):1.;if(hd<=0.)discard;
 if(lay<1.5){float b=hd*(mus?.10+.26*kk:.07)+.16*rim;o=vec4(c*b,b);return;}
 vec3 s=vec3(.88,.93,1.)*(pow(hv,60.)*.30+pow(hv,14.)*.05)+vec3(.55,.66,1.)*rim*.16;o=vec4(c*a+s*(bone?.4:1.),a)*hd;}`;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const va=gl.createVertexArray();gl.bindVertexArray(va);const vb=gl.createBuffer(),ib=gl.createBuffer(),nv=D.verts*16;gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,raw.subarray(0,nv),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,raw.subarray(nv),gl.STATIC_DRAW);
 [[0,3,gl.SHORT,true,0],[1,2,gl.UNSIGNED_BYTE,false,6],[2,4,gl.BYTE,true,8],[3,3,gl.BYTE,true,12]].forEach(([l,c,t,m,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,m,16,o)});
 gl.bindVertexArray(null);const head=window.HEAD?Head3D(gl,sh):null;gl.enable(gl.DEPTH_TEST);const U=n=>gl.getUniformLocation(pr,n),u={};['rot','zoom','cy','asp','sel','mir','mono','em','pulse','lay'].forEach(n=>u[n]=U(n));const uf=U('f[0]');
 const pos=new Int16Array(raw.buffer,0,D.verts*8),st={rot:0,zoom:1.02,cy:.90,sel:0,mono:0,pulse:0,res:1,f:new Float32Array(18)},g2=glow&&glow.getContext('2d');
 function draw(){const r=Math.min(devicePixelRatio||1,2)*st.res,W=Math.round(cv.clientWidth*r),H=Math.round(cv.clientHeight*r);if(!W||!H)return;if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.useProgram(pr);for(const n of['rot','zoom','cy','sel','mir','mono','pulse'])gl.uniform1f(u[n],st[n]);gl.uniform1f(u.asp,W/H);gl.uniform1fv(uf,st.f);gl.clearColor(0,0,0,0);
  gl.disable(gl.BLEND);gl.colorMask(true,true,true,true);gl.clearDepth(1);gl.depthFunc(gl.LEQUAL);
  const body=(from,to)=>{gl.uniform1f(u.mir,-1);if(from<D.muscle)gl.drawElements(gl.TRIANGLES,D.muscle,gl.UNSIGNED_INT,0);gl.uniform1f(u.mir,1);gl.drawElements(gl.TRIANGLES,to-from,gl.UNSIGNED_INT,from*4)},use=(e,l)=>{gl.useProgram(pr);gl.bindVertexArray(va);gl.uniform1f(u.em,e);gl.uniform1f(u.lay,l)};
  const two=(f,fn=gl.LEQUAL)=>{gl.depthFunc(fn);gl.colorMask(false,false,false,false);f();gl.colorMask(true,true,true,true);gl.depthFunc(gl.EQUAL);f();gl.depthFunc(fn)};
  const go=e=>{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(e){use(1,0);body(0,D.index);return}
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const G=gl.GREATER;
   gl.clearDepth(0);gl.clear(gl.DEPTH_BUFFER_BIT);use(0,1);two(()=>body(0,D.index),G);if(head)head(st,W/H,true,f=>two(f,G));
   gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);use(0,2);two(()=>body(D.muscle,D.index));
   gl.clear(gl.DEPTH_BUFFER_BIT);use(0,3);two(()=>body(0,D.index));if(head)head(st,W/H,false,two);gl.disable(gl.BLEND)};
  // The glow is blurred anyway, so it is drawn at a quarter of the size.
  if(g2){const w=W>>2,h=H>>2;gl.viewport(0,0,w,h);go(1);if(glow.width!=w||glow.height!=h){glow.width=w;glow.height=h}else g2.clearRect(0,0,w,h);g2.drawImage(cv,0,H-h,w,h,0,0,w,h);gl.viewport(0,0,W,H)}go(0)}
 // Nearest visible point under the pointer decides the muscle.
 function pick(x,y){const W=cv.clientWidth,H=cv.clientHeight,c=Math.cos(st.rot),s=Math.sin(st.rot),k=2.04794/32767;let best=0,bz=-9;for(let i=0;i<D.verts;i++)for(const m of raw[i*16+11]?[1,-1]:[1]){const a=pos[i*8]*k*m,b=pos[i*8+1]*k-st.cy,d=pos[i*8+2]*k,X=c*a+s*d,Z=-s*a+c*d,z=5-Z,px=(X*st.zoom*5/z/(W/H)+1)*W/2,py=(1-b*st.zoom*5/z)*H/2;if(Math.abs(px-x)<5&&Math.abs(py-y)<5&&Z>bz){bz=Z;best=raw[i*16+6]}}return best}
 return{draw,pick,state:st,names:D.names}}
