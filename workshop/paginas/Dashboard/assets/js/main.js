/* Planet Timeline Dashboard - Vanilla JS + SVG */

const PLANETS = ["Mercury","Venus","Earth","Mars","Jupiter","Saturn","Uranus","Neptune"];
const PLANET_COLORS = {Mercury:"#9aa0a6",Venus:"#e5c07b",Earth:"#22c55e",Mars:"#ef4444",Jupiter:"#f59e0b",Saturn:"#fbbf24",Uranus:"#10b981",Neptune:"#3b82f6"};

let RAW_EVENTS = [];
let selectedPlanets = new Set(PLANETS);

const elFilters = document.getElementById("planet-filters");
const elTbody = document.getElementById("events-tbody");
const elStatus = document.getElementById("data-source-status");
const elRangeInfo = document.getElementById("range-info");
const elKpiTotal = document.getElementById("kpi-total");
const elKpiPlanets = document.getElementById("kpi-planets");
const elKpiCoverage = document.getElementById("kpi-coverage");
const elKpiPeriod = document.getElementById("kpi-period");
const elTopPlanetsTbody = document.getElementById("top-planets-tbody");

async function loadEvents(){
  const apiUrl = "http://localhost:3000/api/events";
  try{
    const res = await fetch(apiUrl,{cache:"no-store"});
    if(!res.ok) throw new Error("api not ok");
    const data = await res.json();
    elStatus.textContent = "Fonte: Banco de dados (API local)";
    return data;
  }catch{
    const res = await fetch("./sample_data/events.json",{cache:"no-store"});
    const data = await res.json();
    elStatus.textContent = "Fonte: Dados de exemplo (JSON local)";
    return data;
  }
}

function buildFilters(planets){
  elFilters.innerHTML = "";
  planets.forEach((p)=>{
    const id = `filter-${p}`;
    const wrapper = document.createElement("label");
    wrapper.innerHTML = `<input id="${id}" type="checkbox" checked /> <span style="color:${PLANET_COLORS[p]||'#cbd5e1'};font-weight:600">${p}</span>`;
    wrapper.querySelector("input").addEventListener("change",(e)=>{
      if(e.target.checked) selectedPlanets.add(p); else selectedPlanets.delete(p);
      render();
    });
    elFilters.appendChild(wrapper);
  });
}

function getVisibleEvents(){return RAW_EVENTS.filter(e=>selectedPlanets.has(e.planet));}

function computeRangeInfo(events){
  if(!events.length) return "Sem eventos";
  const dates = events.map(e=>new Date(e.date).getTime());
  const min = new Date(Math.min(...dates));
  const max = new Date(Math.max(...dates));
  const fmt = d=>d.toLocaleDateString("pt-BR");
  return `${fmt(min)} — ${fmt(max)}`;
}

// ------------ SVG helpers
function svg(tag, attrs, children=""){const a=Object.entries(attrs||{}).map(([k,v])=>`${k}="${v}"`).join(" ");return `<${tag} ${a}>${children}</${tag}>`;}
function svgSelf(tag, attrs){const a=Object.entries(attrs||{}).map(([k,v])=>`${k}="${v}"`).join(" ");return `<${tag} ${a}/>`;}
function clamp(n,min,max){return Math.max(min,Math.min(max,n));}

// ------------ Gauge (semicírculo)
function renderGauge(pct){
  const box = {w:110,h:110};
  const r = 48, cx = 55, cy = 55; // centro
  const start = Math.PI, end = 0; // 180º a 0º
  const ang = start + (end-start)*(pct/100);
  const sx = cx + r*Math.cos(start), sy = cy + r*Math.sin(start);
  const ex = cx + r*Math.cos(ang), ey = cy + r*Math.sin(ang);
  const big = 0; const sweep = 1;
  const track = svgSelf('path',{d:`M ${cx-r},${cy} A ${r},${r} 0 0 1 ${cx+r},${cy}`, stroke:'#1f2a40', 'stroke-width':10, fill:'none'});
  const arc = svgSelf('path',{d:`M ${sx},${sy} A ${r},${r} 0 ${pct>50?1:0} ${sweep} ${ex},${ey}`, stroke:'#22c55e','stroke-width':10,fill:'none'});
  const needle = svgSelf('line',{x1:cx,y1:cy,x2:ex,y2:ey,stroke:'#cbd5e1','stroke-width':2});
  const svgEl = `<svg class="svg-full" viewBox="0 0 ${box.w} ${box.h}" preserveAspectRatio="xMidYMid meet">${track}${arc}${needle}</svg>`;
  document.getElementById('coverageGauge').innerHTML = svgEl;
}

