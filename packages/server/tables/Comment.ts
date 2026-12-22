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
  HasMany,
  Index,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript'
import { Reaction } from './Reaction'
import { Topic } from './Topic'

@Table({ tableName: 'comments' })
export class Comment extends Model<
  InferAttributes<Comment>,
  InferCreationAttributes<Comment>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  content!: string

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  authorId!: number

  @Index
  @ForeignKey(() => Topic)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  topicId!: number

  @Index
  @ForeignKey(() => Comment)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    defaultValue: null,
  })
  parentId!: number | null

  @BelongsTo(() => Comment, { foreignKey: 'parentId' })
  parent?: Comment

  // Связь с реакциями
  @HasMany(() => Reaction, { onDelete: 'CASCADE' })
  declare reactions?: NonAttribute<Reaction[]>
}
