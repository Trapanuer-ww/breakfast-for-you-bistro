const dishes = [
  {name:'Сырники', photo:'syrniki', info:'Из творога, с домашней сметаной', extras:['Домашняя сметана']},
  {name:'Рыбный боул', photo:'bowl', info:'Рыба, яйца и помидор', extras:['Яйца','Помидор']},
  {name:'Брускетта', photo:'toast', info:'Поджаренный хлеб, рыба, помидор и творожный сыр', extras:['Помидор','Творожный сыр']}
];
const el = id => document.getElementById(id);
let message = '';
el('cards').innerHTML = dishes.map((dish, index) => `
  <div class="dish">
    <label class="card">
      <input type="checkbox" name="dish" value="${index}" ${index === 0 ? 'checked' : ''}>
      <img src="photos/${dish.photo}.jpg" alt=""><strong>${dish.name}</strong><small>${dish.info}</small>
      <span class="pick" aria-hidden="true"><span>Добавить</span><b>В заказе ✓</b></span>
    </label>
    <div class="ingredients options" role="group" aria-label="Ингредиенты блюда ${dish.name}" ${index === 0 ? '' : 'hidden'}>
      ${dish.extras.map(item => `<label class="pill"><input type="checkbox" name="extra-${index}" value="${item}" checked> ${item}</label>`).join('')}
    </div>
  </div>`).join('');

const orderButton = el('menu').querySelector('.action button');
el('cards').onchange = event => {
  const input = event.target;
  if (input.name !== 'dish') return;
  input.closest('.dish').querySelector('.ingredients').hidden = !input.checked;
  const selected = el('cards').querySelectorAll('[name=dish]:checked');
  const preview = input.checked ? input : selected[0];
  if (preview) {
    const dish = dishes[preview.value];
    el('featured').src = 'photos/' + dish.photo + '.jpg';
    el('featured').alt = dish.name;
  }
  updateOrder(selected);
};

function updateOrder(selected) {
  const names = Array.from(selected, input => dishes[input.value].name);
  el('selection').textContent = names.length ? 'В заказе: ' + names.join(', ') : 'Пока ничего не выбрано';
  orderButton.disabled = !selected.length;
  orderButton.textContent = selected.length ? 'Заказать завтрак' : 'Выбери блюдо';
}
updateOrder(el('cards').querySelectorAll('[name=dish]:checked'));

const withoutExtras = ['без сметаны', 'без яиц и помидора', 'без помидора и творожного сыра'];
el('menu').onsubmit = event => {
  event.preventDefault();
  const data = new FormData(el('menu'));
  const selected = data.getAll('dish');
  if (!selected.length) return;
  const lines = selected.map(index => {
    const extras = data.getAll('extra-' + index).map(item => item.toLowerCase());
    return dishes[index].name + ' — ' + (extras.join(', ') || withoutExtras[index]);
  });
  lines.push(data.get('drink'));
  const treats = data.getAll('treat');
  if (treats.length) lines.push('И ещё — ' + treats.join(' и ').toLowerCase() + ' ♡');
  message = ['Мой завтрак', ...lines].join('\n');
  el('receipt').textContent = message;
  el('menu').hidden = true; el('done').hidden = false;
  window.scrollTo(0,0); el('thanks').focus();
};
el('share').onclick = async () => {
  if(navigator.share){
    try {await navigator.share({text:message}); return;} catch(e){if(e.name==='AbortError') return;}
  }
  try {await navigator.clipboard.writeText(message); el('status').textContent='Заказ скопирован. Можно отправить повару ♡';}
  catch {el('fallback').hidden=false; el('fallback').value=message; el('fallback').select(); el('status').textContent='Скопируй заказ и отправь повару.';}
};
el('back').onclick = () => {
  el('done').hidden=true; el('menu').hidden=false; el('status').textContent=''; el('fallback').hidden=true;
  el('cards').querySelector(':checked').focus();
};