// ------------ Line chart (Eventos por ano)
function renderLineChart(events){
  const container = document.getElementById('eventsLineChart');
  if(!events.length){container.innerHTML='';return;}
  const countByYear = new Map();
  for(const e of events){const y=new Date(e.date).getFullYear();countByYear.set(y,(countByYear.get(y)||0)+1);}
  const years = Array.from(countByYear.keys()).sort((a,b)=>a-b);
  const values = years.map(y=>countByYear.get(y));
  const maxY = Math.max(...values,1);

  const W=720,H=260, m={l:40,r:10,t:10,b:30};
  const chartW=W-m.l-m.r, chartH=H-m.t-m.b;
  const x=(i)=> m.l + (i/(years.length-1||1))*chartW;
  const y=(v)=> m.t + chartH - (v/maxY)*chartH;

  let path='';
  years.forEach((_,i)=>{const px=x(i), py=y(values[i]); path += (i? ' L ':'M ')+px+','+py;});
  const area = `M ${x(0)},${y(0)} ` + years.map((_,i)=>`L ${x(i)},${y(values[i])}`).join(' ') + ` L ${x(years.length-1)},${y(0)} Z`;

  // Axes and ticks
  const xTicks = years.filter((_,i)=> i===0 || i===years.length-1 || i%Math.ceil(years.length/6)===0);
  const grid = years.map((_,i)=> svgSelf('line',{class:'gridline', x1:x(i),y1:m.t,x2:x(i),y2:m.t+chartH})).join('');

  const svgContent = `
    ${svgSelf('rect',{x:0,y:0,width:W,height:H,fill:'transparent'})}
    ${grid}
    ${svgSelf('path',{d:area,fill:'rgba(59,130,246,0.18)'})}
    ${svgSelf('path',{d:path,stroke:'#3b82f6','stroke-width':2,fill:'none'})}
    ${svgSelf('line',{x1:m.l,y1:m.t+chartH,x2:m.l+chartW,y2:m.t+chartH,class:'axis'})}
    ${svgSelf('line',{x1:m.l,y1:m.t,x2:m.l,y2:m.t+chartH,class:'axis'})}
    ${xTicks.map((yr,i)=> svg('g',{},
      svgSelf('line',{x1:x(years.indexOf(yr)),y1:m.t+chartH,x2:x(years.indexOf(yr)),y2:m.t+chartH+4,stroke:'#334155'})+
      svg('text',{x:x(years.indexOf(yr)),y:m.t+chartH+16,'text-anchor':'middle',class:'axis'},yr)
    )).join('')}
  `;
  container.innerHTML = `<svg class="svg-full" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${svgContent}</svg>`;
}

