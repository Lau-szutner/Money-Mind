module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const tableExists = tables.some((table) => {
      const name =
        typeof table === 'string'
          ? table
          : table.tableName || Object.values(table)[0];
      return name.toLowerCase() === 'notifications';
    });

    if (!tableExists) {
      await queryInterface.createTable('notifications', {
        id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
          references: { model: 'users', key: 'id' },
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
        type: {
          type: Sequelize.STRING(50),
          allowNull: false,
        },
        message: {
          type: Sequelize.STRING(500),
          allowNull: false,
        },
        link: {
          type: Sequelize.STRING(500),
          allowNull: true,
        },
        is_read: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
        },
      });
    }

    const indexes = await queryInterface.showIndex('notifications');
    const indexDefinitions = [
      {
        name: 'idx_notifications_user_read_created',
        fields: ['user_id', 'is_read', 'created_at'],
      },
      {
        name: 'idx_notifications_user_created',
        fields: ['user_id', 'created_at'],
      },
    ];

    for (const index of indexDefinitions) {
      if (!indexes.some((existing) => existing.name === index.name)) {
        await queryInterface.addIndex('notifications', index.fields, {
          name: index.name,
        });
      }
    }
  },

  async down(queryInterface) {
    const tables = await queryInterface.showAllTables();
    const tableExists = tables.some((table) => {
      const name =
        typeof table === 'string'
          ? table
          : table.tableName || Object.values(table)[0];
      return name.toLowerCase() === 'notifications';
    });
    if (tableExists) {
      await queryInterface.dropTable('notifications');
    }
  },
};
