import express from "express";
import {
    addClassToHistory,
    addSectionToCart,
    addStudentEnrollment,
    getClassHistory,
    getCurrentEnrollments,
    getEnrollmentCart,
    getStudentProgram,
    login
} from "../controllers/student.controllers.js";

const router = express.Router();

router.get('/:id/history', getClassHistory);
router.get('/:id/enrollments', getCurrentEnrollments);
router.get('/:id/program', getStudentProgram);
router.get('/:id/cart', getEnrollmentCart);
router.post('/:id/cart/add', addSectionToCart);
router.post('/:id/history', addClassToHistory);
router.post('/:id/enrollment', addStudentEnrollment);
router.post('/login', login);

export { router as studentRouter };