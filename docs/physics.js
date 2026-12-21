'use strict';
// Right-handed coordinates: x forward, y to the launcher's left, z up.
// SI units throughout. The UI converts y to distance from the left sideline.
const FlightPhysics = (() => {
  const R = 0.02, length = 2.74, half = 1.525 / 2, net = length / 2;
  const k = 1.2 * Math.PI * R * R / (2 * 0.0027);
  const modes = {
    flat: ['無旋轉', '#34445e', 0, 0],
    top: ['上旋', '#0066cc', 1, 0],
    back: ['下旋', '#c44b0e', -1, 0],
    left: ['左側旋', '#007563', 0, 1],
    right: ['右側旋', '#873cb2', 0, -1]
  };
  function acceleration(v, w, opts) {
    const [x,y,z] = v, [a,b,c] = w;
    const speed = Math.hypot(...v);
    const drag = opts.drag ? k * 0.5 * speed : 0;
    // Linear lift coefficient in spin ratio, capped at 0.35.
    const cross = [b*z-c*y, c*x-a*z, a*y-b*x];
    const lift = opts.magnus ? k * Math.min(0.45*R, 0.35*speed*speed/(Math.hypot(...cross)||1)) : 0;
    return cross.map((component,i) => lift*component - drag*v[i] - (i===2 ? 9.81 : 0));
  }
  function bounce(v,w,e,mu) {
    // Velocity of bottom point relative to the table. I = (2/3) m R².
    const sx = v[0]-R*w[1], sy = v[1]+R*w[0];
    const slip = Math.hypot(sx,sy);
    const factor = slip ? Math.min(0.4, mu*(1+e)*Math.abs(v[2])/slip) : 0;
    const dx = -factor*sx, dy = -factor*sy;
    return {v:[v[0]+dx, v[1]+dy, -e*v[2]], w:[w[0]+1.5*dy/R, w[1]-1.5*dx/R, w[2]]};
  }
  function simulate(opts,mode,dt=0.002) {
    const angle = opts.angle*Math.PI/180, rate = opts.spin*2*Math.PI;
    let v = [opts.speed*Math.cos(angle),0,opts.speed*Math.sin(angle)];
    let w = [0,rate*modes[mode][2],rate*modes[mode][3]];
    let p = [0,0,opts.height], time=0;
    const path=[p];
    const result={path,first:null,second:null,clearance:null,impact:null};
    for (let i=0;time<4;i++) {
      // Midpoint integration. Interpolate events within each step.
      const a = acceleration(v,w,opts);
      const halfV = v.map((x,j)=>x+dt*a[j]/2);
      const midA = acceleration(halfV,w,opts);
      const q = p.map((x,j)=>x+dt*halfV[j]);
      const touch = q[2]<=R && q[2]<p[2] ? (R-p[2])/(q[2]-p[2]) : Infinity;
      const crossing = p[0]<net && q[0]>=net ? (net-p[0])/(q[0]-p[0]) : Infinity;
      const at = f => p.map((x,j)=>x+(q[j]-x)*f);
      if (crossing<=1 && crossing<=touch) {
        const point=at(crossing);
        if (Math.abs(point[1])<=half+0.1525) {
          result.clearance=point[2]-R-0.1525;
          if (result.clearance<=0) {
            path.push(point);
            result.netHit=true;
            break;
          }
        }
      }
      const f=Math.min(1,touch);
      time+=dt*f;
      v=v.map((x,j)=>x+dt*f*midA[j]);
      p=at(f);
      if (touch<=1) {
        p[2]=R;
        path.push(p);
        const [x,y]=p;
        const inside=x>=0 && x<=length && Math.abs(y)<=half;
        const event={x,y,time,inside};
        if (result.first) {result.second=event;break;}
        result.first=event;
        if (!inside || !opts.rebound) break;
        const after=bounce(v,w,opts.e,opts.mu);
        result.impact={before:v,after:after.v,spinBefore:w,spinAfter:after.w};
        v=after.v;
        w=after.w;
      } else if (i%3===0) path.push(p);
    }
    return result;
  }
  return {simulate,acceleration,bounce,modes,R,half,length};
})();
if (typeof module !== 'undefined') module.exports=FlightPhysics;
