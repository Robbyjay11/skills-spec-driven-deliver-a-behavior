import test from 'node:test';
import assert from 'node:assert/strict';

import { canViewDependentClaim } from '../src/claim-visibility.js';
import {
  listDependentClaims,
  findDependentClaim,
} from '../src/claim-status.js';

test('001-US3-AS1: allows routine claims and hides sensitive claims for a 16-year-old', () => {
  assert.equal(canViewDependentClaim({
    age: 16,
    confidential: false,
    sensitive: false,
  }), true);
  assert.equal(canViewDependentClaim({
    age: 16,
    confidential: false,
    sensitive: true,
  }), false);

  assert.equal(canViewDependentClaim({
    age: undefined,
    confidential: false,
    sensitive: false,
  }), false);
  assert.equal(canViewDependentClaim({
    age: -1,
    confidential: false,
    sensitive: false,
  }), false);
  assert.equal(canViewDependentClaim({
    age: 16.5,
    confidential: false,
    sensitive: false,
  }), false);
  assert.equal(canViewDependentClaim({
    age: 16,
    confidential: false,
    sensitive: undefined,
  }), false);
});

test('001-US3-AS2: hides a routine claim when confidential status is unknown', () => {
  assert.equal(canViewDependentClaim({
    age: 9,
    confidential: undefined,
    sensitive: false,
  }), false);
});

test('001-US3-AS3: hides all claims for a confidential 9-year-old', () => {
  const dependent = { age: 9, confidential: true };
  const claims = [
    { id: 'SYN-001', status: 'adjudicated', billed: 100, planPaid: 80, sensitive: false },
    { id: 'SYN-002', status: 'adjudicated', billed: 200, planPaid: 160, sensitive: true },
  ];

  const withClaims = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent,
    claims,
  });
  const noClaims = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent,
    claims: [],
  });

  assert.deepEqual(withClaims, noClaims);
});

test('001-US3-AS4: sensitive adolescent claim leaves no trace in the list', () => {
  const dependent = { age: 16, confidential: false };
  const routine = {
    id: 'SYN-003',
    status: 'adjudicated',
    billed: 100,
    planPaid: 80,
    sensitive: false,
  };
  const sensitive = {
    id: 'SYN-004',
    status: 'adjudicated',
    billed: 500,
    planPaid: 400,
    sensitive: true,
  };

  const withSensitiveClaim = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent,
    claims: [routine, sensitive],
  });
  const routineOnly = listDependentClaims({
    authenticated: true,
    subscriber: true,
    dependent,
    claims: [routine],
  });

  assert.deepEqual(withSensitiveClaim, routineOnly);
});

test('001-US3-AS5: adult dependent privacy message does not reveal claims', () => {
  const dependent = { age: 19, confidential: false };
  const claims = [
    { id: 'SYN-005', status: 'adjudicated', billed: 100, planPaid: 80, sensitive: false },
    { id: 'SYN-006', status: 'adjudicated', billed: 200, planPaid: 160, sensitive: true },
  ];
  const input = {
    authenticated: true,
    subscriber: true,
    dependent,
  };

  const withClaims = listDependentClaims({ ...input, claims });
  const noClaims = listDependentClaims({ ...input, claims: [] });

  assert.deepEqual(withClaims, noClaims);
  assert.equal(withClaims.message, "Adult dependents' claims are private.");
});

test('001-US3-AS6: hidden direct lookup matches nonexistent claim', () => {
  const input = {
    authenticated: true,
    subscriber: true,
    dependent: { age: 16, confidential: false },
    claims: [
      {
        id: 'SYN-007',
        status: 'adjudicated',
        billed: 500,
        planPaid: 400,
        sensitive: true,
      },
    ],
  };

  const hiddenLookup = findDependentClaim(input, 'SYN-007');
  const missingLookup = findDependentClaim(input, 'SYN-999');

  assert.deepEqual(hiddenLookup, missingLookup);
  assert.equal(hiddenLookup.status, 404);
  assert.deepEqual(hiddenLookup.body, { message: "We can't find this claim." });

  assert.throws(
    () => findDependentClaim({ ...input, authenticated: false }, 'SYN-007'),
    { message: 'Unauthorized' },
  );
  assert.throws(
    () => findDependentClaim({ ...input, subscriber: false }, 'SYN-007'),
    { message: 'Forbidden' },
  );
});
