# Todo API (Test)

Very simple Todo API for testing, backed by a JSON file.

## Setup

```bash
npm install
npm start
```

Server runs at `http://localhost:7400`.

## Endpoints

- `GET /health`
- `GET /todos`
- `GET /todos/:id`
- `GET /todos/:id/details`
- `POST /todos`
- `PUT /todos/:id`
- `PATCH /todos/:id`
- `DELETE /todos/:id`

## Example payload

```json
{
  "title": "My task",
  "completed": false
}
```

Notes:
- Data is stored in `db.json` (document-style JSON store).
- This emulates a simple non-relational DB for local testing.
