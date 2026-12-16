# Backend

## Run it

Make sure Node.js and MongoDB are installed or that you have a MongoDB Atlas connection.

Install the backend dependencies:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Seed the database with the sample coffee products:

```bash
npm run seed
```

Start the server:

```bash
npm run dev
```

The server runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

## Structure

```text
backend/
├── config/
│   └── pricing.js                 Pricing, sizes, grinds and promo codes
├── middleware/
│   ├── errorHandler.js            Central error handling
│   └── validateId.js              MongoDB ID validation
├── models/
│   ├── Product.js                 Product schema
│   └── Order.js                   Order schema
├── routes/
│   ├── products.js                Product GET and POST routes
│   ├── products.update-delete.js  Product PUT and DELETE routes
│   └── orders.js                  Order routes
├── tests/
│   ├── database.test.js           Database and schema tests
│   └── api.test.js                API and error-handling tests
├── utils/
│   ├── httpError.js               HTTP error utility
│   └── pricing.js                 Price calculation utilities
├── app.js                         Express application setup
├── server.js                      Server startup and database connection
├── seed.js                        Database seeding script
├── data.js                        Sample coffee products
├── package.json                   Dependencies and npm scripts
├── package-lock.json              Dependency lock file
└── README.md                      Backend documentation
```

## API Routes

### Products

- `GET /api/products` — Get all products (supports roast and inStock filters).
- `GET /api/products/:id` — Get one product.
- `POST /api/products` — Add a new product.
- `PUT /api/products/:id` — Update a product.
- `DELETE /api/products/:id` — Delete a product.

### Orders

- `GET /api/orders` — Get all orders.
- `GET /api/orders/:id` — Get one order.
- `POST /api/orders` — Create an order. Card payments require `cardLast4` and `cardExp` (`MM/YY`); full card numbers and CVCs are never stored.
- `PUT /api/orders/:id` — Update order information or status.
- `DELETE /api/orders/:id` — Delete an eligible order.

### Accounts

- `POST /api/users/register` — Create an account with name, email, phone, street address, city, postal code and password.
- `POST /api/users/login` — Sign in; the response includes saved contact details for checkout autofill.

## Testing

Run the database tests:

```bash
npm run test:db
```

Run the API tests:

```bash
npm run test:api
```

These tests cover database schemas, sample data, API validation, error handling, and order operations.

## Rules for everyone

- Keep database connection settings inside `.env`. Never commit `.env` or expose the MongoDB connection string.
- Use Mongoose models for database operations.
- Keep product routes and order routes separated.
- Validate IDs and request data before performing database operations.
- Calculate prices, discounts, and shipping fees on the backend instead of trusting values sent by the client.
- Use the shared pricing configuration in `config/pricing.js` for sizes, grind options, shipping fees and promo codes.
- Use the central error handler for consistent API error responses.
- Run the relevant tests after making backend changes.