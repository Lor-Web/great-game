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

@Table({
  tableName: 'theme_owners',
  indexes: [
    {
      unique: true,
      fields: ['yandexUserId'],
    },
    {
      unique: true,
      fields: ['deviceId'],
    },
  ],
})
export class ThemeOwner extends Model<
  InferAttributes<ThemeOwner>,
  InferCreationAttributes<ThemeOwner>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  yandexUserId!: string | null

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  deviceId!: string | null

  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}
