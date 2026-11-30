(() => {
  const mount = document.getElementById('studyMap');
  if (!mount) return;
  const areas = [
    {name:'Hunting Park', point:[40.016,-75.150], income:34910, canopy:'5–6%', shade:5.5,heat:'All sampled sites had higher modeled air temperatures than the Kingsessing reference site.'},
    {name:'Haddington', point:[39.969,-75.238], income:36939, canopy:'7–12%', shade:9.5,heat:'Most sampled sites showed no statistically clear air-temperature difference from the Kingsessing reference site.'},
    {name:'Kingsessing', point:[39.936,-75.222], income:48674, canopy:'13–17%', shade:15,heat:'This neighborhood included the reference site for the air-temperature model; most other Kingsessing sites were similar.'},
    {name:'Grays Ferry / Point Breeze', point:[39.934,-75.184], income:69779, canopy:'5–6%', shade:5.5,heat:'All sampled sites were warmer than the Kingsessing reference site. At site 48, the modeled difference was 3.9 °C.'}
  ];
  const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  mount.innerHTML = '<div class="sm-title"><h3>Shade and income on four Philadelphia walking routes</h3><p>Citizen scientists measured summer heat at street level. Select a study area to see how August 2023 observations compare with income and tree cover.</p></div><div class="sm-layout"><figure><svg class="sm-map" viewBox="0 0 600 420" role="group" aria-label="Study areas in western, northern and southern Philadelphia"></svg><figcaption>Approximate neighborhood locations · Small dots mark directory locations · Rust = 5–6% canopy, ochre = 7–12%, green = 13–17%</figcaption></figure><div class="sm-details"><label for="study-select">Study area</label><select id="study-select"></select><div class="sm-facts" aria-live="polite"></div></div></div><p class="sourcenote">Neighborhood estimates are reproduced from the study’s ACS and Philadelphia tree-canopy comparison. Canopy is the share of land covered by trees. It helps describe shade access and cannot give today’s temperature. <a href="https://www.mdpi.com/2076-3298/13/4/214">Study methods and Table 1</a></p>';
  const svg = mount.querySelector('svg'), select = mount.querySelector('select');
  const xy = ([lat,lon]) => [(lon+75.273)*3350, (40.040-lat)*3450];
  const add = (name,attrs,parent=svg,content) => {
    const n=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>n.setAttribute(key,value));
    if (content) n.textContent=content;
    parent.append(n); return n;
  };
  for(let i=0;i<600;i+=50) add('path',{d:'M'+i+' 0v420',stroke:'#dae5d8'});
  for(let i=0;i<420;i+=50) add('path',{d:'M0 '+i+'h600',stroke:'#dae5d8'});
  for(const place of window.heatFinderData.locations) {
    const [cx,cy]=xy(place.point);
    if(cx>0 && cx<600 && cy>0 && cy<420) add('circle',{cx,cy,r:2.6,fill:'#9daea1'});
  }
  add('text',{x:16,y:28,fill:'#37564b','font-size':14},svg,'↑ N');
  const circles=[];
  for(const [i,a] of areas.entries()){
    select.add(new Option(a.name,String(i)));
    const [x,y]=xy(a.point);
    const g=add('g',{role:'button',tabindex:0,'aria-label':a.name,style:'cursor:pointer'});
    const ring=add('circle',{cx:x,cy:y,r:17,fill:'transparent',stroke:'transparent','stroke-width':3},g);
    circles.push(ring);
    add('circle',{cx:x,cy:y,r:12,fill:a.shade<7?'#b85538':a.shade<12?'#ae792f':'#3f7760',stroke:'white','stroke-width':2},g);
    const left=i===2;
    add('text',{x:left?x-18:x+18,y:y+(i===3?19:4),'text-anchor':left?'end':'start','font-size':15,fill:'#123d33','font-weight':700,stroke:'#eef3e9','stroke-width':3,'paint-order':'stroke'},g,a.name);
    g.addEventListener('click',()=>choose(i));
    g.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(i);}});
  }
  function choose(i){
    const a=areas[i];select.value=String(i);
    circles.forEach((c,k)=>{c.setAttribute('stroke',k===i?'#163d32':'transparent');c.parentNode.setAttribute('aria-pressed',String(k===i));});
    const diff=a.income-57537;
    mount.querySelector('.sm-facts').innerHTML='<h4>'+a.name+'</h4><p>'+a.heat+'</p><dl><dt>Median household income</dt><dd>'+money(a.income)+'</dd><dt>Tree canopy coverage</dt><dd>'+a.canopy+'</dd></dl><p>Median income was '+money(Math.abs(diff))+' '+(diff<0?'below':'above')+' the citywide estimate. The citywide canopy estimate was 20%.</p>';
  }
  select.addEventListener('change',()=>choose(Number(select.value)));choose(0);
})();
