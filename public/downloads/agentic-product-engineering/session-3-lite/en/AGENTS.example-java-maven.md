# AGENTS.md

<!-- Filled-in example · QualiAdept M3-Lite · Java 21 + Maven automated test project (UI with Selenide, API with REST Assured). -->

## Project overview

- `shop-e2e-tests`: automated regression tests for the demo web shop (UI + REST API). This repo contains tests only, no application code.
- Stack: Java 21, Maven 3.9, JUnit 5, Selenide (UI), REST Assured (API), AssertJ, Allure reports.
- Main folders: `src/test/java/.../ui/` (page objects in `pages/`, tests in `tests/`), `src/test/java/.../api/` (API tests),
  `src/test/resources/` (config and test data), `specs/` (one Markdown spec per new test task).

## Setup & commands

- Install / compile: `mvn -B -q test-compile`
- Run all tests: `mvn -B test`
- Run one test class: `mvn -B test -Dtest=CheckoutTest`
- Run one test method: `mvn -B test -Dtest=CheckoutTest#shouldShowTotalWhenCouponApplied`
- Run only API tests: `mvn -B test -Dgroups=api`
- Run UI tests headless (default in CI): `mvn -B test -Dgroups=ui -Dselenide.headless=true`
- Allure report: `mvn -B allure:report` (output in `target/site/allure-maven-plugin/`)
- Required: JDK 21. Do not change `maven.compiler.release` or plugin versions in `pom.xml`.

## Code style

- Page Object pattern: locators and actions live in `pages/`; tests contain no raw selectors.
- Prefer `data-testid` selectors; never XPath based on visible text or element position.
- Assertions with AssertJ (`assertThat(...)`) or Selenide conditions (`shouldHave(...)`), not plain `assertTrue`.
- No `Thread.sleep`. Use Selenide waits (`shouldBe(visible)`) or REST Assured timeouts.
- One test checks one behaviour; test data is built with the builders in `.../data/`.

## Testing

- Test method names: `should<ExpectedBehaviour>When<Condition>`.
- Tag every test class with `@Tag("ui")` or `@Tag("api")`.
- New test = run it alone first, then the whole group (`-Dgroups=...`), then `mvn -B test` before finishing.
- A test is not "done" until it has failed at least once for the right reason (break the assertion, see it fail, restore it).
- Flaky test? Report it in the PR description with the failure output. Never add retries, `@Disabled` or weaker assertions to hide it.

## Security rules

- No credentials in code, tests, `src/test/resources/` or this file. Test accounts come from environment variables
  `SHOP_BASE_URL`, `SHOP_TEST_USER`, `SHOP_TEST_PASSWORD` (see `env.example`).
- Tests run only against `local` or `staging` environments; never against production URLs.
- Test data is invented (fake names, `@example.test` emails); never copy real customer data from staging.
- Do not log full request bodies that contain passwords or tokens.

## Definition of Done

- [ ] `mvn -B -q test-compile` passes with no new warnings.
- [ ] The new or changed tests pass alone and inside `mvn -B test`.
- [ ] Each new test was seen failing once for the right reason.
- [ ] No `Thread.sleep`, no `@Disabled`, no hard-coded credentials or URLs.
- [ ] PR description: which behaviour is covered, how it was run, link to the spec in `specs/`.

## Boundaries / Never do

**Always:**
- Reuse existing page objects and builders before creating new ones.
- Ask when the expected behaviour is not clear from the spec or the application.

**Ask first:**
- Adding a dependency or changing plugin versions in `pom.xml`.
- Changing CI files in `.github/workflows/` or shared config in `src/test/resources/`.
- Deleting or renaming existing tests.

**Never:**
- Push to `main` or force-push.
- Point tests at production.
- Disable, skip or delete failing tests to get a green build.
- Commit `target/`, Allure results or browser downloads.
