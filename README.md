# QalamGah Academy

QalamGah Academy is being built in phases from the supplied 65-screen design export. The current preview is a design system and identity foundation; payment, learning, exam, certificate, and admin product areas are still in progress.

## Run the app

```powershell
npm install
npm run dev
```

Open `http://localhost:3000/dev/ui` for the design gallery or `http://localhost:3000/sign-in` for the account flow. Authentication requires a configured QalamGah Supabase project.

## Local database

Install and start Docker Desktop's Linux engine, then follow the local Supabase steps in [docs/SETUP.md](docs/SETUP.md). Never point this app at an unconfirmed project. Do not put a service-role key in client code or a `NEXT_PUBLIC_` environment variable.

## Project notes

- [Build progress](docs/PROGRESS.md)
- [Routes](docs/ROUTE_MAP.md)
- [Data model](docs/DATA_MODEL.md)
- [Open questions](docs/OPEN_QUESTIONS.md)
- [Interaction inventory](docs/INTERACTIONS.md)
- [Setup checklist](docs/SETUP.md)
