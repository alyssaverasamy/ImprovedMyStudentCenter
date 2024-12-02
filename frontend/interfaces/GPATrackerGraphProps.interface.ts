import { TermGPA } from "./TermGPA.interface";

export interface GPATrackerGraphProps {
    gpaData: TermGPA[] | undefined;
    extrapolatedData?: TermGPA[] | undefined;
}