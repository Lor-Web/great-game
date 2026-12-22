import { Button, Form, InputRef, message } from 'antd'
import TextArea from 'antd/es/input/TextArea'
import { useCallback, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useLoaderData } from 'react-router-dom'
import { forumController } from '../../../api/Controllers/ForumController'
import { sendMessage } from '../../../api/forum.api'
import { getClientStore, type RootState } from '../../../store'
import { useAppDispatch } from '../../../store/hooks'
import { Message } from '../Message/Message'
import type { CommentRecord, MessageProps } from '../types'
import styles from './forum-content.module.css'

export const ForumContent = () => {
  const messages = useSelector(
    (store: RootState) => store.forum.comments
  ) as Array<CommentRecord>
  const topicId = useSelector((store: RootState) => store.forum.currentTopic) as
    | number
    | null
  const dispatch = useAppDispatch()
  const [form] = Form.useForm()
  const [messageApi, contextHolder] = message.useMessage()

  const onSubmit = useCallback(
    (values: { message: string }) => {
      if (topicId === null) {
        messageApi.warning(
          'No topic selected. Please select a topic before sending a message.'
        )
        return
      }
      forumController
        .addComment(dispatch, { content: values.message, topicId })
        .then(result => {
          form.resetFields()
          dispatch({
            type: 'forum/setComments',
            payload: [...messages, result],
          })
        })
    },
    [messageApi.warning, topicId, dispatch, messages, form]
  )

  return (
    <main className={styles.page}>
      {messages.map(message => (
        <Message
          key={message.id}
          {...message}
          time={message.createdAt}
          author={{ name: message.authorId.toString() }}></Message>
      ))}
      <Form form={form} className={styles.form} onFinish={onSubmit}>
        <Form.Item
          label="Ответить:"
          name="message"
          layout="vertical"
          rules={[
            { required: true, message: 'Сообщение не должно быть пустым' },
          ]}>
          <TextArea rows={4} />
        </Form.Item>
        <Button className={styles.button} htmlType="submit">
          Отправить
        </Button>
        {contextHolder}
      </Form>
    </main>
  )
}
