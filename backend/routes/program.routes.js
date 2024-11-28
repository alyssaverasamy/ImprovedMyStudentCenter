import express from "express";
import { getProgramRequirements } from "../controllers/program.controllers.js";
export const programRouter = express.Router(); 

programRouter.get('/requirements', getProgramRequirements);

