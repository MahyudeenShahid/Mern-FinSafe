# Mern-FinSafe Backend

Minimal Express + TypeScript backend for Mern-FinSafe.

Getting started:

```bash
cp .env.example .env
# set MONGO_URI and JWT_SECRET in .env
npm install
npm run dev
```

API endpoints:
- `POST /api/auth/signup` { email, password, name }
- `POST /api/auth/login` { email, password }

Using MongoDB Atlas
-------------------

1. Create a free cluster at https://cloud.mongodb.com/ and create a database user with a password.
2. Whitelist your IP (or allow 0.0.0.0/0 for quick testing).
3. Click "Connect" → "Connect your application" and copy the connection string. Replace the default database name with `fin` or include it in the query string.
4. Put the connection string into your `.env` as `MONGO_URI` (see `.env.example` for the `mongodb+srv` format).

Example:
```text
MONGO_URI=mongodb+srv://myUser:myPassword@cluster0.abcd123.mongodb.net/fin?retryWrites=true&w=majority
JWT_SECRET=verysecret
PORT=4000
```

Notes
- For production, store environment variables in your hosting provider's config (Render, Heroku, Vercel server functions, etc.).
- Use a strong `JWT_SECRET` and rotate credentials if leaked.
