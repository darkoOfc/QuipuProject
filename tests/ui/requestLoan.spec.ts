import {test, expect} from '../../fixtures/base.fixture.js';
import type {RequestLoanPage} from '../../pages/requestLoanPage.js';
import {getValidUser} from '../../test_data/registrationUser.js';

async function submitAndCheckLoan(requestLoanPage: RequestLoanPage, expectedStatus: 'Approved' | 'Denied') {
  const message = await test.step('Submit the loan request', async () => {
    await requestLoanPage.applyButton.click();
    return requestLoanPage.getLoanStatusMessage();
  });

  await test.step('Verify the loan details and expected status of ' + expectedStatus, async () => {
    expect(message).toContain('Loan Request Processed');
    expect(message).toMatch(/Loan Provider: \S/);
    expect(message).toMatch(/Date:\s*\d{2}-\d{1,2}-\d{4}/);
    expect(message).toContain('Status: ' + expectedStatus);

    if (expectedStatus === 'Approved') {
      expect(message).toContain('Congratulations, your loan has been approved.');
      expect(message).toMatch(/Your new account number:\s*\d+/);
    } else {
      expect(message).toMatch(/We cannot grant a loan|You do not have sufficient funds/);
      expect(message).not.toContain('Your new account number:');
    }
  });
}

test.describe('Request Loan', () => {
  test.describe.configure({mode: 'default'});
  test.beforeEach(async ({loginPage, requestLoanPage}) => {
    await test.step('Log in and verify the account overview', async () => {
      const {username, password} = getValidUser();
      await loginPage.navigate();
      await loginPage.login(username, password);
      await expect(loginPage.page).toHaveURL(/overview\.htm$/);
    });

    await test.step('Open the loan application form', async () => {
      await requestLoanPage.navigate();
      await expect(requestLoanPage.page).toHaveURL(/requestloan\.htm$/);
      await expect(requestLoanPage.loanAmountInput).toBeEditable();
    });
  });

  test('Request Loan with preselected account that would be approved', async ({requestLoanPage}) => {
    await test.step('Enter the loan details and keep the preselected account', async () => {
      await requestLoanPage.loanAmountInput.fill('1000');
      await requestLoanPage.downPaymentInput.fill('100');
      await expect(requestLoanPage.fromAccountDropdown).toHaveValue(/\d+/);
    });
    await submitAndCheckLoan(requestLoanPage, 'Approved');
  });

  test('Request Loan from a different account that would be approved', async ({requestLoanPage}) => {
    await test.step('Enter the loan details and select a different account', async () => {
      await requestLoanPage.loanAmountInput.fill('1000');
      await requestLoanPage.downPaymentInput.fill('100');

      await expect(requestLoanPage.fromAccountDropdown).toHaveValue(/\d+/);
      const accountIds = await requestLoanPage.getAccountIds();
      const defaultId = await requestLoanPage.fromAccountDropdown.inputValue();
      const accountId = accountIds.find(id => id !== defaultId);
      if (!accountId) throw new Error('Switching accounts requires at least two accounts.');

      await requestLoanPage.selectAccount(accountId);
      await expect(requestLoanPage.fromAccountDropdown).toHaveValue(accountId);
       });
    await submitAndCheckLoan(requestLoanPage, 'Approved');
  });

  test('Request Loan that will be denied', async ({requestLoanPage}) => {
    await test.step('Enter a large loan amount with a down payment of $1', async () => {
      await requestLoanPage.loanAmountInput.fill('100000');
      await requestLoanPage.downPaymentInput.fill('1');
    });
    await submitAndCheckLoan(requestLoanPage, 'Denied');
  });
});