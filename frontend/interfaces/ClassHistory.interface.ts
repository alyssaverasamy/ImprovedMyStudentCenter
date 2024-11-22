export interface Term {
    desc: string;
    end_date: string;
    start_date: string;
}
  
export interface Course {
    credit_hours: number;
    desc: string | null;
    name: string;
    weekly_hours: number;
}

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
