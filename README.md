# Metricool - Social media and site statistics

The Metricool WordPress plugin which connects a website to [Metricool](https://metricool.com/). Use it to see the site statistics and the social media analytics of Instagram, Facebook, YouTube, LinkedIn and X (Twitter) in the WordPress dashboard.

- WordPress.org: https://wordpress.org/plugins/metricool/
- Support: https://wordpress.org/support/plugin/metricool/
- GitHub Repository: https://github.com/Really-Simple-Plugins/metricool/

## About this repository

This repository is the publicly available source code of the Metricool WordPress plugin, actively maintained by Really Simple Plugins.

## Requirements

- WordPress 6.6 or higher
- PHP 7.4 up to 8.5
- A Metricool account. You can create a free account on [metricool.com](https://metricool.com/), or from this plugin.

## Install a release from GitHub

Releases are made by the Really Simple Plugins team. For every release, the team creates a [GitHub release](https://github.com/Really-Simple-Plugins/metricool/releases) and adds the packaged zip. This zip is the same package that is published to WordPress.org and can be distributed freely.

1. Open the [releases page](https://github.com/Really-Simple-Plugins/metricool/releases).
2. Download the `metricool-x.x.x.zip` asset of the release. Do not download the "Source code" archive. The source code does not contain the built dependencies.
3. In WordPress, go to **Plugins > Add New Plugin > Upload Plugin**.
4. Select the zip file and click **Install Now**, then **Activate**.

## Development

### 1. Set up a local development environment

Requirements:

- PHP 7.4 or higher to run the plugin
- PHP 8.2 or higher, with the `dom`, `mbstring` and `xmlwriter` extensions, for `composer install` and the tests
- [Composer](https://getcomposer.org/)
- [Node.js](https://nodejs.org/) (LTS)
- A WordPress site with administrator access.

### 2. Clone the repository

Clone the repository into the `wp-content/plugins` folder of your WordPress site.

```bash
cd wp-content/plugins
git clone https://github.com/Really-Simple-Plugins/metricool.git metricool
```

### 3. Install the PHP dependencies

```bash
composer install
```

This command also makes the scoped (prefixed) PHP dependencies in `vendor/_scoped`.

### 4. Install and build the React application

```bash
cd react
npm install
npm run build
```

Use these commands during development:

| Command |  |
| - | - |
| `npm start` | Build the React application and watch for changes. |
| `npm run build` | Make a production build in `react/build`. |
| `npm run lint` | ESLint |

### 5. Code quality

Run these commands from the plugin root. All checks must pass before you open a merge request or pull request.

| Command |  |
| - | - |
| `composer lint` | PHP_CodeSniffer |
| `composer quality` | PHPStan |
| `composer mess` | PHP Mess Detector |
| `composer test` | PHPUnit unit tests |
| `composer test:integration` | PHPUnit integration tests, see [6. Integration tests](#6-integration-tests) |

### 6. Integration tests

The integration tests run in WordPress with a MariaDB or MySQL database. Requirements: a database server and the PHP extension `mysqli`. Run `composer install` first. This installs the WordPress test library (`wp-phpunit/wp-phpunit`).

1. Make the database `wordpress_test` for the user `root` with the password `root`. The tests remove and make the WordPress tables with the prefix `wptests_` in this database.
2. Install WordPress core in `/tmp/wordpress/`. Use the same version as `wp-phpunit/wp-phpunit` in `composer.lock`, for example 7.1.5:

```bash
mkdir -p /tmp/wordpress
curl -sSfL https://wordpress.org/wordpress-7.1.5.tar.gz | tar xz --strip-components=1 -C /tmp/wordpress
composer test:integration
```

The values of the test site are in `tests/Integration/wp-config.php`. The database host is `127.0.0.1`. Use `WP_TESTS_DB_HOST` to change it, for example `WP_TESTS_DB_HOST=localhost composer test:integration`.

### 7. E2E tests

Playwright tests run inside the same `mcr.microsoft.com/playwright` container image locally and in GitLab CI, on Apache with HTTPS (`https://wordpress.localhost`, self-signed certificate), PHP-FPM, MariaDB and the plugin as `metricool`.

#### Local testing

Requirements: Docker with Compose.

1. Build the plugin from the plugin root, if you have not built it yet:

```bash
composer install
(cd react && npm install && npm run build)
```

2. Run the E2E tests:

```bash
cd tests/e2e
npm run docker
```

Docker Compose uses `tests/e2e/local/` to start MariaDB, build a cached image with Apache and PHP-FPM (`scripts/install-server.sh`) and run `scripts/run-e2e.sh` (which starts WordPress via `scripts/start-wordpress.sh`, syncs E2E dependencies and runs `npm test`). Reports are saved in `tests/e2e/artifacts/`. Run `npm run typecheck` to check TypeScript types, and stop MariaDB with `npm run docker:down`.

Use environment variables to override the defaults in `tests/e2e/.env`:

| Variable | Default | Values |
| - | - | - |
| `PHP_VERSION` | `8.2` | A PHP version from the `ondrej/php` PPA, for example `7.4` |
| `WP_VERSION` | `latest-wp` | `minimum-wp` (the "Requires at least" header), `latest-wp` or a version number, for example `6.6` |
| `METRICOOL_E2E_EMAIL` | *(empty)* | Email address of the Metricool test account for the connected tests |
| `METRICOOL_E2E_PASSWORD` | *(empty)* | Password of the Metricool test account for the connected tests |

Example: `PHP_VERSION=7.4 WP_VERSION=minimum-wp npm run docker` or `npm run docker -- specs/smoke.spec.ts` to run one spec.

The specs under `tests/e2e/specs/connected/` run against the real Metricool service and require `METRICOOL_E2E_EMAIL` and `METRICOOL_E2E_PASSWORD`. For local runs, export them in your shell or save them in a gitignored `tests/e2e/.env.local` file. GitLab CI supplies them via CI/CD variables.

#### Adding and expanding tests

Before any spec runs, the `site setup` project (`tests/e2e/fixtures/site.setup.ts`) configures the WordPress site, activates the plugin, verifies the REST namespace, seeds baseline test content and saves pre-authenticated `admin` and `editor` sessions under gitignored `tests/e2e/.auth/`.

All specs import fixtures from `tests/e2e/fixtures/fixtures.ts`:

- `test` — authenticated as an administrator (default).
- `testAsEditor` — authenticated as an editor.
- `testAsGuest` — unauthenticated browser session.

Every fixture fails the test if PHP writes to `wp-content/debug.log` or if the browser throws an uncaught JavaScript error.

Specs share one WordPress site and run in project order:

1. `tests/e2e/specs/` — specs that run before the site is connected to Metricool (for example onboarding and permissions).
2. `tests/e2e/specs/connected/` — specs that require a connected Metricool account. Playwright connects the site first, runs every spec in this directory, and logs out last. Place new feature specs here when they expect an active Metricool connection.

Specs act like a user: they open screens through the WordPress admin menu and the app navigation, and click buttons and links. Use the helpers in `tests/e2e/utils/navigation.ts` (for example `openMetricoolPage()`) instead of `page.goto()` to a deep URL. Use `page.goto()` or `page.request` only when the test checks direct URL access, and WP-CLI only for site setup and to read stored data.

#### GitLab CI

GitLab CI runs the manual `playwright:e2e` job (`.gitlab/ci/test.yml`) in the Playwright image with a `mariadb:11` service. It does not use `tests/e2e/local/`. Instead, it runs the shared `tests/e2e/scripts/install-server.sh` and `tests/e2e/scripts/run-e2e.sh` scripts for both `PHP 8.2 / latest-wp` and `PHP 7.4 / minimum-wp`.

#### Directory layout

- `tests/e2e/local/` — local-only Docker setup.
- `tests/e2e/scripts/` — server, WordPress and test runner scripts shared by local runs and CI.
- `tests/e2e/utils/` — shared test helpers.
- `tests/e2e/fixtures/` — Playwright fixtures and baseline site setup.
- `tests/e2e/specs/` — Playwright specs.
- `tests/e2e/.env` — default configuration for local runs and CI.
- `tests/e2e/wp-cli.yml` — static WP-CLI defaults (`mod_rewrite` and WordPress setup flags).

## Contribute

We welcome bug reports, feature requests and pull requests.

### Report a bug or request a feature

- Open a topic on the [WordPress.org support forum](https://wordpress.org/support/plugin/metricool/).
- We encourage responsible disclosure of vulnerabilities in our plugins. If you believe you have found a vulnerability in our plugin(s), please keep it confidential and report it to support@really-simple-plugins.com in line with our [Coordinated Vulnerability Disclosure Policy](https://really-simple-ssl.com/coordinated-vulnerability-disclosure-policy).

### Submit a change

1. Fork the repository on GitHub.
2. Create a branch from `main`.
3. Make your change. Keep the change small and focused.
4. Run the code quality checks. Fix all reported problems.
5. Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) format. Example: `fix: correct the period filter of the analytics chart`.
6. Open a pull request against `main`. Describe what the change does and why.

We ask you to not change any version numbers, update the changelog or translation files. The team does this in the release process.

The team reviews the pull request on GitHub. Accepted changes are merged into the GitLab repository. GitLab then mirrors the change back to GitHub. The team credits you in the changelog and closes the pull request on GitHub.

## License

GPL-2.0-or-later. See the `License` header in `metricool.php` and https://www.gnu.org/licenses/gpl-2.0.html.
