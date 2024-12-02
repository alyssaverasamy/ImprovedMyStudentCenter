import {
    addRowToClassHistory,
    addRowToStudentEnrollment,
    getClassHistoryRows,
    getCurrentEnrollmentRows,
    getStudentProgramData,
    getEnrollmentCartRows,
    addRowToCart,
    loginData,
    deleteRowFromClassHistory,
    deleteRowFromCart,
    updateClassHistoryRow,
    getClassCompletion,
    getProgramCompletionData
} from '../services/student.services.js';
import { calculateTermGPA } from "../services/calculateGPA.services.js";
import { getProgramRequirementsData } from '../services/program.services.js';

export const calculateGPA = async (req, res) => {
    const { id } = req.params; // Student ID
    const { term_id } = req.query; // Term ID from query

    console.log("Received request to calculate GPA:", { student_id: id, term_id });

    try {
        // Fetch all class history data
        const { data, error } = await getClassHistoryRows(parseInt(id, 10));

        if (error || !data) {
            console.error("Error fetching class history data:", error);
            return res.status(400).json({ message: "Error fetching class history data" });
        }

        // Filter classes by the provided term_id
        const filteredClasses = data.filter(
            (item) => item.class?.term?.id === term_id // Match the string term ID
        );

        if (filteredClasses.length === 0) {
            console.warn("No classes found for the specified term:", term_id);
            return res.status(404).json({ message: "No classes found for the specified term" });
        }

        // Map filtered classes for GPA calculation
        const courses = filteredClasses.map((item) => ({
            class_id: item.class_id,
            grade: item.grade,
            weight: item.class?.course?.credit_hours || 0, // Default weight to 0 if missing
        }));

        // Calculate GPA using the mapped courses
        const gpa = calculateTermGPA(courses);

        console.log("Calculated GPA:", gpa);

        res.status(200).json({
            term_id,
            gpa,
            courses,
        });
    } catch (err) {
        console.error("Error calculating GPA:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};


export const getClassHistory = async (req, res) => {
    const student_id = req.params.id;

    const { data, error } = await getClassHistoryRows(student_id);

    if (data) {
        console.log("class history: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const getCurrentEnrollments = async (req, res) => {
    const student_id = req.params.id;

    const { data, error } = await getCurrentEnrollmentRows(student_id);
    
    if (data) {
        console.log("enrollments: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};



export const getStudentProgram = async (req, res) => {
    const student_id = req.params.id;
    const { data, error } = await getStudentProgramData(student_id);
    const program_id = data.program_id;

    if (data) {
        console.log("program: ", program_id);
        return res.status(200).json({
            message: "Found",
            program_id,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addClassToHistory = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, grade, status } = req.body;

    const { data, error } = await addRowToClassHistory(student_id, class_id, grade, status);

    if (data) {
        console.log("class history: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addStudentEnrollment = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, section_id } = req.body;

    const { data, error } = await addRowToStudentEnrollment(student_id, class_id, section_id);

    if (data) {
        console.log("enrollment: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const login = async (req, res) => {
    const { student_id, password } = req.body;

    const { data, error } = await loginData(student_id, password);

    if (data) {
        console.log("student successfully logged in");
        return res.status(200).json({
            success: true,
            message: "student successfully logged in"
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            success: false,
            message: "Bad request"
        })

    }
};

export const getEnrollmentCart = async (req, res) => {
    const student_id = req.params.id;

    const { data, error } = await getEnrollmentCartRows(student_id);
    if (data) {
        console.log("cart: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addSectionToCart = async (req, res) => {
    const student_id = req.params.id;
    const { section_id, class_id } = req.body;

    const { data, error } = await addRowToCart(student_id, section_id, class_id);

    if (data) {
        console.log("cart: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const deleteSectionFromCart = async (req, res) => {
    const student_id = req.params.id;
    const { section_id, class_id } = req.body;

    const { data, error } = await deleteRowFromCart(student_id, section_id, class_id);

    if (data) {
        console.log("cart: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const updateClassHistory = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, grade, status } = req.body;

    const { data, error } = await updateClassHistoryRow(student_id, class_id, grade, status);

    if (data) {
        console.log("history: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};


export const deleteClassFromHistory = async (req, res) => {
    const student_id = req.params.id;
    const { class_id } = req.body;

    const { data, error } = await deleteRowFromClassHistory(student_id, class_id);

    if (data) {
        console.log("history: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const getProgramCompletion = async (req, res) => {
    const student_id = req.params.id;

    const completion = await getProgramCompletionData(student_id, "PBACS");

    if (completion) {
        console.log("completion: ", completion);
        return res.status(200).json({
            message: "Found",
            completion,
        })
    }
    else {
        console.log("error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
}