# ☕ Coffee Lovers

## Project Overview

**Coffee Lovers** is a full-stack online coffee shop that allows customers to explore different coffee products, filter beans by roast type, add products to their shopping cart, and place orders.

The project provides a management interface that allows administrators to add, update, and delete products, as well as manage customer orders and track their status.

The application combines a responsive front-end with a Node.js and Express.js backend connected to a MongoDB database.

---



## Team Members

The project was developed collaboratively by a team of six members. Each member contributed to both the front-end and back-end development.

| No. | Full Name | Student ID | Main Contributions |
|---|---|---|---|
| 1 | Youssef Ehab Mohamed Abdelghany | 2403244266 | Frontend-Backend Integration using Fetch API and Frontend Integration. |
| 2 | Retag Ashraf Abdelhamid Maghraby | 2403247504 | Backend Setup, Express Server, MongoDB Connection, and Cart Frontend. |
| 3 | Kirolos Magdy Fakhry | 2403247848 | Second MongoDB Collection, PUT and DELETE API Routes, Error Handling, and Products Frontend. |
| 4 | Haneen Abdo Masoud Abdo | 2403254390 | MongoDB Models, Seed.js, Sample Data, and About Me Frontend Page. |
| 5 | Ahmed Yasser Ragab Hamida Abdelhamid | 2403251247 | GET and POST API Routes and Landing Page Frontend. |
| 6 | Melania Shawky Gadalla | 2406257029 | Management Page, Login and Registration Frontend, README, Testing, and Documentation. |
---

## Tech Stack

### Front-End
- HTML5
- CSS3
- JavaScript
- Fetch API
- LocalStorage
- Responsive Web Design

### Back-End
- Node.js
- Express.js
- MongoDB
- Mongoose
- RESTful API
- dotenv
- CORS

---

## Project Structure

```text
Coffee_Lovers/
│
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── js/
│   ├── images/
│   ├── Products/
│   ├── Cart/
│   ├── Login/
│   ├── Contact/
│   └── Manage/
│
├── backend/
│   ├── config/
│   ├── data.js
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## Installation & Setup

### Prerequisites

Before running the project, install:

1. **Node.js** (LTS version).
2. **MongoDB** (MongoDB Atlas or a local MongoDB installation).
3. **Git** (optional, for cloning the repository).

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Coffee_Lovers
```

### 2. Install Dependencies

Navigate to the backend directory:

```bash
cd backend
```

Install the required packages:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add the following variables:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Replace `your_mongodb_connection_string` with your actual MongoDB connection string.

**Important:** Never commit your `.env` file or expose database credentials.

### 4. Seed the Database

Run the following command to insert the sample coffee products into MongoDB:

```bash
npm run seed
```

### 5. Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5000
```

The backend also serves the frontend static files.

---

## API Documentation

Base URL:

```text
http://localhost:5000
```

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks whether the server is running and connected to MongoDB. |

### Products API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieves all products. |
| GET | `/api/products/:id` | Retrieves a specific product by ID. |
| POST | `/api/products` | Creates a new product. |
| PUT | `/api/products/:id` | Updates an existing product. |
| DELETE | `/api/products/:id` | Deletes a product. |

**Available Product Filters:**

- `roast`: Filters products by roast type.
- `inStock`: Filters products by availability.

Example:

```text
GET /api/products?roast=Medium%20roast&inStock=true
```

### Orders API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Retrieves all customer orders. |
| GET | `/api/orders/:id` | Retrieves a specific order by ID. |
| POST | `/api/orders` | Creates a new customer order. |
| PUT | `/api/orders/:id` | Updates order information or status. |
| DELETE | `/api/orders/:id` | Deletes an eligible order. |

**Available Order Filters:**

- `status`: Filters orders by their current status.

Example:

```text
GET /api/orders?status=pending
```

**Order Status Workflow:**

- Pending → Confirmed
- Pending → Cancelled
- Confirmed → Shipped
- Confirmed → Cancelled
- Shipped → Delivered

Only pending or cancelled orders can be deleted.

### Error Handling

The API handles common errors, including:

- Invalid IDs (400).
- Missing resources (404).
- Invalid input and validation errors (400).
- Duplicate product names (409).
- Invalid order status transitions (409).
- Unknown API routes (404).

---

## Screenshots

Screenshots of the main application pages in both Light Mode and Dark Mode.

### 1. Home Page

**Light Mode**

![Home Page - Light Mode](docs/screenshots/home-light.jpeg)

**Dark Mode**

![Home Page - Dark Mode](docs/screenshots/home-dark.jpeg)

### 2. Products Page

**Light Mode**

![Products Page - Light Mode](docs/screenshots/products-light.jpeg)

**Dark Mode**

![Products Page - Dark Mode](docs/screenshots/products-dark.jpeg)

### 3. Management Page

**Light Mode**

![Management Page - Light Mode](docs/screenshots/manage-light.png)

**Dark Mode**

![Management Page - Dark Mode](docs/screenshots/manage-dark.png)

---

## Testing

The project includes automated database and API tests using Node.js built-in test runner.

### Database Tests

```bash
npm run test:db
```

Tests include:
- Sample product data validation.
- Product schema validation.
- Saving and retrieving seeded products from an isolated MongoDB test database.

### API Tests

```bash
npm run test:api
```

Tests include:
- Invalid IDs and error handling.
- Invalid JSON requests.
- Unknown routes.
- Product update and validation.
- Product deletion.
- Order creation and lifecycle management.
- Order status validation.

---

## Project Features

- Responsive coffee shop interface.
- Light and Dark themes.
- Product listing and roast filters.
- Shopping cart and promo codes.
- Customer login and registration.
- MongoDB product and order storage.
- RESTful API integration.
- Product management dashboard.
- Order tracking and status management.
- Input validation and error handling.

---

**Coffee Lovers — Web Programming Project, 2026**
