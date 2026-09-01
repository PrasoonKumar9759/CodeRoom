import React from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import { BrowserRouter,Route,Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Room from './pages/Room'
function App() {
  return (
    <BrowserRouter>
          <Routes>
            <Route path='/register' element={<Register/>} />
            <Route path='/login' element={<Login/>}/>
            <Route path='/dashboard' element={<Dashboard/>} />
            <Route path='/room/:roomId' element={<Room/>}/>
          </Routes>
    </BrowserRouter>
  )
}

export default App
