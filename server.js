import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import path from 'node:path';
import { promisify } from 'node:util';
import express from 'express';
import { createDatabase } from './database.js';
import { fileURLToPath } from 'node:url';

const scryptAsync = promisify(scrypt);
const sessionCookieName = 'barangay_session';
const sessionDurationMs = 8 * 60 * 60 * 1000;
const publicDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src');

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

const validateCredentials = (body) => {
  const errors = {};

  if (typeof body.fullName !== 'string' || !body.fullName.trim()) {
    errors.fullName = 'Enter your full name.';
  }
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    errors.email = 'Enter a valid email.';
  }
  if (typeof body.password !== 'string' || body.password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }

  return errors;
};

const getCookie = (request, name) => {
  const prefix = `${name}=`;
  const value = request.headers.cookie
    ?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);

  return value || null;
};

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export const createApp = (database) => {
  const app = express();
  const secureCookie = process.env.NODE_ENV === 'production' ? '; Secure' : '';

  const getCurrentUser = (request) => {
    const token = getCookie(request, sessionCookieName);
    if (!token) return null;

    const now = Date.now();
    database.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
    return database.prepare(`
      SELECT users.id, users.full_name AS fullName, users.email
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `).get(hashToken(token), now) ?? null;
  };

  const requireAuth = (request, response, next) => {
    const user = getCurrentUser(request);
    if (!user) {
      response.status(401).json({ error: 'Your session expired. Please log in again.' });
      return;
    }

    request.user = user;
    next();
  };

  app.use(express.json({ limit: '20kb' }));

  app.post('/api/auth/register', async (request, response, next) => {
    try {
      const body = request.body ?? {};
      const errors = validateCredentials(body);
      if (Object.keys(errors).length > 0) {
        response.status(400).json({ errors });
        return;
      }

      const fullName = body.fullName.trim();
      const email = body.email.trim().toLowerCase();
      const salt = randomBytes(16);
      const passwordHash = await scryptAsync(body.password, salt, 64);
      const result = database.prepare(`
        INSERT INTO users (full_name, email, password_salt, password_hash)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO NOTHING
        RETURNING id
      `).get(fullName, email, salt.toString('hex'), passwordHash.toString('hex'));
      if (!result) {
        response.status(409).json({ error: 'An account with that email already exists.' });
        return;
      }

      response.status(201).json({
        user: { id: result.id, fullName, email },
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/auth/login', async (request, response, next) => {
    try {
      const body = request.body ?? {};
      if (typeof body.email !== 'string' || typeof body.password !== 'string') {
        response.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = database.prepare(`
        SELECT id, full_name AS fullName, email, password_salt AS passwordSalt,
          password_hash AS passwordHash
        FROM users
        WHERE email = ?
      `).get(body.email.trim().toLowerCase());

      if (!user) {
        response.status(401).json({ error: 'Email or password is incorrect.' });
        return;
      }

      const salt = Buffer.from(user.passwordSalt, 'hex');
      const expectedHash = Buffer.from(user.passwordHash, 'hex');
      const actualHash = await scryptAsync(body.password, salt, expectedHash.length);
      if (!timingSafeEqual(expectedHash, actualHash)) {
        response.status(401).json({ error: 'Email or password is incorrect.' });
        return;
      }

      const token = randomBytes(32).toString('base64url');
      const expiresAt = Date.now() + sessionDurationMs;
      database.prepare(`
        INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)
      `).run(hashToken(token), user.id, expiresAt);
      response.setHeader(
        'Set-Cookie',
        `${sessionCookieName}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionDurationMs / 1000}${secureCookie}`,
      );
      response.json({ user: { id: user.id, fullName: user.fullName, email: user.email } });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/auth/me', (request, response) => {
    response.json({ user: getCurrentUser(request) });
  });

  app.post('/api/auth/logout', (request, response) => {
    const token = getCookie(request, sessionCookieName);
    if (token) {
      database.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    }
    response.setHeader(
      'Set-Cookie',
      `${sessionCookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureCookie}`,
    );
    response.status(204).end();
  });

  app.get('/api/items', (request, response) => {
    const items = database.prepare(`
      SELECT id, name, description, category, rate, quantity, image
      FROM items ORDER BY id
    `).all();
    response.json(items);
  });

  app.get('/api/items/:id', (request, response) => {
    const item = database.prepare(`
      SELECT id, name, description, category, rate, quantity, image
      FROM items WHERE id = ?
    `).get(Number(request.params.id));
    if (!item) {
      response.status(404).json({ error: 'Item not found.' });
      return;
    }
    response.json(item);
  });

  app.post('/api/items', requireAuth, (request, response) => {
    const body = request.body ?? {};
    const errors = validateItem(body);
    if (Object.keys(errors).length > 0) {
      response.status(400).json({ errors });
      return;
    }

    const result = database.prepare(`
      INSERT INTO items (name, description, category, rate, quantity, image)
      VALUES (?, ?, ?, ?, ?, '')
    `).run(body.name.trim(), body.description.trim(), body.category.trim(), body.rate, body.quantity);
    const item = database.prepare(`
      SELECT id, name, description, category, rate, quantity, image
      FROM items WHERE id = ?
    `).get(Number(result.lastInsertRowid));
    response.status(201).json(item);
  });

  app.put('/api/items/:id', requireAuth, (request, response) => {
    const id = Number(request.params.id);
    if (!database.prepare('SELECT id FROM items WHERE id = ?').get(id)) {
      response.status(404).json({ error: 'Item not found.' });
      return;
    }

    const body = request.body ?? {};
    const errors = validateItem(body);
    if (Object.keys(errors).length > 0) {
      response.status(400).json({ errors });
      return;
    }

    database.prepare(`
      UPDATE items
      SET name = ?, description = ?, category = ?, rate = ?, quantity = ?
      WHERE id = ?
    `).run(body.name.trim(), body.description.trim(), body.category.trim(), body.rate, body.quantity, id);
    const item = database.prepare(`
      SELECT id, name, description, category, rate, quantity, image
      FROM items WHERE id = ?
    `).get(id);
    response.json(item);
  });

  app.delete('/api/items/:id', requireAuth, (request, response) => {
    const result = database.prepare('DELETE FROM items WHERE id = ?').run(Number(request.params.id));
    if (result.changes === 0) {
      response.status(404).json({ error: 'Item not found.' });
      return;
    }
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

  return app;
};

export const startServer = () => {
  const rootDirectory = path.dirname(fileURLToPath(import.meta.url));
  const database = createDatabase(path.join(rootDirectory, 'data', 'rental.db'));
  const app = createApp(database);
  const port = Number(process.env.PORT) || 3000;

  return app.listen(port, () => {
    console.log(`Barangay Rental server running at http://localhost:${port}`);
  });
};

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] ?? '')) {
  startServer();
}
