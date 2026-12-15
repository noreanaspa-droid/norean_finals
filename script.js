const products = {
  lipstick: { name: 'Dream Date Lipstick', price: 199, image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=160&q=70' },
  foundation: { name: 'Cloud Nine Foundation', price: 299, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=160&q=70' },
  blush: { name: 'First Crush Blush', price: 149, image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=160&q=70' },
  eyeshadow: { name: 'Daydream Palette', price: 249, image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=160&q=70' }
};

const bag = new Map();
document.documentElement.classList.add('js-enabled');
const bagCount = document.querySelector('#bag-count');
const bagItems = document.querySelector('#bag-items');
const bagEmpty = document.querySelector('#bag-empty');
const drawerFooter = document.querySelector('#drawer-footer');
const bagTotal = document.querySelector('#bag-total');
const drawer = document.querySelector('#bag-drawer');
const backdrop = document.querySelector('#drawer-backdrop');
const toast = document.querySelector('#toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function openBag() {
  backdrop.hidden = false;
  requestAnimationFrame(() => backdrop.classList.add('is-open'));
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  drawer.inert = false;
  document.body.classList.add('drawer-open');
  document.querySelector('#close-bag').focus();
}

function closeBag() {
  backdrop.classList.remove('is-open');
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.inert = true;
  document.body.classList.remove('drawer-open');
  window.setTimeout(() => { backdrop.hidden = true; }, 250);
  document.querySelector('#open-bag').focus();
}

function renderBag() {
  const entries = [...bag.entries()];
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  bagCount.textContent = itemCount;
  bagEmpty.hidden = entries.length > 0;
  drawerFooter.hidden = entries.length === 0;
  bagItems.replaceChildren();
  bagTotal.textContent = `₱${total.toLocaleString('en-PH')}`;

  for (const [id, quantity] of entries) {
    const product = products[id];
    const item = document.createElement('div');
    item.className = 'bag-item';
    item.innerHTML = `
      <img class="bag-thumb" src="${product.image}" alt="">
      <div>
        <h3>${product.name}</h3>
        <p>₱${product.price.toLocaleString('en-PH')}</p>
        <div class="quantity-controls" aria-label="Quantity for ${product.name}">
          <button type="button" data-quantity="${id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
          <span>${quantity}</span>
          <button type="button" data-quantity="${id}" data-change="1" aria-label="Add one ${product.name}">+</button>
          <button class="remove-item" type="button" data-remove="${id}" aria-label="Remove ${product.name} from bag">Remove</button>
        </div>
      </div>
      <span class="bag-line-total">₱${(product.price * quantity).toLocaleString('en-PH')}</span>`;
    bagItems.append(item);
  }
}

document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.add;
    bag.set(id, (bag.get(id) || 0) + 1);
    renderBag();
    showToast(`${products[id].name} added to your bag ♡`);
  });
});

document.querySelector('#open-bag').addEventListener('click', openBag);
document.querySelector('#close-bag').addEventListener('click', closeBag);
document.querySelector('#continue-shopping').addEventListener('click', closeBag);
backdrop.addEventListener('click', closeBag);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawer.classList.contains('is-open')) closeBag();
});

bagItems.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.change) {
    const id = button.dataset.quantity;
    const nextQuantity = (bag.get(id) || 0) + Number(button.dataset.change);
    if (nextQuantity > 0) bag.set(id, nextQuantity);
    else bag.delete(id);
  } else if (button.dataset.remove) {
    bag.delete(button.dataset.remove);
  }
  renderBag();
});

document.querySelector('#checkout').addEventListener('click', () => {
  if (bag.size === 0) return;
  const itemCount = [...bag.values()].reduce((sum, quantity) => sum + quantity, 0);
  bag.clear();
  renderBag();
  closeBag();
  showToast(`Order placed! Thank you for choosing GlowBelle ♡ (${itemCount} ${itemCount === 1 ? 'item' : 'items'})`);
});

renderBag();