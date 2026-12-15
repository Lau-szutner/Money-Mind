import assert from 'node:assert/strict';
import test from 'node:test';
import { Sequelize } from 'sequelize';
import initialSchema from '../migrations/20261101_initial_schema.cjs';
import threadedComments from '../migrations/20261102_add_threaded_post_comments.cjs';
import communityTopics from '../migrations/20261210_add_community_topics.cjs';
import notifications from '../migrations/20261214_add_notifications.cjs';
import communityModeration from '../migrations/20261215_add_community_moderation.cjs';

const applicationTables = [
  'users',
  'communities',
  'categories',
  'transactions',
  'posts',
  'post_comments',
  'Post_Votes',
  'user_communities',
  'courses',
  'goals',
  'goal_contributions',
  'Transaction_categories',
];

test('initial migration creates the schema on an empty database', async () => {
  const createdTables = [];
  const queryInterface = {
    showAllTables: async () => [],
    createTable: async (name) => createdTables.push(name),
    addIndex: async () => {},
  };

  await initialSchema.up(queryInterface, Sequelize);

  assert.deepEqual(createdTables, applicationTables);
});

test('initial migration adopts a complete existing schema without changing it', async () => {
  let createdTables = 0;
  const queryInterface = {
    showAllTables: async () => applicationTables,
    createTable: async () => {
      createdTables += 1;
    },
    addIndex: async () => {},
  };

  await initialSchema.up(queryInterface, Sequelize);

  assert.equal(createdTables, 0);
});

test('initial migration rejects a partial application schema', async () => {
  let createdTables = 0;
  const queryInterface = {
    showAllTables: async () => ['users'],
    createTable: async () => {
      createdTables += 1;
    },
    addIndex: async () => {},
  };

  await assert.rejects(
    initialSchema.up(queryInterface, Sequelize),
    /esquema parcial/,
  );
  assert.equal(createdTables, 0);
});

test('threaded comments migration adds only missing schema parts', async () => {
  const addedColumns = [];
  const addedIndexes = [];
  const addedConstraints = [];
  const queryInterface = {
    showAllTables: async () => ['post_comments'],
    describeTable: async () => ({}),
    addColumn: async (...args) => addedColumns.push(args),
    showIndex: async () => [],
    addIndex: async (...args) => addedIndexes.push(args),
    getForeignKeyReferencesForTable: async () => [],
    addConstraint: async (...args) => addedConstraints.push(args),
  };

  await threadedComments.up(queryInterface, Sequelize);

  assert.equal(addedColumns.length, 1);
  assert.equal(addedIndexes.length, 1);
  assert.equal(addedConstraints.length, 1);
});

test('threaded comments migration is idempotent when its schema already exists', async () => {
  let schemaChanges = 0;
  const queryInterface = {
    showAllTables: async () => ['post_comments'],
    describeTable: async () => ({ parent_comment_id: {} }),
    addColumn: async () => {
      schemaChanges += 1;
    },
    showIndex: async () => [
      { fields: [{ attribute: 'parent_comment_id' }] },
    ],
    addIndex: async () => {
      schemaChanges += 1;
    },
    getForeignKeyReferencesForTable: async () => [
      {
        columnName: 'parent_comment_id',
        referencedTableName: 'post_comments',
        referencedColumnName: 'id',
      },
    ],
    addConstraint: async () => {
      schemaChanges += 1;
    },
  };

  await threadedComments.up(queryInterface, Sequelize);

  assert.equal(schemaChanges, 0);
});

test('community topics migration adds the topics array column', async () => {
  const addedColumns = [];
  const updatedRows = [];
  const queryInterface = {
    describeTable: async () => ({}),
    addColumn: async (...args) => addedColumns.push(args),
    bulkUpdate: async (...args) => updatedRows.push(args),
  };

  await communityTopics.up(queryInterface, Sequelize);

  assert.equal(addedColumns.length, 1);
  assert.equal(addedColumns[0][0], 'communities');
  assert.equal(addedColumns[0][1], 'topics');
  assert.equal(addedColumns[0][2].type, Sequelize.JSON);
  assert.deepEqual(updatedRows, [
    ['communities', { topics: [] }, { topics: null }],
  ]);
});

test('community topics migration is idempotent', async () => {
  let addedColumns = 0;
  const updatedRows = [];
  const queryInterface = {
    describeTable: async () => ({ topics: {} }),
    addColumn: async () => {
      addedColumns += 1;
    },
    bulkUpdate: async (...args) => updatedRows.push(args),
  };

  await communityTopics.up(queryInterface, Sequelize);

  assert.equal(addedColumns, 0);
  assert.deepEqual(updatedRows, [
    ['communities', { topics: [] }, { topics: null }],
  ]);
});

test('notifications migration creates the table and user indexes', async () => {
  const createdTables = [];
  const addedIndexes = [];
  const queryInterface = {
    showAllTables: async () => [],
    createTable: async (...args) => createdTables.push(args),
    showIndex: async () => [],
    addIndex: async (...args) => addedIndexes.push(args),
  };

  await notifications.up(queryInterface, Sequelize);

  assert.equal(createdTables.length, 1);
  assert.equal(createdTables[0][0], 'notifications');
  assert.equal(createdTables[0][1].user_id.references.model, 'users');
  assert.equal(addedIndexes.length, 2);
});

test('notifications migration does not recreate an existing schema', async () => {
  let schemaChanges = 0;
  const queryInterface = {
    showAllTables: async () => ['notifications'],
    createTable: async () => {
      schemaChanges += 1;
    },
    showIndex: async () => [
      { name: 'idx_notifications_user_read_created' },
      { name: 'idx_notifications_user_created' },
    ],
    addIndex: async () => {
      schemaChanges += 1;
    },
  };

  await notifications.up(queryInterface, Sequelize);

  assert.equal(schemaChanges, 0);
});

test('community moderation migration creates reports, history, and indexes', async () => {
  const createdTables = [];
  const addedIndexes = [];
  const queryInterface = {
    showAllTables: async () => [],
    createTable: async (...args) => createdTables.push(args),
    showIndex: async () => [],
    addIndex: async (...args) => addedIndexes.push(args),
  };

  await communityModeration.up(queryInterface, Sequelize);

  assert.deepEqual(
    createdTables.map(([name]) => name),
    ['community_reports', 'community_moderation_actions'],
  );
  assert.equal(addedIndexes.length, 3);
  assert.equal(
    createdTables[0][1].reporter_user_id.references.model,
    'users',
  );
});

test('community moderation migration does not duplicate its schema', async () => {
  let schemaChanges = 0;
  const queryInterface = {
    showAllTables: async () => [
      'community_reports',
      'community_moderation_actions',
    ],
    createTable: async () => {
      schemaChanges += 1;
    },
    showIndex: async () => [
      { name: 'idx_community_reports_status' },
      { name: 'uq_community_reports_reporter_target' },
      { name: 'idx_community_moderation_actions_created' },
    ],
    addIndex: async () => {
      schemaChanges += 1;
    },
  };

  await communityModeration.up(queryInterface, Sequelize);

  assert.equal(schemaChanges, 0);
});
