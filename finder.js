(() => {
  const root = document.getElementById('finderMount');
  if (!root) return;
  const {locations, zipCenters} = window.heatFinderData;
  const parks = 'https://www.phila.gov/parks-rec-finder/';
  const centers = 'https://www.phila.gov/coolingcenters';
  const icons = {
    Library: '<path d="M3 4c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2zM12 6v14"/>',
    Pool: '<path d="M7 14V5a2 2 0 0 1 4 0m3 9V5a2 2 0 0 1 4 0M7 8h7M7 12h7M2 17q2.5 2 5 0 2.5 2 5 0 2.5 2 5 0 2.5 2 5 0M2 21q2.5 2 5 0 2.5 2 5 0 2.5 2 5 0 2.5 2 5 0"/>',
    Sprayground: '<path d="M12 21v-8M9 17c0-5-2-8-5-8m11 8c0-5 2-8 5-8M8 6l-1-2m9 2 1-2m-5 5V4M3 13l-1 1m19-1 1 1"/>',
    locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>'
  };
  function icon(type) {
    return '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[type]+'</svg>';
  }
  function distance(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad;
    const dLon = (b[1] - a[1]) * rad;
    const h = Math.sin(dLat / 2)**2 + Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dLon/2)**2;
    return 7918 * Math.asin(Math.sqrt(Math.min(1,h)));
  }
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function link(label, url) {
    const a = el('a',label);
    a.href = url;
    return a;
  }
  root.innerHTML = '<div class="hf-controls"><label for="hf-query">Search Philadelphia</label><div class="hf-searchrow"><div class="hf-input">'+icon('search')+'<input id="hf-query" type="search" placeholder="ZIP code or place name" autocomplete="off"></div><button class="hf-geo" type="button">'+icon('locate')+'Use my location</button></div><div class="hf-filters" role="group" aria-label="Type of relief"></div></div><div class="hf-note" role="status"></div><div class="hf-summary" aria-live="polite"></div><ul class="hf-results"></ul><button type="button" class="hf-more">Show more places</button><aside class="hf-emergency"><strong>Emergency cooling centers</strong> During a Heat Health Emergency, check <a href="'+centers+'">the city’s active cooling centers</a> or call <a href="tel:311">311</a> before leaving.</aside><details class="hf-method"><summary>Directory sources and availability</summary><p>Locations checked November 30, 2026. Branch hours, closures, seasonal schedules and water availability can change. Confirm with the operator before traveling. A directory entry does not indicate emergency activation.</p><p>Water locations are active inventory records from Philadelphia Parks &amp; Recreation. Multiple water features at one named park appear once. Library addresses come from the Free Library, matched by branch name to map coordinates. ZIP searches use a representative point for the ZIP area. Distances are straight-line estimates. Your device location stays in this page.</p><p><a href="https://opendataphilly.org/datasets/ppr-swimming-pools/">Pool inventory</a> · <a href="https://opendataphilly.org/datasets/ppr-spraygrounds/">Sprayground inventory</a> · <a href="https://libwww.freelibrary.org/locations/">Branch directory</a> · <a href="https://www.latlong.net/pois/us/philadelphia/libraries">Library coordinates</a> · <a href="https://www.burningcompass.com/countries/united-states/zip-codes/county/philadelphia.html">ZIP reference points</a></p></details>';
  const $ = sel => root.querySelector(sel);
  const search = $('#hf-query'), list = $('.hf-results'), more = $('.hf-more'), note = $('.hf-note'), geo = $('.hf-geo');
  const filters = [['All','All places'],['Library','Libraries'],['Pool','Pools'],['Sprayground','Spraygrounds']];
  let selected = 'All', userPoint = null, limit = 3, requestId = 0;
  for (const [type,label] of filters) {
    const button = el('button',label);
    button.type='button';
    button.dataset.type = type;
    button.addEventListener('click',()=>{selected=type;limit=3;render();});
    $('.hf-filters').append(button);
  }
  function render() {
    const query = search.value.trim().toLowerCase();
    const zipPoint = zipCenters[query];
    const origin = zipPoint || userPoint;
    const matches = locations.filter(place => {
      if (selected !== 'All' && place.type !== selected) return false;
      return !query || zipPoint || (place.name+' '+(place.address||'')+' '+(place.zip||'')).toLowerCase().includes(query);
    }).map(place => ({place, miles:origin ? distance(origin,place.point) : null}));
    matches.sort((a,b) => (origin ? a.miles-b.miles : 0) || a.place.name.localeCompare(b.place.name));
    for (const b of $('.hf-filters').children) b.setAttribute('aria-pressed',String(b.dataset.type === selected));
    $('.hf-summary').textContent = matches.length ? matches.length+(matches.length===1 ? ' place · ' : ' places · ')+(zipPoint ? 'By distance from ZIP '+query+' center' : userPoint ? 'By distance from your location' : 'Alphabetical order') : 'No matching places';
    list.replaceChildren();
    if (!matches.length) {
      const msg= /^\d{5}$/.test(query) && !zipPoint ? 'This ZIP is outside the mapped Philadelphia ZIP areas. Try a Philadelphia ZIP or a place name.' : 'Try another name, ZIP code, or type of relief.';
      list.append(el('li',msg,'hf-empty'));
    }
    for(const {place,miles} of matches.slice(0,limit)){
      const row=el('li',null,'hf-place'), badge=el('span',null,'hf-icon'), info=el('div',null,'hf-info'), actions=el('div',null,'hf-actions');
      badge.innerHTML=icon(place.type);
      const detail = place.type==='Library' ? 'Indoor library' : place.type==='Pool' ? 'Public pool · Check seasonal hours' : 'Outdoor water play · Seasonal';
      const meta=el('div',detail,'hf-meta');
      if(miles!==null) meta.append(el('span',' · '+miles.toFixed(1)+' mi'));
      info.append(meta,el('h3',place.name));
      if(place.address) info.append(el('div',place.address+(place.zip?' · '+place.zip:''),'hf-address'));
      else info.append(el('div','Philadelphia Parks & Recreation','hf-address'));
      const dest = place.type==='Library' ? place.address+', Philadelphia, PA '+place.zip : place.point.join(',');
      actions.append(link(place.type==='Library'?'Branch hours':'Check schedule',place.url || parks),link('Directions','https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest)));
      if(place.phone) actions.append(link('Call branch','tel:'+place.phone.replaceAll('-','')));
      row.append(badge,info,actions);list.append(row);
    }
    more.hidden=matches.length<=limit;
  }
  search.addEventListener('input',()=>{requestId++;geo.disabled=false;userPoint=null;limit=3;note.textContent='';render();});
  more.addEventListener('click',()=>{const firstNew=limit;limit+=6;render();list.children[firstNew]?.querySelector('a')?.focus();});
  geo.addEventListener('click',()=>{
    if (!navigator.geolocation) {note.textContent='Location is unavailable. Enter a Philadelphia ZIP code.';return;}
    const id=++requestId;
    geo.disabled=true;note.textContent='Finding your location…';
    navigator.geolocation.getCurrentPosition(pos=>{
      if(id!==requestId)return;
      geo.disabled=false;
      const point=[pos.coords.latitude,pos.coords.longitude];
      const nearest=Math.min(...locations.map(p=>distance(point,p.point)));
      if(nearest>12){userPoint=null;note.textContent='This directory covers Philadelphia. Your location is outside the service area. Search a Philadelphia ZIP code to explore.';render();return;}
      userPoint=point;limit=3;search.value='';note.textContent='Distances are measured in a straight line. Check the route before traveling.';render();
    },()=>{if(id!==requestId)return;geo.disabled=false;note.textContent='Location could not be accessed. Enter a Philadelphia ZIP code to rank nearby places.';},{timeout:10000,maximumAge:60000});
  });
  render();
})();
