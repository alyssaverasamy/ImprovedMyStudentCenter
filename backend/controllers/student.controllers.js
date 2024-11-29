import {
    addClassToHistoryData,
    addStudentEnrollmentData,
    getClassHistoryData,
    getCurrentEnrollmentsData,
    getStudentProgramData,
    getEnrollmentCartData,
    addSectionToCartData,
    loginData
} from '../services/student.services.js';

export const getClassHistory = async (req, res) => {
    const student_id = req.params.id;

    const class_history = await getClassHistoryData(student_id);

    if (class_history) {
        console.log("class history:", class_history)
        return res.status(200).json({
            message: "Found",
            class_history,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const getCurrentEnrollments = async (req, res) => {
    const student_id = req.params.id;

    const enrollments = await getCurrentEnrollmentsData(student_id);
    if (enrollments) {
        console.log("enrollments:", enrollments)
        return res.status(200).json({
            message: "Found",
            enrollments,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })
    }
};



export const getStudentProgram = async (req, res) => {
    const student_id = req.params.id;
    const program_id = await getStudentProgramData(student_id);
    if (program_id) {
        console.log("program:", program_id)
        return res.status(200).json({
            message: "Found",
            program_id,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })

    }
};

export const addClassToHistory = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, grade, status } = req.body;

    const class_history = await addClassToHistoryData(student_id, class_id, grade, status);

    if (class_history) {
        console.log("class_history", class_history)
        return res.status(200).json({
            message: "Found",
            class_history
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })

    }
};

export const addStudentEnrollment = async (req, res) => {
    const student_id = req.params.id;
    const { class_id, section_id } = req.body;

    const student_enrollment = await addStudentEnrollmentData(student_id, class_id, section_id);

    if (student_enrollment) {
        console.log("student enrollment", student_enrollment)
        return res.status(200).json({
            message: "Found",
            student_enrollment
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })

    }
};

export const login = async (req, res) => {
    const { student_id, password } = req.body;

    const login_data = await loginData(student_id, password);

    if (login_data) {
        console.log("student successfully logged in");
        return res.status(200).json({
            message: "student successfully logged in"
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })

    }
};

export const getEnrollmentCart = async (req, res) => {
    const student_id = req.params.id

    const enrollment_cart = await getEnrollmentCartData(student_id);
    if (enrollment_cart) {
        console.log("enrollment cart:", enrollment_cart)
        return res.status(200).json({
            message: "Found",
            enrollment_cart,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const addSectionToCart = async (req, res) => {
    const student_id = req.params.id;
    const { section_id, class_id } = req.body;

    const enrollment_cart = await addSectionToCartData(student_id, section_id, class_id);
    if (enrollment_cart) {
        console.log("enrollment cart:", enrollment_cart)
        return res.status(200).json({
            message: "Found",
            enrollment_cart,
        })
    }
    else {
        return res.status(400).json({
            message: "Bad request"
        })
    }
};