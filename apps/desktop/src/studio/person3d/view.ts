// @ts-nocheck
// PEOPLE IN 3D (INK; Nick, Dec 24: yes, a trial; Fable's brief people-3d-brief-dec24.md). The eye, the light and the three looks (Pen and Ink, Painted, Marble). The shapes and the hands are Fable's trial's (fable-orders/people-3d), brought in as they were.
import * as THREE from 'three';
import { HATS, angles, direction, hat, skull } from './headwear';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Body, smooth, triangles, normals, standing, unit, cross, sub, dot } from './body';
import { rng, Near, scatter, grow } from './hair';
import { reach, hang, boot } from './cloth';
import { glb } from './glb';
import { soup, cutSoup, clipShell, coverOf, keptBy, trimBy, ribbons, eyeball, meshOf } from './parts';
import { worn, bootTop } from './wardrobe';

const TUCK = .12;   // an under piece stays this far in under the edge of the one over it
const hex = (c) => new THREE.Color(c);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const NOISE = /* glsl */`
float h31(vec3 p){ p=fract(p*.3183099+vec3(.1,.2,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03)*.25+vn(p*4.1)*.125+vn(p*8.2)*.0625; }
`;
/** how she stands: 'easy', 'hip' (one hand on it) or 'hips' */
export function stance(k = 'easy') { const side = (n, g) => (k === 'hips' || (k === 'hip' && n === 'R') ? { up: [g * .60, -.77, -.22], fore: [-g * .70, -.52, .36], twist: -.2, curl: .55 } : { up: [g * .13, -.985, -.05], fore: [g * .05, -.965, .26], curl: .38 }); return { L: side('L', 1), R: side('R', -1) }; }
const STONE = { value: 0 }, STONEH = { value: 0 }, STONEC = { value: new THREE.Color('#b9a68c') };
export class PersonView {
  /** the body's own data, worked out once (no drawing is needed for it: the file's check makes a person with this alone) */
  data(H, buf) {
    this.B = new Body(H, buf); const B = this.B, get = B.get;
    // smooth skins, worked out once
    this.skin = smooth(get('f_skin'), B.N, 1); this.skinT = triangles(this.skin.quads); this.shell = smooth(get('f_tights'), B.N, 2); this.shellT = triangles(this.shell.quads); this.lash = smooth(get('f_lashes'), B.N, 0);
    const mask = (n) => this.skin.apply(Float32Array.from(get('m_' + n), (x) => x / 255), 1); this.m = { lips: mask('lips'), lids: mask('eyelids'), face: mask('face'), ears: mask('ears'), nails: mask('fingernails') };
    this.rest = this.skin.apply(B.base); this.shellRest = this.shell.apply(B.base);
    this.head = this.weightOf(['head', 'jaw', 'neck03', 'neck02'], this.skin); const arms = ['L', 'R'].flatMap((q) => ['upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist'].map((b) => b + '.' + q)); this.shellArm = this.weightOf(arms, this.shell);
  }
  constructor(H, buf, canvas, o = {}) {
    this.data(H, buf);
    this.s = o.fresh;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !!o.alpha, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.setPixelRatio(o.ratio || Math.min(2, window.devicePixelRatio || 1));
    const S = this.scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .34;
    this.cam = new THREE.PerspectiveCamera(24, 1, .1, 200); this.orbit = new OrbitControls(this.cam, canvas); this.orbit.enablePan = false; this.orbit.minDistance = 4; this.orbit.maxDistance = 95;
    const key = this.key = new THREE.DirectionalLight('#fff1df', 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .02; S.add(key, key.target);
    const rim = this.rim = new THREE.DirectionalLight('#bcd0ff', 1.9); rim.position.set(-9, 9, -12); S.add(rim, rim.target); const fill = new THREE.DirectionalLight('#ffd9b8', .5); fill.position.set(-12, 4, 10); S.add(fill); this.fill = fill;
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .33 })); this.floor.receiveShadow = true; S.add(this.floor);
    this.group = new THREE.Group(); S.add(this.group); this.made = {}; S.background = null; if (!o.alpha) { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 0, 256); (o.room || ['#1d1a18', '#38322c', '#2a2521']).forEach((x, i, a) => k.addColorStop(i / (a.length - 1), x)); g.fillStyle = k; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; S.background = t; }
    this.mats();
  }
  weightOf(names, sm) { const B = this.B, k = names.map((n) => B.bi[n]), a = new Float32Array(B.N); for (let i = 0; i < B.N; i++) { let s = 0; for (let j = 0; j < 4; j++) if (k.includes(B.wi[i * 4 + j])) s += B.ww[i * 4 + j]; a[i] = s / 255; } return sm.apply(a, 1); }
  mats() {
    const patch = (m, o) => { m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, o.uniforms || {}, { uStone: (o.uniforms && o.uniforms.uStone) || STONE, uStoneC: STONEC }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rest; attribute float arm; varying vec3 vRest; varying vec3 vWN; varying float vArm;' + (o.vdecl || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=rest; vWN=normal; vArm=arm;' + (o.vert || '')); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vWN; varying float vArm; uniform float uStone; uniform vec3 uStoneC;' + NOISE + (o.decl || '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.colour || '') + '\n diffuseColor.rgb=mix(diffuseColor.rgb,uStoneC*(.86+.28*fbm(vRest*5.)),uStone);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || '') + '\n roughnessFactor=mix(roughnessFactor,.92,uStone);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor*=1.-uStone;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.bump || '')).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (o.light || '')); }; return m; };
    const BUMP = (h, k) => `{ vec3 dp1=dFdx(-vViewPosition), dp2=dFdy(-vViewPosition); float h0=${h}; float hx=dFdx(h0), hy=dFdy(h0); vec3 r1=cross(dp2,normal), r2=cross(normal,dp1); float det=dot(dp1,r1); vec3 g=sign(det)*(hx*r1+hy*r2); normal=normalize(abs(det)*normal-(${k})*g); }`;
    this.uSkin = { uFreck: { value: 0 }, uOld: { value: 0 }, uFoot: { value: -99 } };
    this.skinMat = patch(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .52, specularIntensity: .55, sheen: .25, sheenRoughness: .5, sheenColor: hex('#ffb08a') }), {
      uniforms: this.uSkin, decl: 'uniform float uFreck,uOld,uFoot;',
      colour: `if(vRest.y<uFoot) discard; float mott=fbm(vRest*9.); diffuseColor.rgb*=.93+.16*mott; float fr=smoothstep(.70,.80,vn(vRest*38.))*uFreck*smoothstep(.35,.7,vn(vRest*3.+4.)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.45,.36),fr*.8);`,
      rough: 'roughnessFactor*=.86+.3*vn(vRest*24.);', bump: BUMP('(vn(vRest*90.)*.5+vn(vRest*46.)*.5)*.0016', '1.0'),
      light: `#if NUM_DIR_LIGHTS > 0
      { vec3 L=directionalLights[0].direction; float nl=dot(normal,L); float wrap=clamp((nl+.45)/1.45,0.,1.)-clamp(nl,0.,1.); reflectedLight.directDiffuse+=directionalLights[0].color*wrap*diffuseColor.rgb*vec3(.55,.17,.10)*RECIPROCAL_PI*1.2*mix(.25,1.,smoothstep(.04,.4,dot(diffuseColor.rgb,vec3(.3,.59,.11)))); vec3 L2=directionalLights[1].direction; float b=pow(clamp(dot(-normalize(vViewPosition)*-1.,-L2)*.5+.5,0.,1.),2.)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.); reflectedLight.directDiffuse+=directionalLights[1].color*b*vec3(.5,.13,.07)*.25; }
      #endif` });
    const cloth = (o) => { const u = { uCut: { value: new THREE.Vector4(-99, 99, 9, 0) }, uNeck: { value: new THREE.Vector4(0, 5.75, 1.1, .6) }, uTrim: { value: new THREE.Vector4(0, 0, 0, 0) }, uTrimC: { value: hex('#ffffff') }, uWeave: { value: 1 }, uMode: { value: 0 }, uSoft: { value: 1 }, uStone: { value: 0 } }; const m = patch(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .86, alphaToCoverage: true, ...o }), { uniforms: u, decl: 'uniform vec4 uCut,uNeck,uTrim; uniform vec3 uTrimC; uniform float uWeave,uMode,uSoft;',
      colour: `
      { float ax=abs(vRest.x); vec2 sh=vec2(1.55,5.15), wr=vec2(4.25,2.75); vec2 ad=normalize(wr-sh); float arm=dot(vec2(ax,vRest.y)-sh,ad)/length(wr-sh); float inArm=step(.5,vArm); if(uMode<1.5 && inArm<.5) arm=-1.;
        if(uMode<1.5){ float e=.012*sin(vRest.z*9.+vRest.x*7.); float nd=length(vec2(vRest.x/uNeck.z,(vRest.y-uNeck.y)/uNeck.w));
          float d1=vRest.y+e-uCut.x, d2=uCut.y-vRest.y, d3=uCut.z-arm-e, d4=.42-vArm, d5=nd-1., d6=6.02-.10*step(vRest.z,.0)-vRest.y; float f1=clamp(fwidth(vRest.y+e),1e-5,.06), f2=clamp(fwidth(vRest.y),1e-5,.06), f3=clamp(fwidth(arm),1e-5,.03), f4=clamp(fwidth(vArm),1e-5,.15), f5=clamp(fwidth(nd),1e-5,.08);
          float cov=clamp(d1/max(f1,1e-5)+.5,0.,1.); if(inArm<.5) cov*=clamp(d2/max(f2,1e-5)+.5,0.,1.); cov*=clamp(d3/max(f3,1e-5)+.5,0.,1.); if(uCut.w>.5) cov*=clamp(d4/max(f4,1e-5)+.5,0.,1.); if(vRest.z>-.2) cov*=clamp(d5/max(f5,1e-5)+.5,0.,1.); cov*=clamp(d6/max(f2,1e-5)+.5,0.,1.);
          if(cov<.04) discard; diffuseColor.a*=cov;
          float tr=0.; if(uTrim.x>0.){ tr=max(tr,clamp((arm-uCut.z+uTrim.x)/f3+.5,0.,1.)); tr=max(tr,clamp((1.+uTrim.x*2.2-nd)/f5+.5,0.,1.)); tr=max(tr,uTrim.y*clamp((uCut.x+uTrim.x*1.6-vRest.y)/f2+.5,0.,1.)); } diffuseColor.rgb=mix(diffuseColor.rgb,uTrimC,tr*uTrim.w); }
        diffuseColor.rgb*=mix(1.,.80+.34*fbm(vRest*vec3(3.2,1.6,3.2)),uSoft); float fw=1.-smoothstep(.15,.5,fwidth(vRest.y*17.)+fwidth((vRest.x+vRest.z)*17.)); diffuseColor.rgb*=1.-.10*uWeave*fw*step(.5,fract((vRest.x+vRest.z)*17.))*step(.5,fract(vRest.y*17.)); if(!gl_FrontFacing) diffuseColor.rgb*=.42; }`,
      rough: 'roughnessFactor=clamp(roughnessFactor*(.9+.2*vn(vRest*11.)),.05,1.);',
      bump: BUMP('(sin((vRest.x*1.0+vRest.z)*105.)*sin(vRest.y*105.)*.0016*uWeave*(1.-smoothstep(.4,1.6,fwidth(vRest.y*105.)+fwidth((vRest.x+vRest.z)*105.))) + uSoft*(uMode>1.5 ? fbm(vec3(vRest.x*2.4,vRest.y*.32,vRest.z*2.4))*.34 : fbm(vRest*vec3(1.5,1.1,1.5))*.22+(1.-abs(2.*vn(vec3(vRest.x*1.3+vRest.y*.8,vRest.y*2.0-vRest.x*.7,vRest.z*1.3)+3.)-1.))*.035))', '1.0') }); m.userData.u = u; return m; };
    this.newCloth = cloth;
    this.eyeMat = new THREE.MeshPhysicalMaterial({ roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3 }); this.uEye = { uIris: { value: hex('#6b4a2b') } };
    this.eyeMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.uEye, { uStone: STONE, uStoneC: STONEC }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=normalize(position);'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vE; uniform vec3 uIris; uniform float uStone; uniform vec3 uStoneC;' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      { float a=acos(clamp(vE.z,-1.,1.)); float ir=.50, pu=.19; float an=atan(vE.y,vE.x); vec3 sc=mix(vec3(.66,.62,.58),vec3(.74,.55,.48),smoothstep(.7,1.3,a)); float str=.6+.55*vn(vec3(an*9.,a*7.,1.))*vn(vec3(an*23.,a*3.,2.))*2.; vec3 ic=uIris*str; ic=mix(ic*1.45,ic*.8,smoothstep(pu,ir,a)); ic=mix(ic,uIris*.18,smoothstep(ir-.09,ir,a)); ic=mix(vec3(.012),ic,smoothstep(pu-.02,pu+.03,a)); diffuseColor.rgb=mix(ic,sc,smoothstep(ir-.02,ir+.035,a)); diffuseColor.rgb*=mix(.42,1.,smoothstep(.62,-.05,vE.y)); float hole=smoothstep(.30,.24,a); diffuseColor.rgb=mix(diffuseColor.rgb,uStoneC*mix(.96,.45,hole)*mix(.6,1.,smoothstep(.62,-.05,vE.y)),uStone); }`); };
    this.lashMat = new THREE.MeshBasicMaterial({ color: '#120c08', side: THREE.DoubleSide });
    this.hornMat = new THREE.MeshPhysicalMaterial({ color: '#3b3026', roughness: .42, clearcoat: .3 }); this.boneMat = new THREE.MeshPhysicalMaterial({ color: '#e7d9b8', roughness: .35, clearcoat: .4 });
  }
  strandMat(colour, width, o = {}) {
    const u = { uC: { value: hex(colour) }, uW: { value: width }, uK: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector3() }, uKc: { value: new THREE.Color() }, uRc: { value: new THREE.Color() }, uGrey: { value: o.grey || 0 }, uTip: { value: o.tip ?? .25 }, uStone: STONEH, uStoneC: STONEC };
    const vert = /* glsl */`attribute vec3 tang; attribute vec3 aux; varying vec3 vT; varying vec3 vP; varying vec3 vA; uniform float uW; varying float vS;
      #include <common>
      #include <shadowmap_pars_vertex>
      void main(){ vec3 transformed=position; vec4 wp=modelMatrix*vec4(transformed,1.); vec3 T=normalize(mat3(modelMatrix)*tang); vec3 V=normalize(cameraPosition-wp.xyz); vec3 S=normalize(cross(T,V)); float t=aux.x; float w=uW*(.75+.5*aux.y)*(1.-smoothstep(${(o.tip ?? .25).toFixed(2)},1.02,t)*.85); wp.xyz+=S*aux.z*w; vT=T; vP=wp.xyz; vA=aux; vS=aux.z;
        vec3 transformedNormal=normalize(mat3(viewMatrix)*V); vec4 worldPosition=wp;
        #include <shadowmap_vertex>
        gl_Position=projectionMatrix*viewMatrix*wp; }`;
    const frag = /* glsl */`varying vec3 vT; varying vec3 vP; varying vec3 vA; varying float vS; uniform vec3 uC,uK,uR,uKc,uRc; uniform float uGrey,uTip,uStone; uniform vec3 uStoneC;
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      void main(){ vec3 T=normalize(vT), V=normalize(cameraPosition-vP); float t=vA.x, r=vA.y; vec3 base=uC*(.72+.6*fract(r*7.31)); base=mix(base,mix(base,vec3(.60,.58,.55)*(.8+.4*r),.45+.55*uGrey),step(fract(r*13.7),uGrey)); base=mix(base,uStoneC*(.80+.30*fract(r*7.31)),uStone); base=mix(base*mix(.55,.72,uStone),base*mix(1.12,1.0,uStone),smoothstep(0.,.55,t));
        float sh=getShadowMask(); float root=mix(.42,1.,smoothstep(0.,.42,t));
        vec3 col=vec3(0.); vec3 tt=normalize(T+V*0.); float gl=1.-.85*uStone;
        { vec3 L=uK; float tl=dot(tt,L), sl=sqrt(max(0.,1.-tl*tl)); vec3 H=normalize(L+V); float th=dot(tt,H)+ (r-.5)*.16; float s1=pow(sqrt(max(0.,1.-(th+.07)*(th+.07))),130.), s2=pow(sqrt(max(0.,1.-(th-.10)*(th-.10))),26.); col+=uKc*sh*(base*sl*.46+ ((base*.6+vec3(.018))*s1*.55+ base*s2*.42)*gl); }
        { vec3 L=uR; float tl=dot(tt,L), sl=sqrt(max(0.,1.-tl*tl)); vec3 H=normalize(L+V); float th=dot(tt,H); float s2=pow(sqrt(max(0.,1.-th*th)),36.); col+=uRc*(base*sl*.12+(base*s2*.30+vec3(.008)*s2)*gl); }
        col+=base*vec3(.30,.31,.34)*(.75+.35*T.y*T.y); col*=root; col*=.82+.18*(1.-abs(vS));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
    const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {}]), lights: true, side: THREE.DoubleSide }); Object.assign(m.uniforms, u); m.userData.u = u; return m;
  }
  strands(g, colour, width, o = {}) {
    const { P, Q, S, n } = g; const nv = n * S * 2, pos = new Float32Array(nv * 3), tan = new Float32Array(nv * 3), aux = new Float32Array(nv * 3), idx = new Uint32Array(n * (S - 1) * 6); let k = 0;
    for (let s = 0; s < n; s++) for (let i = 0; i < S; i++) { const o0 = (s * S + i) * 3, a = (s * S + Math.max(0, i - 1)) * 3, b = (s * S + Math.min(S - 1, i + 1)) * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2]; const l = Math.hypot(tx, ty, tz) || 1; for (let e = 0; e < 2; e++) { const v = ((s * S + i) * 2 + e) * 3; pos[v] = P[o0]; pos[v + 1] = P[o0 + 1]; pos[v + 2] = P[o0 + 2]; tan[v] = tx / l; tan[v + 1] = ty / l; tan[v + 2] = tz / l; aux[v] = i / (S - 1); aux[v + 1] = Q[s]; aux[v + 2] = e ? 1 : -1; } if (i < S - 1) { const v = (s * S + i) * 2; idx[k++] = v; idx[k++] = v + 1; idx[k++] = v + 2; idx[k++] = v + 1; idx[k++] = v + 3; idx[k++] = v + 2; } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('tang', new THREE.BufferAttribute(tan, 3)); G.setAttribute('aux', new THREE.BufferAttribute(aux, 3)); G.setIndex(new THREE.BufferAttribute(idx, 1)); G.computeBoundingSphere();
    const mat = this.strandMat(colour, width, o), M = new THREE.Mesh(G, mat); M.castShadow = o.shadow !== false; M.receiveShadow = true;
    M.userData.hair = { n, S, width, tip: o.tip ?? .25, grey: o.grey || 0, colour };
    M.customDepthMaterial = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uW: { value: width * 1.5 } }, vertexShader: `attribute vec3 tang; attribute vec3 aux; uniform float uW; varying vec2 vHZ; void main(){ vec4 vp=modelViewMatrix*vec4(position,1.); vec3 T=normalize(mat3(modelViewMatrix)*tang); vec3 S=normalize(cross(T,vec3(0.,0.,1.))); vp.xyz+=S*aux.z*uW; gl_Position=projectionMatrix*vp; vHZ=gl_Position.zw; }`, fragmentShader: `#include <packing>
      varying vec2 vHZ; void main(){ gl_FragColor=packDepthToRGBA(.5*vHZ.x/vHZ.y+.5); }` });
    M.frustumCulled = false; return M;
  }
  put(name, mesh) { const old = this.made[name]; if (old) { this.group.remove(old); old.traverse((x) => { if (x.geometry) x.geometry.dispose(); }); } this.made[name] = mesh; if (mesh) this.group.add(mesh); }
  geo(P, I, rest, colours, arm) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(normals(P, I), 3)); G.setAttribute('rest', new THREE.BufferAttribute(rest || P, 3)); G.setAttribute('arm', new THREE.BufferAttribute(arm || new Float32Array(P.length / 3), 1)); if (colours) G.setAttribute('color', new THREE.BufferAttribute(colours, 3)); G.setIndex(new THREE.BufferAttribute(I, 1)); return G; }
  /** everything again, from her numbers */
  make(s = this.s, part = 'all') {
    this.s = s; const B = this.B, t0 = performance.now(); B.morph(s); B.pose(standing(B, { yaw: s.yaw, tilt: s.tilt, nod: s.nod, arms: s.arms || stance(s.stance) }));
    const Y = []; for (let i = 0; i < B.N; i++) Y.push(B.posed[i * 3 + 1]); let g = 1e9; const foot = new Set(B.get('f_foot')); for (const i of foot) g = Math.min(g, B.posed[i * 3 + 1]); this.ground = g; this.floor.position.y = g - .1;
    const P = this.skinP = this.skin.apply(B.posed), N = this.skinN = normals(P, this.skinT);
    const G = this.geo(P, this.skinT, this.rest, this.paint(s)); const M = new THREE.Mesh(G, this.skinMat); M.castShadow = M.receiveShadow = true; this.uSkin.uFreck.value = s.freckles; this.put('skin', M);
    this.top = -1e9; for (let i = 1; i < P.length; i += 3) this.top = Math.max(this.top, P[i]);
    this.eyes(s); if (part !== 'skin') this.clothes(s); if (part === 'all') { this.hairAll(s); this.extras(s); } else this.tint(s); this.dress(s.picture || 'painted', s.stone); this.ms = performance.now() - t0; return this;
  }
  paint(s) {
    const n = this.skin.count, C = new Float32Array(n * 3), base = hex(s.skin), c = new THREE.Color(), lum = base.r * .3 + base.g * .59 + base.b * .11, lip = base.clone().lerp(hex(lum > .28 ? '#a63c46' : '#5a2026'), .38 + .35 * s.lips), red = base.clone().lerp(hex(lum > .22 ? '#c4513c' : '#6e2a1c'), .5), dark = base.clone().multiplyScalar(.72), pale = base.clone().lerp(hex('#ffffff'), .12), R = this.rest, m = this.m;
    for (let i = 0; i < n; i++) {
      const x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2]; c.copy(base); const f = m.face[i];
      const cheek = Math.exp(-((Math.abs(x) - .42) ** 2 + (y - 6.98) ** 2) / .045) * f, nose = Math.exp(-(x * x / .03 + (y - 6.98) ** 2 / .02)) * (z > 1.5 ? 1 : 0) * f, knuckle = m.nails[i];
      c.lerp(red, clamp((cheek * .55 + nose * .5 + m.ears[i] * .38) * s.flush * 1.1)); c.lerp(dark, m.lids[i] * .35); c.lerp(lip, ease(.25, .8, m.lips[i])); if (knuckle > .4) c.lerp(pale, .5);
      if (y < 6.35 && y > 5) c.lerp(dark, .1); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
    } return C;
  }
  /** the hair's colour on the scalp, kept while a slider moves */
  tint() { const c = this.scalpTint; if (!c) return; const a = this.made.skin.geometry.attributes.color; for (let i = 0; i < c.w.length; i++) if (c.w[i] > .02) { const w = c.w[i]; a.array[i * 3] = lerp(a.array[i * 3], c.h.r, w); a.array[i * 3 + 1] = lerp(a.array[i * 3 + 1], c.h.g, w); a.array[i * 3 + 2] = lerp(a.array[i * 3 + 2], c.h.b, w); } a.needsUpdate = true; }
  eyes(s) {
    const B = this.B, grp = new THREE.Group(); this.uEye.uIris.value = hex(s.eye); this.eyeAt = [];
    const f = B.get('f_eyes'); const L = new Set(), Rr = new Set(); for (const i of f) (B.base[i * 3] > 0 ? L : Rr).add(i); const hd = B.rot[B.bi.head];
    for (const set of [L, Rr]) { const c = B.mean([...set], B.posed); let r = 0; for (const i of set) r = Math.max(r, Math.hypot(B.posed[i * 3] - c[0], B.posed[i * 3 + 1] - c[1])); const g = new THREE.SphereGeometry(1, 40, 28); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i); if (z > .86) q.setZ(i, z + (z - .86) * .55); } g.computeVertexNormals(); const e = new THREE.Mesh(g, this.eyeMat); const rr = r * 1.0; e.scale.setScalar(rr); const m = new THREE.Matrix4().set(hd[0], hd[1], hd[2], 0, hd[3], hd[4], hd[5], 0, hd[6], hd[7], hd[8], 0, 0, 0, 0, 1); e.quaternion.setFromRotationMatrix(m); e.rotateY((c[0] > 0 ? -1 : 1) * .035); e.position.set(c[0], c[1], c[2] + .004); e.receiveShadow = true; grp.add(e); this.eyeAt.push({ c, r: rr }); }
    this.put('eyes', grp);
    // lashes: a few hundred hairs along the strips the body carries for them
    const l = B.get('f_lashes'), R = rng(5), P = [], Q = [], S = 4; for (let q = 0; q < l.length; q += 4) { const v = [0, 1, 2, 3].map((j) => { const i = l[q + j]; return [B.posed[i * 3], B.posed[i * 3 + 1], B.posed[i * 3 + 2]]; }); const mid = (a, b) => a.map((x, d) => (x + b[d]) / 2); const e = this.eyeAt[v[0][0] > 0 ? 0 : 1].c; const M0 = mid(mid(v[0], v[1]), mid(v[2], v[3])), rad = unit(sub(M0, e)); const c1 = unit(sub(mid(v[3], v[2]), mid(v[0], v[1]))), c2 = unit(sub(mid(v[1], v[2]), mid(v[0], v[3]))); let A, Z; if (Math.abs(dot(c1, rad)) > Math.abs(dot(c2, rad))) { [A, Z] = dot(c1, rad) > 0 ? [[v[0], v[1]], [v[3], v[2]]] : [[v[3], v[2]], [v[0], v[1]]]; } else { [A, Z] = dot(c2, rad) > 0 ? [[v[0], v[3]], [v[1], v[2]]] : [[v[1], v[2]], [v[0], v[3]]]; } const upper = M0[1] > e[1]; for (let h = 0; h < (upper ? 7 : 4); h++) { const t = R(); const r0 = A[0].map((x, d) => lerp(x, A[1][d], t)), r1 = Z[0].map((x, d) => lerp(x, Z[1][d], t)), k = (upper ? .85 : .6) * (.75 + .4 * R()); for (let i = 0; i < S; i++) { const u = i / (S - 1); const p = r0.map((x, d) => lerp(x, r1[d], u * k)); p[1] += (upper ? .012 : -.004) * u * u; P.push(...p); } Q.push(R()); } }
    this.put('lashes', this.strands({ P: Float32Array.from(P), Q: Float32Array.from(Q), S, n: Q.length }, '#0d0806', .0021, { tip: .1, shadow: false }));
  }
  /** WHAT SHE WEARS, row by row (wardrobe.ts): shells cut from the body, cloth that hangs, boots that stand on the ground. Every piece knows how far out it lies; a shell under another is cut away where it is covered */
  clothes(s) {
    const B = this.B, P0 = this.shell.apply(B.posed), N0 = normals(P0, this.shellT), R = this.shellRest; this.shellP = P0; this.shellN = N0; const rnd = rng(11), out = new THREE.Group(); this.outer = [];
    const wr = B.mean(B.bones[B.bi.spine04][2], B.base)[1]; const waist = B.mean(B.bones[B.bi.spine04][2], B.posed), neck = B.mean(B.bones[B.bi.neck01][2], B.posed), G = this.ground, legs = [...new Set(B.get('f_foot'))], fp = new Float32Array(legs.length * 3); legs.forEach((i, j) => { for (let d = 0; d < 3; d++) fp[j * 3 + d] = B.posed[i * 3 + d]; });
    const w = worn(s), shells = [], covers = [];
    // a garment is cut in the body's own numbers and a boot stands on the ground: this is the leg's own number at a height above the ground, so the leggings end just inside the boot whoever wears them. (Cut at a number of their own,
    // a tall person had no shin between the two and a short one's leggings came through the boot; Fable, Dec 24)
    const legAt = (up) => { let sum = 0, n = 0; for (let i = 0; i < P0.length; i += 3) if (R[i + 1] < 1.5 && !(this.shellArm[i / 3] > .5) && Math.abs(P0[i + 1] - G - up) < .12) { sum += R[i + 1]; n += 1; } return n ? sum / n : -8.17 + up; };
    const shell = (off, colour, o) => {
      const P = new Float32Array(P0.length); for (let i = 0; i < P.length; i += 3) { const y = R[i + 1], ax = Math.abs(R[i]); const e = off * (o.loose ? 1 + o.loose * ease(1.9, 4.6, ax) * (ax > 1.4 ? 1 : 0) + (o.belly || 0) * ease(4.4, 1.8, y) * (ax < 1.6 ? 1 : 0) : 1) * (o.snug ? 1 - o.snug * ease(-1.3, .1, y) : 1) * (o.taper ? 1 - o.taper * ease(o.hem + 1.6, o.hem + .5, y) : 1); for (let d = 0; d < 3; d++) P[i + d] = P0[i + d] + N0[i + d] * e; }
      const cut = { hem: o.hem ?? -99, waist: o.waist ?? 99, sleeve: o.sleeve ?? 9, noArms: !!o.noArms, neckY: o.neckY ?? 5.95, neckW: o.neckW ?? .82, neckH: o.neckH ?? .55, trim: o.trim || 0, vee: o.vee, open: o.open };
      const layer = o.layer ?? 2, cover = coverOf(keptBy(cut)); shells.push({ P, cut, layer, colour, o, cover }); covers.push({ layer, cover });
      if (!o.under) this.outer.push({ p: P, n: N0, keep: (i) => { const a = this.shellArm[i / 3] > .5, y = R[i + 1]; return y >= cut.hem && (a || y <= cut.waist) && !(cut.noArms && a); } });
      return P;
    };
    const mesh = (g, colour, o = {}) => { const m = this.newCloth({ color: colour, roughness: o.rough ?? .88, metalness: o.metal || 0 }); m.userData.u.uMode.value = 2; m.userData.u.uWeave.value = o.weave ?? 1; const M = new THREE.Mesh(this.geo(g.P, g.I), m); M.castShadow = M.receiveShadow = true; M.name = o.name || 'Cloth'; out.add(M); return M; };
    const tall = (up) => legAt(up - .08);   // a garment that ends inside a boot of this height
    const boots = (top, colour, o = {}) => { this.uSkin.uFoot.value = legAt(top - .12); const to = legAt(top); covers.push({ layer: 5, cover: (v) => (v[9] >= .5 ? -1 : to - v[7]) }); for (const side of [1, -1]) for (const g of boot(fp, side, G, G + top, { off: .1, ...o })) mesh(g, colour, { rough: .55, weave: 0, name: o.name || 'Boots' }); };
    const sandals = (colour) => this.sandals(out, mesh, fp, G, colour);
    // a skirt covers what is under it from the waist to its hem
    const hung = (layer, from, to) => covers.push({ layer, cover: (v) => (v[9] >= .5 ? -1 : Math.min(from - v[7], v[7] - to)) });
    const skirt = (topY, botY, off, colour, o = {}) => { const keep = (x, y, z, i) => this.shellArm[i] < .3; const g = reach([{ p: P0, keep }], waist[0], waist[2] + .05, topY, botY, 60, 144); const h = hang(g, { off, rnd, folds: o.folds ?? 15, depth: o.depth ?? .22, when: o.when ?? 1, flare: o.flare ?? .006, gather: o.gather ?? 0, soft: 5, open: o.open }); const M = mesh(h, colour, { ...o, name: o.name || 'Skirt' }); this.skirtP = h; if (!o.open) hung(o.layer ?? 2.5, wr + (topY - waist[1]), legAt(botY - G)); return M; };   // an open skirt covers nothing: what is under it shows
    // how far forward the clothes reach at a place, for what is laid on them (a chain, a lapel)
    const front = (x, y) => { let z = -9; for (const q of this.outer) for (let i = 0; i < q.p.length; i += 3) if (q.p[i + 2] > z && Math.abs(q.p[i] - x) < .14 && Math.abs(q.p[i + 1] - y) < .14 && q.keep(i)) z = q.p[i + 2]; return z; };
    const dark = (c) => '#' + hex(c).multiplyScalar(.62).getHexString();
    const cloak = (colour, o = {}) => { const topY = neck[1] + .22, pts = [{ p: this.skinP, keep: (x, y, z, i) => this.rest[i * 3 + 1] < 6.45 && this.rest[i * 3 + 1] > 5.2 && Math.abs(x - neck[0]) < 1.1 }, { p: P0 }, ...this.outer.map((q) => ({ p: q.p, keep: (x, y, z, i) => q.keep(i * 3) }))]; const g = reach(pts, neck[0], neck[2] - .18, topY + .18, G + (o.long ?? .5), 84, 180, 1.7); const h = hang(g, { off: .26, lip: .14, rnd, folds: 12, depth: .5, when: .75, flare: .01, soft: 5, even: 4, span: (t) => { const f = (o.front ?? .15) + .012 * Math.sin(t * 7) + .02 * t; return [f, 1 - f - .008 * Math.sin(t * 9 + 1)]; } }); mesh(h, colour, { rough: .95, name: 'Cloak' });
      const gold = new THREE.MeshStandardMaterial({ color: '#c79a4b', metalness: 1, roughness: .32 }); let row = 0; while (g.at(row) > neck[1] - .55) row++; const NA = 181, l = [0, 1, 2].map((d) => h.P[(row * NA) * 3 + d]), r = [0, 1, 2].map((d) => h.P[(row * NA + 180) * 3 + d]); const cp = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = lerp(l[0], r[0], t), y = lerp(l[1], r[1], t) - .32 * Math.sin(Math.PI * t); cp.push(new THREE.Vector3(x, y, i === 0 ? l[2] : i === 14 ? r[2] : Math.max(lerp(l[2], r[2], t), front(x, y) + .05))); } const chain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp), 90, .028, 8), gold); chain.castShadow = true; chain.name = 'Clasp'; out.add(chain); for (const e of [l, r]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), gold); b.scale.set(1, 1, .5); b.position.set(e[0], e[1], e[2] + .05); b.castShadow = true; b.name = 'Clasp'; out.add(b); } };
    const belt = (y, colour, off = .2, name = 'Belt', wide = .17, buckle = true) => { const g = reach([{ p: P0, keep: (x, yy, z, i) => this.shellArm[i] < .3 }], waist[0], waist[2], y + wide, y - wide, 7, 120); const h = hang(g, { off, rnd: () => .5, folds: 0, depth: 0, flare: 0, soft: 8, even: 0 }); mesh(h, colour, { rough: .5, weave: 0, name }); if (!buckle) return; const r = h.R[3 * 120]; const b = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 10, 4), new THREE.MeshStandardMaterial({ color: '#c79a4b', metalness: 1, roughness: .32 })); b.rotation.z = Math.PI / 4; b.scale.set(1.15, 1, 1); b.position.set(waist[0], y, waist[2] + r + .04); b.castShadow = true; b.name = 'Buckle'; out.add(b); };

    // UNDER EVERYTHING, so nothing ever shows a gap: linen on the trunk, and her own skin on the thighs (the body's skin in the data ends below the knee). Each is cut away wherever something covers it
    shell(.012, '#d8ccb2', { name: 'Undershirt', noArms: true, hem: 2.2, neckY: 6.0, neckW: 1.2, neckH: 1.1, layer: 0, under: true });   // its neck is lower and wider than any garment's, so it never peeks above one
    shell(.014, '#d8ccb2', { name: 'Underpants', noArms: true, waist: 2.6, hem: -1.2, layer: 0, under: true });
    shell(0, s.skin, { name: 'Thighs', noArms: true, waist: -1.0, hem: -4.4, layer: -1, under: true, skin: true });

    const feet = w.feet, legsW = w.legs, top = w.top, over = w.over, back = w.back, hands = w.hands;
    const inBoot = bootTop(feet, s.outfit);
    // legs
    if (legsW.piece === 'leggings') shell(.06, legsW.color, { name: 'Leggings', snug: .4, waist: 2.6, hem: tall(inBoot), under: true, noArms: true, layer: 1 });
    else if (legsW.piece === 'trousers') shell(.11, legsW.color, { name: 'Trousers', snug: .55, taper: .55, waist: 2.65, hem: tall(inBoot), under: true, noArms: true, layer: 1 });
    else if (legsW.piece === 'shorts') shell(.09, legsW.color, { name: 'Shorts', snug: .45, waist: 2.65, hem: legAt(5.6), under: true, noArms: true, layer: 1 });
    // the trunk
    const linen = '#d8ccb2';
    if (top.piece === 'shirt') { shell(.07, top.color, { name: 'Shirt', sleeve: .97, hem: wr - .6, neckY: 6.0, neckW: .62, neckH: .75, loose: .7 }); if (!(top.fromSet && s.outfit === 'traveller')) this.collar(mesh, neck, top.color); }   // the traveller's shirt had none before the wardrobe, and has none
    else if (top.piece === 'tshirt') shell(.055, top.color, { name: 'T-Shirt', sleeve: .3, hem: wr - .55, neckY: 6.0, neckW: .68, neckH: .62 });
    else if (top.piece === 'wrap') shell(.085, top.color, { name: 'Wrap', sleeve: .9, hem: wr - 1.5, neckY: 6.05, neckW: .5, neckH: .4, loose: .9, vee: { y: 4.15, slope: 2.0, x: .18 }, trim: .05, trimC: dark(top.color) });
    else if (top.piece === 'sweater') shell(.12, top.color, { name: 'Sweater', sleeve: .97, hem: wr - .9, neckY: 6.05, neckW: .5, neckH: .4, loose: .6, trim: .07, trimC: dark(top.color) });
    else if (top.piece === 'tunic') shell(.075, top.color, { name: s.outfit === 'worker' && top.fromSet ? 'Work Shirt' : 'Tunic', sleeve: s.outfit === 'worker' && top.fromSet ? .55 : .7, hem: wr - 1.0, neckY: 5.98, neckW: .7, neckH: .8, loose: .5 });
    else if (top.piece === 'bodice') shell(.05, top.color, { name: 'Bodice', sleeve: .55, hem: wr - .4, neckY: 5.9, neckW: 1.0, neckH: .7, trim: .035, trimC: '#d9b765', rough: .5, weave: .2 });
    else if (top.piece === 'breastplate') { shell(.08, '#5a5146', { name: 'Gambeson', sleeve: .98, hem: wr - .6, neckY: 6.1, neckW: .6, neckH: .4, loose: .4 }); this.plate(shell, wr, top.color); }
    // what hangs from the waist
    if (legsW.piece === 'longskirt') skirt(waist[1] + .05, G + .1, .1, legsW.color, { name: s.outfit === 'gown' && legsW.fromSet ? 'Gown Skirt' : 'Skirt', folds: 21, depth: .7, flare: .03, when: .75, rough: .5, weave: .2, layer: 1.5 });
    else if (legsW.piece === 'shortskirt') skirt(waist[1] + .05, G + 5.6, .12, legsW.color, { name: 'Short Skirt', folds: 15, depth: .3, flare: .03, layer: 1.5 });
    // over it
    if (over.piece === 'jerkin') { shell(.17, over.color, { name: 'Jerkin', hem: wr - .35, sleeve: .16, neckY: 5.98, neckW: .8, neckH: 1.0, trim: .04, trimC: '#caa564', layer: 3 }); skirt(waist[1] - .1, waist[1] - 3.9, .16, over.color, { folds: 11, depth: .16, layer: 3 }); }
    else if (over.piece === 'jacket') { shell(.16, over.color, { name: 'Jacket', sleeve: .98, hem: wr - .7, neckY: 6.0, neckW: .56, neckH: .6, loose: .5, open: .1, layer: 3 }); this.collar(mesh, neck, over.color, .17); }
    else if (over.piece === 'longcoat') { shell(.17, over.color, { name: 'Long Coat', sleeve: 1.0, hem: wr - .35, neckY: 6.05, neckW: .6, neckH: .5, loose: .9, vee: { y: 4.3, slope: 2.2 }, layer: 3 }); skirt(waist[1] + .02, G + 3.0, .19, over.color, { name: 'Coat Skirt', folds: 9, depth: .22, open: (a) => a < .07 || a > .93, layer: 3 }); this.lapels(mesh, front, neck, over.color, { y: 4.3, slope: 2.2 }); }
    else if (over.piece === 'suitjacket') { shell(.16, over.color, { name: 'Suit Jacket', sleeve: .98, hem: wr - 1.15, neckY: 6.05, neckW: .5, neckH: .4, loose: .35, vee: { y: 3.35, slope: 3.2 }, layer: 3 }); this.lapels(mesh, front, neck, over.color, { y: 3.35, slope: 3.2 }); }
    else if (over.piece === 'robe') { shell(.09, over.color, { name: 'Robe', sleeve: 1.0, hem: wr - .4, neckY: 6.0, neckW: .52, neckH: .95, loose: 2.0, trim: .05, trimC: s.cloth3, layer: 3 }); skirt(waist[1] + .05, G + .18, .13, over.color, { name: 'Robe Skirt', folds: 17, depth: .42, flare: .012, when: .9, layer: 3 }); }
    if (top.piece === 'breastplate') skirt(waist[1], waist[1] - 2.6, .2, s.cloth1, { name: 'Tabard', folds: 14, depth: .2, layer: 3 });
    // waist
    const coat = over.piece === 'jacket' || over.piece === 'longcoat' || over.piece === 'suitjacket';
    if (hands.piece === 'belt') belt(waist[1] - (over.piece === 'jerkin' ? .08 : coat ? .35 : .5), hands.color, over.piece === 'jerkin' ? .27 : coat ? .25 : .16);
    else if (hands.piece === 'sash') belt(waist[1] - (over.piece === 'robe' ? .06 : .05), hands.color, over.piece === 'robe' ? .25 : .2, 'Sash');
    if (top.piece === 'breastplate') belt(waist[1] - .02, '#4a2f1d', .3);
    // feet
    if (feet.piece === 'tallboots') boots(inBoot, feet.color, { name: s.outfit === 'plate' && feet.fromSet ? 'Sabatons' : 'Boots' });
    else if (feet.piece === 'ankleboots') boots(inBoot, feet.color, { name: s.outfit === 'robe' && feet.fromSet ? 'Shoes' : 'Boots' });
    else if (feet.piece === 'shoes') boots(inBoot, feet.color, { name: 'Shoes' });
    else { this.uSkin.uFoot.value = -99; if (feet.piece === 'sandals') sandals(feet.color); }
    if (hands.piece === 'pauldrons') this.pauldrons(out, hands.color);
    else if (hands.piece === 'gloves') this.gloves(mesh, out, hands.color);
    if (back.piece === 'cloak' || back.piece === 'hoodcloak') cloak(back.color, { front: s.outfit === 'plate' && back.fromSet ? .24 : .235 });
    if (back.piece === 'hoodcloak' && w.head.piece !== 'hoodup') this.hoodDown(mesh, neck, back.color);   // a hood that is up is not also lying back
    else if (back.piece === 'scarf') this.scarf(mesh, out, front, neck, back.color);
    else if (back.piece === 'pack') this.pack(mesh, out, front, neck, waist, back.color);
    void linen;

    // the shells, each cut to its own shape and away where something lies over it
    // a piece under another lies inside it wherever that one covers it, however thick each is cut: the one below is drawn in, the upper ones first
    const far = (P, i) => Math.hypot(P[i] - P0[i], P[i + 1] - P0[i + 1], P[i + 2] - P0[i + 2]), layered = [...shells].sort((a, b) => b.layer - a.layer);
    const corner = (k) => [0, 0, 0, 0, 0, 0, R[k * 3], R[k * 3 + 1], R[k * 3 + 2], this.shellArm[k]];
    for (const g of layered) for (const h of layered) {
      if (h.layer <= g.layer) continue;
      for (let i = 0, k = 0; i < P0.length; i += 3, k++) {
        const dg = far(g.P, i), dh = far(h.P, i) - .012;
        if (dg <= dh || h.cover(corner(k)) < -.25) continue;
        const t = Math.max(0, dh) / dg; for (let d = 0; d < 3; d++) g.P[i + d] = P0[i + d] + (g.P[i + d] - P0[i + d]) * t;
      }
    }
    const known = new Map();
    for (const g of shells) {
      const covered = covers.filter((c) => c.layer > g.layer).map((c) => (c.away ??= (v) => TUCK - c.cover(v)));
      const own = keptBy(g.cut), N = normals(g.P, this.shellT), from = { P: g.P, N, rest: R, arm: this.shellArm, I: this.shellT };
      // an underlayer that shows nowhere is not worn: the file holds what she wears and no other
      if (g.layer <= 0 && !clipShell(from, [...own, ...covers.filter((c) => c.layer > g.layer).map((c) => (c.shown ??= (v) => -c.cover(v) - .1))], known).I.length) continue;
      const pieces = g.cut.trim ? [[g.colour, '', [...own, ...covered, (v) => -trimBy(g.cut)(v) - 1e-9]], [g.o.trimC || '#c9a253', ' Trim', [...own, ...covered, trimBy(g.cut)]]] : [[g.colour, '', [...own, ...covered]]];
      for (const [colour, more, keep] of pieces) {
        const c = clipShell(from, keep, known); if (!c.I.length) continue;
        const Q = new THREE.BufferGeometry(); Q.setAttribute('position', new THREE.BufferAttribute(c.P, 3)); Q.setAttribute('normal', new THREE.BufferAttribute(c.N, 3)); Q.setAttribute('rest', new THREE.BufferAttribute(c.rest, 3)); Q.setAttribute('arm', new THREE.BufferAttribute(c.arm, 1)); Q.setIndex(new THREE.BufferAttribute(c.I, 1));
        let m;
        if (g.o.skin) { const k = hex(colour), C = new Float32Array(c.P.length); for (let i = 0; i < C.length; i += 3) { C[i] = k.r; C[i + 1] = k.g; C[i + 2] = k.b; } Q.setAttribute('color', new THREE.BufferAttribute(C, 3)); m = this.skinMat; }
        else { m = this.newCloth({ color: colour, roughness: g.o.rough ?? .86, metalness: g.o.metal || 0 }); const u = m.userData.u; u.uCut.value.set(-99, 99, 99, 0); u.uNeck.value.set(0, 0, .001, .001); u.uWeave.value = g.o.weave ?? 1; u.uSoft.value = g.o.metal ? .06 : (g.o.soft ?? 1); }
        const M = new THREE.Mesh(Q, m); M.castShadow = M.receiveShadow = true; M.name = g.o.name + more; if (g.o.skin) M.userData.skin = true; out.add(M);
      }
    }
    // what goes on her head
    this.hatUnder = null; this.hatTop = 0;
    if (HATS.includes(w.head.piece)) this.headwear(s, w.head, mesh, out);
    this.put('clothes', out);
    this.dressed = { shells, covers };   // for the wardrobe's check: what was cut from the body and what covers it
  }
  /** the breastplate: her own shell drawn out to one round form, so no build shows through it */
  plate(shell, wr, colour = '#a9adb3') {
    const R = this.shellRest, P = shell(.24, colour, { name: 'Breastplate', hem: wr + .34, noArms: true, neckY: 6.05, neckW: .74, neckH: .55, metal: 1, rough: .3, weave: 0, trim: .03, trimC: '#c9a253', layer: 3.5 }); const idx = []; for (let i = 0; i < P.length; i += 3) if (this.shellArm[i / 3] < .45 && R[i + 1] > wr - .5 && R[i + 1] < 5.5) idx.push(i);
    const NY = 26, NA = 48, lo = Math.min(...idx.slice(0, 1).map((i) => P[i + 1]), ...[0].map(() => { let a = 1e9; for (const i of idx) a = Math.min(a, P[i + 1]); return a; })); let hi = -1e9, cx = 0, cz = 0; for (const i of idx) { hi = Math.max(hi, P[i + 1]); cx += P[i]; cz += P[i + 2]; } cx /= idx.length; cz /= idx.length;
    const r = new Float32Array(NY * NA); for (const i of idx) { const y = (P[i + 1] - lo) / (hi - lo) * (NY - 1), x = P[i] - cx, z = P[i + 2] - cz, a = ((Math.atan2(x, z) / 6.2832) * NA + NA) % NA, d = Math.hypot(x, z); for (const Y of [Math.floor(y), Math.ceil(y)]) for (const A of [Math.floor(a), Math.ceil(a) % NA]) r[Math.min(NY - 1, Y) * NA + A] = Math.max(r[Math.min(NY - 1, Y) * NA + A], d); }
    for (let pass = 0; pass < 14; pass++) { const w = r.slice(); for (let y = 0; y < NY; y++) for (let a = 0; a < NA; a++) { let s = 0, c = 0; for (const [dy, da] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, 2], [0, -2]]) { const v = w[Math.min(NY - 1, Math.max(0, y + dy)) * NA + ((a + da + NA) % NA)]; if (v > 0) { s += v; c++; } } r[y * NA + a] = c ? Math.max(pass < 5 ? w[y * NA + a] : 0, s / c) : 0; } }
    for (const i of idx) { const y = (P[i + 1] - lo) / (hi - lo) * (NY - 1), x = P[i] - cx, z = P[i + 2] - cz, a = ((Math.atan2(x, z) / 6.2832) * NA + NA) % NA, d = Math.hypot(x, z); const y0 = Math.min(NY - 2, Math.floor(y)), fy = y - y0, a0 = Math.floor(a), fa = a - a0, g = (Y, A) => r[Y * NA + (A % NA)]; const R0 = (g(y0, a0) * (1 - fa) + g(y0, a0 + 1) * fa) * (1 - fy) + (g(y0 + 1, a0) * (1 - fa) + g(y0 + 1, a0 + 1) * fa) * fy; const edge = ease(5.5, 4.9, R[i + 1]) * ease(wr - .5, wr + .2, R[i + 1]) * ease(.45, .2, this.shellArm[i / 3]); const ridge = .07 * Math.exp(-(x * x) / .02) * (z > 0 ? 1 : 0); const k = 1 + ((R0 + ridge) / Math.max(.2, d) - 1) * edge; P[i] = cx + x * k; P[i + 2] = cz + z * k; }
  }
  /** WHAT GOES ON HER HEAD (headwear.ts): a surface about her own skull, in the head's own frame; and how far out her hair may stand under it */
  headwear(s, gear, mesh, out) {
    const piece = gear.piece, colour = gear.color, B = this.B, P = this.skinP, R = this.rest, H = this.head, m = this.m, hd = B.rot[B.bi.head];
    const c = B.mean(B.bones[B.bi.head][2], B.posed), C = [c[0], c[1] + .55, c[2] + .2];
    const turn = (v) => [hd[0] * v[0] + hd[1] * v[1] + hd[2] * v[2], hd[3] * v[0] + hd[4] * v[1] + hd[5] * v[2], hd[6] * v[0] + hd[7] * v[1] + hd[8] * v[2]];
    const local = (p) => { const x = p[0] - C[0], y = p[1] - C[1], z = p[2] - C[2]; return [hd[0] * x + hd[3] * y + hd[6] * z, hd[1] * x + hd[4] * y + hd[7] * z, hd[2] * x + hd[5] * y + hd[8] * z]; };
    const ears = piece === 'helm' || piece === 'hoodup', hood = piece === 'hoodup';
    const pts = []; let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (let i = 0; i < this.skin.count; i++) {
      const yr = R[i * 3 + 1], on = H[i] >= .5 || (hood && yr > 5.6 && Math.abs(R[i * 3]) < 1.1);
      if (!on || (!ears && m.ears[i] > .02)) continue;
      const q = local([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); pts.push(q);
      if (H[i] > .9) { n++; sx += yr; sy += q[1]; sxx += yr * yr; sxy += yr * q[1]; }
    }
    // her own head's measure of a height given in the body's numbers, and back
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), base = (sy - slope * sx) / n, at = (yr) => slope * yr + base, back = (y) => (y - base) / slope;
    const shape = hat(piece, s.hair === 'bald' || s.hair === 'crop' ? 0 : .04 + .14 * s.volume), round = skull(pts);
    const reach = (theta, phi) => { const r = round(theta, phi); return r + shape.off(back(r * Math.sin(phi))); };
    const high = (theta, phi) => reach(theta, phi) * Math.sin(phi);
    // the angle up at which the head, hat and all, comes to a height
    const up = (theta, y) => { let lo = -1.25; const step = (Math.PI / 2 - lo) / 60; for (let k = 0; k < 60 && high(theta, lo + step) < y; k++) lo += step; let hi = Math.min(Math.PI / 2, lo + step); for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2; if (high(theta, mid) < y) lo = mid; else hi = mid; } return hi; };
    const NC = 72, NR = 18, angle = (k) => (k % NC) / NC * Math.PI * 2 - (k % NC > NC / 2 ? Math.PI * 2 : 0);
    const columns = Array.from({ length: NC }, (_, k) => { const theta = angle(k), edge = at(shape.from(theta)), from = up(theta, edge), to = shape.to(theta) < 90 ? Math.max(from + .02, up(theta, at(shape.to(theta)))) : Math.PI / 2; return { theta, edge, from, to }; });
    const point = (col, phi, more = 0) => { const r = reach(col.theta, phi) + more, d = direction(col.theta, phi), q = [d[0] * r, d[1] * r, d[2] * r]; if (piece === 'widehat' && q[1] > col.edge) q[1] = col.edge + (q[1] - col.edge) * 1.22; return q; };
    let top = -1e9;
    const world = (q, P2) => { const w = turn(q), y = C[1] + w[1]; if (y > top) top = y; P2.push(C[0] + w[0], y, C[2] + w[2]); };
    /** a band of the surface between rows of local points, closed round the head or not */
    const sheet = (rows, closed, flip) => { const V = [], I = [], wide = rows[0].length; for (const row of rows) for (const q of row) world(q, V); for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < (closed ? wide : wide - 1); k++) { const a = i * wide + k, b = i * wide + (k + 1) % wide, d = a + wide, e = b + wide; if (flip) I.push(a, d, b, b, d, e); else I.push(a, b, d, b, e, d); } return { P: Float32Array.from(V), I: Uint32Array.from(I) }; };
    const name = { widehat: 'Wide Hat', cap: 'Cap', hoodup: 'Hood', helm: 'Helm', crown: 'Crown', headband: 'Headband' }[piece];
    const look = piece === 'helm' ? { rough: .36, metal: .85, weave: 0 } : piece === 'crown' ? { rough: .3, metal: 1, weave: 0 } : piece === 'hoodup' ? { rough: .92, weave: 1 } : { rough: .82, weave: .55 };
    const dome = mesh(sheet(Array.from({ length: NR + 1 }, (_, i) => columns.map((col) => point(col, col.from + (col.to - col.from) * i / NR))), true), colour, { ...look, name }); dome.userData.dome = true;
    const dark = '#' + hex(colour).multiplyScalar(.6).getHexString(), edge = columns.map((col) => point(col, col.from));
    const tube = (points, closed, thick, color, metal) => { const world3 = points.map((q) => { const V = []; world(q, V); return new THREE.Vector3(...V); }); const M = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(world3, closed), Math.max(24, points.length * 2), thick, 7, closed), new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: .4 })); M.name = name; M.castShadow = true; out.add(M); };
    if (piece === 'widehat') {
      const brim = (far, drop) => columns.map((col, k) => [edge[k][0] + Math.sin(col.theta) * far, edge[k][1] - drop, edge[k][2] + Math.cos(col.theta) * far]);
      mesh(sheet([edge, brim(.75, .03), brim(1.4, .16)], true, true), colour, { ...look, name });
      mesh(sheet([columns.map((col) => point(col, up(col.theta, col.edge + .02), .015)), columns.map((col) => point(col, up(col.theta, col.edge + .26), .015))], true), dark, { rough: .7, weave: .3, name });
    } else if (piece === 'cap') {
      const front = columns.filter((col) => Math.abs(col.theta) < 1.15).sort((a, b) => a.theta - b.theta);
      const lip = front.map((col) => point(col, col.from)), len = front.map((col) => 1.2 * Math.max(0, Math.cos(col.theta * Math.PI / 2.3)));
      mesh(sheet([lip, lip.map((q, k) => [q[0], q[1] - .07 * len[k], q[2] + len[k] * .5]), lip.map((q, k) => [q[0] * (1 - .08 * len[k]), q[1] - .2 * len[k], q[2] + len[k] * .9])], false, true), colour, { ...look, name });
    } else if (piece === 'helm') {
      tube(columns.map((col) => point(col, col.from, .02)), true, .075, dark, .9);
      if (!(gear.fromSet && this.s.outfit === 'space')) {   // a space helmet has no nose bar
      const ahead = { theta: 0, edge: at(shape.from(0)) }, rows = []; for (let k = 0; k <= 8; k++) { const y = lerp(at(shape.from(0)) + .06, at(7.08), k / 8), z = point(ahead, up(0, y), -.02)[2]; rows.push([[-.1, y, z], [.1, y, z]]); }
      mesh(sheet(rows, false, true), dark, { ...look, name });
      }
    } else if (piece === 'crown') {
      const V = [], I = [];
      for (let k = 0; k < 10; k++) { const mid = k / 10 * Math.PI * 2, side = (da) => { const theta = Math.atan2(Math.sin(mid + da), Math.cos(mid + da)), col = { theta, edge: 0 }; return point(col, up(theta, at(shape.to(theta)))); }; const a = side(-.2), b = side(.2), m2 = side(0), tip = [m2[0] * 1.03, at(8.55), m2[2] * 1.03]; const n0 = V.length / 3; world(a, V); world(b, V); world(tip, V); I.push(n0, n0 + 1, n0 + 2); }
      mesh({ P: Float32Array.from(V), I: Uint32Array.from(I) }, colour, { ...look, name });
      tube(edge, true, .05, colour, 1); tube(columns.map((col) => point(col, col.to)), true, .045, colour, 1);
    } else if (piece === 'hoodup') tube(columns.filter((col) => Math.abs(col.theta) < 1.3).sort((a, b) => a.theta - b.theta).map((col) => point(col, col.from, .02)), false, .07, dark, 0);
    this.hatTop = top;
    this.hatUnder = { C, turn, local, clear: shape.to(0) < 90 ? .14 : 99, under: (q) => { const a = angles(q), r = reach(a.theta, a.phi), y = r * Math.sin(a.phi); if (y < at(shape.from(a.theta)) - .02 || (shape.to(a.theta) < 90 && y > at(shape.to(a.theta)) + .04)) return null; return r - .05; } };
  }
  /** how far about her neck reaches, at a height, by the way round: its middle, and a reach for every angle (0 is the front) */
  neckRing(neck, y0) {
    const P0 = this.skinP, ring = [];
    for (let i = 0; i < P0.length; i += 3) if (Math.abs(P0[i + 1] - y0) < .1 && Math.hypot(P0[i] - neck[0], P0[i + 2] - neck[2]) < 1.1) ring.push([P0[i], P0[i + 2]]);
    const cx = ring.reduce((a, q) => a + q[0], 0) / (ring.length || 1), cz = ring.reduce((a, q) => a + q[1], 0) / (ring.length || 1);
    const at = (a) => { let r = 0; for (const [x, z] of ring) { const th = Math.atan2(x - cx, z - cz); if (Math.abs(Math.atan2(Math.sin(th - a), Math.cos(th - a))) < .3) r = Math.max(r, Math.hypot(x - cx, z - cz)); } return r || .55; };
    return { cx, cz, at };
  }
  /** how far back, or how high, her clothes reach within a box: what a thing on the back is laid against */
  outermost(axis, sign, test) {
    let best = -1e9;
    for (const q of this.outer) for (let i = 0; i < q.p.length; i += 3) if (q.p[i + axis] * sign > best && test(q.p[i], q.p[i + 1], q.p[i + 2], i / 3) && q.keep(i)) best = q.p[i + axis] * sign;
    return best * sign;
  }
  /** a cloak's hood, laid back: a soft pouch from about her neck down between her shoulders */
  hoodDown(mesh, neck, colour) {
    const ring = this.neckRing(neck, neck[1] - .05), behind = this.outermost(2, -1, (x, y) => Math.abs(x - neck[0]) < .7 && y < neck[1] - .5 && y > neck[1] - 1.9);
    const tip = [neck[0], neck[1] - 1.85, (Math.abs(behind) < 9 ? behind : ring.cz - 1.3) - .75];
    const NU = 28, NV = 14, P = [], I = [];
    for (let j = 0; j <= NV; j++) for (let k = 0; k <= NU; k++) {
      const t = j / NV, u = k / NU * 2 - 1, a = Math.PI + u * 1.75, r = ring.at(a) + .42;
      const from = [ring.cx + Math.sin(a) * r, neck[1] + .12 - .18 * (1 - Math.abs(u)), ring.cz + Math.cos(a) * r];
      const to = [tip[0] + (from[0] - ring.cx) * .28, tip[1] + .35 * u * u, tip[2] + .25 * u * u];
      const bulge = Math.sin(Math.PI * Math.min(1, t * .9)) * (1 - u * u);
      P.push(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + .12 * bulge, from[2] + (to[2] - from[2]) * t - .55 * bulge);
    }
    for (let j = 0; j < NV; j++) for (let k = 0; k < NU; k++) { const i = j * (NU + 1) + k, d = i + NU + 1; I.push(i, i + 1, d, i + 1, d + 1, d); }
    mesh({ P: Float32Array.from(P), I: Uint32Array.from(I) }, colour, { rough: .95, name: 'Cloak Hood' });
  }
  /** a scarf: two turns about the neck and one end hanging down the front, lying on what she wears */
  scarf(mesh, out, front, neck, colour) {
    const ring = this.neckRing(neck, neck[1] + .05), mat = new THREE.MeshStandardMaterial({ color: colour, roughness: .95, metalness: 0 });
    for (const [y, far, thick] of [[neck[1] + .2, .12, .17], [neck[1] - .04, .2, .19]]) {
      const points = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, r = ring.at(a) + far; return new THREE.Vector3(ring.cx + Math.sin(a) * r, y - .1 * Math.cos(a) + .03 * Math.sin(a * 3), ring.cz + Math.cos(a) * r); });
      const M = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 72, thick, 10, true), mat); M.name = 'Scarf'; M.castShadow = M.receiveShadow = true; out.add(M);
    }
    const P = [], I = [], n = 18, from = neck[1] - .1, to = neck[1] - 2.7;
    let z = ring.cz + ring.at(0) + .3;
    for (let k = 0; k <= n; k++) {
      const t = k / n, y = from + (to - from) * t, x = neck[0] + .34 + .12 * t, wide = .24 + .1 * t;
      const under = Math.max(front(x - wide, y), front(x, y), front(x + wide, y));
      if (under > -5) z = Math.max(under + .14, z - .12);
      P.push(x - wide, y, z, x + wide, y - .04, z + .01);
    }
    for (let k = 0; k < n; k++) { const o = k * 2; I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    mesh({ P: Float32Array.from(P), I: Uint32Array.from(I) }, colour, { rough: .95, name: 'Scarf' });
  }
  /** a pack on her back: the sack, its flap and a strap over each shoulder */
  pack(mesh, out, front, neck, waist, colour) {
    const behind = this.outermost(2, -1, (x, y) => Math.abs(x - neck[0]) < .9 && y > waist[1] + .5 && y < neck[1] - .5);
    const back = Math.abs(behind) < 9 ? behind : neck[2] - 1.2;
    const high = neck[1] - .75, low = Math.max(waist[1] + .45, high - 2.9), C = [neck[0], (high + low) / 2, back - .55];
    const dark = '#' + hex(colour).multiplyScalar(.6).getHexString();
    const bag = (cx, cy, cz, a, b, c, e) => { const NU = 36, NV = 20, P = [], I = [], pow = (v) => Math.sign(v) * Math.abs(v) ** e; for (let j = 0; j <= NV; j++) for (let k = 0; k <= NU; k++) { const v = -Math.PI / 2 + Math.PI * j / NV, u = -Math.PI + Math.PI * 2 * k / NU; P.push(cx + a * pow(Math.cos(v)) * pow(Math.sin(u)), cy + b * pow(Math.sin(v)), cz + c * pow(Math.cos(v)) * pow(Math.cos(u))); } for (let j = 0; j < NV; j++) for (let k = 0; k < NU; k++) { const i = j * (NU + 1) + k, d = i + NU + 1; I.push(i, i + 1, d, i + 1, d + 1, d); } return { P: Float32Array.from(P), I: Uint32Array.from(I) }; };
    const half = (high - low) / 2;
    mesh(bag(C[0], C[1], C[2], .98, half, .6, .5), colour, { rough: .9, weave: .7, name: 'Pack' });
    mesh(bag(C[0], high - half * .34, C[2] - .06, 1.02, half * .4, .64, .5), dark, { rough: .8, weave: .5, name: 'Pack' });
    const mat = new THREE.MeshStandardMaterial({ color: dark, roughness: .7, metalness: 0 });
    for (const side of [1, -1]) {
      // the strap lies ON the shoulder: its height is read from what she wears, step by step from back to front
      const x = neck[0] + side * .92, lie = (z) => { const y = this.outermost(1, 1, (px, py, pz) => Math.abs(px - x) < .16 && Math.abs(pz - z) < .2 && py < neck[1] + .35 && py > neck[1] - 1.8); return Math.abs(y) < 90 ? y + .08 : neck[1] - .4; };
      const points = [[x, high - .2, back - .08]];
      for (const dz of [-.65, -.3, .05, .35]) points.push([x, lie(neck[2] + dz), neck[2] + dz]);
      const over = points[points.length - 1][1];
      for (const y of [over - .6, over - 1.25, over - 1.95, low + .75]) { const z = front(x, y); if (z > -5) points.push([x + side * (y < over - 1.5 ? .1 : 0), y, z + .09]); }
      const last = points[points.length - 1];
      // and back under her arm to the foot of the pack, round her side and not through it
      const flank = (y) => { const v = this.outermost(0, side, (px, py, pz, k) => this.shellArm[k] < .3 && Math.abs(py - y) < .2 && Math.abs(pz - neck[2] + .2) < .5); return (Math.abs(v) < 90 ? v : neck[0] + side * 1.5) + side * .1; };
      const under = flank(low + .4);
      points.push([(last[0] + under) / 2 + side * .08, low + .55, last[2] - .15], [under, low + .42, neck[2] + .1], [under - side * .1, low + .32, neck[2] - .65], [x, low + .25, back - .08]);
      const M = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)), false, 'centripetal'), 96, .1, 8), mat); M.name = 'Pack'; M.castShadow = true; out.add(M);
    }
  }
  /** a shirt's or a jacket's collar: a low band about the neck, open in front, its two points folded out */
  collar(mesh, neck, colour, off = .085) {
    // measured on the neck itself: lower down the shoulders begin, and a band measured there stood out from her like a ring
    const y0 = neck[1] + .3, ring = this.neckRing(neck, y0), n = 30, gap = .42;
    const reach = Array.from({ length: n + 1 }, (_, k) => { const a = gap + (Math.PI * 2 - gap * 2) * k / n; return [a, Math.min(.95, ring.at(a))]; });
    const P = [], I = [], at = (a, r, y) => [ring.cx + Math.sin(a) * r, y, ring.cz + Math.cos(a) * r];
    // the band stands close at the neck and folds down and out onto the shoulders
    reach.forEach(([a, r]) => { P.push(...at(a, r + off + .13, y0 - .2), ...at(a, r + off * .5, y0 + .08)); });
    for (let k = 0; k < n; k++) { const o = k * 2; I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    // its two points, turned down in front
    for (const end of [0, n]) { const [a, r] = reach[end], side = end ? -1 : 1, i = P.length / 3; P.push(...at(a, r + off * .5, y0 + .08), ...at(a, r + off + .13, y0 - .2), ring.cx + side * .3, y0 - .46, ring.cz + Math.cos(a) * (r + off) + .2, ring.cx + side * .08, y0 - .3, ring.cz + Math.cos(a) * (r + off) + .2); I.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    mesh({ P: Float32Array.from(P), I: Uint32Array.from(I) }, colour, { rough: .8, weave: .4, name: 'Collar' });
  }
  /** a coat's lapels, lying along its V */
  lapels(mesh, front, neck, colour, vee) {
    for (const side of [1, -1]) {
      const P = [], I = [], n = 16, top = neck[1] - .1, from = vee.y + .05;
      for (let k = 0; k <= n; k++) {
        const t = k / n, y = from + (top - from) * t, x = side * Math.min(.85, (y - vee.y) / vee.slope), wide = .34 * Math.sin(Math.PI * Math.min(1, t * .92 + .06)) + .03;
        const z = front(x + side * wide * .4, y); if (z < -5) continue;
        P.push(x, y, z + .05, x + side * wide, y - .03, front(x + side * wide, y) > -5 ? front(x + side * wide, y) + .04 : z);
      }
      for (let k = 0; k + 3 < P.length / 3; k += 2) I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
      if (I.length) mesh({ P: Float32Array.from(P), I: Uint32Array.from(I) }, colour, { rough: .7, weave: .5, name: 'Lapels' });
    }
  }
  /** sandals: a sole under each bare foot, two straps over it and one about the ankle */
  sandals(out, mesh, fp, G, colour) {
    const strap = new THREE.MeshStandardMaterial({ color: colour, metalness: 0, roughness: .6, side: THREE.DoubleSide });
    for (const side of [1, -1]) {
      const pts = []; for (let i = 0; i < fp.length; i += 3) if (Math.sign(fp[i]) === side) pts.push([fp[i], fp[i + 1], fp[i + 2]]);
      const low = pts.filter((q) => q[1] < G + .5), z0 = Math.min(...low.map((q) => q[2])), z1 = Math.max(...low.map((q) => q[2])), n = 16, rows = [];
      for (let k = 0; k <= n; k++) { const z = z0 + (z1 - z0) * k / n, near = low.filter((q) => Math.abs(q[2] - z) < (z1 - z0) / n + .08); if (near.length < 2) continue; const over = pts.filter((q) => Math.abs(q[2] - z) < .2 && q[1] < G + 1.2); rows.push({ z, a: Math.min(...near.map((q) => q[0])) - .05, b: Math.max(...near.map((q) => q[0])) + .05, top: Math.max(...over.map((q) => q[1])) }); }
      const P = [], I = [], quad = (p, q, u, v) => I.push(p, q, u, u, q, v);
      for (const r of rows) P.push(r.a, G - .02, r.z, r.b, G - .02, r.z, r.b, G + .13, r.z, r.a, G + .13, r.z);
      for (let k = 0; k < rows.length - 1; k++) { const o = k * 4; quad(o + 3, o + 2, o + 7, o + 6); quad(o, o + 4, o + 1, o + 5); quad(o + 1, o + 5, o + 2, o + 6); quad(o + 4, o, o + 7, o + 3); }
      const e = (rows.length - 1) * 4; I.push(0, 1, 2, 0, 2, 3, e + 1, e, e + 3, e + 1, e + 3, e + 2);
      mesh({ P: Float32Array.from(P), I: Uint32Array.from(I) }, colour, { rough: .6, weave: 0, name: 'Sandals' });
      const band = (points, thick) => { const S = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q))), 24, thick, 6), strap); S.name = 'Sandals'; S.castShadow = true; out.add(S); };
      for (const at of [.5, .74]) { const r = rows[Math.round(at * (rows.length - 1))], mid = (r.a + r.b) / 2, half = (r.b - r.a) / 2; band([[r.a, G + .1, r.z], [mid - half * .7, r.top + .02, r.z], [mid, r.top + .06, r.z], [mid + half * .7, r.top + .02, r.z], [r.b, G + .1, r.z]], .075); }
      const ankle = pts.filter((q) => Math.abs(q[1] - (G + 1.25)) < .16);
      if (ankle.length > 3) { const cx = ankle.reduce((a, q) => a + q[0], 0) / ankle.length, cz = ankle.reduce((a, q) => a + q[2], 0) / ankle.length, r = Math.max(...ankle.map((q) => Math.hypot(q[0] - cx, q[2] - cz))); band(Array.from({ length: 13 }, (_, i) => [cx + Math.sin(i / 12 * Math.PI * 2) * r, G + 1.25, cz + Math.cos(i / 12 * Math.PI * 2) * r]), .065); }
    }
  }
  /** gloves: her own hands' shape, a little larger, and a cuff at each wrist */
  gloves(mesh, out, colour) {
    const P = this.skinP, N = this.skinN, T = this.skinT, B = this.B;
    const hand = this.hand ??= this.weightOf(['L', 'R'].flatMap((q) => ['wrist', ...[1, 2, 3, 4, 5].flatMap((f) => [1, 2, 3].map((j) => `finger${f}-${j}`))].map((b) => `${b}.${q}`)), this.skin);
    const at = new Map(), V = [], I = [];
    const take = (i) => { let k = at.get(i); if (k === undefined) { k = V.length / 3; at.set(i, k); V.push(P[i * 3] + N[i * 3] * .045, P[i * 3 + 1] + N[i * 3 + 1] * .045, P[i * 3 + 2] + N[i * 3 + 2] * .045); } return k; };
    for (let t = 0; t < T.length; t += 3) if (hand[T[t]] > .5 && hand[T[t + 1]] > .5 && hand[T[t + 2]] > .5) I.push(take(T[t]), take(T[t + 1]), take(T[t + 2]));
    mesh({ P: Float32Array.from(V), I: Uint32Array.from(I) }, colour, { rough: .6, weave: .15, name: 'Gloves' });
    const mat = new THREE.MeshStandardMaterial({ color: colour, roughness: .6, metalness: 0 });
    for (const q of ['L', 'R']) {
      const W = B.at[B.bi['wrist.' + q]], E = B.at[B.bi['lowerarm01.' + q]], along = unit(sub(W, E));
      let r = 0; for (let i = 0; i < P.length; i += 3) { const d = [P[i] - W[0], P[i + 1] - W[1], P[i + 2] - W[2]], a = dot(d, along); const off = Math.hypot(...d.map((x, k) => x - along[k] * a)); if (Math.abs(a) < .18 && off < .75) r = Math.max(r, off); }   // only her own wrist: a hip lies on the same plane
      const M = new THREE.Mesh(new THREE.TorusGeometry(r + .05, .09, 10, 28), mat); M.position.set(...W); M.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...along)); M.name = 'Gloves'; M.castShadow = true; out.add(M);
    }
  }
  pauldrons(out, colour) { const B = this.B; for (const s of ['L', 'R']) { const S = B.at[B.bi['upperarm01.' + s]], E = B.at[B.bi['lowerarm01.' + s]], g = s === 'L' ? 1 : -1; let rr = 0; const dd = unit(sub(E, S)); for (let i = 0; i < this.shellP.length; i += 3) if (this.shellArm[i / 3] > .5 && Math.sign(this.shellP[i] - S[0] + g * 1.2) === g) { const q = [this.shellP[i] - S[0], this.shellP[i + 1] - S[1], this.shellP[i + 2] - S[2]], a = dot(q, dd); if (a > 0 && a < .6) rr = Math.max(rr, Math.hypot(...q.map((x, k) => x - dd[k] * a))); } rr = rr * 1.12 + .22; for (let i = 0; i < 4; i++) { const q = new THREE.SphereGeometry(rr * (1 - i * .05), 40, 20, 0, Math.PI * 2, 0, 1.2 - i * .04); const M = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: colour, metalness: 1, roughness: .28, side: THREE.DoubleSide })); const d = unit(sub(S, E)); const t = i * .2; M.position.set(S[0] - d[0] * t + g * (.02 + i * .03), S[1] - d[1] * t - .05, S[2] - d[2] * t); M.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...unit([d[0] * .55 + g * .55, d[1] * .55 + .55, 0]))); M.scale.set(1, .92, 1.02); M.castShadow = M.receiveShadow = true; M.name = 'Pauldrons'; out.add(M); } } }
  hairAll(s) {
    const B = this.B, P = this.skinP, N = this.skinN, T = this.skinT, R = this.rest, n = this.skin.count, m = this.m, H = this.head;
    const bare = []; for (let i = 0; i < n; i++) if (!(m.ears[i] > .02 && s.hair !== 'crop')) bare.push(i); const pp = new Float32Array(bare.length * 3), nn = new Float32Array(bare.length * 3); bare.forEach((i, j) => { for (let d = 0; d < 3; d++) { pp[j * 3 + d] = P[i * 3 + d]; nn[j * 3 + d] = N[i * 3 + d]; } }); const xp = [], xn = []; for (let i = 0; i < T.length; i += 3) { const v = [T[i], T[i + 1], T[i + 2]]; if (H[v[0]] < .3 || Math.max(m.ears[v[0]], m.ears[v[1]], m.ears[v[2]]) > .02) continue; for (const w of [[.62, .19, .19], [.19, .62, .19], [.19, .19, .62], [.334, .333, .333]]) { const q = [0, 0, 0], nr = [0, 0, 0]; for (let j = 0; j < 3; j++) for (let d = 0; d < 3; d++) { q[d] += w[j] * P[v[j] * 3 + d]; nr[d] += w[j] * N[v[j] * 3 + d]; } const e = [0, 0, 0]; for (let j = 0; j < 3; j++) { const o = v[j] * 3, h = (q[0] - P[o]) * N[o] + (q[1] - P[o + 1]) * N[o + 1] + (q[2] - P[o + 2]) * N[o + 2]; for (let d = 0; d < 3; d++) e[d] += w[j] * (q[d] - h * N[o + d]); } const u = unit(nr); for (let d = 0; d < 3; d++) { xp.push(q[d] * .3 + e[d] * .7); xn.push(u[d]); } } }
    const sets = [{ p: pp, n: nn }, { p: Float32Array.from(xp), n: Float32Array.from(xn) }]; for (const o of this.outer) { const idx = []; for (let i = 0; i < o.p.length; i += 3) if (o.keep(i) && R.length && this.shellRest[i + 1] > 1.5) idx.push(i); const p = new Float32Array(idx.length * 3), q = new Float32Array(idx.length * 3); idx.forEach((i, j) => { for (let d = 0; d < 3; d++) { p[j * 3 + d] = o.p[i + d]; q[j * 3 + d] = o.n[i + d]; } }); sets.push({ p, n: q }); } const nk = B.mean(B.bones[B.bi.neck01][2], B.posed); const lo = [-2.9, nk[1] - 3.2, -2.4], hi = [2.9, this.top + .5, 3.0]; const near = this.near = new Near(sets, lo, hi);
    const hd = B.rot[B.bi.head], turn = (v) => [hd[0] * v[0] + hd[1] * v[1] + hd[2] * v[2], hd[3] * v[0] + hd[4] * v[1] + hd[5] * v[2], hd[6] * v[0] + hd[7] * v[1] + hd[8] * v[2]];
    // where hair grows: over the ears and behind a hairline that dips at the temples
    const scalp = new Float32Array(n), beard = new Float32Array(n), mous = new Float32Array(n); const recede = s.recede || 0;
    for (let i = 0; i < n; i++) { const x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2], ax = Math.abs(x); if (H[i] < .3) continue; const line = 8.03 - .10 * Math.cos(x * 5) + recede * .25 * ease(.15, .5, ax); let w = z > .72 ? ease(line - .05, line + .06, y) : z > .42 ? ease(lerp(6.98, 7.5, ease(.42, .72, z)), lerp(7.1, 7.72, ease(.42, .72, z)), y) : ease(6.62, 6.86, y); if (z > .42 && z < 1.0 && ax > .55 && y > 7.42) w = Math.max(w, ease(1.02, .86, z + (y < 7.7 ? .08 : 0))); w *= 1 - ease(.12, .5, m.ears[i]); if (s.hair === 'crest') w *= ease(.30, .20, ax); scalp[i] = w;
      const low = ease(6.80, 6.62, y - .30 * ease(.40, .70, ax)), jawside = ax > .60 ? ease(7.30, 7.1, y) * ease(.52, .64, z) * ease(1.02, .86, z) : 0; let b = Math.max(low * ease(.62, .78, z), jawside) * ease(6.18, 6.34, y) * (1 - ease(.1, .5, m.lips[i])); if (ax < .30 && y > 6.62 && y < 6.80) b *= .35; beard[i] = b; mous[i] = ease(6.735, 6.76, y) * ease(6.88, 6.83, y) * ease(.34, .26, ax) * (z > 1.3 ? 1 : 0) * (1 - ease(.02, .2, m.lips[i])); }
    const eye = this.eyeAt[0].c; const headC = [0, 0, 0]; { const c = B.mean(B.bones[B.bi.head][2], B.posed); headC[0] = c[0]; headC[1] = c[1] + .55; headC[2] = c[2] + .2; }
    const age = s.age, grey = s.grey ?? ease(.45, 1, age) * .85, hc = s.hairColour; const st = s.hair, L = s.hairLength; const Rr = rng(s.seed || 3); void Rr;
    const local = (p) => { const q = sub(p, headC); return [hd[0] * q[0] + hd[3] * q[1] + hd[6] * q[2], hd[1] * q[0] + hd[4] * q[1] + hd[7] * q[2], hd[2] * q[0] + hd[5] * q[1] + hd[8] * q[2]]; };
    this.put('hair', null); this.scalpTint = null;
    if (st !== 'bald') {
      let o, count = 15000, width = .0082; const part = s.part ?? .22;
      const down = (p) => { const q = local(p); const side = q[0] > part + .022 * Math.sin(q[2] * 9) + .012 * Math.sin(q[2] * 31) ? 1 : -1, topness = ease(.2, .75, q[1]); return turn([side * (.95 * topness + .15), .12 * topness - .5 * (1 - topness), q[2] > .3 ? -.10 : -.25]); };
      const back = (p) => { const q = local(p); return turn([q[0] * .35, .35 * ease(.0, .8, q[1]) * (q[2] > .2 ? 1 : -.4), -1]); };
      if (st === 'loose') o = { lie: .8, tuck: s.tuck ? (p) => { const q = local(p); return Math.abs(q[0]) > .5 && q[1] < .42 && q[1] > -.45 && q[2] > -.32 ? turn([0, .1, -1]) : null; } : null, flow: down, length: () => 3.4 * L, lift: .25 + .3 * s.volume, seg: 18, gravity: .30, thick: .05 + .22 * s.volume, off: .02, fall: .06, curl: .02 + .12 * s.curl, freq: 3 + 5 * s.curl, uneven: .16, oneCurl: true, clumps: 220, wob: .10 };
      else if (st === 'bob') o = { lie: .8, flow: down, length: () => 1.75 * L, lift: .4 + .5 * s.volume, seg: 14, gravity: .36, thick: .08 + .28 * s.volume, off: .04, curl: .015 + .1 * s.curl, freq: 3 + 6 * s.curl, uneven: .05, oneCurl: true, clumps: 200, wob: .08 };
      else if (st === 'short') o = { flow: (p) => { const q = local(p); return turn([q[0] * .5 + .35, .2, q[2] > .1 ? .75 : -.5]); }, length: (p) => { const q = local(p); return (.16 + .42 * ease(-.1, .7, q[1])) * L; }, lie: .35, lift: .3 + .7 * s.volume, seg: 8, gravity: .16, thick: .05 + .12 * s.volume, off: .015, curl: .05 * s.curl, freq: 9, uneven: .35, oneCurl: true, clumps: 420, wob: .3 };
      else if (st === 'swept') o = { lie: .55, flow: back, length: (p) => { const q = local(p); return (.45 + .95 * ease(-.2, .6, q[1])) * L; }, lift: .45 + .6 * s.volume, seg: 11, gravity: .22, thick: .1, off: .02, curl: .06 * s.curl, freq: 7, uneven: .25, oneCurl: true, clumps: 260, wob: .16 };
      else if (st === 'tail') o = { lie: .9, flow: back, tie: turnAdd(headC, turn([0, .12, -.98])), tail: turn([0, .15, -1]), length: () => 3.1 * L, lift: .12, seg: 22, gravity: .42, thick: .045, off: .02, curl: .015 + .08 * s.curl, freq: 5, uneven: .3, oneCurl: true, clumps: 90, wob: .05 };
      else if (st === 'bun') o = { lie: .9, flow: back, tie: turnAdd(headC, turn([0, .5, -.82])), bun: .34, length: () => 2.9, lift: .1, seg: 22, gravity: .3, thick: .04, off: .02, uneven: .1, clumps: 60, wob: .04 };
      else if (st === 'braid') o = { lie: .9, flow: back, tie: turnAdd(headC, turn([0, -.35, -.82])), braid: 2.6 * L, length: () => 3.6 * L, lift: .12, seg: 34, gravity: .4, thick: .045, off: .02, uneven: .1, clumps: 60, wob: .05 };
      else if (st === 'coils') { o = { flow: (p, nn) => nn, length: () => (.35 + .75 * s.volume) * L * 1.6, lift: 1, seg: 26, gravity: .02, thick: .1, off: .02, curl: .052, freq: 34, tight: true, uneven: .16, clumps: 900, wob: .5 }; count = 5200; width = .012; }
      else if (st === 'crest') { o = { flow: (p, nn) => [nn[0] * .1, nn[1], nn[2] - .3], length: (p) => (.5 + .5 * ease(-.6, .4, local(p)[1])) * L * 1.2, lift: .9, seg: 9, gravity: -.02, thick: .02, off: .01, uneven: .2, clumps: 60, oneCurl: true, wob: .12 }; count = 5000; }
      else o = { flow: (p, nn) => nn, length: () => .07, lift: 1, seg: 3, gravity: .1, thick: .0, off: 0, uneven: .4, clumps: 9, wob: .5 };
      const roots = scatter(T, P, N, scalp, count * 1.15 | 0, rng(s.seed || 3)); const g = grow(roots, near, { ...o, center: headC, eyeY: eye[1], neckY: nk[1] + .55, neckZ: nk[2] + .25 }, 7 + (s.seed || 0));
      // hair under a hat is cut at the hat's edge: what would stand through it is laid down beneath it
      if (this.hatUnder) { const { under, local: inHead, turn: out, C, clear } = this.hatUnder; for (let i = 0; i < g.P.length; i += 3) { const q = inHead([g.P[i], g.P[i + 1], g.P[i + 2]]), lim = under(q); if (lim === null) continue; const r = Math.hypot(q[0], q[1], q[2]); if (r <= lim || r > lim + clear) continue; const at = out([q[0] * lim / r, q[1] * lim / r, q[2] * lim / r]); g.P[i] = C[0] + at[0]; g.P[i + 1] = C[1] + at[1]; g.P[i + 2] = C[2] + at[2]; } }
      const M = this.strands(g, hc, width * (st === 'crop' ? .7 : 1), { grey, tip: st === 'crop' ? .1 : .55 }); this.put('hair', M);
      // the scalp under it takes the hair's colour, so no skin shines through
      const col = this.made.skin.geometry.attributes.color, h = hex(hc).multiplyScalar(.45); this.scalpTint = { h, w: Float32Array.from(scalp, (x) => x * (st === 'crop' ? .55 : .82)) }; for (let i = 0; i < n; i++) if (scalp[i] > .02) { const w = scalp[i] * (st === 'crop' ? .55 : .82); col.array[i * 3] = lerp(col.array[i * 3], h.r, w); col.array[i * 3 + 1] = lerp(col.array[i * 3 + 1], h.g, w); col.array[i * 3 + 2] = lerp(col.array[i * 3 + 2], h.b, w); } col.needsUpdate = true;
    }
    this.put('beard', null); { let a = 0, c = 0; for (let i = 0; i < n; i++) if (m.lips[i] > .5) { a += local([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]])[1]; c++; } this.lipY = a / c + .015; }
    if (s.beard !== 'none') {
      const w = new Float32Array(n); for (let i = 0; i < n; i++) { const ax = Math.abs(R[i * 3]); w[i] = s.beard === 'moustache' ? mous[i] : s.beard === 'goatee' ? Math.max(mous[i], beard[i] * ease(.34, .24, ax) * ease(6.70, 6.6, R[i * 3 + 1])) : Math.max(beard[i], mous[i]); }
      const long = s.beardLength, stub = s.beard === 'stubble'; const roots = scatter(T, P, N, w, stub ? 6000 : 9000, rng(21)); const g = grow(roots, near, { flow: (p) => { const q = local(p); const mo = q[1] > this.lipY && Math.abs(q[0]) < .36 && q[2] > .8; return mo ? turn([Math.sign(q[0]) * (.5 + 1.6 * Math.abs(q[0])), -.75, .15]) : turn([-q[0] * .15, -1, .22]); }, length: (p) => { const q = local(p); if (stub) return .05; const mo = q[1] > this.lipY && q[2] > .8; const chin = ease(.62, .05, Math.abs(q[0])); return (mo ? .16 + .2 * long + .5 * long * ease(.12, .3, Math.abs(q[0])) : .10 + (.22 + .95 * chin) * long * 1.7); }, lift: stub ? .7 : .22, seg: stub ? 3 : 14, gravity: .22, thick: .03 + .10 * long, off: .005, curl: stub ? 0 : .010 + .022 * long, freq: 7, oneCurl: true, clumps: 130, uneven: .3, wob: stub ? .4 : .08, pull: [0, -1, 0], center: headC, eyeY: 0 }, 33);
      this.put('beard', this.strands(g, s.beardColour || hc, stub ? .006 : .0085, { grey, tip: .4 })); const col = this.made.skin.geometry.attributes.color, h = hex(hc).multiplyScalar(.5); for (let i = 0; i < n; i++) if (w[i] > .02) { const a = w[i] * (stub ? .3 : .6); col.array[i * 3] = lerp(col.array[i * 3], h.r, a); col.array[i * 3 + 1] = lerp(col.array[i * 3 + 1], h.g, a); col.array[i * 3 + 2] = lerp(col.array[i * 3 + 2], h.b, a); }
    }
    // brows: short hairs along an arch over each eye, laid on the skin that is there
    { const RR = rng(17), Pn = [], Q = [], S = 5; const thick = s.brows; for (const e of this.eyeAt) { const sg = e.c[0] > headC[0] ? 1 : -1; for (let h = 0; h < 420; h++) { const t = Math.pow(RR(), .9), v = (RR() - .5); const x0 = -.17 + .50 * t, arch = .180 + .05 * Math.sin(Math.min(1, t / .75) * 2.2) - .055 * ease(.7, 1, t), hgt = (.042 * (.45 + thick) * (1 - .75 * ease(.45, 1, t))) * v * 2; const lp = local(e.c); const q = turnAdd(headC, turn([lp[0] + sg * x0, lp[1] + arch + hgt, lp[2] + .33 - .28 * t * t])); const k = near.find(...q); if (k < 0) continue; for (let z = 0; z < 3; z++) { const kk = near.find(...q); if (kk < 0) break; const o = kk * 3; const dd = (q[0] - near.p[o]) * near.n[o] + (q[1] - near.p[o + 1]) * near.n[o + 1] + (q[2] - near.p[o + 2]) * near.n[o + 2]; for (let d = 0; d < 3; d++) q[d] -= near.n[o + d] * dd; } const dir = turn([sg * (.35 + .9 * t), (.75 - 1.05 * t) + (RR() - .5) * .4 - v * .6, .12]); const len = (.075 + .04 * RR()) * (1 - .35 * t); let p = q; for (let i = 0; i < S; i++) { Pn.push(...p); p = [p[0] + dir[0] * len / (S - 1), p[1] + dir[1] * len / (S - 1), p[2] + dir[2] * len / (S - 1)]; near.push(p, .008); } Q.push(RR()); } }
      this.put('brows', this.strands({ P: Float32Array.from(Pn), Q: Float32Array.from(Q), S, n: Q.length }, s.browColour || new THREE.Color(hc).multiplyScalar(.8).getStyle(), .0036, { grey: grey * .7, tip: .15, shadow: false })); }
    function turnAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    this.headC = headC; this.turnH = turn; this.localH = local;
  }
  extras(s) {
    const g = new THREE.Group(), T = this.turnH, C = this.headC, at = (v) => { const q = T(v); return new THREE.Vector3(C[0] + q[0], C[1] + q[1], C[2] + q[2]); };
    const horn = (pts, r0, mat, ridges) => { const c = new THREE.CatmullRomCurve3(pts), n = 70, geo = new THREE.TubeGeometry(c, n, 1, 18, false), q = geo.attributes.position; for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), r = r0 * Math.pow(1 - t, .75) * (1 + (ridges ? .06 * Math.sin(t * 70) : 0)) + .004; for (let j = 0; j <= 18; j++) { const k = i * 19 + j; q.setXYZ(k, p.x + (q.getX(k) - p.x) * r, p.y + (q.getY(k) - p.y) * r, p.z + (q.getZ(k) - p.z) * r); } } geo.computeVertexNormals(); const M = new THREE.Mesh(geo, mat); M.castShadow = M.receiveShadow = true; g.add(M); };
    for (const d of [1, -1]) {
      if (s.horns === 'ram') horn([[.42, .55, .35], [.72, .82, .18], [1.02, .62, -.18], [1.08, .1, -.2], [.98, -.22, .2], [1.06, -.12, .55]].map((v) => at([v[0] * d, v[1], v[2]])), .17, this.hornMat, true);
      if (s.horns === 'tall') horn([[.30, .62, .52], [.42, 1.0, .52], [.62, 1.5, .28], [.58, 2.05, .02]].map((v) => at([v[0] * d, v[1], v[2]])), .13, this.hornMat, true);
      if (s.horns === 'small') horn([[.30, .60, .56], [.34, .80, .62], [.36, 1.0, .58]].map((v) => at([v[0] * d, v[1], v[2]])), .075, this.hornMat, true);
      if (s.tusks > 0) { let z = -9; const P = this.skinP; for (let i = 0; i < P.length; i += 3) { const q = this.localH([P[i], P[i + 1], P[i + 2]]); if (Math.abs(q[0] - .17 * d) < .06 && Math.abs(q[1] - this.lipY + .02) < .06) z = Math.max(z, q[2]); } horn([[.165, this.lipY - .07, z - .05], [.18, this.lipY + .02, z + .045], [.20, this.lipY + .05 + .20 * s.tusks, z + .05]].map((v) => at([v[0] * d, v[1], v[2]])), .06, this.boneMat, false); }
    }
    this.put('extras', g);
  }
  /** EVERYTHING SHE IS, AS PLAIN MESHES FOR A FILE (glb.ts): in meters with her feet at zero, in her painted colors. What the screen's shaders cut and color is made real here (parts.ts) */
  meshes() {
    const out = [], lin = (c) => [c.r, c.g, c.b];
    const arr = (g, k) => g.attributes[k].array;
    const colored = (name, list, look) => { if (list.indices.length) out.push([list, name, look]); };
    // the body: its own colors, and cut away under her boots
    { const g = this.made.skin.geometry, col = arr(g, 'color'), foot = this.uSkin.uFoot.value, I = g.index.array, S = soup();
      cutSoup(S, { P: arr(g, 'position'), N: arr(g, 'normal'), rest: arr(g, 'rest'), own: col, I }, foot > -90 ? [(v) => v[7] - foot] : [], (v) => [v[10], v[11], v[12]]);
      for (const m of this.made.clothes.children) if (m.userData.skin) { const q = m.geometry; cutSoup(S, { P: arr(q, 'position'), N: arr(q, 'normal'), rest: arr(q, 'rest'), own: arr(q, 'color'), I: q.index.array }, [], (v) => [v[10], v[11], v[12]]); }
      colored('Body', S, { stuff: 'Skin', rough: .55 }); }
    // the eyes
    { const S = soup(); for (const e of this.made.eyes.children) { e.updateMatrix(); eyeball(S, e.matrix.elements, lin(this.uEye.uIris.value)); } colored('Eyes', S, { rough: .15 }); }
    // the hairs, as ribbons
    for (const [key, name] of [['lashes', 'Lashes'], ['brows', 'Brows'], ['hair', 'Hair'], ['beard', 'Beard']]) {
      const m = this.made[key]; if (!m) continue;
      const g = m.geometry, h = m.userData.hair, S = soup();
      ribbons(S, { pos: arr(g, 'position'), tang: arr(g, 'tang'), aux: arr(g, 'aux'), n: h.n, S: h.S }, { center: this.headC || [0, 0, 0], width: h.width, tip: h.tip, color: lin(hex(h.colour)), grey: h.grey, step: Math.max(1, Math.ceil(h.n / 3600)) });
      colored(name, S, { rough: .6 });
    }
    // the clothes (shells cut as the screen cuts them; what hangs, whole) and what else she wears: each thing by its own name, its pieces of one color together
    const things = new Map(), named = new Map();
    const thing = (name, color, rough, metal) => {
      const key = `${name}|${color.map((v) => v.toFixed(3))}|${rough}|${metal}`;
      if (!things.has(key)) { named.set(name, (named.get(name) || 0) + 1); things.set(key, { name: named.get(name) > 1 ? `${name} ${named.get(name)}` : name, soup: soup(), rough, metal }); }
      return things.get(key).soup;
    };
    for (const group of [this.made.clothes, this.made.extras]) {
      if (!group) continue;
      group.updateMatrixWorld(true);
      group.traverse((m) => {
        if (!m.isMesh || m.userData.skin) return;
        const g = m.geometry.index ? m.geometry : null; if (!g) return;
        const q = m.material, was = q.userData.was, color = lin(was ? was.c : q.color), metal = was ? was.m : q.metalness || 0, rough = was ? was.r : q.roughness ?? .8;
        const name = m.name || (group === this.made.extras ? 'Horns' : 'Fittings');
        const P = Float32Array.from(arr(g, 'position')), N = Float32Array.from(arr(g, 'normal'));
        const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
        for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m.matrixWorld); P[i] = v.x; P[i + 1] = v.y; P[i + 2] = v.z; v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); N[i] = v.x; N[i + 1] = v.y; N[i + 2] = v.z; }
        const cut = m.userData.cut, S = thing(name, color, rough, metal);
        cutSoup(S, { P, N, rest: g.attributes.rest ? arr(g, 'rest') : P, arm: g.attributes.arm ? arr(g, 'arm') : undefined, I: g.index.array }, cut ? keptBy(cut) : [], () => color,
          cut && cut.trim ? { where: trimBy(cut), color: lin(hex(cut.trimC)) } : undefined);
      });
    }
    for (const { name, soup: S, rough, metal } of things.values()) colored(name, S, { rough, metal });
    // ZERO IS THE SOLE (Fable, Dec 24, 6:12 pm): her feet's ground is the lowest thing she wears, not the body's own
    let low = Infinity;
    for (const [S] of out) for (let i = 1; i < S.positions.length; i += 3) if (S.positions[i] < low) low = S.positions[i];
    return out.map(([S, name, look]) => meshOf(S, name, low, look));
  }
  /** her, as one file (nothing of the writer's in it) */
  file(name) { return glb(name, this.meshes()); }
  /** 'painted', 'stone' or 'ink' */
  dress(k = 'painted', stone) {
    const pale = k === 'stone' || k === 'ink', metal = k === 'bronze';
    this.picture = k; STONE.value = pale || metal ? 1 : 0; STONEH.value = k === 'stone' || metal ? 1 : 0; STONEC.value.set(stone || (k === 'ink' ? '#ffffff' : metal ? '#5a4128' : '#c9bda9')); this.r.toneMappingExposure = k === 'stone' ? .74 : k === 'ink' ? 1 : 1;
    this.scene.environmentIntensity = k === 'ink' ? .10 : .34; this.fill.intensity = k === 'ink' ? .12 : .5; this.rim.intensity = k === 'ink' ? .25 : 1.9; this.key.intensity = k === 'ink' ? 2.9 : 2.5; this.skinMat.metalness = metal ? .85 : 0; this.skinMat.userData.r0 ??= this.skinMat.roughness; this.skinMat.roughness = metal ? .42 : k === 'stone' ? .82 : this.skinMat.userData.r0;
    this.group.traverse((m) => { const q = m.material, su = q && q.userData.u && q.userData.u.uStone; if (su && su !== STONE && su !== STONEH) { const l = .3 * q.color.r + .59 * q.color.g + .11 * q.color.b; su.value = pale || metal ? (k === 'ink' && l < .035 ? .62 : 1) : 0; }
      if (!q || !q.isMaterial || q.userData.u || q === this.skinMat || q === this.eyeMat || q.isShaderMaterial) return; if (!q.userData.was) q.userData.was = { c: q.color.clone(), m: q.metalness || 0, r: q.roughness || 0 }; const w = q.userData.was;
      if (k === 'ink') { const l = .3 * w.c.r + .59 * w.c.g + .11 * w.c.b, g = .14 + .86 * Math.pow(l, .42); q.color.setRGB(g, g, g); if ('metalness' in q) { q.metalness = 0; q.roughness = .9; } }
      else if (pale || metal) { q.color.copy(STONEC.value).multiplyScalar(.95); if ('metalness' in q) { q.metalness = metal ? .85 : 0; q.roughness = metal ? .46 : .88; } }
      else { q.color.copy(w.c); if ('metalness' in q) { q.metalness = w.m; q.roughness = w.r; } } });
    return this;
  }
  /** her picture as a pen would set it down: three tones, hatched, and a line where one thing ends and another begins */
  inked() {
    const r = this.r, w = r.domElement.width, h = r.domElement.height; if (!this.rt || this.rt.width !== w || this.rt.height !== h) { if (this.rt) this.rt.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new THREE.DepthTexture(w, h) }); }
    if (!this.pen) { const u = this.penU = { tC: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, ink: { value: new THREE.Color('#1d1a17') }, paper: { value: new THREE.Color('#f3ede1') }, k: { value: 1 }, uT: { value: new THREE.Vector3(.66, .50, .30) } }; const m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D tC,tD; uniform vec2 px,nf; uniform vec3 ink,paper,uT; uniform float k;
      float z(vec2 u){ float d=texture2D(tD,u).x; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
      float L(vec2 u){ vec3 c=texture2D(tC,u).rgb; c=c/(c+.55); return pow(dot(c,vec3(.3,.59,.11)),.72); }
      float line(float v,float w){ float f=abs(fract(v)-.5)*2.; float a=fwidth(v)*1.4; return smoothstep(w+a,w-a,f)*smoothstep(.0,.10,w); }
      void main(){ float d=z(vU); float back=step(nf.y*.9,d); float e=0.; for(int i=0;i<4;i++){ vec2 o=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(1,1):vec2(1,-1))*px*k*1.1; float a=z(vU+o),b=z(vU-o); e=max(e,smoothstep(.010,.030,abs(a+b-2.*d)/d)); float la=L(vU+o),lb=L(vU-o); e=max(e,.85*smoothstep(.07,.17,abs(la-lb))); }
        float l=(L(vU)*2.+L(vU+px*1.5)+L(vU-px*1.5)+L(vU+vec2(px.x,-px.y)*1.5)+L(vU+vec2(-px.x,px.y)*1.5))/6.; vec2 q=gl_FragCoord.xy/k; float t=0.; t=max(t,line((q.x+q.y)/6.,smoothstep(uT.x,uT.x-.26,l)*.55)); t=max(t,line((q.x-q.y)/6.,smoothstep(uT.y,uT.y-.22,l)*.52)); t=max(t,line((q.x*1.6+q.y*.4)/5.2,smoothstep(uT.z,uT.z-.12,l)*.75)); t=max(t,smoothstep(.10,.04,l)); float a=max(t,e)*(1.-back); float al=1.-back; gl_FragColor=vec4(mix(paper,ink,a)*al,al);
        #include <colorspace_fragment>
      }` }); this.pen = new THREE.Scene(); this.pen.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); this.penCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
    const bg = this.scene.background; this.scene.background = null; this.floor.visible = false; r.setClearColor(0xffffff, 1); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.cam); r.setRenderTarget(null); this.scene.background = bg; this.floor.visible = true; const u = this.penU; u.tC.value = this.rt.texture; u.tD.value = this.rt.depthTexture; u.px.value.set(1 / w, 1 / h); u.nf.value.set(this.cam.near, this.cam.far); u.k.value = Math.max(1, h / 900); r.render(this.pen, this.penCam);
  }
  /** where the camera stands: 'whole', 'half' or 'head' */
  look(v = 'whole', o = {}) {
    const { cam, orbit, ground: G } = this, top = Math.max(this.top, this.hatTop || 0), h = top - G, C = this.headC, near = v === 'whole' ? 1 : o.closer || 1;   // Whole is whole: nearer, as Nomad stands them, it cut the head and the feet (Fable, Dec 24)
    // the same person drawn again keeps the side her hand had turned to them
    if (o.keep && this.view) { const d0 = cam.position.clone().sub(orbit.target); o = { ...o, angle: Math.atan2(d0.x, d0.z), high: Math.asin(d0.y / (d0.length() || 1)) }; }
    const asp = this.r.domElement.width / this.r.domElement.height; cam.aspect = asp;
    const tgt = v === 'head' ? new THREE.Vector3(C[0], C[1] - .15, C[2] + .1) : v === 'half' ? new THREE.Vector3(C[0], G + h * .73, 0) : new THREE.Vector3(0, G + h * .5, 0); const need = o.need || (v === 'head' ? 3.5 : v === 'half' ? h * .60 : h * 1.13) / near; if (o.need) tgt.y = G + o.need * .455; else if (near !== 1 && v === 'half') tgt.y = G + h * 1.03 - need / 2; const f = cam.fov * Math.PI / 360; let d = need / 2 / Math.tan(f); const wide = (v === 'whole' ? 8.4 : v === 'half' ? 6.2 : 3.2) / near; d = Math.max(d, wide / 2 / Math.tan(f) / asp);
    // at Head the face stands with its middle at two fifths of the sheet, not under the half (Fable, Dec 24, 3:24 pm)
    if (v === 'head') tgt.y -= .07 * 2 * d * Math.tan(f);
    const a = o.angle ?? .42, e = o.high ?? .05; cam.position.set(tgt.x + Math.sin(a) * Math.cos(e) * d, tgt.y + Math.sin(e) * d, tgt.z + Math.cos(a) * Math.cos(e) * d); orbit.target.copy(tgt); cam.near = Math.max(.5, d - 14); cam.far = d + 30; cam.updateProjectionMatrix(); orbit.update(); this.view = v; this.light(); return this;
  }
  light() { const { key, rim, ground: G, top } = this, h = top - G; const v = this.view, C = this.headC; const cen = v === 'head' ? new THREE.Vector3(C[0], C[1] - .3, C[2]) : new THREE.Vector3(0, G + h * .5, 0); const off = new THREE.Vector3(10, 13, 14); key.position.copy(cen).add(off); key.target.position.copy(cen); const w = v === 'head' ? 3.4 : h * .62; Object.assign(key.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 2, far: 50 }); key.shadow.camera.updateProjectionMatrix(); rim.target.position.copy(cen); key.updateMatrixWorld(); key.target.updateMatrixWorld(); }
  draw() {
    const K = off(this.key), R = off(this.rim); function off(l) { return l.position.clone().sub(l.target.position).normalize(); }
    this.group.traverse((m) => { const u = m.material && m.material.userData && m.material.userData.u; if (u && u.uK) { u.uK.value.copy(K); u.uR.value.copy(R); u.uKc.value.copy(this.key.color).multiplyScalar(this.key.intensity); u.uRc.value.copy(this.rim.color).multiplyScalar(this.rim.intensity); } });
    if (this.picture === 'ink') { this.inked(); this.r.setClearColor(0x000000, 0); } else this.r.render(this.scene, this.cam);
  }
  size(w, h) { this.w = Math.max(1, w); this.h = Math.max(1, h); this.r.setSize(this.w, this.h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  tall() { return this.top - this.ground; }
  /** while her hand is on it, one to one; when nothing moves, twice as fine and the page scales it down (never past six million dots) */
  fine(on) { const base = Math.min(2, window.devicePixelRatio || 1); const k = on ? Math.max(base, Math.min(base * 2, Math.sqrt(6e6 / Math.max(1, this.w * this.h)))) : base; if (Math.abs(this.r.getPixelRatio() - k) > .01) this.r.setPixelRatio(k); }
  /** everything on the graphics card is given back */
  dispose() {
    this.orbit.dispose(); this.scene.traverse((x) => { if (x.geometry) x.geometry.dispose(); const m = x.material; if (m) for (const q of Array.isArray(m) ? m : [m]) q.dispose(); });
    if (this.rt) { this.rt.depthTexture?.dispose(); this.rt.dispose(); } this.scene.environment?.dispose(); this.scene.background?.dispose?.(); this.r.dispose(); this.r.forceContextLoss();
  }
}
