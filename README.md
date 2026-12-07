# +62Public

Indonesian Public Data Toolkit

A TypeScript library and REST API for accessing and normalizing
Indonesian public earthquake and transportation data.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-green)
![CI](https://github.com/fikriandarlan/62public/actions/workflows/ci.yml/badge.svg)

## Features

- BMKG earthquake information
- TransJakarta routes, stops, and service frequencies
- KRL stations and weekday timetables
- Standardized JSON responses
- TypeScript support
- In-memory caching
- HTTP timeout and retry handling
- Zod schema validation
- REST API powered by Hono

## Installation

The package is currently under development.
Install directly from the source repository:

```bash
git clone https://github.com/fikriandarlan/62public.git
cd 62public
npm install
npm run build
```

## Library Usage

```typescript
import { bmkg, transjakarta, krl } from "./dist/index.js";

const earthquake = await bmkg.getLatestEarthquake();
const routes = await transjakarta.getRoutes();
const stations = await krl.getStations();
const schedules = await krl.getSchedules("SUD");

console.log(earthquake);
console.log(routes);
console.log(stations);
console.log(schedules);
```

## REST API

Start the local development server:

```bash
npm run dev
```

Base URL: http://localhost:3000

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /health | Health check |
| GET | /api/v1/bmkg/earthquakes/latest | Latest earthquake |
| GET | /api/v1/bmkg/earthquakes/recent | Recent earthquakes |
| GET | /api/v1/bmkg/earthquakes/felt | Felt earthquakes |
| GET | /api/v1/transjakarta/routes | Routes |
| GET | /api/v1/transjakarta/stops | Stops |
| GET | /api/v1/transjakarta/schedules | Service frequencies |
| GET | /api/v1/krl/stations | Stations |
| GET | /api/v1/krl/schedules/SUD | Weekday timetable |

## Architecture

Public Data Sources
  -> Data Providers
  -> Schema Validation
  -> Data Normalization
  -> Core Library
  -> REST API / Library Consumer

## Development

```bash
npm run dev
npm run typecheck
npm run build
npm run test
```

## Data Sources

- BMKG: https://data.bmkg.go.id/gempabumi/
- TransJakarta: https://gtfs.transjakarta.co.id/
- Commute Data API: https://api.commute.shiorilabs.id/

## Limitations

- Transportation data is scheduled, not real-time.
- KRL data uses an unofficial third-party provider.
- KRL currently supports weekday timetables only.
- TransJakarta service calendar filtering is not yet implemented.
- Upstream availability and accuracy are not guaranteed.
- This project is not affiliated with the data providers.
- Do not use this project as the sole source of emergency alerts.

## License

MIT for original project source code, subject to the LICENSE file.

Third-party data remains subject to its respective provider terms
and licenses. Source attribution must be preserved.

## Author

Fikri Andarlan

https://github.com/fikriandarlan

## Live REST API

Base URL: https://62public.vercel.app

| Method | Endpoint |
| --- | --- |
| GET | / |
| GET | /health |
| GET | /api/v1/bmkg/earthquakes/latest |
| GET | /api/v1/bmkg/earthquakes/recent |
| GET | /api/v1/bmkg/earthquakes/felt |
| GET | /api/v1/transjakarta/routes |
| GET | /api/v1/transjakarta/stops |
| GET | /api/v1/transjakarta/schedules |
| GET | /api/v1/krl/stations |
| GET | /api/v1/krl/schedules/SUD |

### Project Status

- NPM release: v0.1.0
- Automated tests: 21/21 passed on the deployment code
- Online endpoint smoke tests: 10/10 passed
- Hosting: Vercel Hobby
- License: MIT (source code)

### Deployment Limitations

The hosted API is a public MVP demonstration.
Caching and rate limiting are instance-local.
Upstream availability and hosting quotas may affect responses.
Transportation data is not real-time.
Third-party data remains subject to its respective licensing terms.
The hosted API includes post-release deployment improvements
that are not included in the published npm v0.1.0 package.

