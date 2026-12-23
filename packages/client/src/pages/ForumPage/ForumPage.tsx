import { Button, Input, type InputRef, Modal, Table } from 'antd'
import { useCallback, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLoaderData } from 'react-router-dom'
import { forumController } from '../../api/Controllers/ForumController'
import { getClientStore, type RootState } from '../../store'
import styles from './forum-page.module.css'
import { useColumns } from './hooks'
import type { TopicRecord } from './types'

export const ForumPage = () => {
  useLoaderData() // Загружаем данные через loader, чтобы инициировать загрузку тем и сообщений
  const topics = useSelector(
    (store: RootState) => store.forum.topics
  ) as Array<TopicRecord>
  const columns = useColumns()
  const inputRef = useRef<InputRef>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const showModal = useCallback(() => {
    setIsModalOpen(true)
  }, [])

  const handleOk = useCallback(() => {
    const title = inputRef.current?.input?.value || 'New topic'
    const dispatch = getClientStore()?.dispatch

    if (dispatch) {
      forumController.addTopic(dispatch, { title }).then(result => {
        dispatch({ type: 'forum/setTopics', payload: [...topics, result] })
      })
    }

    setIsModalOpen(false)
  }, [topics])

  const handleCancel = useCallback(() => {
    setIsModalOpen(false)
  }, [])

  return (
    <main className={styles.page}>
      <h2 className={styles.title}>Темы раздела</h2>
      <Table
        className={styles.table}
        columns={columns}
        dataSource={topics}
        rowKey="id"
      />
      <Button className={styles.button} type="primary" onClick={showModal}>
        Новая тема
      </Button>
      <Modal
        title="Новая тема"
        closable={{ 'aria-label': 'Custom Close Button' }}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}>
        <label htmlFor="theme-name">Назовите новую тему</label>
        <Input id="theme-name" ref={inputRef}></Input>
      </Modal>
    </main>
  )
}

export async function forumSectionsLoader() {
  const dispatch = getClientStore()?.dispatch

  if (!dispatch) {
    throw new Error('Store is not initialized')
  }

  await forumController.getTopics(dispatch, { limit: 10, cursor: 0 })
}

export async function themeMessagesLoader({
  params,
}: {
  params: { themeId: string }
}) {
  console.log(`get messages for theme ${params.themeId}`)
  const dispatch = getClientStore()?.dispatch

  if (!dispatch) {
    throw new Error('Store is not initialized')
  }

  await forumController.getMessages(dispatch, {
    limit: 20,
    cursor: 0,
    topicId: Number(params.themeId),
  })
}