// ------------ Timeline (scatter por planeta)
function renderTimeline(events){
  const container = document.getElementById('timelineChart');
  if(!events.length){container.innerHTML='';return;}
  const planets = PLANETS.filter(p=>events.some(e=>e.planet===p));
  const times = events.map(e=>new Date(e.date).getTime());
  const minT = Math.min(...times), maxT = Math.max(...times);

  const W=1000,H=60 + planets.length*30, m={l:90,r:20,t:10,b:30};
  const chartW=W-m.l-m.r, chartH=H-m.t-m.b;
  const tToX=(t)=> m.l + ((t-minT)/(maxT-minT||1))*chartW;
  const pToY=(p)=> m.t + (planets.indexOf(p)+0.5)*(chartH/planets.length);

  // Build ticks yearly
  const minYear = new Date(minT).getFullYear();
  const maxYear = new Date(maxT).getFullYear();
  const step = Math.max(1, Math.ceil((maxYear-minYear)/8));
  const ticks=[]; for(let y=minYear; y<=maxYear; y+=step){ticks.push(y);} 

  const grid = ticks.map(yr=>{
    const x = tToX(new Date(`${yr}-01-01`).getTime());
    return svgSelf('line',{class:'gridline',x1:x,y1:m.t,x2:x,y2:m.t+chartH});
  }).join('');

  const dots = events.map(e=>{
    const cx = tToX(new Date(e.date).getTime());
    const cy = pToY(e.planet);
    const color = PLANET_COLORS[e.planet]||'#94a3b8';
    const title = `${e.planet} — ${new Date(e.date).toLocaleDateString('pt-BR')}: ${e.title}`;
    return `<g>${svgSelf('circle',{class:'dot',cx,cy,r:5,fill:color})}${svg('title',{},title)}</g>`;
  }).join('');

  const yLabels = planets.map((p)=> svg('text',{x:m.l-10,y:pToY(p)+4,'text-anchor':'end',class:'axis'},p)).join('');
  const xTicks = ticks.map((yr)=>{
    const x = tToX(new Date(`${yr}-01-01`).getTime());
    return svg('g',{}, svg('text',{x, y:m.t+chartH+18,'text-anchor':'middle',class:'axis'},yr));
  }).join('');

  const svgContent = `
    ${grid}
    ${svgSelf('line',{x1:m.l,y1:m.t+chartH,x2:m.l+chartW,y2:m.t+chartH,class:'axis'})}
    ${svgSelf('line',{x1:m.l,y1:m.t,x2:m.l,y2:m.t+chartH,class:'axis'})}
    ${yLabels}
    ${xTicks}
    ${dots}
  `;
  container.innerHTML = `<svg class="svg-full" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${svgContent}</svg>`;
}

function buildTopPlanets(events){
  if(!elTopPlanetsTbody) return; elTopPlanetsTbody.innerHTML='';
  const counts = new Map(); for(const e of events) counts.set(e.planet,(counts.get(e.planet)||0)+1);
  const rows = Array.from(counts.entries()).sort((a,b)=>b[1]-a[1]);
  for(const [planet,count] of rows){
    const tr=document.createElement('tr');
    tr.innerHTML = `<td style="color:${PLANET_COLORS[planet]||'#cbd5e1'};font-weight:600">${planet}</td><td style="text-align:right">${count}</td>`;
    elTopPlanetsTbody.appendChild(tr);
  }
}

function buildTable(events){
  elTbody.innerHTML='';
  const sorted=[...events].sort((a,b)=> new Date(a.date)-new Date(b.date));
  for(const e of sorted){
    const tr=document.createElement('tr');
    tr.innerHTML = `<td>${new Date(e.date).toLocaleDateString('pt-BR')}</td><td style="color:${PLANET_COLORS[e.planet]||'#cbd5e1'};font-weight:600">${e.planet}</td><td>${e.title}</td><td style="color:#94a3b8">${e.description||''}</td>`;
    elTbody.appendChild(tr);
  }
}

function updateKpis(events){
  const total=events.length; const planetsSet=new Set(events.map(e=>e.planet));
  const coverage=Math.round((planetsSet.size/PLANETS.length)*100)||0;
  if(elKpiTotal) elKpiTotal.textContent=String(total);
  if(elKpiPlanets) elKpiPlanets.textContent=String(planetsSet.size);
  if(elKpiCoverage) elKpiCoverage.textContent=coverage+"%";
  if(elKpiPeriod) elKpiPeriod.textContent=computeRangeInfo(events);
  renderGauge(coverage);
}

function render(){
  const visible = getVisibleEvents();
  if(elRangeInfo) elRangeInfo.textContent = computeRangeInfo(visible);
  updateKpis(visible);
  renderLineChart(visible);
  renderTimeline(visible);
  buildTopPlanets(visible);
  buildTable(visible);
}

(async function init(){
  RAW_EVENTS = await loadEvents();
  RAW_EVENTS = RAW_EVENTS.map((e,i)=>({id:e.id??i+1, planet:e.planet, date:e.date, title:e.title||'Evento', description:e.description||''}));
  buildFilters(PLANETS);
  render();
})();
