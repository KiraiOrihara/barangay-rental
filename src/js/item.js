const itemDetails = document.querySelector('#item-details');
const itemError = document.querySelector('#item-error');
const rentalForm = document.querySelector('#rental-form');
const quantityInput = rentalForm.elements.quantity;
const calculateButton = rentalForm.querySelector('button[type="submit"]');
const image = document.querySelector('#item-image');
const audio = document.querySelector('#item-audio');

const formatPeso = (amount) => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
}).format(amount);

const getItem = async () => {
  const itemId = new URLSearchParams(window.location.search).get('id');
  let response;

  if (itemId) {
    response = await fetch(`/api/items/${encodeURIComponent(itemId)}`);
  } else {
    response = await fetch('/api/items');
  }
  if (!response.ok) {
    throw new Error(`Could not load equipment (HTTP ${response.status}).`);
  }

  const result = await response.json();
  const item = Array.isArray(result)
    ? result.find((candidate) => candidate.name === 'Tent')
    : result;
  if (!item) {
    throw new Error('This equipment could not be found.');
  }
  return item;
};

const renderItem = (item) => {
  document.title = `${item.name} - Barangay Equipment Rental`;
  document.querySelector('#item-name').textContent = item.name;
  document.querySelector('#item-price').textContent = `${formatPeso(item.rate)} per day`;
  document.querySelector('#item-quantity').textContent = `${item.quantity} available`;
  document.querySelector('#item-description').textContent = item.description;
  document.querySelector('#item-caption').textContent = item.name;

  if (item.image) {
    image.src = item.image;
    image.alt = item.name;
    image.hidden = false;
  } else {
    image.hidden = true;
  }

  rentalForm.dataset.rate = item.rate;
  rentalForm.dataset.available = item.quantity;
  quantityInput.max = item.quantity;
  quantityInput.value = item.quantity > 0 ? '1' : '';
  calculateButton.disabled = item.quantity < 1;

  const audioSource = item.image?.replace(/\.(?:jpe?g|png|webp)$/i, '.mp3');
  if (audioSource && audioSource !== item.image) {
    audio.src = audioSource;
    audio.setAttribute('aria-label', `${item.name} audio description`);
    audio.hidden = false;
  }

  itemDetails.hidden = false;
};

try {
  renderItem(await getItem());
} catch (error) {
  if (!(error instanceof Error)) throw error;
  itemError.textContent = `${error.message} Return to the equipment list and try again.`;
  itemError.hidden = false;
}
