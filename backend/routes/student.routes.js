import express from "express";
import { addClassToHistory, addStudentEnrollment, getClassHistory, getCurrentEnrollments, getStudentProgram, login } from "../controllers/student.controllers.js";

const router = express.Router();

router.get('/classHistory', getClassHistory);
router.get('/currentEnrollments', getCurrentEnrollments);
router.get('/program', getStudentProgram);
router.post('/addClassHistory', addClassToHistory);
router.post('/addEnrollment', addStudentEnrollment);
router.post('/login', login);

export { router as studentRouter };