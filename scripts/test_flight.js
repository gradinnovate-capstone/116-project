// Run with node scripts/test_flight.js
const assert = require('node:assert/strict');
const {simulate, modes, R, bounce, acceleration} = require('../docs/physics.js');
const params={speed:6.5,angle:10,height:.3,spin:35,e:.85,mu:.2,drag:true,magnus:true,rebound:true};
function run(mode,change={},step) {return simulate({...params,...change},mode,step);}
function near(a,b,tol=1e-7) { assert(Math.abs(a-b)<tol, a+' != '+b); }
const flat=run('flat'),top=run('top'),back=run('back'),left=run('left'),right=run('right');
assert(top.first.x<flat.first.x && flat.first.x<back.first.x);
assert(left.first.y>0);
near(left.first.y,-right.first.y);
near(left.second.y,-right.second.y);
near(left.first.x,right.first.x);
near(flat.first.y,0);
assert(flat.first.x<run('flat',{drag:false}).first.x);
const a=params.angle*Math.PI/180, vz=params.speed*Math.sin(a);
const t=(vz+Math.sqrt(vz*vz+2*9.81*(params.height-R)))/9.81;
near(run('flat',{drag:false}).first.x,params.speed*Math.cos(a)*t,0.0001);
for(const m of Object.keys(modes)){
  near(run(m,{magnus:false}).first.x,flat.first.x);
  near(run(m,{spin:0}).first.x,flat.first.x);
  near(run(m,{},.001).first.x,run(m).first.x,.0001);
  assert.equal(run(m,{rebound:false}).second,null);
}
assert(run('flat',{speed:6,angle:0}).netHit);
assert(!run('flat',{speed:10,angle:25}).first.inside);
assert(run('flat',{speed:2,angle:0}).first.x<1.37);
near(flat.impact.after[2],-params.e*flat.impact.before[2]);
assert(run('top',{magnus:false}).impact.after[0]>run('back',{magnus:false}).impact.after[0]);
assert(bounce([3,0,-2],[0,200,0],.8,.25).v[0]>3);
near(bounce([3,1,-2],[0,200,0],.8,0).v[0],3);
const b=bounce([1,1,-2],[0,0,0],.85,.5);
near(b.v[0]-R*b.w[1],0);near(b.v[1]+R*b.w[0],0);
const lift=acceleration([5,0,0],[0,0,120],params);
assert(lift[0]<0 && lift[1]>0);
for(const m of Object.keys(modes))for(const speed of [2,6,10])for(const angle of [-5,10,25])
for(const height of [.1,.6])for(const spin of [0,100]){
  const r=run(m,{speed,angle,height,spin});
  assert(r.first || r.netHit);
  assert(r.path.every(p=>p.every(Number.isFinite) && p[2]>=R-1e-9));
}
console.log('Flight, collision, symmetry, convergence and 180 parameter cases passed.');
