import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canManageCommunityRoles,
  canModerateCommunity,
  canModerateMember,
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

test('only active admins and moderators can moderate a community', () => {
  const community = { owner_id: 7 };

  assert.equal(canModerateCommunity(community, 7, null), true);
  assert.equal(
    canModerateCommunity(community, 8, { role: 'moderator', status: 'active' }),
    true,
  );
  assert.equal(
    canModerateCommunity(community, 8, { role: 'moderator', status: 'banned' }),
    false,
  );
  assert.equal(
    canModerateCommunity(community, 8, { role: 'member', status: 'active' }),
    false,
  );
});

test('only owners change roles and moderators cannot target privileged members', () => {
  const community = { owner_id: 7 };
  const activeModerator = { role: 'moderator', status: 'active' };

  assert.equal(canManageCommunityRoles(community, 7), true);
  assert.equal(canManageCommunityRoles(community, 8), false);
  assert.equal(
    canModerateMember(community, 8, activeModerator, {
      user_id: 9,
      role: 'member',
      status: 'active',
    }),
    true,
  );
  assert.equal(
    canModerateMember(community, 8, activeModerator, {
      user_id: 9,
      role: 'admin',
      status: 'active',
    }),
    false,
  );
  assert.equal(
    canModerateMember(community, 8, activeModerator, {
      user_id: 7,
      role: 'admin',
      status: 'active',
    }),
    false,
  );
});
