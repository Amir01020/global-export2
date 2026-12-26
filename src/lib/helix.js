import {
  WebGLRenderer, Scene, OrthographicCamera, InstancedMesh, DirectionalLight, HemisphereLight,
  Fog, Object3D, SphereGeometry, CylinderGeometry, MeshStandardMaterial, Vector3, MathUtils,
} from 'three';
import { makeFruit } from './fruit';
import { contactSolver, particle } from './contact';

const { sin, cos, min, max, round } = Math;
const { lerp, smoothstep } = MathUtils;
const kinds = ['half','walnut','date','apricot','prune','raisin','bean','half','walnut','prune','raisin','date'];
const sizes = { half: 1.04, apricot: 1.04, walnut: 1.03, prune: .88, raisin: .68, date: 1, bean: .91 };
const up = new Vector3(0,1,0);
const rows = 21;

export async function createHelix(canvas, macro) {
  let seed = macro ? 67 : 112;
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296;
  const scene = new Scene();
  const camera = new OrthographicCamera(-3,3,3,-3,.1,25);
  camera.position.z = 10;
  const fill = new HemisphereLight(0xfff9f2,0xffe2cb,1.56);
  const key = new DirectionalLight(0xfff5e4,2.16);
  key.position.set(-3,5,4);
  const rim = new DirectionalLight(0xfff3dc,2.75);
  rim.position.set(4,3,-3);
  scene.fog = new Fog(0xe7ede5,10.75,14.7);
  scene.add(fill,key,rim);

  const bodies = Array.from({length:macro ? 14 : rows*2+12}, (_,i) => {
    const kind = macro && i<3 ? ['apricot','walnut','bean'][i] : kinds[i%kinds.length];
    return particle(kind,random);
  });
  const simulate = contactSolver(bodies,macro);
  const meshes = await makeFruit(scene,bodies,macro);
  const renderer = new WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
  const obj = new Object3D(), delta = new Vector3();
  const crystal = new MeshStandardMaterial({color:0x82a18b, roughness:.28, metalness:.12, transparent:true, opacity:.72});
  function instances(geometry, count) {
    const mesh = new InstancedMesh(geometry,crystal,count);
    mesh.frustumCulled = false;
    meshes.push(mesh);
    scene.add(mesh);
    return mesh;
  }
  const links = !macro && instances(new CylinderGeometry(1,1,1,10),rows*3);
  const pearls = !macro && instances(new SphereGeometry(1,12,10),rows*5);
  let width, height, aspect, mobile, reset = true, last = 0;
  function resize() {
    width = max(1,canvas.clientWidth);
    height = max(1,canvas.clientHeight);
    mobile = width < 800;
    aspect = width/height;
    const dpr = min(devicePixelRatio, 2, Math.sqrt(2400000/(width*height)));
    renderer.setSize(round(width*dpr), round(height*dpr), false);
    camera.left = -3*aspect;
    camera.right = 3*aspect;
    camera.updateProjectionMatrix();
    reset = true;
  }
  resize();

  function write(mesh, index) {
    obj.updateMatrix();
    mesh.setMatrixAt(index,obj.matrix);
  }
  function join(a,b,r) {
    delta.subVectors(b,a);
    obj.position.lerpVectors(a,b,.5);
    obj.scale.set(r,delta.length(),r);
    obj.quaternion.setFromUnitVectors(up,delta.normalize());
    write(links, links.count++);
  }

  function strand(opacity, scale) {
    links.visible = pearls.visible = opacity > .005;
    if (!links.visible) return;
    crystal.opacity = .68*opacity;
    links.count = pearls.count = 0;
    for (let i=0;i<rows;i++) {
      const a = bodies[2*i].position, b = bodies[2*i+1].position;
      join(a,b,.009*scale);
      if (i) {
        join(a,bodies[2*i-2].position,.022*scale);
        join(b,bodies[2*i-1].position,.022*scale);
      }
      for (let j=1;j<=5;j++) {
        obj.position.lerpVectors(a,b,j/6);
        obj.scale.setScalar((j === 3 ? .027 : .039)*scale);
        write(pearls,pearls.count++);
      }
    }
  }

  function pose(p,time,spin) {
    const angle = p.angle + time*.47;
    const rock = sin(angle)*.3 + spin;
    let yaw = .44*cos(angle*.82);
    let tilt = p.offset * 2.6 + .23*sin(angle) + spin*.85;
    if (p.kind==='walnut' || p.kind==='apricot') yaw = -1.57 + .30*sin(angle);
    if (p.kind==='bean') { tilt += 1.3; yaw += 1.42; }
    obj.rotation.set(rock, yaw, tilt,'ZXY');
    obj.position.copy(p.position);
    obj.scale.setScalar(p.radius*p.unit);
    write(p.mesh,p.slot);
  }

  function drawMacro(t, dt, progress, mx, my) {
    // The large scans have independent orbits. A planar contact constraint
    // protects their silhouettes even when viewed on a narrow screen.
    const scale = mobile ? min(1,aspect/.7) : min(1,aspect/2.3);
    const cx = mobile ? 0 : aspect*1.32;
    const cy = mobile ? -1.02 : 0;
    const orbit = (progress-.5)*.36;
    for (let i=0;i<bodies.length;i++) {
      const p = bodies[i];
      const a = p.angle + t*.57;
      if (i < 3) {
        const x = [-1.50,.34,1.79][i] + .31*sin(a+orbit) + mx*.4;
        const y = [.34,-.55,.62][i] + .25*cos(a) + my*.32;
        p.radius = [1.04,1.11,.78][i]*scale;
        p.massInv = .14;
        p.target.set(cx+x*scale,cy+y*scale,.1);
      } else {
        p.radius = (.12+.22*p.seed)*scale;
        const x = sin(i*4.2)*aspect*2.55 + .59*cos(a) + mx*.61;
        const y = p.offset*5 + .45*sin(a) + orbit*4;
        p.target.set(x,y,i%3===0 ? -2.75 : -.6);
      }
    }
    simulate(dt,reset);
    for (const p of bodies) pose(p,t,orbit);
  }

  function drawHelix(t,dt,progress,mx,my,pour) {
    const { flow, center, rimY, diameter } = pour;
    const widthScale = min(1.13,aspect*(mobile?1.49:.61));
    const radius = 1.47*widthScale;
    const pitch = .465*min(widthScale,1.08);
    const phase = t*.32+progress*4.52+mx*.64;
    const roll = -.42 + progress*.83 + mx*.16;
    const sx = (mobile ? .23 : 1.42)*aspect + mx*.18;
    const sy = (mobile?-1.14:0) + .25*sin(t*.24) + my*.25;
    const release = smoothstep(flow,0,.33);
    const gather = smoothstep(flow,.15,.81);
    for (let i=0; i<bodies.length; i++) {
      const p = bodies[i], loose = i >= rows*2;
      const row = Math.floor(i/2);
      const y = (row-10)*pitch;
      const angle = row*.319 + phase + (i%2)*Math.PI;
      const x = cos(angle)*radius;
      const z = sin(angle)*radius;
      const wobble = p.angle+t*.56;
      if (!loose) {
        p.target.set(sx+x*cos(roll)-y*sin(roll),sy+y*cos(roll)+x*sin(roll),z);
      } else {
        p.target.set(aspect*(p.seed*5.9-2.3)+.35*sin(wobble),p.offset*6.7+.3*cos(wobble),-1.6-(i%3)*.83);
      }
      p.massInv = loose || release > 0 ? 1 : 0;
      const base = (loose ? .13+.16*p.seed : .255+.02*p.seed)*widthScale*sizes[p.kind];
      const order = loose ? p.seed : row/(rows-1);
      // Gravity launches the lower pairs first. The stream narrows in world
      // space as it reaches the measured opening of the live product bowl.
      const end = .566 + order*.355 + p.seed*.056;
      const fall = MathUtils.clamp((flow-end+.41)/.41,0,1.12);
      const funnel = max(gather, smoothstep(fall,0,.93));
      const aim = center + p.offset*diameter*.62;
      p.target.x = lerp(p.target.x+release*.64*sin(wobble),aim,funnel);
      p.target.z = lerp(p.target.z + release*cos(wobble),p.offset*1.5,funnel);
      const top = lerp(p.target.y+release*.36*cos(wobble), .55+order*4.28+sin(wobble)*.24, smoothstep(flow,.055,.53));
      const mound = smoothstep(flow,.59,.985) * diameter*.27 * (1-1.6*p.offset*p.offset);
      p.target.y = lerp(top,rimY + mound - .1,fall*fall);
      const size = lerp(base,min(base,diameter*.055),smoothstep(flow,.16,.55));
      p.radius = size*(1-smoothstep(fall,.953,1.055));
      p.spin = release*p.offset*1.45 + fall*fall*2.2;
    }
    simulate(dt,reset,1-smoothstep(flow,.1,.455));
    strand(1-smoothstep(flow,0,.21),widthScale);
    for (const p of bodies) pose(p,t,p.spin);
  }

  function draw(time,progress,mx,my,pour) {
    const dt = time-last;
    last = time;
    if (macro) drawMacro(time,dt,progress,mx,my);
    else drawHelix(time,dt,progress,mx,my,pour);
    reset = false;
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene,camera);
  }
  return { draw, resize, dispose() {
    const textures = new Set();
    for (const m of meshes) {
      for (const value of Object.values(m.material)) if (value?.isTexture) textures.add(value);
      m.material.dispose();
      m.geometry.dispose();
      m.dispose();
    }
    textures.forEach(map=>map.dispose());
    renderer.dispose();
  }};
}
