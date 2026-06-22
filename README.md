# 🏋️ IronFuel Nutrition — Full-Stack E-Commerce Web Application

A full-stack e-commerce web application for an online **gym supplement store**, built with the **MERN** stack
(MongoDB, Express.js, React.js, Node.js) for the UKI Kilinochchi Full-Stack Web Development assignment (Cohort-08).

Customers can browse supplements, register/log in, manage a cart and wishlist, and submit product requests for
admin approval. Admins manage the product catalog, review requests, accept/reject them, and manage customer accounts
from a dashboard.

---

## 📖 Table of Contents
- [Selected Theme](#-selected-theme)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Frontend Setup](#-frontend-setup)
- [Backend Setup](#-backend-setup)
- [Database Setup](#-database-setup)
- [Environment Variables](#-environment-variables)
- [Default Login Details](#-default-login-details)
- [Main Workflow](#-main-workflow)
- [Security](#-security--validation)
- [Challenges Faced](#-challenges-faced)
- [Future Improvements](#-future-improvements)

---

## 🎯 Selected Theme
**Online Gym Supplement Store** — "IronFuel Nutrition". Products are organised into categories such as Whey Protein,
Mass Gainer, Pre-Workout, BCAA & Amino Acids, Creatine, Vitamins & Minerals, Fat Burner, and Accessories.

## 🛠 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), React Router DOM, Axios, Tailwind CSS, React Hooks, React Icons, React Toastify |
| Backend | Node.js, Express.js, JWT authentication, bcryptjs, express-validator, helmet, express-rate-limit |
| Database | MongoDB (Mongoose ODM) — MongoDB Atlas recommended |
| File Storage | AWS S3 (user profile picture uploads via `multer-s3`) |
| Email | Nodemailer (contact form + request status notifications) |

**Brand colours:** `#FFC6A8` (peach) and `#741A2F` (maroon) — implemented as a custom Tailwind theme.

---

## 📁 Project Structure
```
ironfuel/
├── assignment-details.md
├── README.md
├── .gitignore
├── backend/
│   ├── server.js
│   ├── config/        # MongoDB + AWS S3 connections
│   ├── models/        # User, Product, Cart, Wishlist, Request
│   ├── middleware/     # JWT auth, admin guard, S3 upload, error handler
│   ├── controllers/    # Route logic
│   ├── routes/         # Express routers
│   ├── utils/          # Validators, mailer
│   └── seed/seed.js    # Creates default admin + sample products
└── frontend/
    ├── index.html
    ├── tailwind.config.js
    └── src/
        ├── api/axios.js        # Axios instance with JWT interceptor
        ├── context/            # Auth & Cart context (global state)
        ├── components/         # Navbar, Footer, ProductCard, route guards...
        └── pages/
            ├── (Home, Login, Register, Products, ProductDetails,
            │    Cart, Wishlist, Profile, MyRequests, Contact)
            └── admin/ (AdminLogin, Dashboard, Products, Requests, Users)
```

---

## 💻 Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env      # set VITE_API_URL to your backend URL
npm run dev                # starts Vite dev server on http://localhost:5173
```

## 🖥 Backend Setup
```bash
cd backend
npm install
cp .env.example .env      # fill in MongoDB, JWT, AWS S3, SMTP values
npm run seed                # creates default admin account + sample products
npm run dev                 # starts the API with nodemon on http://localhost:5000
```

## 🗄 Database Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) (or run MongoDB locally).
2. Create a database user and copy the connection string into `MONGO_URI` in `backend/.env`.
3. Whitelist your IP address (or `0.0.0.0/0` for development) in Atlas Network Access.
4. Run `npm run seed` from the `backend` folder to create the default admin and sample products.

## 🔑 Environment Variables
See `backend/.env.example` and `frontend/.env.example` for the full list. **No secret values are committed** —
copy the example files to `.env` and fill in your own credentials locally. Required backend variables:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Token signing secret & expiry |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_REGION` / `AWS_S3_BUCKET_NAME` | Profile picture storage in S3 |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Nodemailer (optional — emails are skipped if unset) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used once by `npm run seed` to create the admin account |

## 👤 Default Login Details
After running `npm run seed` with the example `.env` values:

- **Admin:** `admin@ironfuel.com` / `Admin@12345` (login at `/admin/login`)
- **Customer:** register a new account from `/register`

⚠️ Change the default admin password immediately in a real deployment.

---

## 🔄 Main Workflow
1. **Customer** registers/logs in → browses products (search, filter by category, paginated) → adds items to
   cart or wishlist → submits a **product request** from the cart with an optional note.
2. **Admin** logs in at `/admin/login` → views dashboard statistics → manages the product catalog (create,
   edit, delete) → reviews pending requests → **accepts or rejects** each request with an optional comment
   (stock is deducted automatically on acceptance, and the customer is notified by email if SMTP is configured).
3. **Customer** checks `My Requests` to see live status updates (pending / accepted / rejected) and the admin's
   response.
4. **Admin** can also search/manage customers and ban/unban accounts from the Users tab.

## 🔐 Security & Validation
- Passwords hashed with **bcryptjs** (12 salt rounds); password field never returned by the API.
- **JWT** authentication with expiry; `helmet` security headers; `express-rate-limit` on auth routes to slow
  brute-force attempts; `express-mongo-sanitize` to block NoSQL injection; JSON body size limited.
- Role-based access control (`user` vs `admin`) enforced on every protected route.
- Full validation on both the frontend (instant feedback) and backend (`express-validator` + Mongoose schema
  rules) — required fields, email format, password length & confirm-match, 10-digit phone format, image type/size,
  price/stock checks, empty-cart-before-request, duplicate email/cart/wishlist prevention.
- All API responses follow a consistent `{ success, message, ...data }` JSON shape with clear, professional
  error messages.

## 🧩 Challenges Faced
- Designing a single Mongoose `Request` schema that snapshots product name/price at request time, so historical
  requests stay accurate even if a product is later edited or removed.
- Wiring `multer-s3` to stream profile picture uploads directly to AWS S3 without touching the server's disk,
  while still validating file type and size on both the client and server.
- Keeping cart/wishlist badge counts in sync across pages without prop-drilling — solved with a small
  `CartContext` that any page can refresh after a mutation.

## 🚀 Future Improvements

- Add Stripe/PayHere payment integration for direct checkout instead of an admin-approval request flow.
- Add order history analytics and CSV export to the admin dashboard.
- Add unit/integration tests (Jest + Supertest) for backend routes.

---

Prepared for: **UKI Kilinochchi — AI Enabled Full-Stack Web Development, Cohort-08**
