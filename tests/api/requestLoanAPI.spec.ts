import {test, expect} from '@playwright/test';
import {secret} from '../../test_data/secrets.js';

test('Request Loan API denies a large loan with a $1 down payment', async ({request}) => {
  const customerId = secret('PARABANK_CUSTOMER_ID');
  const fromAccountId = secret('PARABANK_FROM_ACCOUNT_ID');
  const response = await request.post('https://parabank.parasoft.com/parabank/services/bank/requestLoan', {
    headers: {Accept: 'application/json'},
    params: {customerId, fromAccountId, amount: 100000, downPayment: 1},
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    approved: false,
    loanProviderName: expect.stringMatching(/\S/),
    message: expect.stringMatching(/\S/),
  });
});
