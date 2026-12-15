'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Navegación y filtros
const menu = $('#menu');
const nav = $('#site-nav');
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  $('span', menu).textContent = open ? 'close' : 'menu';
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  showMenu(open);
  if (open) $('a', nav).focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!$('#top').contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
window.matchMedia('(min-width: 980px)').addEventListener('change', () => showMenu(false));

const links = $$('a', nav);
const sections = links.map(link => $(link.hash));
function highlightSection() {
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const index = end ? links.length - 1 : sections.findLastIndex(el => el.getBoundingClientRect().top <= 140);
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
highlightSection();

const filters = $$('[data-filter-btn]');
function filterCatalog(category) {
  $('#group-services').hidden = category === 'products';
  $('#group-products').hidden = category === 'services';
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filterBtn === category)));
}
filters.forEach(button => button.addEventListener('click', () => filterCatalog(button.dataset.filterBtn)));
$$('a[href="#servicios-productos"]').forEach(link => link.addEventListener('click', () => filterCatalog('all')));

// Cada ventana usa el foco, Escape y el fondo inerte nativos de <dialog>.
$$('dialog').forEach(dialog => {
  $$('[data-close]', dialog).forEach(btn => btn.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

// Conversación local con respuestas de muestra. No abre aplicaciones externas.
const contact = $('#contact');
$('#ask').addEventListener('click', () => {
  $('#reply').hidden = true;
  contact.showModal();
  contact.scrollTop = 0;
});
$$('[data-reply]').forEach(topic => topic.addEventListener('click', () => {
  $('#reply').hidden = false;
  $('#question').textContent = topic.textContent;
  $('#answer').textContent = topic.dataset.reply;
}));
$('#chat-book').addEventListener('click', () => {
  contact.close();
  openBooking('general');
});

// Galería de la sede y catálogo
const gallery = $('#gallery');
const places = $$('.place-view');
const products = $$('#group-products article');
let collection;
let photoIndex;
function displayPhoto(index) {
  photoIndex = (index + collection.length) % collection.length;
  const item = collection[photoIndex];
  const photo = $('img', item);
  const isProduct = collection === products;
  $('#photo').src = photo.src;
  $('#photo').alt = photo.alt;
  $('#gallery-counter').textContent = (isProduct ? 'Óptica' : 'Sede Usaquén') +
    ' · ' + (photoIndex + 1) + ' / ' + collection.length;
  $('#gallery-title').textContent = isProduct ? $('h4', item).textContent :
    ['Recepción y óptica', 'Consultorio de oftalmología'][photoIndex];
  $('#gallery-desc').textContent = isProduct ?
    $('header p', item).textContent + '. ' + $('header + p', item).textContent +
    ' Desde\u00a0' + $('header > span', item).textContent + '\u00a0COP.' :
    ['Encuentra tu montura con la ayuda de nuestro equipo.',
     'Aquí realizamos la consulta y los exámenes visuales.'][photoIndex];
  $('#photo-book').textContent = isProduct ? (photoIndex === products.length - 1 ?
    'Agendar adaptación' : 'Agendar asesoría') : 'Agendar consulta';
}
function openGallery(group, index) {
  collection = group;
  displayPhoto(index);
  gallery.showModal();
  gallery.scrollTop = 0;
}
places.forEach((button, i) => button.addEventListener('click', () => openGallery(places, i)));
products.forEach((card, i) => {
  card.addEventListener('click', () => openGallery(products, i));
});
$('.prev', gallery).addEventListener('click', () => displayPhoto(photoIndex - 1));
$('.next', gallery).addEventListener('click', () => displayPhoto(photoIndex + 1));
gallery.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') displayPhoto(photoIndex - 1);
  if (e.key === 'ArrowRight') displayPhoto(photoIndex + 1);
});
let touchStart;
$('.photo-frame').addEventListener('touchstart', e => { touchStart = e.touches[0]; }, {passive:true});
$('.photo-frame').addEventListener('touchend', e => {
  if (!touchStart) return;
  const dx = e.changedTouches[0].clientX - touchStart.clientX;
  const dy = e.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) displayPhoto(photoIndex + (dx < 0 ? 1 : -1));
  touchStart = null;
});
$('#photo-book').addEventListener('click', () => {
  gallery.close();
  if (collection === places) openBooking('general');
  else if (photoIndex === products.length - 1) openBooking('contacto');
  else openBooking('asesoria', $('h4', products[photoIndex]).textContent);
});

