import React from 'react'
import toast from 'react-hot-toast'
import axios from 'axios'
import { useState } from 'react'
import {useNavigate} from 'react-router-dom'

function Register() {
    const [name,setName]=useState("");
    const [email,setEmail]=useState("")
    const [password,setPassword]=useState("");
    const navigate=useNavigate();
    const handleRegister=async(e)=>{
        e.preventDefault();
        try {
            await axios.post(
                "http://localhost:5000/api/auth/register",
                {
                    name,
                    email,
                    password
                }
            );
            toast.success("Registration Successful")
            navigate('/login');
        
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Registration failed"
            );  
        }
    }
  return (
    <div>
      <h1>CodeRoom</h1>
      <h2>Create Account</h2>
      <form onSubmit={handleRegister}>
            <input 
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e)=>setName(e.target.value)}
                required
             />
             <input 
                type="email" 
                placeholder="Email"
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
                required
             />
             <input type="password"
                    placeholder='Password' 
                    value={password}
                    onChange={(e)=>setPassworde(e.target.value)} 
             />
             <button type="submit">
                Register
             </button>
      </form>
      <p>
                Already have an account?{" "}
                <button onClick={() => navigate("/login")}>
                    Login
                </button>
            </p>
    </div>
  )
}

export default Register
