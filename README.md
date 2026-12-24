# Quipu QA assignment — ParaBank loan requests

This project tests the **Request Loan** feature on the [ParaBank demo site](https://parabank.parasoft.com/parabank/). It includes three manual test cases, five Playwright tests written in TypeScript, and a defect report.

## Loan scenarios

| Manual test case | Loan amount | Down payment | Expected result |
| --- | ---: | ---: | --- |
| [TC-LOAN-001 · Keep the default account](manual_tests/TC-LOAN-001.docx) | $1,000 | $100 | Approved with a new account number |
| [TC-LOAN-002 · Switch to another account](manual_tests/TC-LOAN-002.docx) | $1,000 | $100 | Approved with a new account number |
| [TC-LOAN-003 · Request a large loan](manual_tests/TC-LOAN-003.docx) | $100,000 | $1 | Denied with a reason and no new account number |

**Account switching requires a manual check.** Both automated approval tests currently keep the default account. To verify TC-LOAN-002, use a customer with at least two accounts and select a different account before submitting.

## Automated coverage

The [UI tests](tests/ui/requestLoan.spec.ts) use a [shared fixture](fixtures/base.fixture.ts) to provide the [login](pages/loginPage.ts) and [loan request](pages/requestLoanPage.ts) page objects. Each test signs in, opens the loan form, and submits a request. It checks the provider, processing date, decision, message, and whether a new account number appears.

The [API test](tests/api/requestLoanAPI.spec.ts) submits the denial scenario to `POST /parabank/services/bank/requestLoan`. It expects HTTP 200, `approved: false`, and a nonempty provider name and message. It reads the demo customer and account IDs from `PARABANK_CUSTOMER_ID` and `PARABANK_FROM_ACCOUNT_ID`, independently of the UI login.

## Run the tests

Use Node.js 22 or later, npm, and an internet connection. From the repository root, install the dependencies and Chromium, the only browser enabled in [Playwright configuration](playwright.config.ts).

```sh
npm ci
npx playwright install chromium
```

### Configure secrets

For a fresh checkout, copy [.env.example](.env.example) to `.env` in the repository root. In PowerShell, use `Copy-Item .env.example .env` if you don't already have a local file. Process environment variables take precedence. Use only fictitious data for the public demo site, including the SSN.

| Test | Required settings |
| --- | --- |
| Registration | Fill in the ten registration fields in `.env`, including the two prefixes. |
| UI loans | Use the login saved by registration, or set both `PARABANK_USERNAME` and `PARABANK_PASSWORD` to override it. |
| API loan | Supply `PARABANK_CUSTOMER_ID` and `PARABANK_FROM_ACCOUNT_ID` for an authorized demo account. |

The local `.env` and `test_data/users.json` files contain plaintext secrets. Git ignores both. Keep them private and never reuse a real password. For a shared machine, use a secret manager to supply environment variables. Replace any credentials that were previously committed, since old commits can still contain them.

### Run registration and loan tests

On the first run, or if ParaBank has reset its demo data, run [registration](tests/ui/registration.spec.ts) first. After the welcome screen appears, the test saves only the generated username and password under `validUser` in `test_data/users.json`. Leave both login overrides blank to use that account.

```sh
npx playwright test tests/ui/registration.spec.ts
```

Once registration passes, run the three UI loan tests and the API test together.

```sh
npx playwright test tests/ui/requestLoan.spec.ts tests/api
npx playwright show-report
```

The HTML report covers the most recent run. The default reporters hide form values, raw loan results and detailed failures. Keep debug logs, traces, recordings and any reports created with other reporters private.

| Task | Command |
| --- | --- |
| Run all five tests with an existing valid login | `npx playwright test` |
| Watch the UI loan tests in Chromium | `npx playwright test tests/ui/requestLoan.spec.ts --headed` |
| Run the API test independently | `npx playwright test tests/api` |

Local tests can run in parallel. A full run can start the loan tests before registration finishes, so use the separate registration command above when the saved login is stale.

## Reported defects

**BUG-LOAN-001 · Account pages return HTTP 500 after loan approval**

ParaBank approved a loan amount of `.11111` with a down payment of `.0001`. Opening the new account returned HTTP 500. Accounts Overview, Transfer Funds, and Bill Pay also failed. Accounts Overview still failed after signing back in.

The [bug report](bug_reports/QA%20Bug%20Report%20Loan%20Decimals.docx) includes reproduction steps and expected results. The original screen recording is kept private because it includes account activity and sign-in.

## Continuous integration

In **Settings → Secrets and variables → Actions**, add the ten registration settings and two API IDs from [.env.example](.env.example) as individual repository secrets. CI generates a fresh login for each run.

The [GitHub Actions workflow](.github/workflows/playwright.yml) checks test discovery on pull requests targeting `main` or `master` without passing secrets to the tests. On pushes to those branches, it runs registration before the loan tests with one worker and up to two retries. It does not upload traces or reports.
