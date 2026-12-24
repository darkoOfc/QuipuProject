import {randomInt} from 'node:crypto';
import {test, expect} from '../../fixtures/base.fixture.js';
import users from '../../test_data/users.json';

function randomSuffix() {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const prefix = Array.from({length: 4}, () => letters[randomInt(letters.length)]).join('');
  return prefix + randomInt(1000, 10000);
}

test('should register a new user with generated credentials', async ({page}) => {
  const user = users.registeredUser;
  const username = user.usernamePrefix + randomSuffix();
  const password = user.passwordPrefix + randomSuffix();

  await page.goto('https://parabank.parasoft.com/parabank/register.htm');
  await page.locator('[name="customer.firstName"]').fill(user.firstName);
  await page.locator('[name="customer.lastName"]').fill(user.lastName);
  await page.locator('[name="customer.address.street"]').fill(user.address);
  await page.locator('[name="customer.address.city"]').fill(user.city);
  await page.locator('[name="customer.address.state"]').fill(user.state);
  await page.locator('[name="customer.address.zipCode"]').fill(user.zipCode);
  await page.locator('[name="customer.phoneNumber"]').fill(user.phone);
  await page.locator('[name="customer.ssn"]').fill(user.ssn);
  await page.locator('[name="customer.username"]').fill(username);
  await page.locator('[name="customer.password"]').fill(password);
  await page.locator('[name="repeatedPassword"]').fill(password);
  await page.getByRole('button', {name: 'Register'}).click();

  await expect(page.getByRole('heading', {name: `Welcome ${username}`, exact: true})).toBeVisible();
});
