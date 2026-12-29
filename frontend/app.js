const $ = s => document.querySelector(s);
const booking = $('#booking'), basket = $('#basket');
let menu = [], selected = 'All', cart = new Map();
const money = n => 'NPR ' + n.toLocaleString('en-IN');
function showBooking(){ $('.status', booking); booking.querySelector('.status').textContent=''; booking.showModal(); }
function renderMenu(){
  const categories = ['All', ...new Set(menu.map(d => d.category))];
  $('#filters').replaceChildren();
  categories.forEach(c => {
    const b = document.createElement('button'); b.textContent=c;
    b.className=c===selected?'active':''; b.setAttribute('aria-pressed',String(c===selected));
    b.onclick=()=>{selected=c;renderMenu()}; $('#filters').append(b);
  });
  $('#dishGrid').replaceChildren();
  menu.filter(d=>selected==='All'||d.category===selected).forEach(d=>{
    const card=document.createElement('article'); card.className='dish';
    const visual=document.createElement('div'); visual.className='dish-visual';
    const img=document.createElement('img'); img.src='assets/'+(d.id===7?'chilli':d.image)+'.jpg'; img.alt='Food photo for '+d.name; img.loading='lazy'; visual.append(img);
    const body=document.createElement('div');body.className='dish-body';
    const title=document.createElement('div');title.className='dish-title';
    const h=document.createElement('h3');h.textContent=d.name;
    const price=document.createElement('span');price.className='price';price.textContent=money(d.price);
    title.append(h,price);
    const desc=document.createElement('p');desc.textContent=d.description;
    const add=document.createElement('button');add.className='add';add.textContent='+ Add to basket';
    add.onclick=()=>{cart.set(d.id,(cart.get(d.id)||0)+1);updateBasket();add.textContent='Added ✓';setTimeout(()=>add.textContent='+ Add to basket',850)};
    body.append(title,desc,add);card.append(visual,body);$('#dishGrid').append(card);
  });
}
function updateBasket(){
  let total=0, count=0; const root=$('#basketItems');root.replaceChildren();
  cart.forEach((qty,id)=>{
    const d=menu.find(x=>x.id===id);if(!d)return;
    total+=d.price*qty;count+=qty;
    const row=document.createElement('div');row.className='basket-row';
    const label=document.createElement('span');label.textContent=d.name+' · '+money(d.price*qty);
    const controls=document.createElement('div');
    [-1,1].forEach(delta=>{const b=document.createElement('button');b.className='qty';b.textContent=delta<0?'−':'+';b.setAttribute('aria-label',(delta<0?'Remove one ':'Add one ')+d.name);b.onclick=()=>{let n=qty+delta;if(n<=0)cart.delete(id);else if(n<=20)cart.set(id,n);updateBasket()};controls.append(b)});
    row.append(label,controls);root.append(row);
  });
  if(!count){const p=document.createElement('p');p.className='empty';p.textContent='Your basket is empty.';root.append(p)}
  $('#count').textContent=count;$('#total').textContent='Total: '+money(total);
  $('#orderForm button').disabled=!count;
}
async function post(path,data){
  const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const result=await res.json();if(!res.ok)throw new Error(result.error||'Request failed');return result;
}
['#bookOpen','#heroBook','#visitBook'].forEach(s=>$(s).onclick=showBooking);
$('#basketOpen').onclick=()=>{basket.querySelector('.status').textContent='';updateBasket();basket.showModal()};
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#menuToggle').onclick=()=>{let open=$('#navLinks').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open))};
document.querySelectorAll('#navLinks a').forEach(a=>a.onclick=()=>{$('#navLinks').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false')});
$('#bookingForm').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget, status=form.querySelector('.status');
  try{await post('/api/reservations',Object.fromEntries(new FormData(form)));form.reset();status.textContent='Reservation request saved. Reference is stored with the restaurant.'}
  catch(err){status.textContent=err.message}
};
$('#orderForm').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,status=form.querySelector('.status');
  try{const result=await post('/api/orders',{name:new FormData(form).get('name'),items:[...cart].map(([id,quantity])=>({id,quantity}))});cart.clear();updateBasket();form.reset();status.textContent='Order request saved. Reference #'+result.id}
  catch(err){status.textContent=err.message}
};
fetch('/api/menu').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{menu=data;renderMenu();updateBasket()}).catch(()=>{$('#dishGrid').textContent='Menu could not load. Start the backend server and refresh.'});
