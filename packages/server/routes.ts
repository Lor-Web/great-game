import { Router } from 'express'
import { ForumAPI } from './api/ForumApi'
import { authMiddleware } from './middlewares/AuthMiddleware'
import { validateParams, validateQuery } from './middlewares/Common'
import { validateBody } from './middlewares/validateForum'
import {
  commentContentSchema,
  idParamSchema,
  paginationQuerySchema,
  reactionCodeBodySchema,
  reactionParamsSchema,
  topicIdParamSchema,
  topicTitleSchema,
} from './validators/forumSchemas'

const forumRoutes = (router: Router) => {
  const forumRouter: Router = Router()

  // Топики
  forumRouter.post(
    '/topics',
    validateQuery(paginationQuerySchema),
    validateBody(topicTitleSchema),
    ForumAPI.createTopic
  )
  forumRouter.get(
    '/topics',
    validateQuery(paginationQuerySchema),
    ForumAPI.getTopics
  )
  forumRouter.get(
    '/topics/:id',
    validateParams(idParamSchema),
    ForumAPI.getTopicById
  )
  forumRouter.patch(
    '/topics/:id',
    validateParams(idParamSchema),
    validateBody(topicTitleSchema),
    ForumAPI.updateTopic
  )
  forumRouter.delete(
    '/topics/:id',
    validateParams(idParamSchema),
    ForumAPI.deleteTopic
  )

  // Комментарии
  forumRouter.post(
    '/topics/:topicId/comments',
    validateParams(topicIdParamSchema),
    validateBody(commentContentSchema),
    ForumAPI.createComment
  )
  forumRouter.get(
    '/topics/:topicId/comments',
    validateParams(topicIdParamSchema),
    validateQuery(paginationQuerySchema),
    ForumAPI.getComments
  )
  forumRouter.patch(
    '/comments/:id',
    validateParams(idParamSchema),
    validateBody(commentContentSchema),
    ForumAPI.updateComment
  )
  forumRouter.delete(
    '/comments/:id',
    validateParams(idParamSchema),
    ForumAPI.deleteComment
  )

  // Реакции на комментарии
  forumRouter.post(
    '/comments/:id/reactions',
    validateParams(idParamSchema),
    validateBody(reactionCodeBodySchema),
    ForumAPI.createReaction('comment')
  )

  forumRouter.get(
    '/comments/:id/reactions',
    validateParams(idParamSchema),
    ForumAPI.getReactions('comment')
  )

  forumRouter.delete(
    '/comments/:id/reactions/:code',
    validateParams(reactionParamsSchema),
    ForumAPI.deleteReaction('comment')
  )

  // Реакции на топики
  forumRouter.post(
    '/topics/:id/reactions',
    validateParams(idParamSchema),
    validateBody(reactionCodeBodySchema),
    ForumAPI.createReaction('topic')
  )

  forumRouter.get(
    '/topics/:id/reactions',
    validateParams(idParamSchema),
    ForumAPI.getReactions('topic')
  )

  forumRouter.delete(
    '/topics/:id/reactions/:code',
    validateParams(reactionParamsSchema),
    ForumAPI.deleteReaction('topic')
  )

  router.use('/forum', authMiddleware, forumRouter)
}

const router: Router = Router()

forumRoutes(router)

export default router
