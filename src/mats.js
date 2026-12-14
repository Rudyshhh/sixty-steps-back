// Stone that knows its age. The higher it sits the older and dustier it looks; the deeper, the newer. Water heals it.
import * as T from 'three'; import { DEEP, LEN, SEG, FL, W } from './plan.js';
export const time = { uT: { value: 0 }, uWater: { value: -DEEP - .10 }, uHeal: { value: -99 }, uDay: { value: 1 } };
// noise, worked out once into a small 3D texture so that a headset can afford it. r: plain value noise, g: three layers of it
const RES = 96; let tex3 = null;
function noiseTex() { if (tex3) return tex3; const R = (n, s) => { const a = new Float32Array(n * n * n); for (let i = 0; i < a.length; i++) { s = (s * 16807) % 2147483647; a[i] = s / 2147483647; } return a; };
  const L = [[16, R(16, 11), .55], [32, R(32, 23), .3], [64, R(64, 47), .15]], sm = f => f * f * (3 - 2 * f), d = new Uint8Array(RES ** 3 * 2);
  const axis = L.map(([n]) => Array.from({ length: RES }, (_, i) => { const x = i / RES * n, k = Math.floor(x); return [k % n, (k + 1) % n, sm(x - k)]; }));
  for (let z = 0, o = 0; z < RES; z++) for (let y = 0; y < RES; y++) for (let x = 0; x < RES; x++, o += 2) { let v = 0, v0 = 0; for (let l = 0; l < 3; l++) { const [n, a, w] = L[l], [x0, x1, fx] = axis[l][x], [y0, y1, fy] = axis[l][y], [z0, z1, fz] = axis[l][z], g = (i, j, k) => a[(k * n + j) * n + i], m = (p, q, f) => p + (q - p) * f; const q = m(m(m(g(x0, y0, z0), g(x1, y0, z0), fx), m(g(x0, y1, z0), g(x1, y1, z0), fx), fy), m(m(g(x0, y0, z1), g(x1, y0, z1), fx), m(g(x0, y1, z1), g(x1, y1, z1), fx), fy), fz); v += q * w; if (!l) v0 = q; } d[o] = v0 * 255; d[o + 1] = v * 255; }
  const t = new T.Data3DTexture(d, RES, RES, RES); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return tex3 = t; }
