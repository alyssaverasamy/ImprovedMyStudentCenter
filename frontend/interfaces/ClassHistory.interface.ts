import { Course } from "./Course.interface";
import { Term } from "./Term.interface";

export interface ClassHistory {
    class_id: string; // The class ID
    grade: number; // Grade received for the class
    status: string; // Class status (e.g., "completed")
    student_id: number; // ID of the student
    class: {
        course: {
            id: string; // Course ID
            name: string; // Course name
            credit_hours: number; // Credit hours for the course
            weekly_hours: number; // Weekly hours for the course
        };
        term: {
            id: string; // Term ID (e.g., "Fall 2024")
            start_date: string; // Start date of the term
            end_date: string; // End date of the term
        };
    };
}
