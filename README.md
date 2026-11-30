# Setha Shoes — Online Shoe Store

This project adapts the uploaded Mini E-commerce reference to the existing Setha Task Manager hosting setup. It uses Vue 3 + Vite for the storefront and admin dashboard, Node.js + Express + Mongoose for the API, and MongoDB Atlas for data.

## Features

- Public storefront with shoe catalog, product images, prices, category, and available sizes.
- Shopping cart with quantity controls.
- Customer checkout form that creates an order.
- Admin dashboard at `/admin/` to add, edit, and delete products and view orders.
- Admin API routes protected by `ADMIN_KEY` (sent in an `x-admin-key` header).
- API health check at `/api/health`.

## Project folders

- `frontend/` — customer storefront.
- `admin/` — admin dashboard.
- `api/` — Express API and MongoDB models/routes.

## Local setup

### 1. API

```bash
cd api
npm install
cp .env.example .env
```

Edit `api/.env` and set your real MongoDB Atlas connection string and a long private `ADMIN_KEY`. Do not share or commit `.env`.

```bash
npm start
```

The API listens on `127.0.0.1:3100` by default. Test `http://127.0.0.1:3100/api/health`.

To add the included sample shoes once:

```bash
npm run seed
```

### 2. Storefront

```bash
cd frontend
npm ci
npm run dev
```

### 3. Admin dashboard

```bash
cd admin
npm ci
npm run dev
```

The admin dashboard uses the same-origin `/api` path in production. For local development, set `VITE_API_URL=http://127.0.0.1:3100` in each app's `.env` file. Vite dev server proxying is not configured in this starter, so direct API URL is used for local testing.

## Production build

Build each Vue app:

```bash
cd frontend
npm ci
npm run build

cd ../admin
npm ci
npm run build
```

The storefront build is in `frontend/dist/`; the admin build is in `admin/dist/` and has the `/admin/` base path.

## Existing AWS VPS deployment (no Docker required)

This plan uses a separate API port `3100` so the existing Task Manager API on port `3000` can remain online while the shoe store is tested.

1. Copy this project to the VPS, for example `/home/ubuntu/setha-shoe-store`.
2. Create `api/.env` from `.env.example`; set `PORT=3100`, the MongoDB Atlas `MONGODB_URI`, and a strong unique `ADMIN_KEY`.
3. Install and start the API:

   ```bash
   cd /home/ubuntu/setha-shoe-store/api
   npm install
   pm2 start server.js --name setha-shoe-api
   pm2 save
   ```

4. Build the two Vue apps with `npm ci` and `npm run build` in each app folder.
5. Copy the built files:

   ```bash
   sudo mkdir -p /var/www/setha-shoes /var/www/setha-shoes-admin
   sudo cp -r /home/ubuntu/setha-shoe-store/frontend/dist/. /var/www/setha-shoes/
   sudo cp -r /home/ubuntu/setha-shoe-store/admin/dist/. /var/www/setha-shoes-admin/
   sudo chown -R www-data:www-data /var/www/setha-shoes /var/www/setha-shoes-admin
   ```

6. Update the existing Nginx site config. Keep your current `server_name` and existing Certbot HTTPS configuration. In the HTTPS server block, use these locations:

   ```nginx
   root /var/www/setha-shoes;
   index index.html;

   location / {
       try_files $uri $uri/ /index.html;
   }

   location = /admin {
       return 301 /admin/;
   }

   location /admin/ {
       alias /var/www/setha-shoes-admin/;
       index index.html;
       try_files $uri $uri/ /admin/index.html;
   }

   location /api/ {
       proxy_pass http://127.0.0.1:3100;
       proxy_http_version 1.1;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
   }
   ```

   Do not remove the Certbot-managed `listen 443 ssl` and certificate lines. Keep the HTTP-to-HTTPS redirect server block.

7. Validate and reload Nginx:

   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

8. Test:

   - Storefront: `https://setha-devops.duckdns.org`
   - Admin: `https://setha-devops.duckdns.org/admin/`
   - API health: `https://setha-devops.duckdns.org/api/health`

9. Once all tests pass, you can decide whether to stop the old Task Manager PM2 process. Do not delete it until the new shoe store is confirmed working.

## Important notes

- This starter accepts orders but does not process online payments. Contact customers to confirm orders and payment/delivery details.
- Keep `ADMIN_KEY` secret. Use a long random value and do not put it in GitHub or frontend source code.
- Use trusted HTTPS image URLs for product photos. The sample images are remote Unsplash images and require an internet connection.
- Back up MongoDB Atlas data regularly before replacing or deleting products.
- The sample is a learning project, not a complete production commerce platform. Add stronger admin authentication, rate limiting, order status management, and payment integration before accepting real payments.
