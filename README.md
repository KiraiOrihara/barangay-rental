# Barangay Equipment Rental

## Run the application

Install dependencies once with `npm install`, then start the Express server:

```sh
npm start
```

Open <http://localhost:3000>. The equipment list and Add item form use the REST API, so run the page through this server instead of opening the HTML files directly.

Equipment data is held in memory for this activity and resets when the server restarts.

## Equipment API

All routes use JSON:

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/items` | List equipment |
| GET | `/api/items/:id` | Get one item |
| POST | `/api/items` | Create an item |
| PUT | `/api/items/:id` | Replace an item's editable fields |
| DELETE | `/api/items/:id` | Delete an item |

Create and update requests require `name`, `description`, `category`, `rate`, and `quantity`. Rate must be a positive number; quantity must be a whole number of zero or more.