// Tomamos los nombres, las duraciones y los precios de las tarjetas.
const booking = $('#booking-modal');
const form = $('#booking-form');
const select = $('#booking-service');
const services = new Map();
for (const card of $$('#consultorio article, #group-services article')) {
  const medical = card.closest('#consultorio');
  const badge = $('header > span', card).textContent;
  const footer = $('footer > span', card).textContent;
  services.set($('[data-book]', card).dataset.book, {
    group: medical ? 'Oftalmología' : 'Optometría',
    name: $('h3,h4', card).textContent,
    duration: medical ? footer : badge,
    price: medical ? badge + ' COP' : footer
  });
}
services.set('asesoria', {
  group: 'Óptica', name: 'Asesoría de monturas', duration: '30 min', price: 'Sin costo'
});
for (const group of ['Oftalmología', 'Optometría', 'Óptica']) {
  const options = document.createElement('optgroup');
  options.label = group;
  services.forEach((service, code) => {
    if (service.group === group) options.append(new Option(service.name, code));
  });
  select.append(options);
}

// Una cita de ejemplo en memoria, solo mientras la pestaña siga abierta.
let appointment = null;
let productName = '';
let days = [];
let dayIndex = 0;
let hour = '';
const perPage = 5;
const formatDay = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});
const formatMonth = new Intl.DateTimeFormat('es-CO', {month: 'long', year: 'numeric', timeZone:'UTC'});
const capitalize = value => value[0].toUpperCase() + value.slice(1);
function availableDays() {
  // La fecha de referencia es la de Bogotá, incluso en otro huso horario.
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota' }).format(new Date());
  const day = new Date(today + 'T12:00:00Z');
  const available = [];
  while (available.length < 25) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (day.getUTCDay() === 0 || ['01-01', '12-25'].includes(day.toISOString().slice(5,10))) continue;
    available.push(new Date(day));
  }
  return available;
}
function showStep(id, label, title) {
  $$('.booking-body', booking).forEach(panel => panel.hidden = panel.id !== id);
  $('#step-label').textContent = label;
  $('#modal-title').textContent = title;
  if (!booking.open) booking.showModal();
  booking.scrollTop = 0;
  $('#modal-title').focus({preventScroll: true});
}
function showTimes() {
  const times = $('#times');
  const saturday = days[dayIndex].getUTCDay() === 6;
  const variant = (days[dayIndex].getUTCDate() + select.selectedIndex) % 2;
  const morning = variant ? ['8:00', '9:30', '11:00'] : ['8:30', '10:00', '11:30'];
  const afternoon = variant ? ['1:30', '3:00', '4:30'] : ['2:00', '3:30', '5:00'];
  const slots = morning.map(t => t + ' a. m.');
  if (!saturday) slots.push(...afternoon.map(t => t + ' p. m.'));
  times.replaceChildren();
  for (const time of slots) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = time;
    button.setAttribute('aria-pressed', String(hour === time));
    button.addEventListener('click', () => {
      hour = time;
      for (const slot of times.children) slot.setAttribute('aria-pressed', String(slot === button));
      $('#continue').disabled = false;
    });
    times.append(button);
  }
  $('#continue').disabled = !hour;
}
function showDays() {
  const start = dayIndex - dayIndex % perPage;
  const current = days[dayIndex];
  $('#dates-label').textContent = capitalize(formatMonth.format(current));
  $('#earlier').disabled = start === 0;
  $('#later').disabled = start + perPage >= days.length;
  const dates = $('#dates');
  dates.replaceChildren();
  days.slice(start, start + perPage).forEach((day, i) => {
    const button = document.createElement('button');
    const number = document.createElement('strong');
    const weekday = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][day.getUTCDay()];
    const month = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][day.getUTCMonth()];
    button.type = 'button';
    number.textContent = day.getUTCDate();
    button.append(weekday, number, month);
    button.setAttribute('aria-label', formatDay.format(day));
    button.setAttribute('aria-pressed', String(day === current));
    button.addEventListener('click', () => {
      if (dayIndex === start + i) return;
      dayIndex = start + i;
      hour = '';
      $('#dates-label').textContent = capitalize(formatMonth.format(day));
      for (const date of dates.children) date.setAttribute('aria-pressed', String(date === button));
      showTimes();
    });
    dates.append(button);
  });
  showTimes();
}
function changePage(delta) {
  dayIndex = dayIndex - dayIndex % perPage + delta * perPage;
  hour = '';
  showDays();
}
$('#earlier').addEventListener('click', () => changePage(-1));
$('#later').addEventListener('click', () => changePage(1));
function currentProduct() {
  return select.value === 'asesoria' ? productName : '';
}
function showService() {
  const service = services.get(select.value);
  $('#appointment-meta').textContent = [service.duration, service.price, currentProduct()].filter(Boolean).join(' · ');
}
select.addEventListener('change', () => {
  hour = '';
  showService();
  showTimes();
});
function showCalendar() {
  showService();
  showDays();
  showStep('booking-slot', 'Paso 1 de 2 · Sede Usaquén', appointment ? 'Reprogramar cita' : 'Agendar cita');
}
function openBooking(code, product = '') {
  select.value = code;
  days = availableDays();
  productName = product;
  dayIndex = 0;
  hour = '';
  form.reset();
  clearErrors();
  showCalendar();
}
function slotInfo() {
  return { code: select.value, product: currentProduct(), date: days[dayIndex], time: hour };
}
function summary(root, info) {
  const service = services.get(info.code);
  root.replaceChildren();
  const line = (text, tag = 'p') => {
    const node = document.createElement(tag);
    node.textContent = text;
    root.append(node);
  };
  line(service.name + (info.product ? ' · ' + info.product : ''), 'h3');
  line(capitalize(formatDay.format(info.date)));
  line([info.time, service.duration, service.price].map(value => value.replaceAll(' ', '\u00a0')).join(' · '));
  line('Cra. 15 # 116-24 · Consultorio\u00a0402');
}
$('#continue').addEventListener('click', () => {
  if (!hour) return;
  summary($('#review'), slotInfo());
  $('button[type="submit"]', form).textContent = appointment ? 'Guardar cambio' : 'Confirmar cita';
  showStep('booking-form', 'Paso 2 de 2 · Sede Usaquén', 'Datos de contacto');
});
$('#back').addEventListener('click', showCalendar);
const patient = $('#patient');
const phone = $('#phone');
function error(input, message) {
  input.setAttribute('aria-invalid', String(!!message));
  $('#' + input.getAttribute('aria-describedby')).textContent = message;
}
function clearErrors() {
  error(patient, '');
  error(phone, '');
}
for (const input of [patient, phone]) input.addEventListener('input', () => error(input, ''));
$('#example').addEventListener('click', () => {
  patient.value = 'Natalia Rojas';
  phone.value = '300 000 0000';
  clearErrors();
});
function showReceipt() {
  summary($('#receipt'), appointment);
  showStep('booking-success', 'Demostración · Sede Usaquén', 'Cita confirmada');
  const check = document.createElement('span');
  check.setAttribute('aria-hidden', 'true');
  check.className = 'material-symbols-outlined';
  check.textContent = 'check_circle';
  $('#modal-title').prepend(check);
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!hour) return;
  const validName = /^(?=.{2,75}$)[\p{L}][\p{L}\p{M} ’'.-]*$/u.test(patient.value.trim()) &&
    (patient.value.match(/\p{L}/gu) || []).length >= 2;
  const number = phone.value.replace(/[\s()-]/g, '').replace(/^\+?57/, '');
  const validNumber = /^3\d{9}$/.test(number);
  error(patient, validName ? '' : 'Escribe un nombre válido.');
  error(phone, validNumber ? '' : 'Ingresa 10 dígitos, empezando por 3.');
  if (!validName || !validNumber) {
    (validName ? phone : patient).focus();
    return;
  }
  appointment = slotInfo();
  form.reset();
  $('#start-booking span:last-child').textContent = 'Mi cita';
  showReceipt();
});
$('#reschedule').addEventListener('click', () => openBooking(appointment.code, appointment.product));
$('#cancel').addEventListener('click', () =>
  showStep('booking-cancel', 'Demostración', '¿Cancelar tu cita?'));
$('#keep').addEventListener('click', showReceipt);
$('#remove').addEventListener('click', () => {
  appointment = null;
  $('#start-booking span:last-child').textContent = 'Agendar cita';
  showStep('booking-empty', 'Demostración', 'Cita cancelada');
});
$('#restart').addEventListener('click', () => openBooking('general'));
booking.addEventListener('close', () => form.reset());
$$('[data-book]').forEach(button => button.addEventListener('click', () => {
  if (button.id === 'start-booking' && appointment) showReceipt();
  else openBooking(button.dataset.book);
}));

