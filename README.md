# Hotel Offer Orchestrator

A backend service built with **Node.js, TypeScript, Express, Temporal, Redis, and PostgreSQL** that aggregates hotel offers from multiple suppliers, removes duplicate hotels, selects the cheapest available offer, and provides price filtering.

The application uses Temporal workflows to orchestrate supplier API calls in parallel and Redis Sorted Sets to cache and retrieve hotel offers efficiently.

## Features

- **Multi-supplier integration:** Fetch hotel offers from Supplier A and Supplier B.
- **Parallel execution:** Use Temporal workflows to call both suppliers concurrently.
- **Hotel deduplication:** Identify duplicate hotels by normalized hotel name.
- **Cheapest offer selection:** Select the lowest-priced offer for each hotel.
- **Supplier information:** Preserve the supplier name and commission percentage for each selected offer.
- **Redis caching:** Store aggregated hotel offers using Redis Sorted Sets.
- **Price filtering:** Filter hotel offers using minimum and maximum price.
- **Supplier health monitoring:** Check supplier availability, response times, and failures.
- **Workflow orchestration:** Use Temporal for reliable workflow execution and activity retries.
- **Docker deployment:** Run the API, worker, Temporal, PostgreSQL, and Redis using Docker Compose.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 22 | Runtime |
| TypeScript | Application development |
| Express.js | REST API and mock supplier endpoints |
| Temporal | Workflow orchestration |
| Redis | Hotel offer caching and price filtering |
| PostgreSQL 16 | Temporal persistence |
| Docker | Containerization |
| Docker Compose | Multi-container orchestration |
| Postman | API testing |

## Architecture

```text
                   Client / Postman
                          |
                          |
                    Express API
                    Port 3000
                          |
                          |
                  Hotel Controller
                          |
                    Hotels Service
                          |
                   Temporal Client
                          |
                          v
                  Temporal Server
                    Port 7233
                          |
                    Task Queue
                          |
                          v
                  Temporal Worker
                          |
                   Hotel Workflow
                          |
                Parallel Supplier Calls
                    /          \
                   /            \
                  v              v
            Supplier A        Supplier B
             Mock API          Mock API
                  \              /
                   \            /
                    v          v
                 Deduplication
                       |
                Cheapest Offer
                    Selection
                       |
                       v
                   Redis Cache
                 Sorted Set
                       |
                       v
                  Hotels API
                       |
                       v
                 Client Response


       Temporal Server ---- PostgreSQL
```

### Application Flow

1. The client sends a request to `GET /api/hotels`.
2. The Express controller validates the city and price filters.
3. The Hotels Service starts a Temporal workflow.
4. Temporal schedules the workflow on the hotel offer task queue.
5. The Temporal worker executes the workflow.
6. Supplier A and Supplier B are called in parallel.
7. The workflow combines the supplier responses.
8. Duplicate hotels are identified using normalized hotel names.
9. The cheapest offer for each hotel is selected.
10. The final offers are saved in Redis using a Sorted Set.
11. The Hotels Service retrieves matching offers from Redis.
12. The API returns the final hotel offers to the client.

## Project Structure

```text
hotel-offer-orchestrator/
│
├── src/
│   ├── config/
│   │   ├── redis.ts
│   │   └── temporal.ts
│   │
│   ├── suppliers/
│   │   ├── supplier.data.ts
│   │   ├── supplier-a.controller.ts
│   │   ├── supplier-b.controller.ts
│   │   └── supplier-health.controller.ts
│   │
│   ├── hotels/
│   │   ├── hotels.controller.ts
│   │   └── hotels.service.ts
│   │
│   ├── temporal/
│   │   ├── activities.ts
│   │   ├── workflows.ts
│   │   └── worker.ts
│   │
│   ├── types/
│   │   └── hotel.types.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Prerequisites

For Docker deployment:

- Docker Desktop
- Docker Compose
- Git

For local development:

- Node.js 22
- npm
- Docker Desktop (for Temporal, PostgreSQL, and Redis infrastructure)

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kaushikmeet/hotel-offer-orchestrator.git
cd hotel-offer-orchestrator
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000

REDIS_HOST=localhost
REDIS_PORT=6379

TEMPORAL_ADDRESS=localhost:7233
TEMPORAL_NAMESPACE=default

SUPPLIER_A_URL=http://localhost:3000/supplierA
SUPPLIER_B_URL=http://localhost:3000/supplierB

HEALTH_CHECK_CITY=delhi
```

