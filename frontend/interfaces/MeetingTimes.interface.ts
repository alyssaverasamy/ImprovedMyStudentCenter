import { Class } from "./Class.interface";

export interface MeetingTimes {
    id: string;
    name: string;
    date: string;
    campus: string;
    classroom: string;
    start_time: string;
    end_time: string;
    //not sure if this class is needed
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