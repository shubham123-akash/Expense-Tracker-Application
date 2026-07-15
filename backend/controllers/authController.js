import User from "../models/User.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";

// register a user
export const Register = async(req, res) => {
    
  try {
    const {name, email, password} = req.body;
  
    if(!name || !email || !password || !validator.isEmail(email)){
        return res.status(400).json({
            message: "All fields are required",
            success: false
        })
    }
  
    const userExists = await User.findOne({ email });
  
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }
  
    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);
  
    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });
  
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
        message: "Server Error",
        success: false
    });
  }
}


// login
export const Login = async(req, res) => {

    try {
        const {email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                message: "All fields are required",
                success: false
            })
        }
    
        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({
                message: "Invalid email or password",
                success: false
            })
        }
    
        const isMatch = await bcryptjs.compare(password, user.password);
    
        if(!isMatch){
            return res.status(404).json({
                message: "Invalid email or password",
                success: false
            })
        }
    
        const tokenData = {
          userId: user._id,
        }
    
        const token = await jwt.sign(tokenData, process.env.SECRET_TOKEN, {expiresIn: "2d"});
    
        return res.status(201).cookie("token", token, {httpOnly: true}).json({
            message: "Login successfully",
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        })
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server Error",
            success: false
        });
    }
}



// to get login user details
export const getCurrentUser = async(req, res) => {
    try {
        const user = await User.findById(req.user.id).select("name email");
        if(!user){
            return res.status(401).json({
                message: "User not found",
                success: false
            });
        }
        res.json({success: true, user});
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server Error",
            success: false
        });
    }
}





// to update a user profile
export const updateProfile = async(req, res) => {
    try {
        const {email, name} = req.body;
        if(!email || !name || !validator.isEmail(email)){
            return res.status(400).json({
                message: "All fields are required",
                success: false
            })
        }
    
        const exists = await User.findOne({email, _id: {$ne: req.user.id}});
        if(exists){
            return res.status(409).json({
                message: "Email already in use",
                success: false
            })
        }
    
        const user = await User.findByIdAndUpdate(
            req.user.id,
            {name, email},
            {new: true, runValidators: true, select: "name email"}
        );

        return res.status(200).json({
            message: "Profile updated successfully",
            success: true,
            user
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server Error",
            success: false
        });
    }
    
}




// to change user password
export const updatePassword = async(req, res) => {
    try {
        const {currentPassword, newPassword} = req.body;

        if(!currentPassword || !newPassword){
            return res.status(400).json({
                message: "Invalid Password",
                success: false
            });
        }

        const user = await User.findById(req.user.id).select("password");

        if(!user){
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        const match = await bcryptjs.compare(currentPassword, user.password);
        if(!match){
            return res.status(401).json({
                message: "Current Password is incorrect",
                success: false
            });
        }

        user.password = await bcryptjs.hash(newPassword, 10);
        await user.save();
        res.json({
            message: "Password changed",
            success: true
        })
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server Error",
            success: false
        });
    }
}


// logout
export const Logout = (req, res) => {
    res.cookie("token", "", {httpOnly: true,expires: new Date(0)}).json({
        message: "Logged out successfully",
        success: true
    });
};
