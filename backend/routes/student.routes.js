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
    getStudentProgram,
    login,
    updateClassHistory,
    getCurrentSemesterClasses,
    getOpenClasses,
    getPrerequisiteCompletion,
    getClassTimes,
    getSchedule,
    enrollStudent,
    getCurrentClassBlock,
    updateClassBlock,
    getAvailableClassBlocks,
    checkScheduleConflict,
    deleteStudentEnrollment,
    getProgramCompletion
} from "../controllers/student.controllers.js";
import { getGPADetails } from "../services/calculateGPA.services.js";
import { calculateGPAForAllTerms } from "../controllers/student.controllers.js";
import { deleteStudentEnrollmentData } from "../services/student.services.js";

const router = express.Router();

router.get('/:id/gpa/all', calculateGPAForAllTerms);
router.get('/:id/gpa', calculateGPA)
router.get('/:id/history', getClassHistory);
router.get('/:id/current-classes', getCurrentSemesterClasses);
router.get('/:id/enrollments', getCurrentEnrollments);
router.get('/:id/program', getStudentProgram);

router.get('/:id/current-block', getCurrentClassBlock);
router.post('/:id/swap-block', updateClassBlock);
router.get('/:id/available-blocks', getAvailableClassBlocks);

// gpa tracker/calculator
router.get('/:id/gpa', calculateGPA);

// class history
router.get('/:id/history', getClassHistory);
router.post('/:id/history', addClassToHistory);
router.post('/:id/history/update', updateClassHistory);

// enrollment
router.get('/:id/enrollment', getCurrentEnrollments);
router.post('/:id/enrollment', enrollStudent);
router.delete('/:id/enrollment', deleteStudentEnrollment);

// enrollment cart
router.get('/:id/cart', getEnrollmentCart);
router.post('/:id/cart', addSectionToCart);
router.delete('/:id/cart', deleteSectionFromCart);
router.get('/:id/prereq', getPrerequisiteCompletion);

router.get('/:id/schedule', getSchedule);

router.get('/open', getOpenClasses);
router.get('/times', getClassTimes);

router.get('/:id/conflict', checkScheduleConflict);

router.get('/:id/program-completion', getProgramCompletion);

// login and authentication
router.post('/login', login);

export { router as studentRouter };