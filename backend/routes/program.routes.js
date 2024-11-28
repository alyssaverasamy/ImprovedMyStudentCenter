import express from "express";
import { getProgramRequirements } from "../controllers/program.controllers.js";

const router = express.Router(); 

router.get('/requirements', getProgramRequirements);

export { router as programRouter };