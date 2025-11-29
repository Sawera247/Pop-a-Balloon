import React from 'react'
import AuthForm from './AuthForm/AuthForm'
import { Route, Routes, Navigate } from 'react-router-dom'
import Game from './components/Game'
import StartPage from './components/StartPage'

const App = () => {
  return (
    <Routes>
      <Route path='/' element={<AuthForm />} />
      <Route path='/game/start' element={<StartPage />} />
      <Route path='/game' element={<Game />} />
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  )
}

export default App