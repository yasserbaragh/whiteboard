import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createBrowserRouter, RouterProvider } from 'react-router'
import WhiteBoard from './home/WhiteBoard.js'
import Profile from './home/Profile.tsx'
import Login from './pages/Login.tsx'
import { Provider } from 'react-redux';
import { store } from './store.ts'
import ProtectedRoute from './pages/ProtectedRoutes.tsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'


const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    loader: (() => "sdfd"),
  },
  {
    path: "/home",
    element: <ProtectedRoute><Profile /></ProtectedRoute>,
    loader: (() => "sdfd"),
  },
  {
    path: "/login",
    element: <Login />,
    loader: (() => "sdfd"),
  },
  {
    path: "/whiteboard/:id",
    element: <ProtectedRoute><WhiteBoard /></ProtectedRoute>,
    loader: (() => "sdfd"),
  },
])

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback="<h1>Loading ....</h1>">
          <RouterProvider router={router} />
        </Suspense>
      </QueryClientProvider>
    </Provider>

  </StrictMode>,
)
