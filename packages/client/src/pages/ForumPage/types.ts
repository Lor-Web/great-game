export interface TopicRecord {
  id: number
  title: string
  authorId: number
  author?: string
  createdAt: string
  updatedAt: string
}

export interface CommentRecord {
  id: number
  content: string
  topicId: number
  parentId?: number
  authorId: number
  author?: string
  createdAt: string
  updatedAt: string
}

export interface ForumPageProps {
  topics: Array<TopicRecord>
}

export interface MessageProps {
  id: number
  content: string
  time: string
  author: {
    avatar?: string
    name?: string
    id?: number
  }
}
export interface ThemeReacord {
  id: string
  title: string
  authorId: number
  author: string
  createdAt: string
  updatedAt: string
  //lastMessage: string
  //answers: number
}
