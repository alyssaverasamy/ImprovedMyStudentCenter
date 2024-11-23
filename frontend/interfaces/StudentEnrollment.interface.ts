import { Class } from "./Class.interface";
import { Student } from "./Student.interface";
import { Term } from "./Term.interface";

export interface StudentEnrollment {
    id: string;
    student: Student;
    class: Class;
    term: Term;
}