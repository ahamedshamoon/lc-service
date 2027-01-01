/* Dunes 3D scene for the LC service log. Everything is modelled in code; needs three.min.js (MIT licence). */
window.LC3D=(cv,T)=>{
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,900),KM=.0125,col=h=>new T.Color(h).convertSRGBToLinear();
S.fog=new T.Fog(0xffffff,30,330);
/* skies, keyed by sun height in degrees: top, middle, horizon, sand, sun colour, sun power, fill power */
const K=[[-16,'#050617','#121436','#31305f','#8d7f9c','#9fb4ff',.5,.3],[-7,'#0f1038','#3c2a63','#a24f6c','#a8809a','#a9b0f0',.42,.36],[-1,'#232159','#83406f','#ff9257','#d99a7c','#ff9a5e',1.0,.46],[4,'#3d5f95','#c98d86','#ffc277','#eab07c','#ffb060',1.35,.5],[12,'#4f9cc4','#a9d3d6','#ffe3b0','#e9b577','#ffdfae',1.35,.5],[35,'#2f8fc6','#8ccbe0','#f2e6cb','#e8b87c','#fff3dc',1.3,.52],[90,'#2583c0','#86c8e2','#eee6d2','#eabb80','#fff8ea',1.3,.54]];
const u={uT:{value:0},uOff:{value:0},uH0:{value:0},cA:{value:new T.Color},cB:{value:new T.Color},cC:{value:new T.Color},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color},uMoon:{value:new T.Vector3},uAge:{value:.5},uN:{value:0},uDisc:{value:1}};
/* ---- sky ---- */
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 d;uniform vec3 cA,cB,cC,uSun,uSunC,uMoon;uniform float uT,uN,uAge,uDisc;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.25+ns(p*4.3)*.125+ns(p*8.7)*.0625;}
float star(vec3 v,float s,float k){vec3 p=v*s,i=floor(p);float r=h3(i+7.);if(r<k)return 0.;vec3 c=vec3(h3(i+1.),h3(i+2.),h3(i+3.))*.6+.2;float b=(r-k)/(1.-k);return smoothstep(.16+.14*b,0.,length(fract(p)-c))*(.35+.65*b)*(.78+.22*sin(uT*(1.+3.*b)+r*900.));}
void main(){vec3 v=normalize(d);float e=max(v.y,0.);vec3 c=mix(cC,cB,smoothstep(0.,.2,e));c=mix(c,cA,smoothstep(.12,.62,e));
float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,14.)*.16+pow(s,120.)*.32+pow(s,900.)*.5)*uDisc;c=mix(c,vec3(1.,.96,.86)*mix(vec3(1.),uSunC,.45)*1.25,smoothstep(.99925,.9995,s)*uDisc);
float cl=fb(vec3(v.xz/(e+.16)*1.1+vec2(uT*.004,0.),2.)*vec3(.55,1.7,1.));c=mix(c,mix(cC,uSunC,.25)*1.04,smoothstep(.5,.78,cl)*.5*smoothstep(.02,.14,e)*(1.-smoothstep(.34,.62,e))*(1.-uN*.8));
if(uN>.01){vec3 n=normalize(vec3(-.18,.52,.84));float w=abs(dot(v,n)),m=exp(-w*w*26.);float f=fb(v*5.+3.),g=fb(v*11.);c+=uN*m*(vec3(.11,.12,.27)*f*f*1.1+vec3(.30,.19,.17)*pow(f,4.)*1.3)*smoothstep(.40,.62,f+.18*g)*smoothstep(.0,.25,e);
float st=star(v,70.,.965)+star(v,130.,.972)*.7+star(v,210.,.95)*.45*m*2.;c+=uN*st*mix(vec3(.75,.85,1.),vec3(1.,.9,.76),h3(floor(v*70.)))*smoothstep(0.,.1,e);
float tt=mod(uT,13.);if(tt<1.1){float q=floor(uT/13.);vec3 a=normalize(vec3(.92,.42+.2*h3(vec3(q,1.,2.)),-.35+.5*h3(vec3(q,3.,1.)))),b=normalize(vec3(0.,-.45,.9));float al=dot(v-a,b),hd=tt*.34;float pr=length(v-a-b*al);c+=uN*smoothstep(.0035,0.,pr)*smoothstep(hd-.13,hd,al)*step(al,hd)*(1.-tt/1.1)*1.5;}
vec3 mx=normalize(cross(vec3(0,1,0),uMoon)),my=cross(uMoon,mx);vec2 p=vec2(-dot(v,mx),dot(v,my))/.031;float r=length(p);c+=uN*vec3(.55,.6,.8)*(exp(-r*.75)*.32);if(r<1.&&dot(v,uMoon)>0.){vec3 nn=vec3(p,sqrt(1.-r*r));float a=uAge*6.28318;float l=smoothstep(-.06,.12,dot(nn,vec3(sin(a),0.,-cos(a))));float cr=.8+.3*fb(nn*3.2);c=mix(c,vec3(1.,.95,.84)*cr*(l+.05),uN*smoothstep(1.,.93,r));}}
gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`});
const sky=new T.Mesh(new T.SphereGeometry(600,48,32),skyM);sky.renderOrder=-1;sky.frustumCulled=false;S.add(sky);
/* ---- dunes ---- */
const trk=x=>.34*Math.sin(x*.09)+.13*Math.sin(x*.21+1.3);
const GL=`uniform float uOff,uH0;
float trk(float x){return .34*sin(x*.09)+.13*sin(x*.21+1.3);}
float rg(float q,float p){return pow(1.-abs(sin(q)),p);}
float hh(vec2 p){float x=p.x+uOff,z=p.y,a=abs(z+2.5*sin(p.x*.02)*smoothstep(20.,80.,p.x));
 float w=smoothstep(4.5,26.,a),w2=smoothstep(24.,110.,a);
 float A=6.2*rg(x*.031+z*.040+.7*sin(z*.033)+.35*sin(x*.023),1.5);
 float B=20.*rg(x*.0105-z*.019+.9*sin(x*.012+z*.009),1.35);
 float C=24.*rg(p.x*.011+z*.017+.6*sin(z*.014),1.3)*smoothstep(120.,260.,p.x);
 return trk(x)*(1.-.6*w)+A*w+B*w2+C+.05*sin(x*.8+z*.5)*w;}`;
const gM=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,envMapIntensity:0});
gM.onBeforeCompile=s=>{s.uniforms.uOff=u.uOff;s.uniforms.uH0=u.uH0;s.uniforms.uSunD=u.uSun;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GL+'\nvarying vec3 vW;').replace('#include <begin_vertex>','vec3 transformed=position;transformed.y=hh(position.xz)-uH0;vW=transformed;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL+`
varying vec3 vW;float g2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g2(i),g2(i+vec2(1,0)),f.x),mix(g2(i+vec2(0,1)),g2(i+vec2(1,1)),f.x),f.y);}
float rip(vec2 p){p.x+=uOff;float a=p.x*5.2+p.y*1.7+2.6*gn(p*.55)+1.1*gn(p*1.7);return pow(.5+.5*sin(a),1.6);}
float trd(vec2 p){float on=smoothstep(-1.2,-1.6,p.x),l=min(abs(p.y-.8),abs(p.y+.8));float x=(p.x+uOff)*16.;return on*smoothstep(.17,.12,l)*(.62+.38*step(.5,fract(x+l*9.)));}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 float D=length(vViewPosition),nr=1.-smoothstep(14.,46.,D);vec2 P=vW.xz;float tr=trd(P);
 float rp=rip(P)*(1.-smoothstep(0.,.1,tr));diffuseColor.rgb*=(.93+.1*gn(P*.35+uOff*.35))*(1.+(rp-.5)*.10*nr)*(1.-tr*.26);
 diffuseColor.rgb*=1.+(g2(floor((P+vec2(uOff,0.))*90.))-.5)*.13*(1.-smoothstep(4.,13.,D));`)
 .replace('#include <normal_fragment_maps>',`{float e=.03+D*.004;float h0=hh(P);vec2 gr=vec2(hh(P+vec2(e,0.))-h0,hh(P+vec2(0.,e))-h0)/e;
 float k=.02;float r0=rip(P)*.034-tr*.05;gr+=nr*vec2(rip(P+vec2(k,0.))*.034-trd(P+vec2(k,0.))*.05-r0,rip(P+vec2(0.,k))*.034-trd(P+vec2(0.,k))*.05-r0)/k*(.25+.75*smoothstep(0.,1.,1.-tr));
 normal=normalize((viewMatrix*vec4(normalize(vec3(-gr.x,1.,-gr.y)),0.)).xyz);}`)};
{const nx=230,nz=170,v=[],ix=[],f=(t,a,b)=>a+(b-a)*t;for(let i=0;i<=nx;i++){const t=i/nx,x=-16+22*t+430*Math.pow(t,2.4);for(let j=0;j<=nz;j++){const s=j/nz*2-1;v.push(x,0,Math.sign(s)*(22*Math.abs(s)+250*Math.pow(Math.abs(s),3)))}}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=i*(nz+1)+j,b=a+nz+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(v.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix);const m=new T.Mesh(g,gM);m.frustumCulled=false;m.receiveShadow=true;S.add(m)}
/* ---- car ---- */
const car=new T.Group(),bod=new T.Group();car.add(bod);S.add(car);
const M=(c,r,m,o)=>new T.MeshStandardMaterial({color:col(c),roughness:r,metalness:m,...o});
const paint=new T.MeshPhysicalMaterial({color:col('#e6e2d9'),roughness:.34,metalness:.08,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.75});
const blk=M('#17171a',.62,.1),rub=M('#131315',.92,0),gls=new T.MeshPhysicalMaterial({color:col('#0c1216'),roughness:.05,metalness:.2,clearcoat:1,envMapIntensity:1.5}),sil=M('#c9ccd0',.28,.85),grey=M('#8f8a80',.5,.2),
 red=M('#b3101f',.25,0,{emissive:col('#ff1a22'),emissiveIntensity:.15}),lamp=M('#fff8e6',.1,0,{emissive:col('#fff0cf'),emissiveIntensity:.2}),amb=M('#d9731a',.3,0);
const add=(g,m,x=0,y=0,z=0,p=bod)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=m===paint;p.add(o);return o};
const ext=(sh,w,bv,sg=4)=>{const g=new T.ExtrudeGeometry(sh,{depth:w-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:sg,curveSegments:18});g.translate(0,0,-(w-2*bv)/2);return g};
const box=(l,h,w,r=.03)=>{const s=new T.Shape(),a=l/2,b=h/2;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();return ext(s,w,Math.min(r,l/2.1,h/2.1,w/2.1),3)};
const pth=(s,p)=>{p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s};
const WB=[-1.42,1.43],WY=.42;
const taper=(g,y0,y1,a,b,ends)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let k=a+(b-a)*Math.max(0,Math.min(1,(y-y0)/(y1-y0)));if(ends)k*=1-.07*Math.pow(Math.max(0,Math.abs(x)-1.95)/.55,2);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g};
{const s=new T.Shape();s.moveTo(-2.38,.56);s.lineTo(-2.43,.9);s.quadraticCurveTo(-2.43,1.2,-2.34,1.24);s.lineTo(1.12,1.23);s.lineTo(2.1,1.17);s.quadraticCurveTo(2.4,1.14,2.44,.95);s.lineTo(2.46,.6);s.lineTo(2.3,.5);s.lineTo(WB[1]+.52,.5);s.absarc(WB[1],WY,.53,.15,Math.PI-.15,false);s.lineTo(WB[0]+.52,.5);s.absarc(WB[0],WY,.53,.15,Math.PI-.15,false);s.lineTo(-2.3,.5);s.closePath();add(taper(ext(s,1.94,.09,6),.5,1.24,1,.965,1),paint)}
add(box(4.3,.34,1.5,.02),blk,0,.6);
const gh=[[-2.33,1.2],[-2.2,1.72],[-2.08,1.86],[-1.9,1.9],[.1,1.9],[.34,1.86],[.48,1.78],[1.2,1.2]];
{const s=pth(new T.Shape(),gh);for(const w of[[[-2.14,1.3],[-2.03,1.73],[-1.24,1.76],[-1.24,1.3]],[[-1.14,1.3],[-1.14,1.76],[-.3,1.76],[-.3,1.3]],[[-.2,1.3],[-.2,1.76],[.34,1.74],[.9,1.3]]])s.holes.push(pth(new T.Path(),w));add(taper(ext(s,1.84,.025,3),1.2,1.9,1,.83),paint);
 const g=pth(new T.Shape(),gh.map(([x,y])=>[x*.975,y-.03]));add(taper(ext(g,1.78,.02,2),1.2,1.9,1,.83),gls)}
const quad=(a,b,ya,yb,wa,wb,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,ya,-wa,a,ya,wa,b,yb,wb,b,yb,-wb],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const o=add(g,m);m.side=T.DoubleSide;return o};
quad(-2.345,-2.235,1.3,1.72,.74,.66,gls);quad(1.13,.5,1.28,1.785,.78,.67,gls);
add(box(.16,.22,1.9,.07),paint,-2.43,.68);add(box(.2,.13,1.84,.05),blk,-2.43,.55);add(box(.22,.26,1.86,.08),paint,2.44,.68);add(box(.1,.24,1.1,.03),blk,2.45,.98);for(const y of[.92,.99,1.06])add(box(.05,.025,1.04,.01),sil,2.51,y);
for(const z of[-1,1]){add(box(.1,.34,.22,.035),red,-2.405,1.04,z*.79);add(box(.09,.08,.2,.02),amb,-2.415,1.17,z*.79);add(box(.18,.2,.34,.05),lamp,2.36,1.02,z*.73);
 add(box(.12,.05,.02,.01),sil,-.98,1.1,z*.965);add(box(.12,.05,.02,.01),sil,-.02,1.1,z*.965);for(const x of[-1.2,-.25,.82])add(box(.014,.58,.012,.004),grey,x,.9,z*.962);
 add(box(1.95,.07,.2,.03),blk,0,.44,z*.92);add(box(3.9,.07,.02,.008),sil,-.1,.76,z*.968);
 add(box(.16,.2,.2,.05),paint,.86,1.38,z*1.05);add(box(.05,.05,.16,.01),blk,.88,1.3,z*.95);
 for(const wx of WB){const t=add(new T.TorusGeometry(.53,.035,8,30,Math.PI),grey,wx,WY,z*.95);t.castShadow=false}
 add(box(.03,.26,.3,.01),rub,-1.98,.42,z*.78)}
/* roof rack */
for(const z of[-.7,.7]){const r=add(new T.CylinderGeometry(.022,.022,2.35,8),blk,-.85,2.06,z);r.rotation.z=Math.PI/2;for(const x of[-1.9,-1.2,-.5,.2])add(new T.CylinderGeometry(.016,.016,.17,6),blk,x,1.97,z*.99)}
for(let i=0;i<7;i++){const r=add(new T.CylinderGeometry(.016,.016,1.4,6),blk,-1.98+i*.38,2.05,0);r.rotation.x=Math.PI/2}
/* wheels */
const tyre=new T.LatheGeometry([[.25,-.13],[.36,-.145],[.405,-.12],[.42,-.06],[.42,.06],[.405,.12],[.36,.145],[.25,.13]].map(p=>new T.Vector2(...p)),36);tyre.rotateX(Math.PI/2);
function wheel(side){const g=new T.Group(),a=(G,m,z=0)=>{const o=new T.Mesh(G,m);o.position.z=z;o.castShadow=true;g.add(o);return o};a(tyre,rub);const d=new T.CylinderGeometry(.262,.262,.16,30);d.rotateX(Math.PI/2);a(d,blk,0);const r=new T.TorusGeometry(.255,.02,8,32);a(r,sil,side*.11);for(let i=0;i<5;i++){const s=a(box(.07,.235,.05,.015),sil,side*.1);const t=i*1.2566;s.position.x=-Math.sin(t)*.135;s.position.y=Math.cos(t)*.135;s.rotation.z=t}const c=new T.CylinderGeometry(.06,.06,.07,14);c.rotateX(Math.PI/2);a(c,sil,side*.1);return g}
const W4=[];for(const x of WB)for(const z of[-1,1]){const w=wheel(z);w.position.set(x,WY,z*.84);car.add(w);W4.push(w)}
{const s=wheel(1);s.rotation.y=-Math.PI/2;s.position.set(-2.62,1.1,.06);s.scale.setScalar(.93);bod.add(s);add(box(.1,.14,.5,.03),blk,-2.49,1.1,.06);add(box(.02,.12,.44,.006),M('#efeee9',.5,0),-2.53,.66,.0)}
/* ---- lights ---- */
const sun=new T.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:9,top:7,bottom:-7,near:1,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const hemi=new T.HemisphereLight(0xffffff,0xffffff,.7);S.add(hemi);
const beams=[];for(const z of[-.72,.72]){const l=new T.SpotLight(0xffe9bf,0,70,.34,.75,1.1);l.position.set(2.5,1.02,z);l.target.position.set(22,-.6,z*2.4);car.add(l,l.target);beams.push(l)}
const tail=new T.PointLight(0xff2a22,0,6,2);tail.position.set(-3.1,.9,0);car.add(tail);
const glow=(c,s,x,y,z)=>{const k=document.createElement('canvas');k.width=k.height=64;const q=k.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,64,64);const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));o.scale.setScalar(s);o.position.set(x,y,z);car.add(o);return o};
const gl=[glow(0xff3020,.95,-2.56,1.04,.8),glow(0xff3020,.95,-2.56,1.04,-.8)];
/* ---- dust ---- */
const ND=90,dp=new Float32Array(ND*3),ds=new Float32Array(ND),da=new Float32Array(ND),dv=[];for(let i=0;i<ND;i++){dv.push([0,0,0]);dp[i*3+1]=-99}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));dg.setAttribute('s',new T.BufferAttribute(ds,1));dg.setAttribute('a',new T.BufferAttribute(da,1));
const dM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color},k:{value:1}},vertexShader:'attribute float s,a;varying float A;uniform float k;void main(){A=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=s*k/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float A;uniform vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,A*pow(max(0.,1.-r),1.6));\n#include <encodings_fragment>\n}'});
const dust=new T.Points(dg,dM);dust.frustumCulled=false;S.add(dust);let dn=0;
/* ---- signs ---- */
const signs=new T.Group();S.add(signs);let sig='';
const pole=new T.CylinderGeometry(.03,.035,1,8),pM=M('#4a3a32',.7,.2);
function board(lines,hot){const k=document.createElement('canvas'),q=k.getContext('2d'),f='600 44px "Saira Semi Condensed","Inter Tight",system-ui,sans-serif';q.font=f;const L=lines.length>2?[lines[0],'and '+(lines.length-1)+' more']:lines,w=Math.ceil(Math.max(...L.map(t=>q.measureText(t).width))+56),h=L.length*54+32;k.width=w;k.height=h;q.font=f;q.fillStyle=hot?'#a01233':'#fff7e6';q.beginPath();q.roundRect?q.roundRect(0,0,w,h,14):q.rect(0,0,w,h);q.fill();q.strokeStyle=hot?'#ffffff55':'#a0123355';q.lineWidth=5;q.beginPath();q.roundRect?q.roundRect(7,7,w-14,h-14,9):q.rect(7,7,w-14,h-14);q.stroke();q.fillStyle=hot?'#fff7e6':'#2a170d';q.textBaseline='middle';L.forEach((t,i)=>q.fillText(t,28,45+i*54));const t=new T.CanvasTexture(k);t.encoding=T.sRGBEncoding;t.anisotropy=4;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,fog:false}));s.userData={w:w/100*.52,h:h/100*.52};return s}
function setSigns(F,late,pos){const key=JSON.stringify([F.map(f=>[f.km,f.n,f.km<=pos]),late.length]);if(key==sig)return;sig=key;while(signs.children.length){const c=signs.children[0];c.traverse(o=>{if(o.isSprite){o.material.map.dispose();o.material.dispose()}});signs.remove(c)}
 const mk=(n,hot,km,tall)=>{const g=new T.Group(),b=board(n,hot),p=new T.Mesh(pole,pM);p.castShadow=true;g.add(b,p);g.userData={km,b,p,tall};signs.add(g)};if(late.length)mk([late.length+' overdue'],1,null,0);F.forEach((f,i)=>mk(f.n,f.km<=pos,f.km,i%2))}
/* ---- sky state ---- */
const pm=new T.PMREMGenerator(R),eS=new T.Scene(),eSky=new T.Mesh(sky.geometry,skyM),eG=new T.Mesh(new T.CircleGeometry(590,32),new T.MeshBasicMaterial({fog:false}));eG.rotation.x=-Math.PI/2;eG.position.y=-3;eS.add(eSky,eG);let env=null,ealt=null;
const sand=new T.Color,tmp=new T.Color;let night=0;
function light(alt,age,settled){let i=0;while(i<K.length-2&&alt>K[i+1][0])i++;const a=K[i],b=K[i+1],t=Math.max(0,Math.min(1,(alt-a[0])/(b[0]-a[0]))),c=(j,o)=>o.copy(col(a[j])).lerp(col(b[j]),t),n=j=>a[j]+(b[j]-a[j])*t;
 c(1,u.cA.value);c(2,u.cB.value);c(3,u.cC.value);c(4,sand);c(5,u.uSunC.value);night=Math.max(0,Math.min(1,(-alt-1)/9));u.uN.value=night;u.uAge.value=age;
 const el=Math.max(-3,Math.min(50,alt))*Math.PI/180,low=1-Math.max(0,Math.min(1,(alt-3)/14)),az=(low*.20+(1-low)*2.45);u.uDisc.value=alt>-4?Math.min(1,(alt+4)/3):0;u.uSun.value.set(Math.cos(el)*Math.cos(az),Math.sin(el),-Math.cos(el)*Math.sin(az)).normalize();
 u.uMoon.value.set(.9,.235,-.10).normalize();const moon=alt<-4,L=moon?new T.Vector3(-.35,.62,.7):new T.Vector3(Math.cos(az)*(1-low*.35),Math.max(.22,Math.sin(el)*.95),moon?0:(low>.5?-.55:.8));L.normalize();
 /* keep the key light on the side of the car that faces you, except at sunset when it rims the car */
 if(!moon){const k=low;L.set(-.45*(1-k)+.72*k,Math.max(.26,Math.sin(el)*1.05),.8*(1-k)-.38*k).normalize()}
 sun.position.copy(L).multiplyScalar(28);sun.color.copy(u.uSunC.value);sun.intensity=n(6);hemi.color.copy(u.cB.value).lerp(u.cC.value,.5);hemi.groundColor.copy(sand).multiplyScalar(.7);hemi.intensity=n(7)*1.15;
 gM.color.copy(sand);S.fog.color.copy(u.cC.value).lerp(u.cB.value,.12);S.fog.near=24;S.fog.far=night>.5?380:330;dM.uniforms.c.value.copy(sand).lerp(u.cC.value,.35);
 const on=Math.max(0,Math.min(1,(3-alt)/5));beams.forEach(b=>b.intensity=on*3.4);tail.intensity=on*1.5;red.emissiveIntensity=.12+on*1.9;lamp.emissiveIntensity=.15+on*2;gl.forEach(g=>g.material.opacity=on*.6);
 eG.material.color.copy(sand).multiplyScalar(.25+.5*n(7));
 if(settled&&ealt!==alt||ealt==null){ealt=alt;const o=env;env=pm.fromScene(eS,.01,.5,900);S.environment=env.texture;o?.dispose()}}
/* ---- frame ---- */
let W=1,H=1,sv=1,off=0;
function size(w,h,dpr,ground){W=w;H=h;R.setPixelRatio(dpr);R.setSize(w,h,false);sv=Math.min(360,h);const asp=w/sv;let fv=41;const hm=68;const fh=2*Math.atan(Math.tan(fv*Math.PI/360)*asp)*180/Math.PI;if(fh>hm)fv=2*Math.atan(Math.tan(hm*Math.PI/360)/asp)*180/Math.PI;cam.fov=fv;cam.aspect=asp;const k=Math.tan(41*Math.PI/360)/Math.tan(fv*Math.PI/360),a=.47,d=9.3*k*(w<350?1.1:1);
 cam.position.set(-d*Math.cos(a),1.9+.10*d,d*Math.sin(a));const wide=asp>1.6,yaw=a-(wide?.30*Math.min(1,(asp-1.6)):.13);cam.lookAt(cam.position.x+Math.cos(yaw)*10,cam.position.y-1.15+(wide?.45:0),cam.position.z-Math.sin(yaw)*10);cam.setViewOffset(w,sv,0,-(h-sv),w,h);cam.updateProjectionMatrix();dM.uniforms.k.value=sv*dpr/(2*Math.tan(fv*Math.PI/360));sky.position.copy(cam.position)}
let lx=0;
function frame(o){const x=o.pos*KM,mv=x-lx;lx=x;u.uT.value=o.t;u.uOff.value=x;const a=trk(x+WB[0]),b=trk(x+WB[1]);u.uH0.value=(a+b)/2;light(o.alt,o.age,o.settled);
 const drive=-o.intro;car.position.set(drive,drive?trk(x+drive)-u.uH0.value:0,0);car.rotation.z=Math.atan2(b-a,WB[1]-WB[0]);bod.position.y=mv?Math.sin(x*6)*.012:0;bod.rotation.z=Math.max(-.02,Math.min(.02,mv*.05));for(const w of W4)w.rotation.z=-(x+drive)/.42;
 sun.target.position.copy(car.position);sun.position.add(car.position);
 setSigns(o.flags,o.late,o.pos);for(const g of signs.children){const{km,b,p,tall}=g.userData,gx=km==null?1.1-x:3.4+(km-o.pos)*KM,z=km==null?-3:-3.3;g.visible=gx>-9&&gx<330;const y=trk(x+gx)-u.uH0.value,dist=Math.hypot(gx-cam.position.x,z-cam.position.z),s=Math.pow(Math.max(1,dist/11),.72),h=(tall?3.5:2.45)*Math.pow(s,.8);g.position.set(gx,y,z);p.scale.set(s,h,s);p.position.y=h/2;b.scale.set(b.userData.w*s,b.userData.h*s,1);b.position.y=h+b.userData.h*s*.45}
 const v=mv+(o.dIntro||0);if(Math.abs(v)>.012)for(let i=0;i<3;i++){const j=dn++%ND;dp.set([car.position.x-1.7-Math.random()*.5,.1,(Math.random()<.5?-1:1)*.84+(Math.random()-.5)*.3],j*3);ds[j]=.35+Math.random()*.4;da[j]=.3;dv[j]=[-.02-Math.random()*.03,.008+Math.random()*.016,(Math.random()-.5)*.02]}
 let live=0;for(let j=0;j<ND;j++)if(da[j]>0){live=1;da[j]=Math.max(0,da[j]-.011);ds[j]*=1.016;dp[j*3]+=dv[j][0]-mv;dp[j*3+1]+=dv[j][1];dp[j*3+2]+=dv[j][2]}dg.attributes.position.needsUpdate=dg.attributes.s.needsUpdate=dg.attributes.a.needsUpdate=true;
 R.render(S,cam);return live}
return{size,frame,R,resign(){sig=''},relight(){ealt=null}}};
