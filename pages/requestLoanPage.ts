import {Page, Locator} from '@playwright/test';

export class RequestLoanPage {
  readonly page: Page;
  readonly loanAmountInput: Locator;
  readonly downPaymentInput: Locator;
  readonly fromAccountDropdown: Locator;
  readonly applyButton: Locator;
  readonly loanStatusMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.loanAmountInput = page.locator('input#amount');
    this.downPaymentInput = page.locator('input#downPayment');
    this.fromAccountDropdown = page.locator('select#fromAccountId');
    this.applyButton = page.getByText('Apply Now');
    this.loanStatusMessage = page.locator('#requestLoanResult');
  }

  async getLoanStatusMessage() {
    await this.loanStatusMessage.waitFor({state: 'visible'});
    const text = await this.loanStatusMessage.innerText();
    return text.replace(/\t/g, ' ');
  }

  async getAccountIds(): Promise<string[]> {
    const options = this.fromAccountDropdown.locator('option:enabled:not([value=""])');
    await options.first().waitFor({state: 'attached'});
    return options.evaluateAll((items: HTMLOptionElement[]) => items.map(item => item.value));
  }

  async selectAccount(accountId: string) {
  await this.fromAccountDropdown.selectOption({value: accountId});
  }

  async navigate() {
    await this.page.goto('https://parabank.parasoft.com/parabank/requestloan.htm');
  }
}