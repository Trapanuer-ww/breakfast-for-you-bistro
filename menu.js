const dishes = [
  {name:'Сырники', photo:'syrniki', info:'Из творога, с домашней сметаной', extras:['Домашняя сметана']},
  {name:'Рыбный боул', photo:'bowl', info:'Рыба, яйца и помидор', extras:['Яйца','Помидор']},
  {name:'Брускетта', photo:'toast', info:'Поджаренный хлеб, рыба, помидор и творожный сыр', extras:['Помидор','Творожный сыр']}
];
const el = id => document.getElementById(id);
const choices = dishes.map(d => new Set(d.extras));
let current = 0;
let message = '';
el('cards').innerHTML = dishes.map((d,i) => `<label class="card"><input type="radio" name="dish" value="${i}" ${i===0?'checked':''}><img src="photos/${d.photo}.jpg" alt=""><strong>${d.name}</strong><small>${d.info}</small></label>`).join('');
function showExtras(){
  el('featured').src = 'photos/'+dishes[current].photo+'.jpg';
  el('featured').alt = dishes[current].name;
  el('extras').replaceChildren(...dishes[current].extras.map(item => {
    const label = document.createElement('label');
    label.className = 'pill';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = choices[current].has(item);
    box.onchange = () => box.checked ? choices[current].add(item) : choices[current].delete(item);
    label.append(box,' '+item);
    return label;
  }));
}
el('cards').onchange = event => {current = Number(event.target.value); showExtras();};
showExtras();
el('menu').onsubmit = event => {
  event.preventDefault();
  const additions = [...choices[current]].map(x => x.toLowerCase());
  const base = ['сырники','рыбный боул','брускетта'][current];
  const detail = additions.length ? additions.join(', ') : ['без сметаны','без яиц и помидора','без помидора и творожного сыра'][current];
  message = 'Мой завтрак — '+base+' ('+detail+'). Из напитков — '+new FormData(el('menu')).get('drink').toLowerCase()+'. ♡';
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
