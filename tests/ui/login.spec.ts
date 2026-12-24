import {test,expect} from '../../fixtures/base.fixture.js';
import users from '../../test_data/users.json';

test.describe('Login', () => {
  test.beforeEach(async ({loginPage}) => {
    await loginPage.navigate();
  });

  test('should display an error message for invalid credentials', async ({loginPage}) => {
    const {username, password} = users.invalidUser;
    await loginPage.login(username, password);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText('Error!');
  });

  test('should successfully log in with valid credentials', async ({loginPage}) => {
    const {username, password} = users.validUser;
    await loginPage.login(username, password);
    await expect(loginPage.page).toHaveURL(/overview\.htm$/);
  });
});