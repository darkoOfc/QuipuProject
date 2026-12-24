import {test as base} from '@playwright/test';
import {LoginPage} from '../pages/loginPage.js';
import {RequestLoanPage} from '../pages/requestLoanPage.js';

type Fixtures = {
  loginPage: LoginPage;
  requestLoanPage: RequestLoanPage;
};  

export const test = base.extend<Fixtures>({
  loginPage: async ({page}, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  requestLoanPage: async ({page}, use) => {
    const requestLoanPage = new RequestLoanPage(page);
    await use(requestLoanPage);
  }
});

export {expect} from '@playwright/test';