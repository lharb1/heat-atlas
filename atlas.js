(() => {
  const mount = document.querySelector('#atlasMount');
  if (!mount) return;
  const census = 'https://api.census.gov/data/2019/acs/acs5?get=B19013_001E,B19013_001M&for=tract:*&in=state:42%20county:101';
  const reporter = 'https://api.censusreporter.org/1.0/data/show/acs2019_5yr?table_ids=B19013&geo_ids=140%7C05000US42101';
  const city = 'https://opendataphilly.org/datasets/heat-vulnerability-by-census-tract/';
  mount.innerHTML = '<div class="tract-intro"><h3>Heat exposure by census tract</h3><p>Select an area on the map or choose a tract number to compare its heat exposure with household income.</p></div><div class="tract-layout"><div><svg class="tract-map" viewBox="0 0 415 405" aria-label="Philadelphia census tracts from southwest to northeast"></svg><div class="tract-key"></div></div><div class="tract-panel"><label>Map layer<select class="tract-layer"><option>Heat exposure</option><option disabled>Median household income</option><option>Heat and income together</option></select></label><label>Census tract<select class="tract-choice"></select></label><div class="tract-details" aria-live="polite"></div><p class="tract-status" role="status"></p></div></div><details class="tract-method"><summary>Data and map methods</summary><p>The Philadelphia Department of Public Health combined satellite observations of day and night surface temperatures, vegetation, reflectivity and building density into a unitless exposure score for 2017–2019. Darker areas rank higher among the mapped tracts. This historical index describes outdoor conditions rather than today’s temperature.</p><p>Tract IDs match the city layer to Census table B19013 from the 2015–2019 American Community Survey. Income is a five-year estimate in 2019 dollars, with a 90% margin of error when available. The offline income layer covers designated Opportunity Zones, a selected subset that cannot represent citywide income. Color bands divide available estimates into fifths. <a href="https://groundworkbusinessadvisory.com/where-to-open/pennsylvania/philadelphia-county/">Saved ACS tract table</a>. Geographic associations cannot establish individual risk or causation.</p><p><a href="'+city+'">City heat data</a> · <a href="https://data.census.gov/table/ACSDT5Y2019.B19013">Census income estimates</a></p></details>';
  const select = mount.querySelector('.tract-choice'), toggle = mount.querySelector('.tract-layer');
  const map = mount.querySelector('svg'), status = mount.querySelector('.tract-status');
  const details = mount.querySelector('.tract-details'), key = mount.querySelector('.tract-key');
  const saved = [["42101000200",49871],["42101002000",49572],["42101002100",56625],["42101002200",65368],["42101003001",50054],["42101003300",35521],["42101003901",42161],["42101005600",28802],["42101006900",19451],["42101008302",26214],["42101008400",38590],["42101008500",33429],["42101008602",39394],["42101009000",25515],["42101009100",17813],["42101009200",23333],["42101009300",26650],["42101009400",19787],["42101009500",28636],["42101009600",33713],["42101010400",26875],["42101010500",22420],["42101010600",21579],["42101010700",18476],["42101010800",23680],["42101010900",27039],["42101011100",37375],["42101013200",26629],["42101013300",86140],["42101013700",55694],["42101013800",40536],["42101013900",26354],["42101014000",40975],["42101014100",27621],["42101014300",90772],["42101014500",17991],["42101014600",33787],["42101014900",16955],["42101015600",28472],["42101015700",46667],["42101015800",77198],["42101016100",79932],["42101016200",27198],["42101016300",18158],["42101016600",31458],["42101016701",32561],["42101016702",21131],["42101017000",46269],["42101017100",26710],["42101017300",16607],["42101017400",28642],["42101017601",16361],["42101017602",23630],["42101017701",20266],["42101017702",23336],["42101018300",69188],["42101018400",54474],["42101020000",21792],["42101020101",14164],["42101020102",36729],["42101020300",23244],["42101020500",13456],["42101024100",12863],["42101024400",30250],["42101024600",14394],["42101026302",46166],["42101026500",47708],["42101026800",39057],["42101028200",32284],["42101028300",29509],["42101028400",29950],["42101029100",28571],["42101030000",29669],["42101030200",63518],["42101030900",50694],["42101033400",52959],["42101036900",28099],["42101037600",75098],["42101037700",22689],["42101037800",59958],["42101038100",32120],["42101980000",70833]];
  const incomes = new Map(saved.map(([id,v])=>[id,[v,null]])), paths = new Map();
  const palette = [['#f8dcac','#efaf72','#d6754f','#af423a','#762e3a'],['#d3ece5','#a1d1be','#73af99','#428777','#17594e']];
  let rows = [], cuts = [];
  const dollars = v => '$'+Math.round(v).toLocaleString('en-US');
  function update() {
    const id = select.value, row = rows.find(r => r[0] === id);
    if (!row) return;
    const [value,error] = incomes.get(id) || [];
    details.innerHTML = '<h4>Tract '+row[1]+'</h4><p>Heat exposure score <strong>'+(Number.isFinite(row[2]) ? row[2].toFixed(2) : 'Unavailable')+'</strong></p><p>Median household income <strong>'+(Number.isFinite(value) ? dollars(value) : 'Unavailable')+'</strong>'+(Number.isFinite(error)?' ± '+dollars(error):'')+'</p>';
    paths.forEach((p,k) => p.classList.toggle('selected',k===id));
    map.append(paths.get(id));
  }
  function draw() {
    const mode=toggle.selectedIndex;
    if(mode===2){
      const valid=rows.map(r=>r[2]).filter(Number.isFinite).sort((a,b)=>a-b);
      const middle=Math.floor(valid.length/2);
      const median=valid.length%2?valid[middle]:(valid[middle-1]+valid[middle])/2;
      const legend=[['#793645','Higher heat + lower income'],['#df9b66','Higher heat only'],['#65a595','Lower income only'],['#e4e7d1','Neither condition']];
      for(const r of rows){
        const income=incomes.get(r[0])?.[0];
        const hot=r[2]>median, lower=income<45927;
        const color=Number.isFinite(income)&&Number.isFinite(r[2])?legend[hot?(lower?0:1):(lower?2:3)][0]:'#bfc4bf';
        paths.get(r[0]).setAttribute('fill',color);
      }
      key.innerHTML=legend.map(([color,label])=>'<span><i style="display:inline-block;background:'+color+'"></i> '+label+'</span>').join(' ')+'<span>Gray = unavailable. Higher heat is above the mapped tract median. Lower income is below the Philadelphia median of $45,927 (2015–2019).</span>';
      update();return;
    }
    const colors=palette[mode], get=r=>mode ? incomes.get(r[0])?.[0] : r[2];
    const values=rows.map(get).filter(Number.isFinite).sort((a,b)=>a-b);
    cuts=[.2,.4,.6,.8].map(q=>values[Math.floor((values.length-1)*q)]);
    rows.forEach(r=>{
      const value=get(r), color=Number.isFinite(value)?colors[cuts.filter(limit=>value>limit).length]:'#bfc4bf';
      paths.get(r[0]).setAttribute('fill',color);
    });
    key.innerHTML='Lower '+(mode?'income':'exposure')+' '+colors.map(c=>'<i style="background:'+c+'"></i>').join('')+' Higher <span>· Gray = unavailable</span>';
    update();
  }
  async function json(url) {
    const response=await fetch(url,{signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Source unavailable');
    return response.json();
  }
  async function income() {
    let items;
    try {
      const data=await json(census);
      items=data.slice(1).map(([v,e,state,county,tract])=>[state+county+tract,v==null?null:Number(v),e==null?null:Number(e)]);
    } catch {
      const data=await json(reporter);
      items=Object.entries(data.data).map(([id,d])=>[id.split('US')[1],d.B19013.estimate.B19013001,d.B19013.error.B19013001]);
    }
    for(const [id,v,e] of items) if(Number.isFinite(v)&&v>=0)incomes.set(id,[v,Number.isFinite(e)&&e>=0?e:null]);
    if(!rows.some(r=>incomes.has(r[0])))throw Error('No matches');
    toggle.options[1].disabled=false;
    status.textContent='Income matched for '+rows.filter(r=>incomes.has(r[0])).length+' of '+rows.length+' mapped tracts.';
    draw();
  }
  function render(data) {
    rows=data.sort((a,b)=>Number(a[1])-Number(b[1]));
    for(const row of rows){
      const p=document.createElementNS('http://www.w3.org/2000/svg','path');
      p.setAttribute('d',row[3]);p.setAttribute('fill-rule','evenodd');
      const title=document.createElementNS(p.namespaceURI,'title');title.textContent='Census tract '+row[1];p.append(title);
      p.addEventListener('click',()=>{select.value=row[0];update();});
      paths.set(row[0],p);map.append(p);select.add(new Option(row[1],row[0]));
    }
    select.value=rows.find(r=>incomes.has(r[0])&&Number.isFinite(r[2]))?.[0] || rows[0][0];
    toggle.addEventListener('change',draw);select.addEventListener('change',update);draw();
    toggle.options[1].disabled=false;
    const savedCount=rows.filter(r=>incomes.has(r[0])).length;
    status.textContent='Saved income estimates cover '+savedCount+' Opportunity Zone tracts. Checking for additional Census estimates…';
    income().catch(()=>{status.textContent='Showing saved income estimates for '+savedCount+' Opportunity Zone tracts. Gray tracts have no saved estimate. The Census service could not be reached.';});
  }
  if(window.HEAT_TRACTS?.length) render(window.HEAT_TRACTS);
  else {
    const endpoint='https://services.arcgis.com/fLeGjb7u4uXqeF9q/arcgis/rest/services/heat_vulnerability_ct/FeatureServer/0/query?where=1%3D1&outFields=geoid10,name10,hei_score&outSR=4326&geometryPrecision=5&f=geojson';
    json(endpoint).then(data=>render(data.features.map(f=>{
      const p=f.properties,rings=f.geometry.type==='Polygon'?f.geometry.coordinates:f.geometry.coordinates.flat();
      const path=rings.map(r=>r.map(([x,y],i)=>(i?'L':'M')+((x+75.31)*1080).toFixed(1)+','+((40.15-y)*1420).toFixed(1)).join('')+'Z').join('');
      return [p.geoid10,p.name10,p.hei_score,path];
    }))).catch(()=>{mount.querySelector('.tract-layout').innerHTML='<p>The citywide layer could not load. Explore the saved neighborhood study below.</p>';});
  }
})();
