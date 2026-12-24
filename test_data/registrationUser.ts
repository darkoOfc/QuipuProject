import {randomInt} from 'node:crypto';
import {renameSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import users from './users.json';

function randomSuffix() {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const randomLetters = Array.from({length: 4}, () => letters[randomInt(letters.length)]).join('');
  return randomLetters + randomInt(1000, 10000);
}

export function createRegistrationUser() {
  const user = users.registeredUser;
  return {
    ...user,
    username: user.usernamePrefix + randomSuffix(),
    password: user.passwordPrefix + randomSuffix(),
  };
}

export function saveValidUser({username, password}: typeof users.validUser) {
  const file = join(__dirname, 'users.json');
  const temp = `${file}.${process.pid}.tmp`;
  users.validUser = {username, password};
  writeFileSync(temp, JSON.stringify(users, null, 4) + '\n');
  renameSync(temp, file);
}
