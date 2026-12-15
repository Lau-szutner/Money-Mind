module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const hasTable = (tableName) =>
      tables.some((table) => {
        const name =
          typeof table === 'string'
            ? table
            : table.tableName || Object.values(table)[0];
        return name.toLowerCase() === tableName;
      });

    if (!hasTable('community_reports')) {
      await queryInterface.createTable('community_reports', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        community_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'communities', key: 'id' },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        reporter_user_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'users', key: 'id' },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        target_type: {
          type: Sequelize.ENUM('post', 'comment'),
          allowNull: false,
        },
        target_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
        },
        reason: {
          type: Sequelize.STRING(50),
          allowNull: false,
        },
        details: {
          type: Sequelize.STRING(1000),
          allowNull: true,
        },
        status: {
          type: Sequelize.ENUM('pending', 'resolved', 'dismissed'),
          allowNull: false,
          defaultValue: 'pending',
        },
        reviewed_by_user_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        reviewed_at: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        created_at: { type: Sequelize.DATE, allowNull: false },
        updated_at: { type: Sequelize.DATE, allowNull: false },
      });
    }

    if (!hasTable('community_moderation_actions')) {
      await queryInterface.createTable('community_moderation_actions', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        community_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'communities', key: 'id' },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE',
        },
        actor_user_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        subject_user_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onDelete: 'SET NULL',
          onUpdate: 'CASCADE',
        },
        target_type: { type: Sequelize.STRING(20), allowNull: true },
        target_id: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
        action: { type: Sequelize.STRING(50), allowNull: false },
        reason: { type: Sequelize.STRING(500), allowNull: true },
        created_at: { type: Sequelize.DATE, allowNull: false },
        updated_at: { type: Sequelize.DATE, allowNull: false },
      });
    }

    const indexesByTable = [
      {
        table: 'community_reports',
        indexes: [
          {
            name: 'idx_community_reports_status',
            fields: ['community_id', 'status', 'created_at'],
          },
          {
            name: 'uq_community_reports_reporter_target',
            fields: ['reporter_user_id', 'target_type', 'target_id'],
            unique: true,
          },
        ],
      },
      {
        table: 'community_moderation_actions',
        indexes: [
          {
            name: 'idx_community_moderation_actions_created',
            fields: ['community_id', 'created_at'],
          },
        ],
      },
    ];

    for (const { table, indexes } of indexesByTable) {
      const existing = await queryInterface.showIndex(table);
      for (const index of indexes) {
        if (!existing.some((item) => item.name === index.name)) {
          await queryInterface.addIndex(table, index.fields, {
            name: index.name,
            unique: index.unique ?? false,
          });
        }
      }
    }
  },

  async down(queryInterface) {
    const tables = await queryInterface.showAllTables();
    const hasTable = (tableName) =>
      tables.some((table) => {
        const name =
          typeof table === 'string'
            ? table
            : table.tableName || Object.values(table)[0];
        return name.toLowerCase() === tableName;
      });

    if (hasTable('community_moderation_actions')) {
      await queryInterface.dropTable('community_moderation_actions');
    }
    if (hasTable('community_reports')) {
      await queryInterface.dropTable('community_reports');
    }
  },
};
