import test from 'node:test';
import assert from 'node:assert/strict';
import {
  serializeDiscoverableCommunity,
  serializePrivateCommunityPreview,
} from '../utils/communityDiscovery.js';

test('discovery response contains only public community metadata and counts', () => {
  const community = serializeDiscoverableCommunity({
    toJSON: () => ({
      id: 2,
      name: 'Ahorro',
      slug: 'ahorro',
      description: 'Consejos de ahorro',
      topics: ['Ahorro'],
      image_url: null,
      owner_id: 8,
      is_private: false,
      createdAt: '2026-12-01T10:00:00.000Z',
      memberCount: '12',
      postCount: '25',
      lastPostAt: '2026-12-14T10:00:00.000Z',
      membershipStatus: 'active',
    }),
  });

  assert.deepEqual(community, {
    id: 2,
    name: 'Ahorro',
    slug: 'ahorro',
    description: 'Consejos de ahorro',
    topics: ['Ahorro'],
    image_url: null,
    is_private: false,
    createdAt: '2026-12-01T10:00:00.000Z',
    memberCount: 12,
    postCount: 25,
    lastPostAt: '2026-12-14T10:00:00.000Z',
    membershipStatus: 'active',
  });
});

test('private community preview exposes only invite-level details', () => {
  assert.deepEqual(
    serializePrivateCommunityPreview(
      {
        id: 3,
        name: 'Grupo privado',
        slug: 'grupo-privado',
        description: 'Contenido sensible',
        topics: ['Inversiones'],
      },
      'pending',
    ),
    {
      id: 3,
      name: 'Grupo privado',
      slug: 'grupo-privado',
      is_private: true,
      membershipStatus: 'pending',
      membershipRole: null,
    },
  );
});
