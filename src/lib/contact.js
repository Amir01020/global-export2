import { Vector3, MathUtils } from 'three';

export function particle(kind, random) {
  return {
    kind, seed: random(), angle: random()*Math.PI*2, offset: random()-.5,
    position: new Vector3(), velocity: new Vector3(), target: new Vector3(),
    previous: new Vector3(), radius: 0, massInv: 1,
  };
}

// A damped spring pulls each body along its scroll path. At contact we
// separate the spheres by inverse mass and reflect the closing velocity.
export function contactSolver(items, planar = false) {
  const direction = new Vector3(), error = new Vector3();
  let initial = true;
  return (dt, reset = false, depth = planar ? 0 : 1) => {
    let distance = 0;
    for (const p of items) distance = Math.max(distance, p.previous.distanceTo(p.target));
    const jump = initial || reset || distance > 6;
    initial = false;
    const steps = jump ? 1 : Math.max(1, Math.ceil(dt*120), Math.ceil(distance/.085));
    const step = MathUtils.clamp(dt, 1/240, .066) / steps;
    for (let s=1; s<=steps; s++) {
      for (const p of items) {
        if (jump || !p.radius || !p.massInv) {
          p.position.copy(p.target);
          p.velocity.setScalar(0);
          continue;
        }
        error.lerpVectors(p.previous, p.target, s/steps).sub(p.position);
        p.velocity.addScaledVector(error, 580*step).multiplyScalar(Math.exp(-32*step));
        p.position.addScaledVector(p.velocity, step);
      }
      for (let pass=0; pass<12; pass++) {
        let worst = 0;
        for (let i=0; i<items.length; i++) {
          const a = items[i];
          if (!a.radius) continue;
          for (let j=i+1; j<items.length; j++) {
            const b = items[j];
            const weights = a.massInv + b.massInv;
            if (!weights || !b.radius) continue;
            const limit = (a.radius+b.radius)*1.01;
            direction.subVectors(b.position, a.position);
            // As the stream comes into focus we constrain screen-space
            // silhouettes as well as the actual three-dimensional volumes.
            direction.z *= depth;
            const squared = direction.lengthSq();
            if (squared >= limit*limit) continue;
            const length = Math.sqrt(squared);
            if (length) direction.multiplyScalar(1/length);
            else direction.set(1,0,0);
            const gap = limit-length;
            worst = Math.max(worst,gap);
            a.position.addScaledVector(direction, -gap*a.massInv/weights);
            b.position.addScaledVector(direction, gap*b.massInv/weights);
            const speed = direction.dot(a.velocity) - direction.dot(b.velocity);
            if (speed <= 0) continue;
            const impulse = (speed > .15 ? 1.54 : 1)*speed / weights;
            a.velocity.addScaledVector(direction,-impulse*a.massInv);
            b.velocity.addScaledVector(direction,impulse*b.massInv);
          }
        }
        if (worst < .0004) break;
      }
    }
    for (const p of items) p.previous.copy(p.target);
  };
}
