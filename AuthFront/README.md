# AuthFront (Vite + React)

Minimal demo app that provides Login, Register and Protected buttons. Both Login and Register open the same child modal.

Prerequisites
- Node.js installed (>=16 recommended)

Install & run (PowerShell)

```
cd "d:/Personal Projects/app/AuthFront"
npm install
npm run dev
```

Usage
- Click Login or Register to open the modal. Both use the same child component.
- Login sends POST to: `http://localhost:5226/api/Auth/login` with JSON { userName, password } and expects { "token": "" }.
- Register sends POST to: `http://localhost:5226/api/Auth/register` with JSON { userName, password } and expects a created user object in response.
- After successful Login the token is stored in a global state exposed from `src/App.jsx` (and persisted to localStorage as `auth_token`).
- Protected button tries to call `http://localhost:5226/api/Auth/protected` with Authorization: Bearer <token> header and shows the response.

Example curl (login):

```
curl http://localhost:5226/api/Auth/login --request POST --header "Content-Type: application/json" --data "{\"userName\": \"\", \"password\": \"\"}"
```

```
# Expected login response
{
  "token": "..."
}
```

Notes
- If your API uses different paths or names, edit `src/components/AuthModal.jsx` and `src/App.jsx` accordingly.
