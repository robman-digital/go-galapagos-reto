// Progressive enhancement only: every day and answer is already in the HTML.
const days = [...document.querySelectorAll('.day')];
const controls = document.querySelector('[data-controls]');
const status = document.querySelector('[data-status]');

const track = (event, params = {}) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
};

if (controls) {
  controls.hidden = false;
  const toggle = controls.querySelector('[data-expand]');
  const sync = () => {
    const visible = days.filter((d) => !d.hidden);
    const allOpen = visible.length > 0 && visible.every((d) => d.open);
    toggle.textContent = allOpen ? 'Collapse all days' : 'Expand all days';
    toggle.dataset.state = allOpen ? 'open' : 'closed';
  };
  toggle.addEventListener('click', () => {
    const open = toggle.dataset.state !== 'open';
    days.filter((d) => !d.hidden).forEach((d) => { d.open = open; });
    sync();
  });
  controls.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const region = button.dataset.filter;
      controls.querySelectorAll('[data-filter]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b === button)));
      days.forEach((d) => { d.hidden = region !== 'all' && d.dataset.region !== region; });
      const count = days.filter((d) => !d.hidden).length;
      status.textContent = `Showing ${count} of ${days.length} days`;
      sync();
      track('filter_itinerary', { region });
    });
  });
  days.forEach((d) => d.addEventListener('toggle', sync));
  sync();
}

document.querySelectorAll('[data-cta]').forEach((el) =>
  el.addEventListener('click', () => track('select_cta', { location: el.dataset.cta })));

const form = document.querySelector('[data-quote-form]');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    track('generate_lead', { form: 'quote' });
    form.querySelector('[data-result]').textContent =
      'Thank you. This is a demo: no data was sent or stored.';
    form.reset();
  });
}
