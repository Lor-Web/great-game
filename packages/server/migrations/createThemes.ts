import { DataTypes } from 'sequelize'
import type { Sequelize } from 'sequelize-typescript'

export const createThemes = async (sequelize: Sequelize) => {
  const queryInterface = sequelize.getQueryInterface()

  await sequelize.transaction(async transaction => {
    if (!(await queryInterface.tableExists('site_themes', { transaction }))) {
      await queryInterface.createTable(
        'site_themes',
        {
          id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          theme: {
            type: DataTypes.ENUM('light', 'dark'),
            allowNull: false,
          },
          description: {
            type: DataTypes.STRING(255),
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
    }

    if (!(await queryInterface.tableExists('theme_owners', { transaction }))) {
      await queryInterface.createTable(
        'theme_owners',
        {
          id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          yandexUserId: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          deviceId: {
            type: DataTypes.STRING,
            allowNull: true,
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
    }

    if (!(await queryInterface.tableExists('user_themes', { transaction }))) {
      await queryInterface.createTable(
        'user_themes',
        {
          id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          ownerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
              model: 'theme_owners',
              key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
          },
          themeId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
              model: 'site_themes',
              key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'RESTRICT',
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
    }
  })
}
