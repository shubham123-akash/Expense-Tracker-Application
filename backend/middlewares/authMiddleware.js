// import jwt from "jsonwebtoken";

// export const isAuthenticated = (req, res, next) => {
//   try {
//     // 1. Get token from cookies
//     const token = req.cookies.token;

//     // 2. Check token existence
//     if (!token) {
//       return res.status(401).json({
//         message: "Not authorized, token missing",
//         success: false,
//       });
//     }

//     // 3. Verify token
//     const decoded = jwt.verify(token, process.env.SECRET_TOKEN);

//     // 4. Attach user safely
//     req.user = {
//       _id: decoded.userId
//     };

//     next();
//   } catch (error) {
//     console.error("Auth Middleware Error:", error.message);

//     return res.status(500).json({
//       message: "Authentication failed",
//       success: false,
//     });
//   }
// };





import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const isAuthenticated = async (req, res, next) => {
  try {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized or token missing",
        success: false
      });
    }

    const token = authHeader.split(" ")[1];

    const payload = jwt.verify(token, process.env.SECRET_TOKEN);

    const user = await User.findById(payload.userId)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
        success: false
      });
    }

    req.user = user;

    next();

  } catch (err) {

    console.error("JWT verification failed:", err);

    return res.status(401).json({
      message: "Token invalid or expired",
      success: false
    });
  }
};