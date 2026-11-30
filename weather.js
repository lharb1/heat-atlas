(() => {
  const box = document.getElementById('tempWidget');
  if (!box) return;
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=39.95&longitude=-75.16'
    + '&current=temperature_2m,apparent_temperature&daily=temperature_2m_max'
    + '&temperature_unit=fahrenheit&timezone=America%2FNew_York&forecast_days=1';
  const title = '<h2>Philadelphia right now</h2>';
  // Warning levels follow the National Weather Service heat index categories.
  const level = f =>
    f >= 103 ? 'Danger: stay in a cool place and check on others.' :
    f >= 90 ? 'Extreme caution: limit time outside and find a cool place.' :
    f >= 80 ? 'Caution: drink water and take breaks in the shade.' :
    'Below heat-risk levels right now.';

  fetch(url)
    .then(res => { if (!res.ok) throw new Error('Weather unavailable'); return res.json(); })
    .then(data => {
      const now = Math.round(data.current.temperature_2m);
      const feels = Math.round(data.current.apparent_temperature);
      const high = Math.round(data.daily.temperature_2m_max[0]);
      box.innerHTML = title
        + '<p class="temp">' + now + '°F</p>'
        + '<p>Feels like ' + feels + '°F · Today’s high ' + high + '°F</p>'
        + '<p class="level">' + level(feels) + '</p>'
        + '<p class="credit">Weather data: <a href="https://open-meteo.com/">Open-Meteo.com</a></p>';
    })
    .catch(() => {
      box.innerHTML = title + '<p>Temperature unavailable. <a href="https://forecast.weather.gov/MapClick.php?lat=39.95&lon=-75.16">See the National Weather Service forecast</a>.</p>';
    });
})();
