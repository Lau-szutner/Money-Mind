module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const postCommentsTableExists = tables.some((table) => {
      const name = typeof table === 'string' ? table : table.tableName || Object.values(table)[0];
      return name.toLowerCase() === 'post_comments';
    });

    if (!postCommentsTableExists) {
      throw new Error(
        'No existe la tabla post_comments; aplica primero la migración inicial del esquema.',
      );
    }

    const columns = await queryInterface.describeTable('post_comments');
    if (!columns.parent_comment_id) {
      await queryInterface.addColumn('post_comments', 'parent_comment_id', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
      });
    }

    const indexes = await queryInterface.showIndex('post_comments');
    const hasParentIndex = indexes.some((index) =>
      index.fields?.some((field) => {
        const name = typeof field === 'string' ? field : field.attribute || field.name;
        return name?.toLowerCase() === 'parent_comment_id';
      }),
    );

    if (!hasParentIndex) {
      await queryInterface.addIndex('post_comments', ['parent_comment_id'], {
        name: 'idx_post_comments_parent_comment_id',
      });
    }

    const foreignKeys = await queryInterface.getForeignKeyReferencesForTable('post_comments');
    const hasParentForeignKey = foreignKeys.some(
      (key) =>
        key.columnName?.toLowerCase() === 'parent_comment_id' &&
        key.referencedTableName?.toLowerCase() === 'post_comments' &&
        key.referencedColumnName?.toLowerCase() === 'id',
    );

    if (!hasParentForeignKey) {
      await queryInterface.addConstraint('post_comments', {
        fields: ['parent_comment_id'],
        type: 'foreign key',
        name: 'fk_post_comments_parent',
        references: { table: 'post_comments', field: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable('post_comments');
    if (!columns.parent_comment_id) return;

    const foreignKeys = await queryInterface.getForeignKeyReferencesForTable('post_comments');
    const parentForeignKey = foreignKeys.find(
      (key) => key.columnName?.toLowerCase() === 'parent_comment_id',
    );

    if (parentForeignKey) {
      await queryInterface.removeConstraint(
        'post_comments',
        parentForeignKey.constraintName,
      );
    }

    const indexes = await queryInterface.showIndex('post_comments');
    const parentIndex = indexes.find((index) =>
      index.fields?.some((field) => {
        const name = typeof field === 'string' ? field : field.attribute || field.name;
        return name?.toLowerCase() === 'parent_comment_id';
      }),
    );

    if (parentIndex) {
      await queryInterface.removeIndex('post_comments', parentIndex.name);
    }
    await queryInterface.removeColumn('post_comments', 'parent_comment_id');
  },
};
