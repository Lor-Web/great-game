import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize'
import {
  AutoIncrement,
  Column,
  DataType,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript'

export type ThemeName = 'light' | 'dark'

@Table({
  tableName: 'site_themes',
  indexes: [
    {
      unique: true,
      fields: ['theme'],
    },
  ],
})
export class SiteTheme extends Model<
  InferAttributes<SiteTheme>,
  InferCreationAttributes<SiteTheme>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>

  @Column({
    type: DataType.ENUM('light', 'dark'),
    allowNull: false,
  })
  theme!: ThemeName

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  description!: string

  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}
