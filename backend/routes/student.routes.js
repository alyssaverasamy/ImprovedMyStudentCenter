import express from "express";
import {
    addClassToHistory,
    addSectionToCart,
    addStudentEnrollment,
    calculateGPA,
    deleteClassFromHistory,
    deleteSectionFromCart,
    getClassHistory,
    getCurrentEnrollments,
    getEnrollmentCart,
    getProgramCompletion,
    getStudentProgram,
    login,
    updateClassHistory
} from "../controllers/student.controllers.js";
import { getGPADetails } from "../services/calculateGPA.services.js";

const router = express.Router();

// student info
router.get('/:id/program', getStudentProgram);

// gpa tracker/calculator
router.get('/:id/gpa', calculateGPA);

// class history
router.get('/:id/history', getClassHistory);
router.post('/:id/history', addClassToHistory);
router.post('/:id/history/update', updateClassHistory);

// enrollment
router.get('/:id/enrollment', getCurrentEnrollments);
router.post('/:id/enrollment', addStudentEnrollment);
router.delete('/:id/enrollment', deleteClassFromHistory);
//router.get('/:id/enrollment/available');

// enrollment cart
router.get('/:id/cart', getEnrollmentCart);
router.post('/:id/cart', addSectionToCart);
router.delete('/:id/cart', deleteSectionFromCart);

// program completion
router.get('/:id/completion', getProgramCompletion);


// login and authentication
router.post('/login', login);

export { router as studentRouter };