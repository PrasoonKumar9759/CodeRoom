import React from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import { BrowserRouter,Route,Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
function App() {
  return (
    <BrowserRouter>
          <Routes>
            <Route path='/register' element={<Register/>} />
            <Route path='/login' element={<Login/>}/>
            <Route path='/dashboard' element={<Dashboard/>} />
          </Routes>
    </BrowserRouter>
  )
}

export default App
