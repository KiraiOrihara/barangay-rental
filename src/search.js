import { matches } from './filters.js';

const form = document.querySelector('#filter-form');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const noResults = document.querySelector('#no-results');
const loadError = document.querySelector('#load-error');
const loadingStatus = document.querySelector('#loading-status');
const itemList = document.querySelector('#item-list');
let cards = [];

const createCard = (item) => {
  const card = document.createElement('li');
  card.dataset.category = item.category;

  const article = document.createElement('article');
  const image = document.createElement(item.image ? 'img' : 'div');
  image.className = item.image ? 'photo' : 'photo placeholder';
  if (item.image) {
    image.src = item.image;
    image.alt = item.name;
  } else {
    image.textContent = 'Photo coming soon';
  }

  const heading = document.createElement('h3');
  const name = document.createElement('a');
  name.href = `item.html?id=${encodeURIComponent(item.id)}`;
  name.textContent = item.name;
  heading.append(name);

  const description = document.createElement('p');
  description.textContent = item.description;

  const price = document.createElement('p');
  price.className = 'price';
  price.textContent = `${new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(item.rate)} per day`;

  const quantity = document.createElement('span');
  quantity.className = 'badge';
  quantity.textContent = item.quantity > 0 ? `${item.quantity} available` : 'Currently unavailable';
  quantity.classList.toggle('badge-unavailable', item.quantity === 0);

  const details = document.createElement('a');
  details.className = 'button';
  details.href = name.href;
  details.textContent = 'View details';

  article.append(image, heading, description, price, quantity, details);
  card.append(article);
  return card;
};

const applyFilters = () => {
  let shown = 0;
  cards.forEach((card) => {
    const item = {
      name: card.querySelector('h3').textContent,
      description: card.querySelector('p').textContent,
      category: card.dataset.category,
    };
    card.hidden = !matches(item, search.value, category.value);
    if (!card.hidden) shown += 1;
  });
  noResults.hidden = shown > 0;
};

const loadItems = async () => {
  loadingStatus.hidden = false;
  itemList.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch('/api/items');
    if (!response.ok) {
      throw new Error(`Could not load equipment (HTTP ${response.status}).`);
    }

    const items = await response.json();
    itemList.replaceChildren(...items.map(createCard));
    cards = itemList.querySelectorAll('li');
    applyFilters();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    loadError.textContent = `${error.message} Make sure the server is running with npm start.`;
    loadError.hidden = false;
  } finally {
    loadingStatus.hidden = true;
    itemList.setAttribute('aria-busy', 'false');
  }
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  applyFilters();
});

search.addEventListener('input', applyFilters);
category.addEventListener('change', applyFilters);

const clearFilters = () => {
  form.reset();
  applyFilters();
};

document.querySelector('#clear').addEventListener('click', clearFilters);
document.querySelector('#empty-clear').addEventListener('click', clearFilters);

loadItems();
