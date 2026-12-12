# Theoretical questions

## 1. How would you implement the Repository pattern in this project?

The Repository pattern puts a collection-like interface between the domain and the database, so the
business code asks for "orders of this user" and does not know about SQL or the persistence API.

In this project each aggregate root has its own repository interface, and Spring Data JPA generates the
implementation at runtime:

- `ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product>`: CRUD,
  paging and dynamic search with Specifications (name, category, price range).
- `UserRepository`: derived queries such as `findByEmail` and `existsByEmail`.
- `OrderRepository`: `findByUserIdOrderByCreatedAtDesc` with an `@EntityGraph` that loads items and products
  in a single query, avoiding the N+1 problem.

`OrderItem` has no repository: it belongs to the `Order` aggregate and is saved through it (cascade).
Services depend on these interfaces, never on `EntityManager`, which keeps the rules testable: in
`OrderServiceTest` the repositories are replaced with Mockito mocks, while the integration tests use the
real implementations against PostgreSQL. If a query outgrows derived names, it goes into the same interface
with `@Query` or a custom fragment, so callers do not change.

## 2. Differences between JPA and Hibernate, and when to use each

**JPA (Jakarta Persistence)** is a specification: annotations (`@Entity`, `@OneToMany`), the `EntityManager`
API, JPQL and the Criteria API. It defines *what* an ORM must do, but it has no code that runs.

**Hibernate** is an implementation of JPA (the default one in Spring Boot), and it also offers features
beyond the standard: `@CreationTimestamp`, its own caching options, batch fetching tuning, extra types, HQL
extensions and statistics.

When to use each:

- Code against **JPA** by default (entities, repositories, JPQL). It is portable and it is what Spring Data
  builds on.
- Use **Hibernate-specific features** on purpose, when they solve a real problem that JPA does not cover,
  and accept that this ties you to Hibernate. In this project the only one is `@CreationTimestamp` in
  `BaseEntity`, which saves writing a lifecycle callback.
- Use the native Hibernate API (`Session`) only for advanced cases such as bulk processing with
  `StatelessSession`.

## 3. What advantages does React offer compared to other frontend frameworks?

- **Small, focused core:** React only handles the view. Routing, state and data fetching are chosen per
  project (here: React Router, Context API and `fetch`), so the app carries only what it needs.
- **Components as functions with hooks:** UI and logic are composed with plain JavaScript/TypeScript. Logic
  is reused through custom hooks (`useApiQuery` in this project) instead of inheritance or mixins.
- **One-way data flow:** state flows down through props and changes go up through callbacks, which makes the
  behavior predictable and easy to debug.
- **JSX with TypeScript:** templates are type-checked like the rest of the code, unlike string templates
  with their own syntax.
- **Ecosystem and hiring market:** the largest set of libraries (Material UI, React Testing Library) and
  developers, plus React Native to share knowledge with mobile.

Compared with Angular, React is less opinionated and lighter, but the team must choose and agree on the
architecture. Compared with Vue, both are similar in approach; React has the larger ecosystem, while Vue
offers more built-in conventions.

## 4. How would you organize your time over 2 days to deliver this assignment?

**Day 1 — backend (API complete and tested)**

| Time | Task |
|---|---|
| 1 h | Read the requirements, define the data model, endpoints and stack; generate the project (Spring Initializr) |
| 2 h | Flyway schema, entities and relationships, repositories |
| 2 h | JWT security: register, login, roles; product CRUD and search |
| 1.5 h | Orders: creation and history |
| 1.5 h | Integration tests with MockMvc + Testcontainers and unit tests; check coverage ≥ 80 % |

**Day 2 — frontend, packaging and documentation**

| Time | Task |
|---|---|
| 1 h | Vite + React + Material UI setup, API client, auth and cart contexts |
| 3 h | Screens: login/register, product list with filters, detail, cart, order history; validation, loading and error states |
| 1 h | Frontend tests and responsive checks |
| 1 h | Dockerfiles and docker compose; run the whole flow from a clean start |
| 1 h | README, theory answers, screenshots/video of the flow |
| 1 h | Buffer for problems and a final review |

The order reduces risk: the backend is the base of everything and carries 40 % of the grade, so it is finished
and tested first; the extras (Docker, frontend tests) only enter when the required scope works end to end.
