import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createDatabase } from '../database.js';
import { createApp } from '../server.js';

let database;
let server;
let baseUrl;

before(async () => {
  database = createDatabase(':memory:');
  server = createApp(database).listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
  database.close();
});

test('accounts authenticate and protect equipment changes', async () => {
  const listResponse = await fetch(`${baseUrl}/api/items`);
  assert.equal(listResponse.status, 200);
  const listedItems = await listResponse.json();
  assert.equal(listedItems.length, 3);
  assert.deepEqual(
    listedItems.map(({ image }) => image),
    ['assets/tent.jpeg', 'assets/chair.jpeg', 'assets/sound.jpeg'],
  );
  for (const asset of [
    'tent.jpeg',
    'tent.mp3',
    'chair.jpeg',
    'chair.mp3',
    'sound.jpeg',
    'sound.mp3',
  ]) {
    const assetResponse = await fetch(`${baseUrl}/assets/${asset}`);
    assert.equal(assetResponse.status, 200, `${asset} should be served`);
  }

  const unauthenticatedCreate = await fetch(`${baseUrl}/api/items`, {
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
  assert.equal(unauthenticatedCreate.status, 401);

  const invalidRegistration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: '', email: 'bad', password: 'short' }),
  });
  assert.equal(invalidRegistration.status, 400);

  const registerResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Test User',
      email: ' Test.User@example.com ',
      password: 'correct horse battery',
    }),
  });
  assert.equal(registerResponse.status, 201);
  assert.equal((await registerResponse.json()).user.email, 'test.user@example.com');
  const storedCredentials = database.prepare(`
    SELECT password_salt, password_hash FROM users WHERE email = ?
  `).get('test.user@example.com');
  assert.notEqual(storedCredentials.password_hash, 'correct horse battery');
  assert.equal(storedCredentials.password_hash.length, 128);
  assert.equal(storedCredentials.password_salt.length, 32);

  const duplicateResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Duplicate User',
      email: 'test.user@example.com',
      password: 'correct horse battery',
    }),
  });
  assert.equal(duplicateResponse.status, 409);

  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test.user@example.com', password: 'wrong password' }),
  });
  assert.equal(badLogin.status, 401);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'TEST.USER@example.com', password: 'correct horse battery' }),
  });
  assert.equal(loginResponse.status, 200);
  const cookie = loginResponse.headers.get('set-cookie').split(';')[0];
  assert.match(loginResponse.headers.get('set-cookie'), /HttpOnly/);
  assert.notEqual(
    database.prepare('SELECT token_hash FROM sessions').get().token_hash,
    cookie.split('=')[1],
  );
  assert.equal((await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } })).status, 200);

  const createResponse = await fetch(`${baseUrl}/api/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      name: 'Folding table',
      description: 'Table for community events',
      category: 'Tables',
      rate: 75,
      quantity: 6,
    }),
  });
  assert.equal(createResponse.status, 201);
  const item = await createResponse.json();

  const invalidUpdate = await fetch(`${baseUrl}/api/items/${item.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      name: 'Invalid table',
      description: 'Bad rate',
      category: 'Tables',
      rate: 'invalid',
      quantity: 6,
    }),
  });
  assert.equal(invalidUpdate.status, 400);
  assert.ok((await invalidUpdate.json()).errors.rate);

  const updateResponse = await fetch(`${baseUrl}/api/items/${item.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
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

  const deleteResponse = await fetch(`${baseUrl}/api/items/${item.id}`, {
    method: 'DELETE',
    headers: { Cookie: cookie },
  });
  assert.equal(deleteResponse.status, 204);

  const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: cookie },
  });
  assert.equal(logoutResponse.status, 204);
  assert.equal((await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } })
    .then((response) => response.json())).user, null);
});

test('equipment records persist across SQLite connections', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'barangay-rental-'));
  const databasePath = path.join(directory, 'test.db');
  try {
    const firstConnection = createDatabase(databasePath);
    firstConnection.prepare(`
      INSERT INTO items (name, description, category, rate, quantity)
      VALUES (?, ?, ?, ?, ?)
    `).run('Stored item', 'Persists after closing', 'Tables', 25, 4);
    firstConnection.prepare(`
      UPDATE items SET image = ? WHERE name = ?
    `).run('assets/tent.png', 'Tent');
    firstConnection.prepare(`
      UPDATE items SET image = '' WHERE name IN (?, ?)
    `).run('Monobloc chair', 'Sound system');
    firstConnection.close();

    const secondConnection = createDatabase(databasePath);
    assert.equal(
      secondConnection.prepare('SELECT COUNT(*) AS count FROM items').get().count,
      4,
    );
    assert.equal(
      secondConnection.prepare('SELECT name FROM items WHERE id = 4').get().name,
      'Stored item',
    );
    assert.equal(
      secondConnection.prepare('SELECT image FROM items WHERE name = ?').get('Tent').image,
      'assets/tent.jpeg',
    );
    assert.equal(
      secondConnection.prepare('SELECT image FROM items WHERE name = ?')
        .get('Monobloc chair').image,
      'assets/chair.jpeg',
    );
    assert.equal(
      secondConnection.prepare('SELECT image FROM items WHERE name = ?')
        .get('Sound system').image,
      'assets/sound.jpeg',
    );
    secondConnection.close();
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
