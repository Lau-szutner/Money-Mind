module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('communities');

    if (!columns.topics) {
      await queryInterface.addColumn('communities', 'topics', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    await queryInterface.bulkUpdate(
      'communities',
      { topics: [] },
      { topics: null },
    );
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable('communities');

    if (columns.topics) {
      await queryInterface.removeColumn('communities', 'topics');
    }
  },
};
