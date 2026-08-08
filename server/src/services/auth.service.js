import User from "../models/User.js";
import bcrypt from "bcrypt"
import generateToken from "../utils/generateToken.js";


export const registerService=async({name,email,password})=>{

    const existingUser=await User.findOne({email});
    if(existingUser){
        throw new Error("User already exists");
    }
    const salt=await bcrypt.genSalt(10);
    const hashedPassword=await bcrypt.hash(password,salt);

    const user= await User.create({
        name,
        email,
        password:hashedPassword
    });
    const token=generateToken(user._id);
    return {
        user:{
            id:user._id,
            name:user.name,
            email:user.email
        }
        ,token
    };

}

export const loginService = async ({ email, password }) => {

    // Find user
    const user= await User.findOne({email}).select("+password");

    // If user doesn't exist
    if(!user){
        throw new Error("Invalid Credentials");
    }

    // Compare password
    const check=await bcrypt.compare(password,user.password);

    // If password is incorrect
    if(!check){
        throw new Error("Invalid Credentials");
    }

    // Generate JWT
    const token=generateToken(user._id);

    // Return user + token
    return {
        user:{
            id:user._id,
            name:user.name,
            email:user.email
        },
        token
    }
}