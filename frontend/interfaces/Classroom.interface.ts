export interface Classroom {
    id: string;
    campus: Campus;
    room_number: string;
    capacity: number;
}

export interface Campus {
    id: string;
    name: string;
}