const user=require("../models/user.model");

const createUser=(userData)=>user.create(userData);
const findUserByEmail=(email)=>user.findOne({email});
const getAllusers=()=>user.find();

module.exports={
    createUser,
    findUserByEmail,
    getAllusers
}