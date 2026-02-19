const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userRepo = require("../repositories/user.repository");
const { redisClient } = require("../config/redis");
const {
  generateAccessToken,
  generateRefreshToken
} = require("../utils/jwt.util");


// 🔐 REGISTER
const register = async (userData) => {
  const existingUser = await userRepo.findUserByEmail(userData.email);
  if (existingUser) throw new Error("User already exists");

  const hashedPassword = await bcrypt.hash(userData.password, 10);

  const user = await userRepo.createUser({
    ...userData,
    password: hashedPassword
  });

  const payload = { id: user._id, role: user.role };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // 🔥 Store refresh token in Redis
  await redisClient.set(
    `refresh:${user._id}`,
    refreshToken,
    { EX: 7 * 24 * 60 * 60 } // 7 days
  );

  return { accessToken, refreshToken };
};


// 🔐 LOGIN
const login = async (email, password) => {
  const user = await userRepo.findUserByEmail(email);
  if (!user) throw new Error("Invalid credentials");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid credentials");

  const payload = { id: user._id, role: user.role };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // 🔥 Store refresh token in Redis
  await redisClient.set(
    `refresh:${user._id}`,
    refreshToken,
    { EX: 7 * 24 * 60 * 60 }
  );

  return { accessToken, refreshToken };
};


// 🔄 REFRESH TOKEN
const refreshTokenService = async (refreshToken) => {
  if (!refreshToken) throw new Error("Refresh token required");

  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

  const storedToken = await redisClient.get(`refresh:${decoded.id}`);

  if (!storedToken || storedToken !== refreshToken) {
    throw new Error("Invalid refresh token");
  }

  const payload = { id: decoded.id, role: decoded.role };

  const newAccessToken = generateAccessToken(payload);

  return { accessToken: newAccessToken };
};


// 🚪 LOGOUT
const logout = async (userId) => {
  await redisClient.del(`refresh:${userId}`);
  return { message: "Logged out successfully" };
};


module.exports = {
  register,
  login,
  refreshTokenService,
  logout
};
