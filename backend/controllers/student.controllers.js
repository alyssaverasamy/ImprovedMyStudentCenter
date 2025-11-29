import {
    addRowToClassHistory,
    addRowToStudentEnrollment,
    getClassHistoryRows,
    getStudentEnrollmentRows,
    getStudentProgramRow,
    getEnrollmentCartRows,
    addRowToCart,
    loginData,
    deleteRowFromClassHistory,
    deleteRowFromCart,
    updateClassHistoryRow,
    getOpenClassesData,
    getPrerequisiteCompletionData,
    getClassTimesData,
    getScheduleData,
    enrollStudentData,
    getCreditTypeData,
    getCurrentClassBlockData,
    getAvailableClassBlockData,
    getAllClassBlockData,
    updateClassBlockData,
    deleteStudentEnrollmentData,
    getProgramCompletionData
} from '../services/student.services.js';
import { calculateTermGPA, convertToGradePoint } from "../services/calculateGPA.services.js";

import { GoTrueClient } from '@supabase/supabase-js';
import { getAllClassBlockCourses } from '../services/program.services.js';
import { incrementNumEnrolledStudentsRow } from '../services/course.services.js';

export const getCurrentSemesterClasses = async (req, res) => {
    const student_id = req.params.id;

    console.log("Fetching current semester classes for student:", student_id);

    try {
        // Fetch class history to get all terms and classes
        const { data, error } = await getClassHistoryRows(student_id);

        if (error || !data) {
            console.error("Error fetching class history:", error);
            return res.status(500).json({ message: "Error fetching class history" });
        }

        const currentDate = new Date();

        // Filter classes for the current semester
        const currentClasses = data.filter((entry) => {
            const term = entry.class?.term;
            if (!term || !term.start_date || !term.end_date) return false;

            const startDate = new Date(term.start_date);
            const endDate = new Date(term.end_date);

            return currentDate >= startDate && currentDate <= endDate; // Check if today is within the term
        });

        console.log("Current Semester Classes:", currentClasses);

        if (currentClasses.length === 0) {
            console.warn("No current semester classes found for student:", student_id);
            return res.status(200).json({ message: "No classes found", data: [] });
        }

        res.status(200).json({
            message: "Current semester classes retrieved successfully",
            data: currentClasses,
        });
    } catch (err) {
        console.error("Error fetching current semester classes:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const calculateGPAForAllTerms = async (req, res) => {
    const { id } = req.params;

    console.log("Received request to calculate GPA for all terms:", { student_id: id });

    try {
        const { data, error } = await getClassHistoryRows(parseInt(id, 10));

        if (error || !data || data.length === 0) {
            console.warn("No class history data found or error:", error);
            return res.status(404).json({ message: "No class history data found" });
        }

        const currentDate = new Date();

        const groupedByTerm = data.reduce((acc, item) => {
            const term = item.class?.term;
            if (!term || !term.id) return acc;

            if (!acc[term.id]) {
                acc[term.id] = {
                    term_id: term.id,
                    start_date: new Date(term.start_date),
                    end_date: new Date(term.end_date),
                    courses: [],
                };
            }

            // Exclude pass/fail courses (grade = 200)
            if (item.grade !== 200) {
                acc[term.id].courses.push({
                    grade: item.grade ?? 0,
                    weight: item.class?.course?.credit_hours || 0,
                });
            }

            return acc;
        }, {});

        const sortedTerms = Object.values(groupedByTerm)
            .filter(
                (term) =>
                    currentDate < term.start_date || currentDate > term.end_date // Exclude current semester
            )
            .sort((a, b) => new Date(a.start_date) - new Date(b.start_date)); // Sort oldest to newest

        let cumulativeGradePoints = 0;
        let cumulativeCredits = 0;

        const gpaData = sortedTerms.map((term) => {
            const termGPA = calculateTermGPA(term.courses); // Use updated formula
            const termCredits = term.courses.reduce((sum, course) => sum + course.weight, 0);

            cumulativeGradePoints += term.courses.reduce(
                (sum, course) => sum + convertToGradePoint(course.grade) * course.weight,
                0
            );
            cumulativeCredits += termCredits;

            const cumulativeGPA = cumulativeCredits
                ? cumulativeGradePoints / cumulativeCredits
                : 0;

            // Exclude terms with 0.00 GPA
            if (termGPA === 0) return null;

            return {
                term_id: term.term_id,
                start_date: term.start_date,
                term_gpa: parseFloat(termGPA.toFixed(2)),
                cumulative_gpa: parseFloat(cumulativeGPA.toFixed(2)),
            };
        });

        const filteredGPAData = gpaData.filter((term) => term !== null);

        console.log("GPA Data with Cumulative GPA:", filteredGPAData);

        res.status(200).json(filteredGPAData);
    } catch (err) {
        console.error("Error calculating GPA for all terms:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const calculateGPA = async (req, res) => {
    const { id } = req.params; // Student ID
    const { term_id } = req.query; // Term ID from query

    console.log("Received request to calculate GPA:", { student_id: id, term_id });

    try {
        const { data, error } = await getClassHistoryRows(parseInt(id, 10));

        if (error || !data || data.length === 0) {
            console.warn("No class history data found or error:", error);
            return res.status(404).json({ message: "No class history data found" });
        }

        // Filter classes by the provided term_id and exclude pass/fail courses
        const filteredClasses = data.filter(
            (item) =>
                item.class?.term?.id === term_id && // Match the string term ID
                item.grade !== 200 // Exclude pass/fail courses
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

        console.log("Calculated GPA (Excluding Pass/Fail):", gpa);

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

    const { data, error } = await getStudentEnrollmentRows(student_id);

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
    const { data, error } = await getStudentProgramRow(student_id);

    if (data) {
        console.log("program: ", data);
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
        // Capitalize first letter of first name
        const capitalizedFirstName = data.first_name ?
            data.first_name.charAt(0).toUpperCase() + data.first_name.slice(1).toLowerCase() : null;

        return res.status(200).json({
            success: true,
            message: "student successfully logged in",
            firstName: capitalizedFirstName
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
    console.log("test", req.body);
    const { data, error } = await addRowToCart(student_id, section_id, class_id);
    console.log(data, error);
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
    const { section_id, class_id } = req.query;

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



export const getPrerequisiteCompletion = async(req, res) => {
    const student_id = req.params.id;
    const { course_id } = req.body;
    const { complete, incomplete } = await getPrerequisiteCompletionData(student_id, course_id);

    if (incomplete.length == 0) {
        console.log("has all prerequisites: ", complete);
        return res.status(200).json({
            message: "Found",
            complete,
        })
    }
    else {
        console.log("missing prerequisites:", incomplete);
        return res.status(400).json({
            message: "Bad request"
        })
    }
};

export const getSchedule = async(req, res) => {
    const student_id = req.params.id;
    
    const schedule = await getScheduleData(student_id);

    if (schedule) {
        console.log("schedule: ", schedule);
        return res.status(200).json({
            message: "Found",
            schedule,
        })
    }
    // }
    // else {
    //     console.log("error: ", error);
    //     return res.status(400).json({
    //         message: "Bad request"
    //     })
    // }
}

export const enrollStudent = async (req, res) => {
    const student_id = req.params.id;
    const { section_id, class_id } = req.body;

    const enrolled = await enrollStudentData(student_id, section_id, class_id);
    

    if (enrolled) {
        return res.status(200).json({
            message: "enrolled"
        })
    } else {
        return res.status(400).json({
            message: "bad request"
        })
    }
}


export const deleteStudentEnrollment = async (req, res) => {
    const student_id = req.params.id;
    const { section_id, class_id } = req.body;

    const unenrolled = await deleteStudentEnrollmentData(student_id, section_id, class_id);
    

    if (unenrolled) {
        return res.status(200).json({
            message: "unenrolled"
        })
    } else {
        return res.status(400).json({
            message: "bad request"
        })
    }
}



// these were moved to course controller but left here to prevent possible errors before defense
export const getClassTimes = async(req, res) => {
    const section_id = req.query.section_id;
    const class_id = req.query.class_id;
    const { data, error } = await getClassTimesData(section_id, class_id);
    
    if (data) {
        console.log("class times: ", data);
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

export const getOpenClasses = async (req, res) => {
    const { data, error } = await getOpenClassesData();

    if (data) {
        console.log("open classes: ", data);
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

export const getCurrentClassBlock = async (req, res) => {
    const student_id = req.params.id;
    const { data, error } = await getCurrentClassBlockData(student_id);

    if (data) {
        console.log("current block: ", data);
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
}


export const getAvailableClassBlocks = async (req, res) => {
    const student_id = req.params.id;
    const { data, error } = await getAvailableClassBlockData(student_id);

    if (data) {
        console.log("available blocks: ", data);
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
}

export const updateClassBlock = async (req, res) => {
    const student_id = req.params.id;
    const { new_block_id } = req.body;

    const updateResponse = await updateClassBlockData(student_id, new_block_id);

    if (updateResponse) {
        console.log("swap successful");
        return res.status(200).json({
            message: "Found"
        })
    }
    else {
        console.log("swap failed");
        return res.status(400).json({
            message: "Bad request"
        })
    }

}


export const checkScheduleConflict = async (req, res) => {
    const student_id = req.params.id;
    const section_id = req.query.section_id;
    const class_id = req.query.class_id;

    let times = await getClassTimesData(section_id, class_id);
    let schedule = await getStudentEnrollmentRows(student_id);

    if (times.data) {
        if (schedule.data) {
            let data = {
                conflict: false
            }
            for(let section of schedule.data) {
                let schedule_section_id = section.section.id;
                let schedule_class_id = section.section.class.id;

                let schedule_times = await getClassTimesData(schedule_section_id, schedule_class_id);

                if (schedule_times.data) {

                for (let day1 of times.data) {
                for (let day2 of schedule_times.data) {
                    if (day1.day == day2.day) {
                        if (day1.end_time > day2.start_time && day2.end_time > day1.start_time) {
                            data.conflict = true;
                            data.conflict_section = {section_id: schedule_section_id, class_id: schedule_class_id, times: schedule_times.data, course_id: section.section.class.course.id, course_name: section.section.class.course.name};

                            console.log("time conflict found: ", data);
                            return res.status(200).json({
                                message: "Found",
                                data
                            })
                        }
                    }
                }
            }
        }

            }
            
            
            console.log("no time conflict: ", data);
            return res.status(200).json({
                message: "Found",
                data
            })

        }
        else {
            console.log("error: ", schedule.error);
            return res.status(400).json({
                message: "Bad request"
            })

        }

    } else {
        console.log("error: ", times.error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
}

export const getProgramCompletion = async (req, res) => {
    const student_id = req.params.id;
    const { data, error } = await getProgramCompletionData(student_id);
    if (data) {
        console.log("completion: ", data);
        return res.status(200).json({
            message: "Found",
            data,
        })
    }
    else {
        console.log("program error: ", error);
        return res.status(400).json({
            message: "Bad request"
        })
    }
}