const authService = require("../service/auth.service");
const uesrRepo=require("../repositories/user.repository");
const { create } = require("../models/user.model");
const { registerValidation, loginValidation } = require("../utils/validation");

const register = async (req, res) => {
  try {
    const { error } = registerValidation(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { error } = loginValidation(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const result = await authService.login(
      req.body.email,
      req.body.password
    );
    res.json(result);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

const getAllUsers=async(req,res)=>{
  try {
    const users=await uesrRepo.getAllusers();
    const safeUser=user.map(u=>({
      id:u.id,
      name:u.name,
      email:u.email,
      role:u.role,
      createdAt:u.createdAt
    }));
    res.status(200).json(safeUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
const refreshToken = async (req, res) => {
  try {
    const result = await authService.refreshTokenService(
      req.body.refreshToken
    );
    res.json(result);
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
};

const logout = async (req, res) => {
  try {
    const result = await authService.logout(req.user.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


module.exports = { register, login, getAllUsers, refreshToken, logout };