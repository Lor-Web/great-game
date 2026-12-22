import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize'
import {
  AutoIncrement,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript'
import { SiteTheme } from './SiteTheme'
import { ThemeOwner } from './ThemeOwner'

@Table({
  tableName: 'user_themes',
  indexes: [
    {
      unique: true,
      fields: ['ownerId'],
    },
  ],
})
export class UserTheme extends Model<
  InferAttributes<UserTheme>,
  InferCreationAttributes<UserTheme>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>

  @ForeignKey(() => ThemeOwner)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  ownerId!: number

  @BelongsTo(() => ThemeOwner)
  declare owner?: NonAttribute<ThemeOwner>

  @ForeignKey(() => SiteTheme)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  themeId!: number

  @BelongsTo(() => SiteTheme)
  declare theme?: NonAttribute<SiteTheme>

  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}
