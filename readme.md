# Noroff EP – E-commerce Project

## Project Overview
This project is a full-stack e-commerce application developed as part of the Noroff Exam Project.
It includes a backend API, an admin management panel, and a customer-facing storefront.

The system supports products, users, orders, memberships, authentication, and role-based access control.

---

## Project Structure
This repository contains three applications:

- `/noroff-ep-ecommerce/backend` – Backend API (Node.js + Express + MySQL)
- `/admin-frontend` – Admin panel (Express + EJS)
- `/front-end` – Customer storefront

---

## Technologies Used

### Backend
- Node.js
- Express
- MySQL
- Sequelize ORM
- JWT Authentication

### Admin Frontend
- Express
- EJS Templates
- Axios
- Bootstrap

### Storefront
- JavaScript
- HTML / CSS
- Fetch API

---

## Database Design
The database follows **3rd Normal Form (3NF)** and is designed to preserve historical accuracy.

Main tables include:
- users
- roles
- memberships
- products
- brands
- categories
- carts
- cart_items
- orders
- order_items

Orders and order items store snapshot values (product name, price, membership discount) to ensure data integrity even if products or memberships change later.

---

## Running the Backend
```bash
cd noroff-ep-ecommerce/backend
npm install
npm run dev
Backend runs on http://localhost:3000


## Running the Frontend
cd front-end
npm install
npm run dev


