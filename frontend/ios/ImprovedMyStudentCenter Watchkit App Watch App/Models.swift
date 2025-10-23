//
//  Models.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-18.
//

import Foundation

struct CartItem: Identifiable, Decodable {
    let id: Int
    let student_id: Int
    let term: Term
    let classInfo: ClassInfo

    struct Term: Decodable {
        let desc: String
        let start_date: String
    }

    struct ClassInfo: Decodable {
        let id: Int
        let course: Course

        struct Course: Decodable {
            let name: String
        }
    }

    enum CodingKeys: String, CodingKey {
        case id, student_id
        case term = "term_id"
        case classInfo = "class_id"
    }
}


struct CartResponse: Decodable {
    let message: String
    let data: [CartItem]
}


struct LoginResponse: Codable {
    let success: Bool
    let message: String
}

struct ScheduleResponse: Codable {
    let message: String
    let schedule: InnerSchedule
}

struct InnerSchedule: Codable {
    let schedule: [ScheduleItem]
}

struct ScheduleItem: Identifiable, Codable {
    var id: String { "\(classID)_\(day)_\(startTime)" }

    let day: String
    let startTime: String
    let endTime: String
    let sectionID: String
    let classID: String
    let courseID: String
    let courseName: String

    enum CodingKeys: String, CodingKey {
        case day
        case startTime = "start_time"
        case endTime = "end_time"
        case sectionID = "section_id"
        case classID = "class_id"
        case courseID = "course_id"
        case courseName = "course_name"
    }
}











