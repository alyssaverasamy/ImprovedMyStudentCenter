import { Class } from "./Class.interface";
import { Student } from "./Student.interface";
import { Term } from "./Term.interface";

export interface ClassTimes {
  section_id: string;
  class_id: string;
  day: string;
  start_time: string;
  end_time: string;
}

export interface StudentEnrollment {
    times: ClassTimes[];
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