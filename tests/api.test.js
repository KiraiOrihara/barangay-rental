import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { app } from '../server.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve, reject) => {
  server.close((error) => {
    if (error) reject(error);
    else resolve();
  });
}));

test('equipment API supports CRUD and rejects invalid equipment', async () => {
  const listResponse = await fetch(`${baseUrl}/api/items`);
  assert.equal(listResponse.status, 200);
  assert.equal((await listResponse.json()).length, 3);

  const createdResponse = await fetch(`${baseUrl}/api/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Folding table',
      description: 'Table for community events',
      category: 'Tables',
      rate: 75,
      quantity: 6,
    }),
  });
  assert.equal(createdResponse.status, 201);
  const createdItem = await createdResponse.json();

  const invalidResponse = await fetch(`${baseUrl}/api/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Invalid item',
      description: 'Bad rate',
      category: 'Tables',
      rate: 'invalid',
      quantity: 1,
    }),
  });
  assert.equal(invalidResponse.status, 400);
  assert.ok((await invalidResponse.json()).errors.rate);

  const updateResponse = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Updated folding table',
      description: 'Updated event table',
      category: 'Tables',
      rate: 90,
      quantity: 5,
    }),
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).rate, 90);

  const getResponse = await fetch(`${baseUrl}/api/items/${createdItem.id}`);
  assert.equal((await getResponse.json()).name, 'Updated folding table');

  const deleteResponse = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 204);
  assert.equal((await fetch(`${baseUrl}/api/items/${createdItem.id}`)).status, 404);
});
