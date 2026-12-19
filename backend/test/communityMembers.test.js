import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeCommunityMember } from '../utils/communityMembers.js';

test('community member response excludes sensitive user fields', () => {
  const membership = {
    toJSON: () => ({
      id: 4,
      user_id: 12,
      community_id: 3,
      role: 'member',
      status: 'active',
      joined_at: '2026-11-26T12:00:00.000Z',
      User: {
        id: 12,
        name: 'Ana',
        email: 'ana@example.com',
        password: '$2b$10$secret-hash',
      },
    }),
  };

  assert.deepEqual(serializeCommunityMember(membership), {
    id: 4,
    user_id: 12,
    community_id: 3,
    role: 'member',
    status: 'active',
    joined_at: '2026-11-26T12:00:00.000Z',
    User: {
      id: 12,
      name: 'Ana',
    },
  });
});
