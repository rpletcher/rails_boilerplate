# Rails Boilerplate

A starter Rails app for new projects.

| Layer      | Version / tool                                          |
| ---------- | ------------------------------------------------------- |
| Ruby       | 4.0.10 (`.ruby-version`)                                |
| Rails      | 8.1.4                                                   |
| Database   | PostgreSQL 19 (Docker)                                  |
| Cache/jobs | Redis 7 (Docker), Solid Cache / Queue / Cable           |
| Frontend   | Vite 8, Tailwind CSS 4, Hotwire (Turbo + Stimulus)      |
| Tests      | RSpec, FactoryBot, Faker, Shoulda Matchers, Capybara    |

**How it runs locally:** Docker runs only the backing services (Postgres and Redis).
Rails and the Vite dev server run directly on your machine via `bin/dev`.

---

## 1. Prerequisites (one-time per machine)

These instructions assume macOS with [Homebrew](https://brew.sh).

| Tool | Why | Install |
| --- | --- | --- |
| rbenv + ruby-build | Manages the Ruby version in `.ruby-version` | `brew install rbenv ruby-build` then `rbenv init` (follow its instructions, restart your shell) |
| Ruby 4.0.10 | Runs Rails | `rbenv install 4.0.10` (if not found: `brew upgrade ruby-build`) |
| Node.js 22+ | Runs Vite / Tailwind | `brew install node` |
| Docker Desktop | Runs Postgres and Redis | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) and make sure it is **running** |
| libpq | Native headers for the `pg` gem | `brew install libpq` |
| Google Chrome | Only for `js: true` system specs | [google.com/chrome](https://www.google.com/chrome/) |

Check everything is in place:

```sh
ruby -v           # ruby 4.0.10 ... (run inside the project folder)
node -v           # v22 or newer
docker info       # should print server info, not an error
```

> If `gem install pg` fails, run
> `bundle config build.pg --with-pg-config=$(brew --prefix libpq)/bin/pg_config` and retry.

---

## 2. First-time setup

```sh
git clone <repo-url> my_app
cd my_app
bin/setup
```

`bin/setup` does all of the following (it is safe to re-run any time):

1. `bundle install` (Ruby gems) and `npm install` (JS packages)
2. Copies `.env.example` → `.env.development` if it doesn't exist
3. `docker compose up -d --wait` (starts Postgres + Redis and waits until healthy)
4. `bin/rails db:prepare` (creates the dev + test databases and runs migrations)
5. Clears logs/tmp, then starts the app with `bin/dev`

Useful flags:

```sh
bin/setup --skip-server   # set everything up but don't start the app
bin/setup --reset         # also drop and recreate the database
bin/setup --skip-docker   # if you run Postgres some other way
```

Then open **http://localhost:3000**.

### Manual setup (same thing, step by step)

```sh
bundle install
npm install
cp .env.example .env.development
docker compose up -d --wait
bin/rails db:prepare
bin/dev
```

---

## 3. Running the app day to day

```sh
docker compose up -d   # start Postgres + Redis (if not already running)
bin/dev                # start Rails (:3000) + Vite (:3036); Ctrl-C to stop both
```

`bin/dev` uses [foreman](https://github.com/ddollar/foreman) with `Procfile.dev` (it installs foreman if missing).
Edits to views, CSS, and JS hot-reload in the browser.

Stop the Docker services when you're done (data is kept in a Docker volume):

```sh
docker compose stop    # stop containers, keep data
docker compose down    # remove containers, keep data
docker compose down -v # remove containers AND delete all local DB/Redis data
```

### Ports

| Service  | Host port | Notes                                         |
| -------- | --------- | --------------------------------------------- |
| Rails    | 3000      | pinned in `Procfile.dev`                      |
| Vite     | 3036      | 3037 in test (`config/vite.json`)             |
| Postgres | 5436      | user `rails_boilerplate`, password `password` |
| Redis    | 6383      | `redis://localhost:6383/0`                    |

Non-default ports are used so this app can run alongside other local projects.
If a port is taken, change it in `docker-compose.yml` **and** `.env.development`.

---

## 4. Configuration

### Environment variables

`dotenv-rails` loads `.env.development` in development (git-ignored; never commit secrets).
`.env.example` is the committed template, so add new variables there too.

| Variable | Default | Used by |
| --- | --- | --- |
| `DB_HOST` | `localhost` | `config/database.yml` |
| `DB_PORT` | `5436` | `config/database.yml` |
| `DB_USER` | `rails_boilerplate` | `config/database.yml` |
| `DB_PASSWORD` | `password` | `config/database.yml` |
| `DB_NAME` | `rails_boilerplate_development` | `config/database.yml` |
| `DB_TEST_NAME` | `rails_boilerplate_test` | `config/database.yml` |
| `REDIS_URL` | `redis://localhost:6383/0` | anything using Redis |

### Credentials

`config/credentials.yml.enc` is decrypted with `config/master.key`, which is **git-ignored**.
Get it from a teammate or your password manager, or for a brand-new app generate your own:

```sh
rm config/credentials.yml.enc && bin/rails credentials:edit
```

In production, set `RAILS_MASTER_KEY` instead.

---

## 5. Common tasks

```sh
bin/rails console                       # Rails console
bin/rails g model Post title:string     # generate a model (+ spec + factory)
bin/rails db:migrate                    # run migrations
bin/rails db:rollback                   # undo last migration
bin/rails db:reset                      # drop, recreate, seed
bin/rails annotate_models               # refresh schema comments on models
docker compose exec postgres psql -U rails_boilerplate -d rails_boilerplate_development   # SQL shell
```

---

## 6. Frontend

- Entry point: `app/frontend/entrypoints/application.js`, loaded in the layout with `vite_client_tag` and `vite_javascript_tag`.
- Styles: `app/frontend/stylesheets/application.css`. Tailwind v4 uses CSS-first config (no `tailwind.config.js`); add colors and fonts inside `@theme { ... }`.
- Tailwind scans `app/views`, `app/helpers`, and `app/frontend` for class names. Add more folders with `@source`.
- Plugins: `@tailwindcss/forms`, `@tailwindcss/typography`.
- Stimulus controllers in `app/frontend/controllers/` register automatically:
  - `hello_controller.js` → `data-controller="hello"`
  - `admin/user_controller.js` → `data-controller="admin--user"`
- Add a JS package: `npm install <package>`, then `import` it.

---

## 7. Testing

```sh
bundle exec rspec                          # whole suite
bundle exec rspec spec/requests            # a folder
bundle exec rspec spec/requests/pages_spec.rb:6   # one example
```

- Postgres must be running (`docker compose up -d`). The test DB is created by `bin/setup` / `db:prepare`.
- Factories go in `spec/factories/`; use `create(:user)` / `build(:user)` directly.
- Shared config lives in `spec/support/` (auto-loaded).
- **System specs** (`type: :system`) use the fast `rack_test` driver. Tag with `js: true` to run in headless Chrome.
- Vite builds test assets automatically on first run (into `public/vite-test`).

---

## 8. Code quality & CI

```sh
bin/rubocop          # lint (rubocop-rails-omakase); add -a to autofix
bin/brakeman         # security static analysis
bin/bundler-audit    # known-vulnerable gems
bin/ci               # all of the above + rspec, same as CI
```

GitHub Actions (`.github/workflows/ci.yml`) runs Brakeman, bundler-audit, RuboCop, and RSpec
(against a Postgres 19 service container) on every push to `main` and every pull request.

---

## 9. Dev tooling included

- **letter_opener**: emails sent in development open in a browser tab instead of being delivered.
- **bullet**: warns about N+1 queries in the log and a page footer.
- **annotaterb**: adds schema comments to models after migrations.
- **web-console**: in-browser console on error pages.
- **debug**: put `debugger` anywhere in Ruby code to break there.

---

## 10. Deployment

The Rails 8 production defaults are kept:

- `Dockerfile`: production image (Ruby version must match `.ruby-version`)
- **Kamal** (`config/deploy.yml`, `.kamal/`): deploy that image to any server
- **Thruster**: HTTP caching/compression in front of Puma
- **Solid Cache / Queue / Cable**: database-backed, no Redis required in production

Production environment variables:

| Variable | Purpose |
| --- | --- |
| `RAILS_MASTER_KEY` | Decrypts credentials |
| `DATABASE_URL` | Primary database |
| `CACHE_DATABASE_URL`, `QUEUE_DATABASE_URL`, `CABLE_DATABASE_URL` | Optional; default to `DATABASE_URL` with `_cache` / `_queue` / `_cable` appended to the DB name |

---

## 11. Starting a new project from this boilerplate

1. Copy the folder and delete its `.git`, then `git init`.
2. Rename the app: find/replace `rails_boilerplate` / `RailsBoilerplate` / `Rails Boilerplate`
   (`config/application.rb`, `docker-compose.yml`, `.env.example`, `config/database.yml`, CI workflow, layout, `config/deploy.yml`).
3. Pick unused Postgres/Redis ports in `docker-compose.yml` and `.env.example`.
4. Generate fresh credentials (see **Credentials** above).
5. Run `bin/setup`.

---

## 12. Troubleshooting

| Problem | Fix |
| --- | --- |
| `connection refused ... port 5436` | Docker isn't running, or containers are stopped. Run `docker compose up -d`. |
| `database "..._development" does not exist` | `bin/rails db:prepare` |
| `port is already allocated` on `docker compose up` | Another app is using 5436/6383. Change the port (see **Ports**). |
| Postgres container keeps restarting after changing the image's major version | Old data can't be read by a new major version. Run `docker compose down -v` (deletes local data), then `up` again. |
| `Found another Vite dev process` | A previous `bin/dev` didn't exit cleanly. Find it with `lsof -i :3036` and stop that PID. |
| `A server is already running` | Delete `tmp/pids/server.pid`. |
| Page has no styling | Make sure the `vite` process in `bin/dev` is running. Check the terminal for Vite errors. |
| `ActiveSupport::MessageEncryptor::InvalidMessage` | Missing or wrong `config/master.key` (see **Credentials**). |
| `rbenv: version '4.0.10' is not installed` | `brew upgrade ruby-build && rbenv install 4.0.10` |
