import {test, expect} from '../../fixtures/base.fixture.js';
import {createRegistrationUser, saveValidUser} from '../../test_data/registrationUser.js';

test('should register a new user with generated credentials', async ({page}) => {
  const user = createRegistrationUser();

  await page.goto('https://parabank.parasoft.com/parabank/register.htm');
  await page.locator('[name="customer.firstName"]').fill(user.firstName);
  await page.locator('[name="customer.lastName"]').fill(user.lastName);
  await page.locator('[name="customer.address.street"]').fill(user.address);
  await page.locator('[name="customer.address.city"]').fill(user.city);
  await page.locator('[name="customer.address.state"]').fill(user.state);
  await page.locator('[name="customer.address.zipCode"]').fill(user.zipCode);
  await page.locator('[name="customer.phoneNumber"]').fill(user.phone);
  await page.locator('[name="customer.ssn"]').fill(user.ssn);
  await page.locator('[name="customer.username"]').fill(user.username);
  await page.locator('[name="customer.password"]').fill(user.password);
  await page.locator('[name="repeatedPassword"]').fill(user.password);
  await page.getByRole('button', {name: 'Register'}).click();

  await expect(page.getByRole('heading', {name: `Welcome ${user.username}`, exact: true})).toBeVisible();
  saveValidUser(user);
});
