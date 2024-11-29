import express from "express";
import { getProgramRequirements } from "../controllers/program.controllers.js";

const router = express.Router(); 

router.get('/:id/requirements', getProgramRequirements);

export { router as programRouter };