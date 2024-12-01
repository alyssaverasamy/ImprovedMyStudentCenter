import { GPACourse } from "./GPACourse.interface";

export interface GPAData {
    term_id: string;
    gpa: number;
    courses: GPACourse[];
}