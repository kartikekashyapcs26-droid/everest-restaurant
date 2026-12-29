# Everest Restaurant

A local restaurant website with a separate frontend, backend and SQLite database.

## Project folders

- `frontend/` — HTML, CSS, JavaScript and food photographs and photo credits
- `backend/server.py` — Python HTTP server and menu, reservation and order endpoints
- `database/schema.sql` — tables and sample menu data
- `database/everest.db` — created automatically on first run

## Run locally

Install Python 3.10 or newer. Open a terminal in this project folder and run

```powershell
python backend/server.py
```

Open http://127.0.0.1:8000 in your browser. Press Ctrl+C to stop the server.

The browser loads the frontend from the server and requests menu data from the backend. The backend saves reservation and order requests in SQLite. No additional Python packages are required.

## Customize

Edit the menu in the SQLite database after first run, or edit the seed rows in `database/schema.sql` before the first run. Existing menu rows are preserved on startup. Edit the restaurant text in `frontend/index.html`.

## Scope

This is a local demonstration. Menu prices, location and restaurant copy are illustrative. Dish ideas were inspired by public listings for Everest-named restaurants in Kathmandu, including the Pathao Everest Momo Center listing. Food photographs are from Wikimedia Commons and are not photographs of this restaurant. See frontend/credits.html for attribution and licenses. Orders and bookings are saved as requests, with no payment, notifications or staff dashboard. The built-in Python server is intended for local use.
