import { Class } from "./Class.interface";
import { Student } from "./Student.interface";
import { Term } from "./Term.interface";

export interface StudentEnrollment {
    id: string;
    student: Student;
    section: {
        id: string,
        class: {
            id: string,
            term: {
                id: string,
                start_date: string,
                end_date: string
            }
            course: {
                id: string,
                name: string,
            }

        }
    };
    //term: Term;
}