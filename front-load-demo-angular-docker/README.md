# API Load Demo Angular

Small one-page Angular app for testing POST request load against an API that you own or have permission to test.

## Stack

- Angular 22
- RxJS
- TypeScript
- SCSS

## Run

```bash
npm install
npm start
```

Then open:

```text
http://localhost:4200
```

## What It Does

The page lets you configure:

- API URL
- requests per minute
- maximum concurrent requests
- JSON headers
- JSON POST body

Then it sends repeated POST requests and shows:

- sent requests
- successful responses
- failed responses
- active requests
- average response time
- last status/error

## Important

Use this only for local, development, staging, or test APIs where you have permission. Very high request rates can overload your browser, your API, your database, or shared infrastructure.

## Run With Docker

You do not need Node installed on your computer. Docker uses the `node:24-alpine` image and runs `npm install` inside the container.

```bash
docker compose up --build
```

Open:

```text
http://localhost:4200
```

The compose file includes:

- `frontend`: Angular app
- `api`: example API container

In the UI, use this URL if you want Angular dev server to proxy requests to the API container:

```text
/api/buy
```

For your real .NET API, replace the `api` service in `docker-compose.yml` with your own API image or build configuration.
