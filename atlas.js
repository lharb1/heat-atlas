(() => {
  const mount = document.querySelector('#atlasMount');
  if (!mount || !window.HOODS) return;
  const CENSUS_KEY = ''; // optional: paste a free Census API key here
  const reporter = 'https://api.censusreporter.org/1.0/data/show/acs2019_5yr?table_ids=B19013&geo_ids=140%7C05000US42101';
  const census = 'https://api.census.gov/data/2019/acs/acs5?get=B19013_001E,B19013_001M&for=tract:*&in=state:42%20county:101';
  const cityMedian = 45927;
  mount.innerHTML = '<div class="tract-intro"><h3>Heat exposure by neighborhood</h3><p>Select a neighborhood on the map or from the list to compare its heat exposure with household income.</p></div><div class="tract-layout"><div><svg class="tract-map" viewBox="0 0 415 405" aria-label="Philadelphia neighborhoods"></svg><div class="tract-key"></div></div><div class="tract-panel"><label>Map layer<select class="tract-layer"><option>Heat exposure</option><option>Household income</option><option>Heat and income together</option></select></label><label>Neighborhood<select class="tract-choice"></select></label><div class="tract-details" aria-live="polite"></div><p class="tract-status" role="status"></p></div></div><details class="tract-method"><summary>Data and map methods</summary><p><b>Heat.</b> The Philadelphia Department of Public Health combined satellite observations of day and night surface temperatures, vegetation, reflectivity and building density into a unitless exposure score for 2017–2019. Scores are published by census tract. Each neighborhood’s score is the average of the tracts it overlaps, weighted by overlap area. Higher means more exposure. This historical index describes outdoor conditions, not today’s temperature.</p><p><b>Income.</b> Census table B19013 gives median household income by tract (2015–2019 American Community Survey, 2019 dollars). A neighborhood’s figure is an approximate average of the tract medians that overlap it, weighted by overlap area. It is not an official neighborhood median. A neighborhood with no usable tract estimate, such as one that is mostly park or industrial land, is estimated from the three nearest neighborhoods and marked “estimated.” Color bands divide neighborhoods into fifths.</p><p><b>Boundaries.</b> <a href="https://opendataphilly.org/datasets/philadelphia-neighborhoods/">Philadelphia neighborhoods</a> from Abaca Labs, licensed CC BY 4.0, via OpenDataPhilly. Geographic associations cannot establish individual risk or causation.</p><p><a href="https://opendataphilly.org/datasets/heat-vulnerability-by-census-tract/">City heat data</a> · <a href="https://data.census.gov/table/ACSDT5Y2019.B19013">Census income estimates</a> · <a href="https://censusreporter.org">Census Reporter</a></p></details>';
  const select = mount.querySelector('.tract-choice'), toggle = mount.querySelector('.tract-layer');
  const map = mount.querySelector('svg'), status = mount.querySelector('.tract-status');
  const details = mount.querySelector('.tract-details'), key = mount.querySelector('.tract-key');
  const saved = [["42101000200",49871],["42101002000",49572],["42101002100",56625],["42101002200",65368],["42101003001",50054],["42101003300",35521],["42101003901",42161],["42101005600",28802],["42101006900",19451],["42101008302",26214],["42101008400",38590],["42101008500",33429],["42101008602",39394],["42101009000",25515],["42101009100",17813],["42101009200",23333],["42101009300",26650],["42101009400",19787],["42101009500",28636],["42101009600",33713],["42101010400",26875],["42101010500",22420],["42101010600",21579],["42101010700",18476],["42101010800",23680],["42101010900",27039],["42101011100",37375],["42101013200",26629],["42101013300",86140],["42101013700",55694],["42101013800",40536],["42101013900",26354],["42101014000",40975],["42101014100",27621],["42101014300",90772],["42101014500",17991],["42101014600",33787],["42101014900",16955],["42101015600",28472],["42101015700",46667],["42101015800",77198],["42101016100",79932],["42101016200",27198],["42101016300",18158],["42101016600",31458],["42101016701",32561],["42101016702",21131],["42101017000",46269],["42101017100",26710],["42101017300",16607],["42101017400",28642],["42101017601",16361],["42101017602",23630],["42101017701",20266],["42101017702",23336],["42101018300",69188],["42101018400",54474],["42101020000",21792],["42101020101",14164],["42101020102",36729],["42101020300",23244],["42101020500",13456],["42101024100",12863],["42101024400",30250],["42101024600",14394],["42101026302",46166],["42101026500",47708],["42101026800",39057],["42101028200",32284],["42101028300",29509],["42101028400",29950],["42101029100",28571],["42101030000",29669],["42101030200",63518],["42101030900",50694],["42101033400",52959],["42101036900",28099],["42101037600",75098],["42101037700",22689],["42101037800",59958],["42101038100",32120],["42101980000",70833]];
  const palette = [['#ffe9a0','#ffb347','#f26a2e','#c1275a','#4b1b6e'],['#dbe9f7','#a8c8e8','#6f9fd1','#3b6fb0','#1d3f7a']];
  const dollars = v => '$' + Math.round(v).toLocaleString('en-US');
  const hoods = window.HOODS.map(([name,heat,path,cx,cy,parts]) => ({name,heat,path,cx,cy,parts,income:null,est:false}))
    .sort((a,b) => a.name.localeCompare(b.name));

  function applyIncome(tractIncome) {
    for (const h of hoods) {
      let sum = 0, weight = 0;
      for (const [id,area] of h.parts) {
        const v = tractIncome.get(id);
        if (v > 0) { sum += v * area; weight += area; }
      }
      h.income = weight ? sum / weight : null;
      h.est = false;
    }
    const known = hoods.filter(h => h.income !== null);
    for (const h of hoods) {
      if (h.income !== null || !known.length) continue;
      const near = known.map(k => [Math.hypot(k.cx - h.cx, k.cy - h.cy), k]).sort((a,b) => a[0] - b[0]).slice(0,3);
      h.income = near.reduce((t,[,k]) => t + k.income, 0) / near.length;
      h.est = true;
    }
    hoods.forEach((h,i) => { if (h.el) h.el.classList.toggle('est', h.est); if (select.options[i]) select.options[i].text = h.name + (h.est ? ' (income estimated)' : ''); });
  }
  function update() {
    const h = hoods[select.value];
    const rank = hoods.filter(x => x.heat < h.heat).length;
    details.innerHTML = '<h4>' + h.name + '</h4><p>Heat exposure score <strong>' + h.heat.toFixed(2) + '</strong><br><small>Hotter than ' + rank + ' of ' + hoods.length + ' neighborhoods. A score of 0 is about the average Philadelphia census tract; higher is hotter and lower is cooler.</small></p><p>Median household income (approximate) <strong>' + dollars(h.income) + '</strong>' + (h.est ? '<br><small>Estimated from nearby neighborhoods</small>' : '') + '</p>';
    hoods.forEach((x,i) => x.el.classList.toggle('selected', i === Number(select.value)));
    map.append(h.el);
  }
  function draw() {
    const mode = toggle.selectedIndex;
    if (mode === 2) {
      const sorted = hoods.map(h => h.heat).sort((a,b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      const legend = [['#4b1b6e','Higher heat + lower income'],['#f26a2e','Higher heat only'],['#6f9fd1','Lower income only'],['#e9e7ef','Neither condition']];
      for (const h of hoods) h.el.setAttribute('fill', legend[h.heat > median ? (h.income < cityMedian ? 0 : 1) : (h.income < cityMedian ? 2 : 3)][0]);
      key.innerHTML = legend.map(([c,l]) => '<span><i style="display:inline-block;background:' + c + '"></i> ' + l + '</span>').join(' ') + '<span>Higher heat is above the neighborhood median. Lower income is below the Philadelphia median of $45,927 (2015–2019).</span>';
    } else {
      const colors = palette[mode], get = h => mode ? h.income : h.heat;
      const values = hoods.map(get).sort((a,b) => a - b);
      const cuts = [.2,.4,.6,.8].map(q => values[Math.floor((values.length - 1) * q)]);
      for (const h of hoods) h.el.setAttribute('fill', colors[cuts.filter(c => get(h) > c).length]);
      key.innerHTML = 'Lower ' + (mode ? 'income' : 'exposure') + ' ' + colors.map(c => '<i style="background:' + c + '"></i>').join('') + ' Higher';
    }
    const nEst = hoods.filter(h => h.est).length;
    if (nEst) key.innerHTML += '<span>Dashed outline: income estimated from nearby neighborhoods (' + nEst + ' of ' + hoods.length + ').</span>';
    update();
  }
  async function json(url) {
    const response = await fetch(url, {signal: AbortSignal.timeout(10000)});
    if (!response.ok) throw Error('Source unavailable');
    return response.json();
  }
  function parse(data) {
    const out = new Map();
    if (Array.isArray(data)) {
      for (const [v,e,state,county,tract] of data.slice(1)) if (v != null && Number(v) > 0) out.set(state + county + tract, Number(v));
    } else {
      for (const [id,d] of Object.entries(data.data || {})) { const v = d.B19013?.estimate?.B19013001; if (v > 0) out.set(id.split('US')[1], v); }
    }
    return out;
  }
  async function loadIncome() {
    const tries = [() => json('income-data.json'), () => json(reporter)];
    if (CENSUS_KEY) tries.push(() => json(census + '&key=' + CENSUS_KEY));
    for (const attempt of tries) {
      try {
        const live = parse(await attempt());
        if (live.size < 300) continue;
        applyIncome(new Map([...saved, ...live]));
        status.textContent = 'Income comes from the Census tracts that overlap each neighborhood.';
        draw();
        return;
      } catch {}
    }
    status.textContent = 'Full Census income data could not be loaded, so some neighborhoods are estimated from nearby areas.';
  }
  for (const [i,h] of hoods.entries()) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', h.path);
    p.setAttribute('fill-rule', 'evenodd');
    const title = document.createElementNS(p.namespaceURI, 'title');
    title.textContent = h.name;
    p.append(title);
    p.addEventListener('click', () => { select.value = i; update(); });
    h.el = p;
    map.append(p);
    select.add(new Option(h.name, i));
  }
  applyIncome(new Map(saved));
  toggle.addEventListener('change', draw);
  select.addEventListener('change', update);
  draw();
  status.textContent = 'Loading Census income data…';
  loadIncome();
})();
