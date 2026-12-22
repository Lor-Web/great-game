import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { UserDTO } from '../api/Models/user-api'

interface Topic {
  id: number
  title: string
  authorId: number
  createdAt: string
  updatedAt: string
}

interface Comment {
  id: number
  content: string
  topicId: number
  parentId?: number
}

interface ForumState {
  topics: Topic[]
  currentTopic: number | null
  comments: Comment[]
  isLoading: boolean
  error: string | null
}

const initialState: ForumState = {
  topics: [],
  currentTopic: null,
  comments: [],
  isLoading: false,
  error: null,
}

const forumSlice = createSlice({
  name: 'forum',
  initialState,
  reducers: {
    setTopics: (state, action: PayloadAction<Topic[]>) => {
      state.topics = action.payload
    },
    setComments: (state, action: PayloadAction<Comment[]>) => {
      state.comments = action.payload
    },
    setCurrentTopic: (state, action: PayloadAction<number | null>) => {
      state.currentTopic = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
  },
})

export const { setTopics, setComments, setLoading, setError } =
  forumSlice.actions
export default forumSlice.reducer
