import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  validateAdminPassword,
  validateAdminSetupForm,
  validateAdminUsername,
} from './adminAuth.ts';

describe('adminAuth validation', () => {
  it('accepts valid usernames and rejects invalid ones', () => {
    assert.equal(validateAdminUsername('dealer_owner'), null);
    assert.equal(validateAdminUsername('mgr.01-hyd'), null);
    assert.ok(validateAdminUsername('abc'));
    assert.ok(validateAdminUsername('bad space'));
    assert.ok(validateAdminUsername('user@name'));
  });

  it('validates password length bounds', () => {
    assert.equal(validateAdminPassword('secure12'), null);
    assert.ok(validateAdminPassword('12345'));
    assert.ok(validateAdminPassword('a'.repeat(129)));
  });

  it('checks password confirmation during setup', () => {
    assert.equal(validateAdminSetupForm('owner_01', 'passw0rd', 'passw0rd'), null);
    assert.equal(
      validateAdminSetupForm('owner_01', 'passw0rd', 'different'),
      'Passwords do not match.'
    );
  });
});
