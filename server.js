import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT) || 3000;
const publicDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src');

let nextId = 4;
let items = [
  {
    id: 1,
    name: 'Tent',
    description: 'Good for outdoor events.',
    category: 'Tents',
    rate: 500,
    quantity: 4,
    image: 'assets/tent.png',
  },
  {
    id: 2,
    name: 'Monobloc chair',
    description: 'Plastic chair for gatherings.',
    category: 'Chairs',
    rate: 10,
    quantity: 100,
    image: '',
  },
  {
    id: 3,
    name: 'Sound system',
    description: 'Speakers and a microphone.',
    category: 'Sound systems',
    rate: 800,
    quantity: 2,
    image: '',
  },
];

app.use(express.json({ limit: '20kb' }));

const validateItem = (item) => {
  const errors = {};

  if (typeof item.name !== 'string' || !item.name.trim()) {
    errors.name = 'Enter the item name.';
  }
  if (typeof item.description !== 'string' || !item.description.trim()) {
    errors.description = 'Enter a description.';
  }
  if (typeof item.category !== 'string' || !item.category.trim()) {
    errors.category = 'Choose a category.';
  }
  if (!Number.isFinite(item.rate) || item.rate <= 0) {
    errors.rate = 'Rate must be more than 0.';
  }
  if (!Number.isInteger(item.quantity) || item.quantity < 0) {
    errors.quantity = 'Quantity must be a whole number, 0 or more.';
  }

  return errors;
};

app.get('/api/items', (request, response) => {
  response.json(items);
});

app.get('/api/items/:id', (request, response) => {
  const item = items.find((entry) => entry.id === Number(request.params.id));
  if (!item) {
    response.status(404).json({ error: 'Item not found.' });
    return;
  }
  response.json(item);
});

app.post('/api/items', (request, response) => {
  const errors = validateItem(request.body ?? {});
  if (Object.keys(errors).length > 0) {
    response.status(400).json({ errors });
    return;
  }

  const item = {
    id: nextId,
    name: request.body.name.trim(),
    description: request.body.description.trim(),
    category: request.body.category.trim(),
    rate: request.body.rate,
    quantity: request.body.quantity,
    image: '',
  };
  nextId += 1;
  items.push(item);
  response.status(201).json(item);
});

app.put('/api/items/:id', (request, response) => {
  const index = items.findIndex((entry) => entry.id === Number(request.params.id));
  if (index === -1) {
    response.status(404).json({ error: 'Item not found.' });
    return;
  }

  const errors = validateItem(request.body ?? {});
  if (Object.keys(errors).length > 0) {
    response.status(400).json({ errors });
    return;
  }

  items[index] = {
    ...items[index],
    name: request.body.name.trim(),
    description: request.body.description.trim(),
    category: request.body.category.trim(),
    rate: request.body.rate,
    quantity: request.body.quantity,
  };
  response.json(items[index]);
});

app.delete('/api/items/:id', (request, response) => {
  const index = items.findIndex((entry) => entry.id === Number(request.params.id));
  if (index === -1) {
    response.status(404).json({ error: 'Item not found.' });
    return;
  }

  items.splice(index, 1);
  response.status(204).end();
});

app.use('/api', (request, response) => {
  response.status(404).json({ error: 'API endpoint not found.' });
});

app.use(express.static(publicDirectory));

app.use((error, request, response, next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    response.status(400).json({ error: 'Request body must contain valid JSON.' });
    return;
  }
  if (response.headersSent) {
    next(error);
    return;
  }
  console.error(error);
  response.status(500).json({ error: 'An unexpected server error occurred.' });
});

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] ?? '')) {
  app.listen(port, () => {
    console.log(`Barangay Rental server running at http://localhost:${port}`);
  });
}

export { app };
