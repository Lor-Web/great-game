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
import { Comment } from './Comment'

@Table({
  tableName: 'reactions',
  indexes: [
    {
      unique: true,
      fields: ['commentId', 'authorId', 'code'],
    },
  ],
})
export class Reaction extends Model<
  InferAttributes<Reaction>,
  InferCreationAttributes<Reaction>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  code!: string

  @ForeignKey(() => Comment)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  commentId!: number

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  authorId!: number

  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  @BelongsTo(() => Comment, { onDelete: 'CASCADE' })
  declare comment?: NonAttribute<Comment>
}
