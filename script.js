// Сюда вставьте адрес сервиса форм (например, https://formspree.io/f/ВАШ_КОД)
const FORM_ENDPOINT = '';
const CUR = '€';
 
const menu = {
  'Кофе': [['Эспрессо','30 мл',2.5],['Капучино','250 мл',3.8],['Флэт уайт','двойной эспрессо и молоко',4.2],['Раф ванильный','сливки и ваниль',4.8],['Фильтр','зерно недели',3.5],['Колд брю','настаиваем 16 часов',4.5]],
  'Не кофе': [['Какао','на тёмном шоколаде',4],['Матча латте','японская матча',4.5],['Чай в чайнике','чёрный, зелёный, травяной',3.5],['Лимонад','лимон и базилик',4]],
  'Еда': [['Круассан','на сливочном масле',3],['Булочка с корицей','сливочный крем',3.8],['Сырники','сметана и ягоды',7.5],['Тост с авокадо','яйцо пашот',8.5],['Сэндвич','курица и песто',7],['Чизкейк','баскский',5.5]]
};
const beans = [['Эфиопия Сидамо','Жасмин, персик, лимон. Для фильтра.',11],['Колумбия Уила','Карамель, красное яблоко. Универсальный.',10],['Бразилия Сантос','Орех, молочный шоколад. Для эспрессо.',9]];
 
const $ = s => document.querySelector(s);
const price = n => n.toFixed(2).replace('.', ',') + ' ' + CUR;
 
function show(cat) {
  $('#dishes').innerHTML = menu[cat].map(([n,d,p]) => `<li><span>${n}<small>${d}</small></span><b>${price(p)}</b></li>`).join('');
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat));
}
Object.keys(menu).forEach(cat => {
  const b = document.createElement('button');
  b.className = 'btn'; b.textContent = cat; b.onclick = () => show(cat);
  $('#tabs').append(b);
});
show('Кофе');
 
$('#beanList').innerHTML = beans.map(([n,d,p]) => `<article class="bean"><h3>${n}</h3><p>${d}</p><p><b>${price(p)}</b></p><button class="btn" data-bean="${n}">Добавить в заказ</button></article>`).join('');
$('#beanList').onclick = e => {
  const name = e.target.dataset.bean;
  if (!name) return;
  const o = $('#order');
  o.value += (o.value ? '\n' : '') + `Зёрна «${name}», 250 г`;
  $('#delivery').scrollIntoView();
};
 
const nav = $('#nav'), burger = $('#burger');
const toggle = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? '✕' : '☰'; };
burger.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) toggle(false); };
// Прячем ссылки в бургер только когда скрипт точно работает
document.documentElement.classList.add('js');
 
const now = new Date();
$('[type=date]').min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$('#year').textContent = now.getFullYear();
 
document.querySelectorAll('form').forEach(form => form.onsubmit = async e => {
  e.preventDefault();
  const out = form.querySelector('output'), btn = form.querySelector('button');
  if (!FORM_ENDPOINT) { out.textContent = 'Демо-режим: заявка не отправлена. Позвоните нам.'; return; }
  btn.disabled = true; out.textContent = 'Отправляем…';
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error();
    out.textContent = form.dataset.ok; form.reset();
  } catch {
    out.textContent = 'Не отправилось. Попробуйте ещё раз или позвоните нам.';
  }
  btn.disabled = false;
});
 