'use strict';
const {simulate,modes,half,length:tableLength,R}=FlightPhysics;
const el=id=>document.getElementById(id);
const form=el('flight');
const units={speed:' m/s',angle:'°',height:' m',spin:' 轉/秒',e:'',mu:''};
const fmt=n=>n==null?'—':n.toFixed(2);
const lateral=y=>Math.abs(y)<0.0005?'中線':(y>0?'左 ':'右 ')+Math.abs(y*100).toFixed(1)+' cm';
let saved=null;
function verdict(r) {
  const a=r.first;
  if(!a) return r.netHit?'觸網':'未落桌';
  if(!a.inside) return '出界';
  if(a.x<tableLength/2) return '發球端';
  return a.x>=2 && a.x<=2.4 && Math.abs(a.y)<=.15?'目標區內':'目標區外';
}
function plot(lines,top) {
  const all=lines.flatMap(l=>l.r.path);
  const maxX=Math.max(2.95,...all.map(p=>p[0]+.06));
  const maxY=Math.max(top?1:.65,...all.map(p=>Math.abs(p[top?1:2])+.07));
  const X=x=>32+x*616/maxX;
  const Y=y=>top?125-y*105/maxY:211-y*184/maxY;
  const rect=(x,y,w,h,fill)=>`<rect x="${X(x)}" y="${Y(y)}" width="${X(w)-32}" height="${Y(0)-Y(h)}" fill="${fill}"/>`;
  const segment=(a,b,c,d,color,dash='')=>`<path d="M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}"/>`;
  let svg=top?rect(0,half,tableLength,2*half,'#e7f2f9')+segment(0,0,tableLength,0,'#97aec2','5 5'):
    segment(0,0,tableLength,0,'#243e56')+segment(0,.1525,tableLength,.1525,'#b5c9d6','4 6');
  svg+=rect(2,top?.15:.035,.4,top?.30:.035,'#99d9c5');
  svg+=segment(1.37,top?-half:0,1.37,top?half:.1525,'#132e48');
  svg+='<g font-size="17" fill="#425972">';
  for(const x of [0,1.37,2.74])svg+=`<text x="${X(x)}" y="245" text-anchor="middle">${x===1.37?'球網':x+' m'}</text>`;
  svg+=top?'<text x="7" y="44">左</text><text x="7" y="210">右</text>':`<text x="8" y="18">高度 ${fmt(maxY)} m</text>`;
  svg+='</g>';
  for (const {r,color,dash,active} of lines) {
    const points=r.path.map(p=>X(p[0]).toFixed(2)+','+Y(p[top?1:2]).toFixed(2));
    svg+=`<polyline fill="none" stroke="${color}" stroke-width="${active?4:2.6}" stroke-dasharray="${dash}" points="${points.join(' ')}"/>`;
    for(const a of [r.first,r.second]) if(a?.inside)
      svg+=`<circle cx="${X(a.x)}" cy="${Y(top?a.y:R)}" r="${active?6:4}" fill="${color}" stroke="white" stroke-width="1.5"/>`;
    if(r.netHit){
      const last=r.path.at(-1);
      svg+=`<text x="${X(last[0])}" y="${Y(last[top?1:2])+6}" font-size="23" text-anchor="middle" fill="${color}">×</text>`;
    }
  }
  el(top?'overhead':'side').innerHTML=svg;
}
function draw(){
  const opt={};
  for(const [key,unit] of Object.entries(units)){
    opt[key]=Number(el(key).value);
    el(key+'Value').value=opt[key]+unit;
  }
  for(const key of ['drag','magnus','rebound'])opt[key]=el(key).checked;
  el('e').disabled=el('mu').disabled=!opt.rebound;
  const mode=form.elements.rotation.value;
  const rows=Object.keys(modes).map((key,i)=>({
    key,r:simulate(opt,key),color:modes[key][1],active:key===mode,dash:['','10 4','3 4','12 3 3 3','6 4'][i]
  }));
  const current=rows.find(row=>row.active);
  const others=el('overlay').checked?rows.filter(row=>!row.active):[];
  const plots=[...others];
  if(saved)plots.push(saved);
  plots.push({...current,dash:''});
  plot(plots,false);plot(plots,true);
  const {first,second,impact,netHit}=current.r;
  const detail=first?.inside?`第一次落桌距離發球端 ${first.x.toFixed(3)} 公尺，${lateral(first.y)}。`:'';
  const next=!impact?'':netHit?'反彈後觸網。':second?.inside?
    `第二次落桌距離發球端 ${fmt(second.x)} 公尺，${lateral(second.y)}。`:'反彈後飛出桌面。';
  el('outcome').textContent=modes[mode][0]+' · '+verdict(current.r)+'。'+detail+next;
  el('impact').textContent=impact?
   `反彈前後的前進速度為 ${fmt(impact.before[0])} → ${fmt(impact.after[0])} m/s，垂直速度為 ${fmt(impact.before[2])} → ${fmt(impact.after[2])} m/s。`:
   opt.rebound?'球未接觸桌面，因此沒有反彈。':'已關閉桌面反彈。';
  el('results').innerHTML=rows.map(({key,r,color,active})=>{
    const a=r.first?.inside?r.first:null;
    return `<tr class="${active?'selected':''}"><th scope="row" style="color:${color}">${modes[key][0]}</th><td>${verdict(r)}</td><td>${a?fmt(a.x):'—'}</td><td>${a?lateral(a.y):'—'}</td><td>${r.clearance==null?'—':(100*r.clearance).toFixed(1)}</td><td>${r.impact?fmt(r.impact.after[0]):'—'}</td></tr>`;
  }).join('');
  el('comparison').textContent=saved?saved.label:'';
  return {r:current.r,active:false,color:'#697885',dash:'4 5',label:
    `灰色虛線｜${modes[mode][0]}，${opt.speed} m/s、${opt.angle}°、高度 ${opt.height} m、${mode==='flat'?0:opt.spin} 轉/秒。阻力${opt.drag?'開':'關'}，馬格努斯力${opt.magnus?'開':'關'}，反彈${opt.rebound?'開（e='+opt.e+'，μ='+opt.mu+'）':'關'}。`+detail+verdict(current.r)+'。'};
}
form.addEventListener('input',draw);
el('keep').addEventListener('click',()=>{saved=draw();draw();});
form.addEventListener('reset',()=>{saved=null;requestAnimationFrame(draw);});
draw();
