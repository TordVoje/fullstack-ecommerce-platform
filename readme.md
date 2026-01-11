# Full-Stack E-commerce Application

A full-stack e-commerce application featuring a backend API, an admin
management panel, and a customer-facing storefront.

The system supports products, users, orders, memberships, authentication,
and role-based access control.
This project was completed as part of an exam and reflects my ability to design and implement a structured full-stack application.

## Project Overview
The application is built with a clear separation between backend logic,
administrative tools, and the public storefront.

It focuses on maintainable architecture, relational data modeling, and
real-world e-commerce concepts such as historical order accuracy and role
management.

## Technologies Used

### Backend
- Node.js
- Express
- MySQL
- Sequelize ORM
- JWT Authentication

### Admin Panel
- Express
- EJS Templates
- Axios
- Bootstrap

### Storefront
- JavaScript
- HTML / CSS
- Fetch API


## Database Design
The database follows Third Normal Form (3NF) and is designed to preserve
historical accuracy.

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

Orders and order items store snapshot values (product name, price, membership
discount) to ensure data integrity even if products or memberships change
after the order is placed.


## What This Project Demonstrates
- Full-stack application architecture
- RESTful API design
- Authentication and role-based access control
- Relational database modeling
- Separation of concerns between backend, admin tools, and storefront
- Handling real-world data consistency challenges


## Running the Project Locally

### Backend

    cd backend
    npm install
    npm run dev

Backend runs on:
http://localhost:3000

### Frontend (Storefront)

    cd front-end
    npm install
    npm run dev

Frontend runs on:
http://localhost:3001

## Possible Improvements
- Add automated tests
- Improve error handling and validation
- Implement pagination and filtering
- Add persistent user sessions