When running through Docker Compose, the container-specific environment variables use Docker service names such as `redis`, `temporal`, and `api`.

### 4. Build the application

```bash
npm run build
```

### 5. Start the application using Docker Compose

```bash
docker compose up --build -d
```

This starts the following services:

| Service | Address |
|---|---|
| Express API | http://localhost:3000 |
| Temporal Server | localhost:7233 |
| Temporal UI | http://localhost:8080 |
| Redis | localhost:6379 |
| PostgreSQL | localhost:5433 |
| Temporal Worker | Background container |

### 6. Verify running containers

```bash
docker compose ps
```

### 7. View application logs

API logs:

```bash
docker compose logs -f api
```

Worker logs:

```bash
docker compose logs -f worker
```

Temporal logs:

```bash
docker compose logs -f temporal
```

Redis logs:

```bash
docker compose logs -f redis
```

## API Documentation

Base URL:

```text
http://localhost:3000
```

### 1. Get Aggregated Hotel Offers

**Endpoint**

```http
GET /api/hotels?city=delhi
```

Fetches hotel offers from both suppliers, selects the cheapest offer for each hotel, caches the results in Redis, and returns the aggregated response.

**Query Parameters**

| Parameter | Required | Description |
|---|---|---|
| `city` | Yes | City for hotel search |
| `minPrice` | No | Minimum hotel price |
| `maxPrice` | No | Maximum hotel price |

**Example Request**

```http
GET http://localhost:3000/api/hotels?city=delhi
```

**Example Response**

```json
{
  "success": true,
  "city": "delhi",
  "count": 5,
  "data": [
    {
      "name": "Holtin",
      "price": 5340,
      "supplier": "Supplier B",
      "commissionPct": 20
    },
    {
      "name": "Radison",
      "price": 5900,
      "supplier": "Supplier A",
      "commissionPct": 13
    },
    {
      "name": "ITC Maurya",
      "price": 7800,
      "supplier": "Supplier B",
      "commissionPct": 16
    },
    {
      "name": "Taj Palace",
      "price": 8500,
      "supplier": "Supplier A",
      "commissionPct": 15
    },
    {
      "name": "The Leela",
      "price": 9000,
      "supplier": "Supplier B",
      "commissionPct": 18
    }
  ]
}
```

### 2. Filter Hotels by Price

**Endpoint**

```http
GET /api/hotels?city=delhi&minPrice=5000&maxPrice=8000
```

Returns hotels whose prices fall within the specified range.

**Example Response**

```json
{
  "success": true,
  "city": "delhi",
  "count": 3,
  "data": [
    {
      "name": "Holtin",
      "price": 5340,
      "supplier": "Supplier B",
      "commissionPct": 20
    },
    {
      "name": "Radison",
      "price": 5900,
      "supplier": "Supplier A",
      "commissionPct": 13
    },
    {
      "name": "ITC Maurya",
      "price": 7800,
      "supplier": "Supplier B",
      "commissionPct": 16
    }
  ]
}
```

### 3. Supplier A Mock API

**Endpoint**

```http
GET /supplierA/hotels?city=delhi
```

Returns mock hotel offers from Supplier A.

### 4. Supplier B Mock API

**Endpoint**

```http
GET /supplierB/hotels?city=delhi
```

Returns mock hotel offers from Supplier B.

### 5. Supplier Health Check

**Endpoint**

```http
GET /api/health/suppliers
```

Checks both supplier APIs concurrently and reports their health.

**Example Response**

```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2026-12-02T09:30:00.000Z",
  "suppliers": [
    {
      "supplier": "Supplier A",
      "status": "healthy",
      "responseTimeMs": 12,
      "message": "Supplier API is responding successfully"
    },
    {
      "supplier": "Supplier B",
      "status": "healthy",
      "responseTimeMs": 15,
      "message": "Supplier API is responding successfully"
    }
  ]
}
```

