import type { ColumnsType } from 'antd/es/table'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Reactions } from '../../components/Reactions/Reactions'
import styles from './forum-page.module.css'
import type { TopicRecord } from './types'

export const useColumns = () => {
  const columns = useMemo<ColumnsType<TopicRecord>>(
    () => [
      {
        title: 'Тема/Автор',
        key: 'title',
        dataIndex: 'title',
        render: (title: string, record: TopicRecord) => (
          <Link to={`/theme/${record.id}`}>
            {
              <div>
                <div>{title} /</div>
                <div className={styles.author}>{record.authorId}</div>
              </div>
            }
          </Link>
        ),
      },
      {
        title: 'Cоздано',
        dataIndex: 'createdAt',
        key: 'createdAt',
      },
      {
        title: 'Обновлено',
        dataIndex: 'updatedAt',
        key: 'updatedAt',
      },
      // {
      //   title: 'Ответов',
      //   dataIndex: 'answers',
      //   key: 'answers',
      // },
      {
        title: 'Реакции',
        key: 'reactions',
        render: (_, record: TopicRecord) => (
          <Reactions target="topics" id={record.id} />
        ),
      },
    ],
    []
  )

  return columns
}
