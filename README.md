# Quipu QA assignment — ParaBank loan requests

This project tests **Request Loan** on the [ParaBank demo site](https://parabank.parasoft.com/parabank/). The TypeScript suite contains five Playwright tests across three projects. `registration` creates a customer, `chromium` runs three UI loan scenarios, and `api` checks loan denial directly through the bank service.

## Loan scenarios

| Manual case | UI action | Loan amount | Down payment | Expected UI result |
| --- | --- | ---: | ---: | --- |
| [TC-LOAN-001](manual_tests/TC-LOAN-001.docx) | Keep the default account | $1,000 | $100 | Approved with a new account number |
| [TC-LOAN-002](manual_tests/TC-LOAN-002.docx) | Switch to another account | $1,000 | $100 | Approved with a new account number |
| [TC-LOAN-003](manual_tests/TC-LOAN-003.docx) | Keep the default account | $100,000 | $1 | Denied with a reason and no new account number |

The [UI tests](tests/ui/requestLoan.spec.ts) run in the order shown. Before each request, the test signs in, verifies Accounts Overview, and opens the loan form. After submission, it checks the provider, date format, status, message, and presence or absence of a new account number.

**TC-LOAN-002 requires two selectable accounts.** The test picks the first enabled account ID that differs from the default and verifies the selection before applying. It fails if no alternative is available. When running this case alone, use a customer who already has two accounts.

The [API test](tests/api/requestLoanAPI.spec.ts) sends the same amounts as TC-LOAN-003 to `POST /parabank/services/bank/requestLoan`. It expects HTTP 200, `approved: false`, and a nonempty provider name and message.

## Project structure

| Location | Purpose |
| --- | --- |
| [tests/ui/](tests/ui/) | [Register a customer](tests/ui/registration.spec.ts) and [test loan requests](tests/ui/requestLoan.spec.ts) in Chromium. |
| [tests/api/](tests/api/) | Check the denial response using Playwright's request fixture. |
| [pages/](pages/) | [LoginPage](pages/loginPage.ts) handles sign-in. [RequestLoanPage](pages/requestLoanPage.ts) exposes form controls, lists and selects accounts, and reads the result. |
| [fixtures/](fixtures/) | [base.fixture.ts](fixtures/base.fixture.ts) provides both page objects. [privateReporter.ts](fixtures/privateReporter.ts) filters sensitive test output. |
| [test_data/](test_data/) | [registrationUser.ts](test_data/registrationUser.ts) generates, saves, and loads credentials. [secrets.ts](test_data/secrets.ts) checks required environment variables. |
| [manual_tests/](manual_tests/) and [bug_reports/](bug_reports/) | Manual cases and the decimal loan defect report. |
| [playwright.config.ts](playwright.config.ts) | Loads `.env` and configures projects, dependencies, retries, and reporters. |

## Run the tests

Use Node.js 22 or later and npm. From the repository root, install dependencies and list the tests. Discovery requires no ParaBank credentials.

```sh
npm ci
npx playwright test --list
```

Live tests need internet access. For registration and UI tests, install Chromium with `npx playwright install chromium`.

### Configure secrets

For a fresh checkout, copy [.env.example](.env.example) to `.env` in the repository root. In PowerShell, use `Copy-Item .env.example .env` if you don't already have a local file. Process environment variables take precedence. Use only fictitious data for the public demo site, including the SSN.

| Test | Required settings |
| --- | --- |
| Registration | Fill in the ten registration settings. Each username and password prefix must be 1–12 characters. The generator adds eight random characters to each prefix. |
| UI loans | Leave both login overrides blank to use registration, or set both `PARABANK_USERNAME` and `PARABANK_PASSWORD` for an existing customer. Setting just one causes the login step to fail. |
| API loan | Supply `PARABANK_CUSTOMER_ID` and `PARABANK_FROM_ACCOUNT_ID` for an authorized demo account. The API test reads these IDs independently of the UI login. |

The local `.env` and `test_data/users.json` files contain plaintext secrets. Git ignores both. Keep them private and never reuse a real password. For a shared machine, use a secret manager to supply environment variables. Replace any credentials that were previously committed, since old commits can still contain them.

### Run registration and loan tests

To run the full suite with a new customer, configure registration and the API IDs, leave both login overrides blank, and run the following commands.

```sh
npx playwright test
npx playwright show-report
```

After verifying the welcome screen, registration replaces `validUser` in `test_data/users.json` with the generated username and password. By default, the UI loan tests wait for registration and skip if it fails. With both login overrides set, the UI tests use those credentials and run independently of registration. A full run still includes the registration test.

| Task | Command |
| --- | --- |
| Register a customer and save the login | `npx playwright test --project=registration` |
| Watch the UI loan tests and any required registration | `npx playwright test --project=chromium --headed` |
| Run UI loans with the saved login or overrides, skipping registration | `npx playwright test --project=chromium --no-deps` |
| Run only the account switch with an existing login | `npx playwright test --project=chromium --no-deps -g "different account"` |
| Run the API test independently | `npx playwright test --project=api` |

The HTML report covers the most recent run. The private reporter keeps named steps, removes attachments, and hides most failure details before the console and HTML reporters run. Tracing is off by default. Keep debug logs, traces, and recordings private.

## Reported defects

**BUG-LOAN-001 · Account pages return HTTP 500 after loan approval**

ParaBank approved a loan amount of `.11111` with a down payment of `.0001`. Opening the new account returned HTTP 500. Accounts Overview, Transfer Funds, and Bill Pay also failed. Accounts Overview still failed after signing back in.

The [bug report](bug_reports/QA%20Bug%20Report%20Loan%20Decimals.docx) includes reproduction steps and expected results. The original screen recording is kept private because it includes account activity and sign-in.

## Continuous integration

The [GitHub Actions workflow](.github/workflows/playwright.yml) runs on pushes and pull requests targeting `main` or `master`.

- **Pull requests** install dependencies and check test discovery without secrets.
- **Pushes** also install Chromium and register a customer. Once registration passes, the workflow runs the UI and API loan tests with `--no-deps` so the UI reuses the saved login. CI uses one worker and allows two retries per failed test.

For live runs, add the ten registration settings and two API IDs from [.env.example](.env.example) as individual repository secrets under **Settings → Secrets and variables → Actions**.