time.uN = { value: noiseTex() }; time.uM = { value: Array.from({ length: 3 }, () => new T.Vector4(0, 0, 0, 0)) }; time.uL = { value: Array.from({ length: 7 }, () => new T.Vector4(0, 0, 0, 0)) };   // lamps: place and brightness; the last one is the one in your hand
const NOISE = `uniform highp sampler3D uN;
// how much open sky a point can see: full on the stairs, less under each roof, less near walls and deep in the shaft
float openSky(vec3 p){float x=p.x;float v=1.;if(x>0.&&x<${LEN.toFixed(3)}){float u=mod(x,${SEG.toFixed(4)});float ins=u>${FL.toFixed(4)}?min(u-${FL.toFixed(4)},${SEG.toFixed(4)}-u):-min(u,${FL.toFixed(4)}-u);v=mix(1.,.30,smoothstep(-.7,1.5,ins));}if(p.y>.12)v=1.;v*=mix(.62,1.,smoothstep(0.,.75,${(W/2).toFixed(2)}-abs(p.z)+step(${LEN.toFixed(3)},x)*9.+step(x,0.)*9.));return v;}float n3(vec3 p){return texture(uN,p/16.).r;}float fb(vec3 p){return texture(uN,p/16.).g;}`;
// headsets that run on a phone chip get a lighter stone: same colours and light, three looks at the noise instead of eleven
export const quality = { lite: false };
export function stone({ young = 0xd79a55, youngDark = 0xa86a33, old = 0x9a8c78, oldDark = 0x5c5246, rough = .9, paint = 0, bump = 1, age = 1, field = 0 } = {}) {
  const lite = quality.lite, m = lite ? new T.MeshLambertMaterial() : new T.MeshStandardMaterial({ roughness: rough });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, time, lite ? { uL: time.uM } : {}, { a1: { value: new T.Color(young) }, a2: { value: new T.Color(youngDark) }, b1: { value: new T.Color(old) }, b2: { value: new T.Color(oldDark) }, uP: { value: paint }, uB: { value: bump }, uAge: { value: age }, uF: { value: field } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <project_vertex>', `#include <project_vertex>
     vec4 wp_=vec4(transformed,1.);vec3 wn_=objectNormal;
     #ifdef USE_INSTANCING
     wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
     #endif
     vWp=(modelMatrix*wp_).xyz;vWn=normalize(mat3(modelMatrix)*wn_);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
     varying vec3 vWp;varying vec3 vWn;uniform vec3 a1,a2,b1,b2;uniform vec4 uL[${lite ? 3 : 7}];uniform float uF,uP,uB,uAge,uT,uWater,uHeal,uDay;${NOISE}`)
     .replace('#include <color_fragment>', `#include <color_fragment>
      float n=${lite ? 'fb(vWp*2.6)' : '.72*fb(vWp*2.1)+.28*fb(vWp*7.3+5.)'},fine=n3(vWp*${lite ? '22.' : '31.'}); float depth=clamp(-vWp.y/${DEEP.toFixed(1)},0.,1.);
      float edge=fb(vWp*1.3+4.)-.5; float youth=smoothstep(.12,1.02,depth+edge*.42);
      float healed=smoothstep(uHeal+.25,uHeal-.5,vWp.y+edge*1.1); youth=max(youth,healed*.96); youth=mix(1.,youth,uAge);
      vec3 yc=mix(a2,a1,clamp(n*1.2-.05,0.,1.)), oc=mix(b2,b1,clamp(n*1.4-.2,0.,1.));
${lite ? 'oc*=1.-.22*smoothstep(-.06,.12,edge);' : `float drip=smoothstep(.50,.80,fb(vec3(vWp.x*2.3,vWp.y*.28,vWp.z*2.3)+9.)); oc*=1.-.45*drip;
      float moss=smoothstep(.52,.70,fb(vWp*1.6+21.))*smoothstep(-.2,.9,vWn.y+.5*n); oc=mix(oc,vec3(.17,.21,.09),moss*.55*smoothstep(.0,.25,depth));`}
      float by=fract(vWp.y*1.6667);vec3 pig=mix(vec3(.62,.13,.07),vec3(.09,.22,.42),step(.5,fract(vWp.y*.8333)));pig=mix(pig,vec3(.86,.66,.40),step(.90,by)); yc=mix(yc,pig,uP*smoothstep(.40,.8,youth)*smoothstep(.40,.56,n)*smoothstep(.60,.64,by));
      vec3 c=mix(oc,yc,youth)*(.80+.28*fine)${lite ? '' : '*(1.-.10*smoothstep(.60,.78,n3(vWp*57.)))'};
      if(uF>.5){float gr=smoothstep(0.,5.,uHeal)*smoothstep(.30,.52,fb(vWp*.23+3.)+.12*smoothstep(40.,0.,length(vWp.xz-vec2(16.,0.))));c=mix(c,mix(vec3(.055,.115,.018),vec3(.16,.24,.045),n)*(.7+.5*fine),gr*.92);} float wet=smoothstep(.45,.0,vWp.y-uWater); c*=1.-.38*wet;
      diffuseColor.rgb*=c;`)
     .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*mix(1.,.28,smoothstep(.4,.0,vWp.y-uWater));')
     .replace('#include <normal_fragment_maps>', lite ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
      {float far_=1./(1.+length(vViewPosition)*.3);float hh=(fb(vWp*8.)+.4*n3(vWp*42.)*far_)*.010*uB;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-g);}`)
     // light thins out as you go down, unless lamps and healing bring it back
     .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {for(int i=0;i<${lite ? 3 : 7};i++){if(uL[i].w<.001)continue;vec3 lv=uL[i].xyz-vWp;float d2=dot(lv,lv);if(d2>70.)continue;float nl=clamp(dot(normal,normalize((viewMatrix*vec4(lv,0.)).xyz))*.75+.25,0.,1.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.50,.17)*uL[i].w*nl*(1.-d2/70.)/(d2+.35);}}
      {float os=openSky(vWp),ny=normalize(vWn).y;float sky=mix(1.,.5,smoothstep(0.,1.,depth))*os;reflectedLight.indirectDiffuse*=sky;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(vec3(.60,.34,.17),vec3(.52,.40,.27),healed)*uDay*mix(.35,1.,os)*(.10+.30*healed+.34*smoothstep(0.,.5,depth))*(.72-.38*abs(ny));${lite ? '' : 'reflectedLight.indirectSpecular*=sky;'}}`);
  }; return m;
}
export const plain = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
export function water() {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...time, uTop: { value: new T.Color(.55, .74, .84) }, uDeep: { value: new T.Color(.012, .060, .055) }, uRip: { value: new T.Vector4(0, 0, -9, 0) }, uSun: { value: new T.Vector3(.4, .8, .3) } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float uT,uDay;uniform vec3 uTop,uDeep,uSun;uniform vec4 uRip;const float SX=${(LEN + 3.6).toFixed(2)};${NOISE}
     float H(vec2 p){float t=uT;float h=n3(vec3(p*1.7,t*.35))*.5+n3(vec3(p*4.3+3.,t*.6))*.22+n3(vec3(p*11.,t*.9))*.06;float d=distance(p,uRip.xy),a=t-uRip.z;h+=sin(d*9.-a*7.)*exp(-d*.7)*exp(-a*.5)*step(0.,a)*smoothstep(a*2.6+.2,a*2.6-.4,d)*.9;return h;}
     // what the water mirrors: follow the ray to the round wall, and see whether it meets stone or sky
     vec3 mirror(vec3 o,vec3 r){vec2 q=o.xz-vec2(SX,0.);float a=dot(r.xz,r.xz)+1e-5,b=dot(q,r.xz),c=dot(q,q)-18.5;float t=(-b+sqrt(max(0.,b*b-a*c)))/a;vec3 h=o+r*t;float sky=smoothstep(-.1,.3,h.y);
      float st=fract(-h.y/3.),an=atan(h.z,h.x-SX);vec3 k=vec3(.50,.24,.10)*(.55+.45*n3(h*2.))*mix(.75,1.25,smoothstep(-12.,0.,h.y));k*=1.-.45*smoothstep(.08,.02,st);float wi=smoothstep(.10,.07,abs(fract(an*1.7507+.5)-.5))*smoothstep(.30,.36,st)*smoothstep(.75,.68,st);k*=1.-.8*wi;k*=mix(.35,1.,uDay);
      return mix(k,mix(vec3(.9,.86,.74),uTop,smoothstep(.3,.9,r.y))*uDay*1.25,sky);}
     void main(){vec2 p=w.xz;float e=.03;float h=H(p);float am=.05;vec3 n=normalize(vec3(-(H(p+vec2(e,0.))-h)/e*am,1.,-(H(p+vec2(0.,e))-h)/e*am));vec3 v=normalize(cameraPosition-w);float f=.05+.95*pow(1.-max(dot(n,v),0.),4.);
     vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 sky=mirror(w,r);float s=pow(max(dot(r,normalize(uSun)),0.),300.)*3.*uDay;vec3 c=mix(uDeep*mix(.4,1.,uDay),sky,f)+s*step(.3,f);
     gl_FragColor=vec4(c,mix(.86,.98,f));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }` }); return m;
}
