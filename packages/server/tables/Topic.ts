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

  //@HasMany(() => Comment, { onDelete: 'CASCADE' })
  //comments!: Comment[]
}
