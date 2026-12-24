import {test, expect} from '@playwright/test';

test('Request Loan API denies a large loan with a $1 down payment', async ({request}) => {
  const response = await request.post('https://parabank.parasoft.com/parabank/services/bank/requestLoan', {
    headers: {Accept: 'application/json'},
    params: {customerId: 12212, fromAccountId: 12345, amount: 100000, downPayment: 1},
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    approved: false,
    loanProviderName: expect.stringMatching(/\S/),
    message: expect.stringMatching(/\S/),
  });
});
