# Shop — Full Stack e-commerce (Spring Boot + React)

E-commerce application to manage products, users and orders.

- **Backend:** Java 21, Spring Boot 4.2, Spring Data JPA (Hibernate), PostgreSQL 18, Flyway, Spring Security with JWT, springdoc-openapi.
- **Frontend:** React 19 + TypeScript (Vite), Material UI, React Router, Context API, `fetch`.
- **Tests:** JUnit 5, MockMvc, Testcontainers (real PostgreSQL), Mockito, JaCoCo; Vitest + React Testing Library.

Answers to the theoretical questions: [docs/theory-answers.md](docs/theory-answers.md).

## Run with Docker

Requires Docker.

```bash
cp .env.example .env    # then set JWT_SECRET (32+ chars) and, optionally, ADMIN_PASSWORD
docker compose up --build
```

| URL | What |
|---|---|
| http://localhost:3000 | Web app |
| http://localhost:8080/swagger-ui.html | API documentation (Swagger UI) |

Self-registration creates customers. To manage products, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`:
the API creates that admin account on startup if it does not exist.

## Run locally

**Backend** (requires JDK 21+ and Docker for the database container):

```bash
cd backend
export JWT_SECRET="any-value-with-at-least-32-characters"
./mvnw spring-boot:test-run      # starts PostgreSQL in a container through Testcontainers
```

To use your own PostgreSQL instead, set `DB_URL`, `DB_USER` and `DB_PASSWORD` and run `./mvnw spring-boot:run`.
Flyway creates the schema and a sample catalog.

**Frontend** (requires Node 22+):

```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173, proxies /api to localhost:8080
```

## Tests

```bash
cd backend && ./mvnw verify      # 19 tests; fails if line coverage drops below 80 %
cd frontend && npm test
```

The coverage report is written to `backend/target/site/jacoco/index.html`.
Integration tests run the whole application with MockMvc against a real PostgreSQL started by Testcontainers,
so Docker must be running.

## API

Interactive documentation: `/swagger-ui.html` (OpenAPI JSON at `/v3/api-docs`). Validation, not found and
conflict errors use the RFC 9457 problem detail format; validation errors add an `errors` map with one message per field.

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create a customer account; returns a JWT |
| POST | `/api/auth/login` | public | Validate credentials; returns a JWT |
| GET | `/api/products` | public | Search with `name`, `category`, `minPrice`, `maxPrice`, `page`, `size`, `sort` |
| GET | `/api/products/{id}` | public | Product detail |
| POST | `/api/products` | admin | Create a product |
| PUT | `/api/products/{id}` | admin | Update a product |
| DELETE | `/api/products/{id}` | admin | Delete a product (409 if it is part of an order) |
| POST | `/api/orders` | authenticated | Create an order: `{"items": [{"productId": 1, "quantity": 2}]}` |
| GET | `/api/orders` | authenticated | Order history of the authenticated user, newest first |

Send the token as `Authorization: Bearer <token>`.

## Screenshots

| Registration with validation | Product list | Search by category and price |
|---|---|---|
| ![Registration](docs/screenshots/01-register-validation.png) | ![Products](docs/screenshots/02-products.png) | ![Search](docs/screenshots/03-search-filters.png) |

| Product detail | Cart | Order history |
|---|---|---|
| ![Detail](docs/screenshots/04-product-detail.png) | ![Cart](docs/screenshots/05-cart.png) | ![Orders](docs/screenshots/06-order-history.png) |

| Mobile | Swagger UI |
|---|---|
| ![Mobile](docs/screenshots/07-mobile.png) | ![Swagger](docs/screenshots/08-swagger.png) |

## Design decisions

- **Package by feature** (`user`, `product`, `order`): each package holds its entity, repository, service,
  controller and DTOs. Controllers only translate HTTP; services own transactions and rules.
- **Data model.** `User 1—N Order`, and `Order N—M Product` through the `OrderItem` join entity, which also
  stores the quantity and the unit price at purchase time, so changing a product price never rewrites past orders.
- **Inheritance.** `User`, `Product` and `Order` extend `BaseEntity`, a `@MappedSuperclass` with the id and
  creation timestamp. I chose it over `@Inheritance` (SINGLE_TABLE / JOINED) because these entities are never
  queried polymorphically; a real hierarchy would only add joins or nullable columns.
- **Schema with Flyway** and `ddl-auto=validate`: the database is versioned and Hibernate only checks that the
  mapping matches it. The database also enforces the rules (unique email, positive price and quantity, foreign keys).
- **Search** uses JPA Specifications: each filter present adds a predicate, so there is no query per combination.
- **Security.** Stateless JWT (HS256) issued and validated with Spring Security's OAuth2 resource server.
  The token carries the user id and role; orders are always read and created for the token's subject, so a
  user cannot reach another user's orders. Passwords are hashed with BCrypt, and login returns the same message
  for an unknown email and a wrong password. There is no default admin: it only exists if configured.
- **No N+1** in order history: an entity graph loads orders, items and products in one query.
- **Frontend state.** Two contexts: `AuthContext` (session) and `CartContext` (cart, persisted in
  `localStorage`). Redux would be extra machinery for this amount of shared state.
- **UI.** One Material UI theme holds colors, type and component defaults. Products have no images in the
  data model, so each one shows its initials on a color derived from its category name, which also covers
  categories an admin creates later.
- **Same origin.** In development Vite proxies `/api`; in Docker nginx does it, so no CORS configuration is needed.

## Challenges

- **Spring Boot 4 changes:** modular starters (`spring-boot-starter-webmvc`, new test auto-configuration
  packages) and Jackson 3. Paged responses are serialized through `PagedModel` (`page` object) for a stable JSON shape.
- **Material UI 9** removed system props such as `fontWeight` on `Typography`; styles moved to `sx`.
- **Deleting ordered products:** the foreign key from `order_items` protects the history; the API maps that
  violation to `409 Conflict` instead of a 500.

## Trade-offs and next steps

- The JWT is kept in `localStorage` for simplicity; an `HttpOnly` cookie would protect it from XSS.
- No stock control or order status, because the assignment does not ask for them.
- No refresh tokens: the session lasts 2 hours (`app.jwt.ttl`).
