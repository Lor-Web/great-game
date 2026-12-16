import { Router } from 'express'
import { ForumAPI } from './api/ForumApi'

const forumRoutes = (router: Router) => {
  const forumRouter: Router = Router()
  // Топики
  forumRouter.post('/topics', ForumAPI.createTopic)
  forumRouter.get('/topics', ForumAPI.getTopics)
  forumRouter.get('/topics/:id', ForumAPI.getTopicById)
  forumRouter.patch('/topics/:id', ForumAPI.updateTopic)
  forumRouter.delete('/topics/:id', ForumAPI.deleteTopic)

  // Комментарии
  forumRouter.post('/topics/:topicId/comments', ForumAPI.createComment)
  forumRouter.get('/topics/:topicId/comments', ForumAPI.getComments)
  forumRouter.patch('/comments/:id', ForumAPI.updateComment)
  forumRouter.delete('/comments/:id', ForumAPI.deleteComment)

  router.use('/forum', forumRouter)
}

const router: Router = Router()

forumRoutes(router)

export default router
