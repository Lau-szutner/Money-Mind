import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasCommunityAccess,
  isCommunityOwner,
} from '../utils/communityAccess.js';

test('community owner retains access without an active membership', () => {
  const community = { owner_id: 7 };

  assert.equal(isCommunityOwner(community, '7'), true);
  assert.equal(hasCommunityAccess(community, 7, null), true);
  assert.equal(hasCommunityAccess(community, 7, 'banned'), true);
});

test('non-owners need an active membership to access a private community', () => {
  const community = { owner_id: 7 };

  assert.equal(hasCommunityAccess(community, 8, 'active'), true);
  assert.equal(hasCommunityAccess(community, 8, 'pending'), false);
  assert.equal(hasCommunityAccess(community, 8, null), false);
});
