# Rails Boilerplate

Rails 8.1 · Ruby 3.4 · PostgreSQL 18 · Tailwind CSS 4 (via Vite) · Hotwire (Turbo + Stimulus) · RSpec

Docker runs the **backing services only** (Postgres + Redis). Rails and Vite run natively via `bin/dev`.

## Quick start

```sh
bin/setup          # npm + bundle install, docker compose up, db:prepare, then starts bin/dev
```

Or step by step:

```sh
docker compose up -d --wait   # Postgres on :5436, Redis on :6383
bundle install && npm install
bin/rails db:prepare
bin/dev                       # Rails on :3000, Vite dev server on :3036
```

Open http://localhost:3000.

## Ports

| Service  | Host port | Notes                                   |
| -------- | --------- | --------------------------------------- |
| Rails    | 3000      | pinned in `Procfile.dev`                |
| Vite     | 3036      | 3037 in test (`config/vite.json`)       |
| Postgres | 5436      | user `rails_boilerplate` / `password`   |
| Redis    | 6383      | `REDIS_URL=redis://localhost:6383/0`    |

These avoid collisions with the other local apps (5432/5434/5435, 6379/6382). When cloning this
for a new app, pick unused ports and update `docker-compose.yml`, `.env.example`, and `config/database.yml`.

## Environment

`dotenv-rails` loads `.env.development` (git-ignored). Copy from `.env.example`; `bin/setup` does this for you.
`config/database.yml` reads `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_TEST_NAME`.
Production uses `DATABASE_URL` (plus optional `CACHE_/QUEUE_/CABLE_DATABASE_URL` for Solid Cache/Queue/Cable).

## Frontend

- Entry point: `app/frontend/entrypoints/application.js`
- Styles: `app/frontend/stylesheets/application.css` (Tailwind v4, CSS-first config; add tokens in `@theme`)
- Stimulus controllers in `app/frontend/controllers/*_controller.js` auto-register
  (`admin/user_controller.js` → `data-controller="admin--user"`)
- Tailwind plugins: `@tailwindcss/forms`, `@tailwindcss/typography`

## Testing

```sh
bundle exec rspec
```

- FactoryBot (`create(:user)` syntax included), Faker, Shoulda Matchers
- System specs use `rack_test`; tag `js: true` for headless Chrome
- Factories in `spec/factories`, shared config in `spec/support`

## Quality / CI

```sh
bin/ci             # rubocop, bundler-audit, brakeman, rspec
```

GitHub Actions (`.github/workflows/ci.yml`) runs Brakeman, bundler-audit, RuboCop, and RSpec against a Postgres service.

## Dev tooling

- **letter_opener**: emails open in the browser in development
- **bullet**: N+1 query warnings (log + page footer)
- **annotaterb**: model schema annotations (`bin/rails annotate_models`)

## Deploy

Rails 8 defaults are kept: production `Dockerfile`, Kamal (`config/deploy.yml`), Thruster, and Solid Cache/Queue/Cable.
