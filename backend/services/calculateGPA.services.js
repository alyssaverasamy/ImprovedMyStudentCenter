import { supabase } from '../supabase/client.js';

export const convertToGradePoint = (numericalGrade) => {
    if (numericalGrade >= 95) return 4.0;
    if (numericalGrade >= 85) return 3.8;
    if (numericalGrade >= 80) return 3.6;
    if (numericalGrade >= 75) return 3.3;
    if (numericalGrade >= 70) return 3.0;
    if (numericalGrade >= 65) return 2.5;
    if (numericalGrade >= 60) return 2.0;
    if (numericalGrade >= 55) return 1.5;
    if (numericalGrade >= 50) return 1.0;
    return 0.0; // Failing grade
};

export const getGPAData = async (student_id, term_id) => {
    console.log("Fetching GPA data for:", { student_id, term_id });

    const { data, error } = await supabase
        .from('class_history')
        .select(`
            student_id,
            class_id,
            grade,
            class:class_id (
                course:course_id (
                    credit_hours
                )
            )
        `)
        .eq('student_id', parseInt(student_id, 10))
        .eq('class.term_id', parseInt(term_id, 10)); // Ensure we're filtering by term_id (Fall 2022, Winter 2023, etc.)

    if (error) {
        console.error("Error fetching GPA data from Supabase:", error);
        return { data: null, error };
    }

    console.log("Raw GPA Data from Supabase:", data);

    // Map and format data
    const formattedData = data
        .filter((item) => item.grade !== null && item.grade !== undefined) // Ignore courses with no grade
        .map((item) => ({
            class_id: item.class_id,
            grade: item.grade,
            weight: item.class?.course?.credit_hours || 0, // Default weight to 0 if missing
        }));

    console.log("Formatted GPA Data:", formattedData);

    return { data: formattedData, error: null };
};

export const calculateTermGPA = (courses) => {
    let totalGradePoints = 0;
    let totalWeights = 0;

    courses.forEach((course) => {
        const gradePoint = convertToGradePoint(course.grade);
        const courseGradePoint = gradePoint * course.weight;
        totalGradePoints += courseGradePoint;
        totalWeights += course.weight;
    });

    return totalWeights === 0 ? 0 : parseFloat((totalGradePoints / totalWeights).toFixed(2));
};

export const getGPADetails = async (req, res) => {
    const { id } = req.params;
    const { term_id } = req.query;

    console.log("Received request to fetch GPA details:", { student_id: id, term_id });

    try {
        const { data, error } = await getGPAData(parseInt(id, 10), parseInt(term_id, 10));

        if (error || !data) {
            console.error("Error fetching GPA data:", error);
            return res.status(400).json({ message: "Error fetching GPA data" });
        }

        const gpa = calculateTermGPA(data);
        console.log("Calculated GPA:", gpa);

        res.status(200).json({
            term_id,
            gpa,
            courses: data,
        });
    } catch (err) {
        console.error("Error calculating GPA:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};
