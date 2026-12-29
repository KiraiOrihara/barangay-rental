import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const initialItems = [
  {
    name: 'Tent',
    description: 'Good for outdoor events.',
    category: 'Tents',
    rate: 500,
    quantity: 4,
    image: 'assets/tent.jpeg',
  },
  {
    name: 'Monobloc chair',
    description: 'Plastic chair for gatherings.',
    category: 'Chairs',
    rate: 10,
    quantity: 100,
    image: 'assets/chair.jpeg',
  },
  {
    name: 'Sound system',
    description: 'Speakers and a microphone.',
    category: 'Sound systems',
    rate: 800,
    quantity: 2,
    image: 'assets/sound.jpeg',
  },
];

export const createDatabase = (databasePath) => {
  if (databasePath !== ':memory:') {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  }

  const database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      rate REAL NOT NULL CHECK (rate > 0),
      quantity INTEGER NOT NULL CHECK (quantity >= 0),
      image TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
  `);

  const itemCount = database.prepare('SELECT COUNT(*) AS count FROM items').get().count;
  if (itemCount === 0) {
    const insertItem = database.prepare(`
      INSERT INTO items (name, description, category, rate, quantity, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const item of initialItems) {
      insertItem.run(
        item.name,
        item.description,
        item.category,
        item.rate,
        item.quantity,
        item.image,
      );
    }
  }

  const updateImage = database.prepare(`
    UPDATE items SET image = ? WHERE name = ? AND image = ?
  `);
  updateImage.run('assets/tent.jpeg', 'Tent', 'assets/tent.png');
  updateImage.run('assets/tent.jpeg', 'Tent', '');
  updateImage.run('assets/chair.jpeg', 'Monobloc chair', '');
  updateImage.run('assets/sound.jpeg', 'Sound system', '');

  return database;
};
