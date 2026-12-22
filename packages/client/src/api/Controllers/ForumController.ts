import type { AppDispatch } from '../../store'
import { forumApi } from '../Models/forum-api'

class ForumController {
  public async getTopics(
    dispatch: AppDispatch,
    { limit, cursor }: { limit: number; cursor: number }
  ) {
    try {
      dispatch({ type: 'forum/setLoading', payload: true })
      const topics = await forumApi.getTopics(limit, cursor)
      dispatch({ type: 'forum/setTopics', payload: topics.rows })
      dispatch({ type: 'forum/setLoading', payload: false })
      return topics
    } catch (error) {
      dispatch({ type: 'forum/setError', payload: 'Failed to fetch topics' })
      dispatch({ type: 'forum/setLoading', payload: false })
      console.error('Error fetching topics:', error)
      throw error
    }
  }

  public async addTopic(dispatch: AppDispatch, data: { title: string }) {
    try {
      dispatch({ type: 'forum/setLoading', payload: true })
      const result = await forumApi.addTopic(data)
      dispatch({ type: 'forum/setLoading', payload: false })
      return result
    } catch (error) {
      dispatch({ type: 'forum/setError', payload: 'Failed to add topic' })
      dispatch({ type: 'forum/setLoading', payload: false })
      console.error('Error adding topic:', error)
      throw error
    }
  }

  public async getMessages(
    dispatch: AppDispatch,
    {
      limit,
      cursor,
      topicId,
    }: { limit: number; cursor: number; topicId: number }
  ) {
    try {
      dispatch({ type: 'forum/setLoading', payload: true })
      const messages = await forumApi.getComments(topicId, limit, cursor)
      dispatch({ type: 'forum/setComments', payload: messages.rows })
      dispatch({ type: 'forum/setCurrentTopic', payload: topicId })
      dispatch({ type: 'forum/setLoading', payload: false })
      return messages
    } catch (error) {
      dispatch({ type: 'forum/setError', payload: 'Failed to fetch messages' })
      dispatch({ type: 'forum/setLoading', payload: false })
      console.error('Error fetching messages:', error)
      throw error
    }
  }

  public async addComment(
    dispatch: AppDispatch,
    data: { content: string; topicId: number; parentId?: number }
  ) {
    try {
      dispatch({ type: 'forum/setLoading', payload: true })
      const result = await forumApi.addComment(data)
      dispatch({ type: 'forum/setLoading', payload: false })
      return result
    } catch (error) {
      dispatch({ type: 'forum/setError', payload: 'Failed to add comment' })
      dispatch({ type: 'forum/setLoading', payload: false })
      console.error('Error adding comment:', error)
      throw error
    }
  }
}

export const forumController = new ForumController()
