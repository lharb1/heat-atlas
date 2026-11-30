const studies = [
 ['Bercos-Hickey et al. (2022). Human-caused warming and the 2021 Pacific Northwest heat wave.', '10.1029/2022GL099396'],
 ['Gershunov & Guirguis (2012). California heat waves in the present and future.', '10.1029/2012GL052979'],
 ['Lau & Nath (2012). North American heat-wave meteorology and projections.', '10.1175/JCLI-D-11-00575.1'],
 ['Meehl & Tebaldi (2004). More intense, more frequent, and longer-lasting heat waves.', '10.1126/science.1098704'],
 ['Schoof et al. (2019). Projected changes in U.S. regional extreme heat days.', '10.1029/2018JD029599'],
 ['Boso et al. (2026). Thermal security and the lived experience of urban heat waves.', '10.1111/socf.70045'],
 ['Browning et al. (2006). Neighborhood conditions and mortality in the 1995 Chicago heat wave.', '10.1177/000312240607100407'],
 ['Klinenberg (2001). Dying alone: The social production of urban isolation.', '10.1177/14661380122231019'],
 ['Klinenberg, Araos & Koslov (2020). Sociology and the climate crisis.', '10.1146/annurev-soc-121919-054750'],
 ['Stewart (2024). Air conditioning and support for utility assistance.', '10.1177/23780231241278540']
];
for (const [label, doi] of studies) {
 const item = document.createElement('li');
 const link = document.createElement('a');
 link.href = 'https://doi.org/' + doi;
 link.textContent = label;
 item.append(link);
 document.querySelector('#papers').append(item);
}
document.querySelector('#copy').addEventListener('click', async () => {
 const message = document.querySelector('#message');
 const status = document.querySelector('#copy-status');
 try {
  await navigator.clipboard.writeText(message.value);
  status.textContent = 'Copied.';
 } catch {
  message.focus(); message.select();
  status.textContent = 'Selected for copying.';
 }
});
