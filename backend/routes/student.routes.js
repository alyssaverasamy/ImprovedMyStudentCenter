import express from "express";
import {
    addClassToHistory,
    addSectionToCart,
    addStudentEnrollment,
    calculateGPA,
    getClassHistory,
    getCurrentEnrollments,
    getEnrollmentCart,
    getStudentProgram,
    login
} from "../controllers/student.controllers.js";
import { getGPADetails } from "../services/calculateGPA.services.js";
import { calculateGPAForAllTerms } from "../controllers/student.controllers.js";

const router = express.Router();

router.get('/:id/gpa/all', calculateGPAForAllTerms);
router.get('/:id/gpa', calculateGPA)
router.get('/:id/history', getClassHistory);
router.get('/:id/enrollments', getCurrentEnrollments);
router.get('/:id/program', getStudentProgram);
router.get('/:id/cart', getEnrollmentCart);
router.post('/:id/cart/add', addSectionToCart);
router.post('/:id/history', addClassToHistory);
router.post('/:id/enrollment', addStudentEnrollment);
router.post('/login', login);

export { router as studentRouter };