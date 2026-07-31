# Coffee Time - Interactive Coffee Shop Website

Coffee Time is a modern, responsive web application designed for a premium coffee shop experience. It features a full ordering system (cart functionality), a review system, and a dynamic history of orders, all built with a clean and professional architecture.

## Key Features

*   Dynamic Product Menu: Interactive menu where users can explore different coffee types with real-time quantity controls.
*   Persistent Shopping Cart: Integrated cart using localStorage and BroadcastChannel to synchronize data across multiple tabs and windows.
*   Order Management: Complete checkout process with a custom modal for user details, sending data to a Laravel + MySQL backend via a REST API.
*   Live Order History: Users can view their past orders, fetched dynamically from the database.
*   Real-time Rating System: A 5-star rating system with hover effects and real-time review updates without page refreshes.
*   Interactive Interface: Custom alerts, intersection observer animations for the "Our Story" section, and smooth micro-interactions.
*   Responsive Design: A sleek, friendly interface with consistent branding across all pages.

## Showcase

![Preview 1](assets/presentitive_image1.png)
![Preview 2](assets/presentitive_image2.png)
![Preview 3](assets/presentitive_image3.png)
![Preview 4](assets/presentitive_image4.png)
![Preview 5](assets/presentitive_image5.png)
![Preview 6](assets/presentitive_image6.png)
![Preview 7](assets/presentitive_image7.png)
![Preview 8](assets/presentitive_image8.png)

## Tech Stack

*   Frontend: HTML5, CSS3, and Vanilla JavaScript (ES6+).
*   Backend: Laravel 11 (PHP) powering a REST API for orders and reviews.
*   Database: MySQL storing orders and customer reviews, accessed through Eloquent ORM.
*   APIs: Laravel API routes (`/api/orders`, `/api/ratings`) returning JSON, validated with Form Requests and protected by custom middleware for admin-only endpoints.

## Development Highlights

*   Vanilla JS Implementation: No external libraries or frameworks used for the frontend logic, ensuring high performance and deep control over DOM manipulation.
*   Modular ES Modules: Frontend logic is split into focused, single-responsibility modules (cart, checkout, ratings, animations, etc.) using native `import`/`export`, loaded via `<script type="module">` — no bundler required.
*   Clean Architecture: Systematic separation of styling, logic, and presentation layers on the frontend, and MVC separation (Models, Controllers, Form Requests) on the backend.
*   Data Persistence: Use of sessionStorage and localStorage for user state management on the client, backed by a relational MySQL database on the server.
*   Security: Custom middleware protects the admin-only order-listing endpoint, input validation is enforced via Laravel Form Requests, and Eloquent's parameterized queries protect against SQL injection.
*   Modern JS Patterns: Use of async/await, fetch API, and real-time communication channels (BroadcastChannel).
*   Modern Backend Patterns: Eloquent models with automatic array/JSON casting, dedicated Form Request classes for validation, custom middleware for authorization, and CORS configuration for cross-origin API access.

## Requirements

*   PHP 8.2 or higher
*   Composer
*   MySQL 5.7 or higher
*   Local server environment (e.g., XAMPP, WAMP, or MAMP) for the frontend and MySQL

## Project Structure

```
Coffee_Shop_Website/
├── vanilla-js/
│   ├── index.html, pages/*.html      ← Frontend pages (served via XAMPP/Apache)
│   ├── css/                          ← Stylesheets
│   ├── functionalities/
│   │   └── js/                       ← Frontend logic, split into ES modules:
│   │       ├── config.js             ←   Shared API base URL + relative path helper
│   │       ├── alert.js              ←   Custom toast/alert component
│   │       ├── cors-warning.js       ←   file:// protocol warning banner
│   │       ├── footer.js             ←   Footer partial loader
│   │       ├── navigation.js         ←   Mobile nav toggle + data-target buttons
│   │       ├── cart.js               ←   Cart state, add-to-cart, cart rendering, nav badge
│   │       ├── order-checkout.js     ←   Checkout modal, validation, order submission
│   │       ├── orders-history.js     ←   Order history fetching + rendering
│   │       ├── animations.js         ←   "Our Story" section animations
│   │       └── ratings.js            ←   Star rating input, review submission, reviews display
│   └── php-server/                   ← Laravel application (the API backend)
│       ├── app/Http/Controllers/Api/ ← OrderController, RatingController
│       ├── app/Http/Requests/        ← StoreOrderRequest, StoreRatingRequest
│       ├── app/Http/Middleware/      ← CheckAdminPassword
│       ├── app/Models/                ← Order, Rating
│       ├── database/migrations/      ← Schema definitions for orders & ratings tables
│       └── routes/api.php            ← /api/orders, /api/ratings route definitions
```

## How to Run

1.  Clone the repository into your local server directory (e.g., `C:\xampp\htdocs\`).
2.  Set up the Laravel backend:
    ```bash
    cd vanilla-js/php-server
    composer install
    copy .env.example .env
    php artisan key:generate
    ```
3.  Configure your database credentials and admin password in `.env`:
    ```env
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=coffee_shop
    DB_USERNAME=root
    DB_PASSWORD=

    ADMIN_PASSWORD=CoffeeTime+2025!
    ```
4.  Ensure your Apache and MySQL servers (via XAMPP) are running, then create the database schema:
    ```bash
    php artisan migrate
    ```
5.  Start the Laravel API server:
    ```bash
    php artisan serve
    ```
6.  Access the site via your local server URL (e.g., `http://localhost/Coffee_Shop_Website/vanilla-js/`). The frontend is served by Apache/XAMPP, while the API runs separately via `php artisan serve` on `http://127.0.0.1:8000`.

> **Note:** Both servers need to be running at the same time — XAMPP (Apache + MySQL) serves the website itself, while `php artisan serve` runs the Laravel API that the site's JavaScript calls for placing orders, fetching order history, and submitting/viewing ratings.

---
Created by SebiSomu