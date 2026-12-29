import { matches } from './filters.js';

const form = document.querySelector('#filter-form');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const noResults = document.querySelector('#no-results');
const cards = document.querySelectorAll('.cards li');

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

form.addEventListener('submit', (event) => {
  event.preventDefault();
  applyFilters();
});

category.addEventListener('change', applyFilters);

document.querySelector('#clear').addEventListener('click', () => {
  form.reset();
  applyFilters();
});
