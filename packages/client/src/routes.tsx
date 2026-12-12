import { AuthInitializer } from './components/AuthInitializer/AuthInitializer'
import { RouteErrorBoundary } from './errorBoundary/RouteErrorBoundary'
import { ForumContent } from './pages/ForumPage/ForumContent/ForumContent'
import {
  ForumPage,
  forumSectionsLoader,
  forumThemesLoader,
  themeMessagesLoader,
} from './pages/ForumPage/ForumPage'
import { Themes } from './pages/ForumPage/Themes/Themes'
import GamePage from './pages/GamePage/GamePage'
import { LeaderBoardPage } from './pages/LeaderBoardPage/LeaderBoardPage'
import { LoginPage } from './pages/LoginPage/LoginPage'
import { yandexOAuthCallback } from './pages/LoginPage/yandexOAuth'
import { MainPage } from './pages/MainPage/MainPage'
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage/ProfilePage'
import { RegisterPage } from './pages/RegisterPage/RegisterPage'
import { ServerErrorPage } from './pages/ServerErrorPage/ServerErrorPage'
import { ProtectedLayout } from './protectedLayout/protectedLayout'
import {
  FORUM_PAGE_PATH,
  FORUM_SECTION_PAGE_PATH,
  GAME_PAGE_PATH,
  LEADERBOARD_PAGE_PATH,
  LOGIN_PAGE_PATH,
  MAIN_PAGE_PATH,
  NOT_FOUND_PAGE_PATH,
  PROFILE_PAGE_PATH,
  REGISTER_PAGE_PATH,
  SERVER_ERROR_PAGE_PATH,
  THEME_PAGE_PATH,
  YANDEX_OAUTH_CALLBACK_PATH,
} from './shared/constants/routes.constant'

const yandexLoginPending = <p role="status">Вход через Яндекс…</p>

export const routes = [
  {
    path: YANDEX_OAUTH_CALLBACK_PATH,
    loader: yandexOAuthCallback,
    element: yandexLoginPending,
    hydrateFallbackElement: yandexLoginPending,
    ErrorBoundary: RouteErrorBoundary,
  },
  {
    Component: AuthInitializer,
    ErrorBoundary: RouteErrorBoundary,
    children: [
      {
        Component: ProtectedLayout,
        children: [
          //Защищенные маршруты
          {
            path: MAIN_PAGE_PATH,
            Component: MainPage,
          },
          {
            path: PROFILE_PAGE_PATH,
            Component: ProfilePage,
          },
          {
            path: GAME_PAGE_PATH,
            Component: GamePage,
          },
          {
            path: LEADERBOARD_PAGE_PATH,
            Component: LeaderBoardPage,
          },
          {
            path: FORUM_PAGE_PATH,
            Component: ForumPage,
            loader: forumSectionsLoader,
          },
          {
            path: FORUM_SECTION_PAGE_PATH,
            Component: Themes,
            loader: forumThemesLoader,
          },
          {
            path: THEME_PAGE_PATH,
            Component: ForumContent,
            loader: themeMessagesLoader,
          },
        ],
      },
      {
        path: LOGIN_PAGE_PATH,
        Component: LoginPage,
      },
      {
        path: REGISTER_PAGE_PATH,
        Component: RegisterPage,
      },
      {
        path: NOT_FOUND_PAGE_PATH,
        Component: NotFoundPage,
        loader: () => new Response(null, { status: 404 }),
      },
      {
        path: SERVER_ERROR_PAGE_PATH,
        Component: ServerErrorPage,
        //далее нужно будет понять что именно будем обрабатывать для 500х
      },
    ],
  },
]
