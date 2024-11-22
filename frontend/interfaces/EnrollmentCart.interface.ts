import { Class } from "./Class.interface";
import { Student } from "./Student.interface";
import { Term } from "./Term.interface";

export interface EnrollmentCart {
    id: string;
    student: Student;
    term: Term;
    classes: Class[];
}

