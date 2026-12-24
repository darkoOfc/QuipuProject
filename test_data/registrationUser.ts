import {randomBytes, randomInt} from 'node:crypto';
import {readFileSync, renameSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {secret} from './secrets.js';

type Login = {username: string; password: string};
const loginFile = join(__dirname, 'users.json');

function randomSuffix() {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const randomLetters = Array.from({length: 4}, () => letters[randomInt(letters.length)]).join('');
  return randomLetters + randomInt(1000, 10000);
}

export function createRegistrationUser() {
  return {
    firstName: secret('PARABANK_FIRST_NAME'),
    lastName: secret('PARABANK_LAST_NAME'),
    address: secret('PARABANK_ADDRESS'),
    city: secret('PARABANK_CITY'),
    state: secret('PARABANK_STATE'),
    zipCode: secret('PARABANK_ZIP_CODE'),
    phone: secret('PARABANK_PHONE'),
    ssn: secret('PARABANK_SSN'),
    username: secret('PARABANK_USERNAME_PREFIX') + randomSuffix(),
    password: secret('PARABANK_PASSWORD_PREFIX') + randomBytes(12).toString('base64url'),
  };
}

export function getValidUser(): Login {
  if (process.env.PARABANK_USERNAME || process.env.PARABANK_PASSWORD) {
    return {username: secret('PARABANK_USERNAME'), password: secret('PARABANK_PASSWORD')};
  }

  try {
    const {validUser} = JSON.parse(readFileSync(loginFile, 'utf8'));
    if (typeof validUser?.username === 'string' && validUser.username.trim() &&
        typeof validUser.password === 'string' && validUser.password.trim()) {
      return validUser;
    }
  } catch {
    // JSON parse errors can include parts of the credentials.
  }
  throw new Error('No valid login. Run registration first or set PARABANK_USERNAME and PARABANK_PASSWORD.');
}

export function saveValidUser({username, password}: Login) {
  const temp = `${loginFile}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify({validUser: {username, password}}, null, 2) + '\n',
    {mode: 0o600, flag: 'wx'});
  renameSync(temp, loginFile);
}
