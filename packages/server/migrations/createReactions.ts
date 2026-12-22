import { DataTypes } from 'sequelize'
import type { Sequelize } from 'sequelize-typescript'

export const createReactions = async (sequelize: Sequelize) => {
  const queryInterface = sequelize.getQueryInterface()

  await sequelize.transaction(async transaction => {
    const tableExists = await queryInterface.tableExists('reactions', {
      transaction,
    })

    if (!tableExists) {
      await queryInterface.createTable(
        'reactions',
        {
          id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          code: {
            type: DataTypes.STRING(255),
            allowNull: false,
          },
          commentId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
              model: 'comments',
              key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          topicId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
              model: 'topics',
              key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          authorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
          },
        },
        { transaction }
      )
    } else {
      const columns = await queryInterface.describeTable('reactions')

      if (!columns.commentId.allowNull) {
        await sequelize.query(
          'ALTER TABLE "reactions" ALTER COLUMN "commentId" DROP NOT NULL',
          { transaction }
        )
      }

      if (!columns.topicId) {
        await queryInterface.addColumn(
          'reactions',
          'topicId',
          {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
              model: 'topics',
              key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          { transaction }
        )
      }
    }

    await sequelize.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS
        "reactions_comment_id_author_id_code"
        ON "reactions" ("commentId", "authorId", "code")`,
      { transaction }
    )

    await sequelize.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS
        "reactions_topic_id_author_id_code"
        ON "reactions" ("topicId", "authorId", "code")`,
      { transaction }
    )

    await sequelize.query(
      `
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1
            FROM pg_constraint
            WHERE conname = 'reactions_target_check'
              AND conrelid = 'reactions'::regclass
          ) THEN
            ALTER TABLE "reactions"
            ADD CONSTRAINT "reactions_target_check"
            CHECK (
              ("commentId" IS NOT NULL) <>
              ("topicId" IS NOT NULL)
            );
          END IF;
        END $$;
      `,
      { transaction }
    )
  })
}
