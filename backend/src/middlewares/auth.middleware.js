import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "?????? ??????? ???" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role isBanned");

    if (!user) {
      return res.status(401).json({ message: "?????? ??????? ???" });
    }
    if (user.isBanned) {
      return res.status(403).json({ message: "???? ?????? ????? ???" });
    }

    req.user = { ...decoded, role: user.role };
    next();
  } catch {
    return res.status(401).json({ message: "???? ??????? ???" });
  }
};

export const auth = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "???? ????? ???? ???" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role isBanned");

    if (!user) {
      return res.status(401).json({ message: "?????? ??????? ???" });
    }
    if (user.isBanned) {
      return res.status(403).json({ message: "???? ?????? ????? ???" });
    }

    req.user = { ...decoded, role: user.role };
    next();
  } catch (err) {
    console.error("Token verification error:", err.message);
    return res.status(401).json({ message: "???? ??????? ???" });
  }
};

export const optionalAuth = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role isBanned");

    if (!user || user.isBanned) {
      return next();
    }

    req.user = { ...decoded, role: user.role };
  } catch (err) {
    console.error("Optional token verification error:", err.message);
  }

  return next();
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "ADMIN" && req.user?.role !== "SUPER_ADMIN") {
    return res.status(403).json({ message: "?????? ????? ???? ???" });
  }
  next();
};

export const requireSuperAdmin = (req, res, next) => {
  if (req.user?.role !== "SUPER_ADMIN") {
    return res.status(403).json({ message: "?????? ???? ????? ???? ???" });
  }
  next();
};