Possible overall supplier health statuses:

| Status | Meaning | HTTP Status |
|---|---|---|
| healthy | Both suppliers available | 200 |
| degraded | One supplier unavailable | 503 |
| unhealthy | Both suppliers unavailable | 503 |

Response times are illustrative; actual values depend on the environment.

## Redis Caching Strategy

Hotel offers are stored in Redis Sorted Sets.

**Redis key format**

```text
hotel-offers:<city>
```

Example:

```text
hotel-offers:delhi
```

Each hotel offer is stored as a JSON string, with its price used as the Sorted Set score.

**Example Redis commands**

```bash
ZCARD hotel-offers:delhi
```

Returns the number of cached hotel offers.

```bash
ZRANGEBYSCORE hotel-offers:delhi 5000 8000
```

Returns offers within the specified price range.

The workflow refreshes the city's cached offers whenever a hotel search is executed.

## Temporal Workflow

The application uses Temporal to orchestrate hotel aggregation.

**Task Queue**

```text
hotel-offer-task-queue
```

**Activities**

| Activity | Responsibility |
|---|---|
| `fetchSupplierA` | Fetch offers from Supplier A |
| `fetchSupplierB` | Fetch offers from Supplier B |
| `saveHotelOffers` | Save aggregated offers in Redis |

Supplier requests are executed concurrently using `Promise.all()`.

The workflow also uses activity retry configuration to handle temporary failures.

## Docker Commands

Start all services:

```bash
docker compose up -d
```

Build and start:

```bash
docker compose up --build -d
```

Rebuild without cache:

```bash
docker compose build --no-cache
```

Stop containers:

```bash
docker compose down
```

View all logs:

```bash
docker compose logs -f
```

Check Redis:

```bash
docker compose exec redis redis-cli ping
```

Expected:

```text
PONG
```

Check cached hotel count:

```bash
docker compose exec redis redis-cli ZCARD hotel-offers:delhi
```

Expected:

```text
5
```

**Note:** Avoid `docker compose down -v` during normal shutdown because it removes persistent PostgreSQL and Redis volumes.

## Testing with Postman

You can test the endpoints using Postman Desktop or Postman Web with the Postman Desktop Agent.

Set a Postman environment variable:

```text
baseURL = http://localhost:3000
```

Create these requests:

| Method | Request |
|---|---|
| GET | `{{baseURL}}/supplierA/hotels?city=delhi` |
| GET | `{{baseURL}}/supplierB/hotels?city=delhi` |
| GET | `{{baseURL}}/api/hotels?city=delhi` |
| GET | `{{baseURL}}/api/hotels?city=delhi&minPrice=5000&maxPrice=8000` |
| GET | `{{baseURL}}/api/health/suppliers` |

## Design Decisions

### Why Temporal?

Temporal provides durable workflow execution, activity retries, and separation between orchestration logic and external API operations.

### Why Redis Sorted Sets?

Redis Sorted Sets store each hotel offer with its price as a score, allowing efficient price-range filtering.

### Why Parallel Supplier Calls?

Calling suppliers concurrently reduces the time required to collect offers compared with sequential requests.

### Why Deduplication?

The same hotel can appear in multiple supplier responses. Selecting the cheapest offer avoids returning duplicate hotel entries and gives clients a competitive offer.

### Why PostgreSQL?

PostgreSQL is used as Temporal's persistence database in the Docker Compose deployment. Hotel offer caching is handled by Redis.

## Future Improvements

- Add more supplier integrations.
- Add supplier-specific authentication and API credentials.
- Introduce circuit breakers for supplier failures.
- Add configurable supplier timeouts and rate limits.
- Add automated unit and integration tests.
- Add structured logging and monitoring.
- Add API authentication and request validation.
- Add currency conversion and hotel availability checks.
- Add configurable cache expiration and refresh strategies.

## License

This project is developed as a backend engineering assessment and demonstration of multi-supplier hotel offer orchestration.
