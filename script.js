// Сюда вставьте адрес сервиса форм (например, https://formspree.io/f/ВАШ_КОД)
const FORM_ENDPOINT = '';
const CUR = '€';
const FEE = 3, FREE_FROM = 25, MIN_ORDER = 10;
let cart = {}, atDelivery = false;

const menu = {
  'Кофе': [['Эспрессо','30 мл',2.5],['Капучино','250 мл',3.8],['Флэт уайт','двойной эспрессо и молоко',4.2],['Раф ванильный','сливки и ваниль',4.8],['Фильтр','зерно недели',3.5],['Колд брю','настаиваем 16 часов',4.5]],
  'Не кофе': [['Какао','на тёмном шоколаде',4],['Матча латте','японская матча',4.5],['Чай в чайнике','чёрный, зелёный, травяной',3.5],['Лимонад','лимон и базилик',4]],
  'Еда': [['Круассан','на сливочном масле',3],['Булочка с корицей','сливочный крем',3.8],['Сырники','сметана и ягоды',7.5],['Тост с авокадо','яйцо пашот',8.5],['Сэндвич','курица и песто',7],['Чизкейк','баскский',5.5]]
};
const beans = [['Эфиопия Сидамо','Жасмин, персик, лимон. Для фильтра.',11],['Колумбия Уила','Карамель, красное яблоко. Универсальный.',10],['Бразилия Сантос','Орех, молочный шоколад. Для эспрессо.',9]];

const $ = s => document.querySelector(s);
const price = n => n.toFixed(2).replace('.', ',') + ' ' + CUR;

function show(cat) {
  $('#dishes').innerHTML = menu[cat].map(([n,d,p]) => `<li class="${cart[n] ? 'picked' : ''}"><span>${n}<small>${d}</small><b>${price(p)}</b></span><span data-slot="${n}">${control(n)}</span></li>`).join('');
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat));
}
Object.keys(menu).forEach(cat => {
  const b = document.createElement('button');
  b.className = 'btn'; b.textContent = cat; b.onclick = () => show(cat);
  $('#tabs').append(b);
});
show('Кофе');

const beanKey = n => `Зёрна «${n}», 250 г`;
$('#beanList').innerHTML = beans.map(([n,d,p]) => `<article class="bean"><h3>${n}</h3><p>${d}</p><p><b>${price(p)}</b></p><span data-slot="${beanKey(n)}"></span></article>`).join('');

const prices = {};
Object.values(menu).flat().forEach(([n,,p]) => prices[n] = p);
beans.forEach(([n,,p]) => prices[beanKey(n)] = p);


try {
  const saved = JSON.parse(localStorage.getItem('cart')) || {};
  for (const [n, q] of Object.entries(saved)) if (n in prices && q > 0) cart[n] = Math.min(20, Math.floor(q));
} catch {}

function control(n) {
  const q = cart[n];
  return q ? `<span class="qty"><button type="button" data-d="-1" aria-label="Убрать ${n}">−</button><b>${q}</b><button type="button" data-d="1" aria-label="Добавить ${n}">+</button></span>`
    : `<button type="button" class="btn" data-d="1">Добавить</button>`;
}
const subtotal = () => Object.entries(cart).reduce((sum, [n, q]) => sum + prices[n] * q, 0);
const total = () => subtotal() + (subtotal() >= FREE_FROM ? 0 : FEE);

function renderBar() {
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  $('#cartbar').hidden = !count || atDelivery;
  $('#cartbar').textContent = `Корзина: ${count} шт. на ${price(subtotal())}. Оформить`;
}

function renderCart() {
  const sum = subtotal(), lines = Object.entries(cart);
  $('#cart').innerHTML = lines.length
    ? lines.map(([n, q]) => `<li><span>${n}<small>${price(prices[n] * q)}</small></span><span data-slot="${n}"></span></li>`).join('')
    : '<li>Пока пусто. Нажмите «Добавить» у любого блюда.</li>';
  const hint = sum < MIN_ORDER ? `До минимального заказа не хватает ${price(MIN_ORDER - sum)}`
    : sum < FREE_FROM ? `Ещё ${price(FREE_FROM - sum)}, и доставка бесплатная` : 'Доставка бесплатная';
  $('#totals').innerHTML = lines.length ? `<p>Доставка: ${price(total() - sum)}</p><p><b>Итого: ${price(total())}</b></p><p>${hint}</p>` : '';
  $('#send').disabled = sum < MIN_ORDER;
  $('#send').textContent = sum < MIN_ORDER ? `Минимальный заказ ${price(MIN_ORDER)}` : `Оформить заказ на ${price(total())}`;
  document.querySelectorAll('[data-slot]').forEach(el => el.innerHTML = control(el.dataset.slot));
  document.querySelectorAll('#dishes li, .bean').forEach(el => el.classList.toggle('picked', !!cart[el.querySelector('[data-slot]').dataset.slot]));
  renderBar();
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {}
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-d]');
  if (!btn) return;
  const n = btn.closest('[data-slot]').dataset.slot, d = btn.dataset.d, box = btn.closest('#dishes, #beanList, #cart');
  cart[n] = Math.min(20, (cart[n] || 0) + Number(d));
  if (cart[n] <= 0) delete cart[n];
  $('#orderForm output').textContent = '';
  renderCart();
  // возвращаем фокус тем, кто управляет с клавиатуры
  if (e.detail === 0) (box.querySelector(`[data-slot="${n}"] [data-d="${d}"]`) || box.querySelector(`[data-slot="${n}"] button`))?.focus();
});

$('#terms').textContent = `Ежедневно 9:00–21:00, за 40–60 минут, до 5 км. Доставка ${price(FEE)}, бесплатно от ${price(FREE_FROM)}.`;
renderCart();
if ('IntersectionObserver' in window) new IntersectionObserver(([x]) => { atDelivery = x.isIntersecting; renderBar(); }).observe($('#delivery'));

const nav = $('#nav'), burger = $('#burger');
const toggle = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? '✕' : '☰'; };
burger.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) toggle(false); };
// Прячем ссылки в бургер только когда скрипт точно работает
document.documentElement.classList.add('js');

const now = new Date();
$('[type=date]').min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

document.querySelectorAll('form').forEach(form => form.onsubmit = async e => {
  e.preventDefault();
  const isOrder = form.id === 'orderForm';
  if (isOrder && subtotal() < MIN_ORDER) return;
  const out = form.querySelector('output'), btn = form.querySelector('button');
  if (!FORM_ENDPOINT) { out.textContent = 'Демо-режим: заявка не отправлена. Позвоните нам.'; return; }
  btn.disabled = true; out.textContent = 'Отправляем…';
  const data = new FormData(form);
  if (isOrder) {
    data.append('order', Object.entries(cart).map(([n, q]) => `${n} × ${q}`).join('\n'));
    data.append('total', price(total()));
  }
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error();
    out.textContent = form.dataset.ok; form.reset();
    if (isOrder) { cart = {}; renderCart(); }
  } catch {
    out.textContent = 'Не отправилось. Попробуйте ещё раз или позвоните нам.';
  }
  btn.disabled = false;
  if (isOrder) renderCart();
});