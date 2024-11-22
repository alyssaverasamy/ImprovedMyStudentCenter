import { Course } from "./Course.interface";
import { Term } from "./Term.interface";

export interface ClassHistory {
    course: Course;
    course_id: string;
    created_at: string;
    grade: number;
    id: string;
    status: string;
    student: {
        first_name: string;
        last_name: string;
    };
    student_id: number;
    term: Term;
    term_id: string;
}
