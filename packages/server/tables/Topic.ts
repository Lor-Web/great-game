import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize'
import {
  AutoIncrement,
  Column,
  DataType,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript'
import { Comment } from './Comment'
import { Reaction } from './Reaction'

@Table({ tableName: 'topics' })
export class Topic extends Model<
  InferAttributes<Topic>,
  InferCreationAttributes<Topic>
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: CreationOptional<number>

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  title!: string

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  authorId!: number

  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  @HasMany(() => Comment, { onDelete: 'CASCADE' })
  declare comments?: NonAttribute<Comment[]>

  @HasMany(() => Reaction, { onDelete: 'CASCADE' })
  declare reactions?: NonAttribute<Reaction[]>
}
