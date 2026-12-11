
(() => {
  const city = document.getElementById('city'), service = document.getElementById('service');
  const cards = [...document.querySelectorAll('[data-city]')];
  if (!city || !service) return;
  const english = document.documentElement.lang === 'en';
  const status = document.getElementById('result-status'), empty = document.getElementById('empty');
  function update() {
    let count = 0;
    cards.forEach(card => {
      const show = (city.value === 'all' || card.dataset.city === city.value) &&
        (service.value === 'all' || card.dataset.services.split(' ').includes(service.value));
      card.hidden = !show; if (show) count++;
    });
    status.textContent = english ? `${count} published ${count === 1 ? 'venue' : 'venues'} for this selection.` : `${count} ${count === 1 ? 'establecimiento publicado' : 'establecimientos publicados'} para esta selección.`;
    empty.hidden = count !== 0;
  }
  city.addEventListener('change', update); service.addEventListener('change', update); update();
})();
