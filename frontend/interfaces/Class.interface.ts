import { Campus } from "./Classroom.interface";
import { Course } from "./Course.interface";
import { Student } from "./Student.interface";
import { Term } from "./Term.interface";

export interface Class {
    id: string;
    course: Course;
    section: Section;
    term: Term;
    campus: Campus;
    capacity: number;
    instruction_mode: string;
    instructor: Instructor;

}

export interface Section {
    id: string;
    class: Class;
    num_enrolled_students: number;
    class_capacity: number;
    waitlist_capacity: number;
    enrollment_status: string;
    classlist: Classlist;
    waitlist: Waitlist;
}

export interface Instructor {
    id: string;
    first_name: string;
    last_name: string;
}

export interface Classlist {
    id: string;
    students: Student[];
}

export interface Waitlist {
    id: string;
    students: Student[];
}
