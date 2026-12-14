// Sky, sun, and the well itself. Used by the headset page, the desktop page and the film.
import * as T from 'three'; import { makeWell } from './well.js'; import { time, quality } from './mats.js'; import { SHAFT, DEEP } from './plan.js';
export function makeStage({ shadows = 2048, keep = false, lite = false } = {}) {
  quality.lite = lite;
  const rd = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: keep }); rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.02; rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFShadowMap; rd.shadowMap.autoUpdate = false; rd.shadowMap.needsUpdate = true;
  const scene = new T.Scene(), sunDir = new T.Vector3(-.34, .80, .50).normalize(), su = { uDay: time.uDay, uSun: { value: sunDir } };
  const sky = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: su, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform float uDay;uniform vec3 uSun;void main(){vec3 d=normalize(v);float h=d.y;vec3 k=mix(vec3(.97,.83,.62),vec3(.60,.76,.86),smoothstep(-.02,.28,h));k=mix(k,vec3(.20,.44,.70),smoothstep(.2,.95,h));float s=max(0.,dot(d,uSun));k+=vec3(1.,.8,.5)*(pow(s,24.)*.22+pow(s,900.)*4.);k*=mix(.2,1.,uDay);gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); scene.add(sky); scene.fog = new T.Fog(0xe3c79a, 40, 220);
  const well = makeWell(); scene.add(well.G); well.wm.uniforms.uSun.value = sunDir;
  const sun = new T.DirectionalLight(0xffdfb0, 4.2); sun.target.position.set(19, -5, 0); sun.position.copy(sun.target.position).addScaledVector(sunDir, 45); sun.castShadow = true; sun.shadow.mapSize.set(shadows, shadows); Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 17, bottom: -17, near: 5, far: 80 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  const hemi = new T.HemisphereLight(0xc4dcf0, 0xa8743f, 1.35); scene.add(hemi);
  return { rd, scene, well, sun, hemi, sky, time };
}
