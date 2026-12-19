module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('users');

    if (!columns.password_reset_token_hash) {
      await queryInterface.addColumn('users', 'password_reset_token_hash', {
        type: Sequelize.STRING(64),
        allowNull: true,
      });
    }

    if (!columns.password_reset_expires) {
      await queryInterface.addColumn('users', 'password_reset_expires', {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable('users');

    if (columns.password_reset_expires) {
      await queryInterface.removeColumn('users', 'password_reset_expires');
    }

    if (columns.password_reset_token_hash) {
      await queryInterface.removeColumn('users', 'password_reset_token_hash');
    }
  },
};
