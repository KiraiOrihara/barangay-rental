# Barangay Equipment Rental

## Run the application

Install dependencies once with `npm install`, then start the Express server:

```sh
npm start
```

Open <http://localhost:3000>. The equipment list and Add item form use the REST API, so run the page through this server instead of opening the HTML files directly.

Equipment and user accounts are stored in `data/rental.db` and remain after server restarts. The database is created and seeded with sample equipment on the first start. Node.js 22.13 or newer is required for the built-in SQLite module.

## Project documentation

The course-template documentation draft is available as a fixed-layout [PDF](./docs/Barangay%20Equipment%20Rental.pdf) and an editable [Microsoft Word document](./docs/Barangay%20Equipment%20Rental.docx). The team must review and personalize it, complete the 4–5-member roster and GitHub usernames, record actual individual contributions, complete peer evaluations, and sign/date the certification before submitting.

## Equipment API

All routes use JSON:

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/items` | List equipment |
| GET | `/api/items/:id` | Get one item |
| POST | `/api/items` | Create an item |
| PUT | `/api/items/:id` | Replace an item's editable fields |
| DELETE | `/api/items/:id` | Delete an item |

Create and update requests require a logged-in account and the fields `name`, `description`, `category`, `rate`, and `quantity`. Rate must be a positive number; quantity must be a whole number of zero or more.

## Accounts

- `POST /api/auth/register` creates an account with `fullName`, `email`, and a password of at least 8 characters.
- `POST /api/auth/login` checks `email` and `password`, then sets an HttpOnly session cookie.
- `GET /api/auth/me` returns the signed-in account, or `null` when logged out.
- `POST /api/auth/logout` expires the session.

Passwords are salted and hashed with Node's `scrypt`. Sessions expire after 8 hours. Keep the SQLite database file private; for a deployed HTTPS site, set `NODE_ENV=production` so the session cookie is marked Secure.
