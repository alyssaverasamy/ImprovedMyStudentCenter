//
//  ScheduleView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-22.
//

import SwiftUI

struct ScheduleView: View {
    @State private var schedule: [ScheduleItem] = []
    @State private var errorMessage: String?

    var body: some View {
        VStack {
            if let error = errorMessage {
                Text("❌ Error: \(error)").foregroundColor(.red)
            } else if schedule.isEmpty {
                ProgressView("Loading Schedule...")
            } else {
                List(schedule.sorted(by: { $0.day < $1.day })) { item in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.courseName).font(.headline)
                        Text("Day: \(item.day.capitalized)")
                        Text("Time: \(formatTime(item.startTime)) - \(formatTime(item.endTime))")
                        Text("Section: \(item.sectionID)")
                    }
                    .padding(.vertical, 4)
                }
                .listStyle(.plain)
            }
        }
        .onAppear {
            fetchSchedule(for: "123456789")
        }
        .navigationTitle("My Schedule")
    }

    func fetchSchedule(for studentID: String) {
        guard let url = URL(string: "http://localhost:5050/student/\(studentID)/schedule") else {
            errorMessage = "Invalid URL"
            return
        }

        URLSession.shared.dataTask(with: url) { data, response, error in
            if let error = error {
                DispatchQueue.main.async {
                    self.errorMessage = "Network error: \(error.localizedDescription)"
                }
                return
            }

            guard let data = data else {
                DispatchQueue.main.async {
                    self.errorMessage = "No data received"
                }
                return
            }

            do {
                let decoded = try JSONDecoder().decode(ScheduleResponse.self, from: data)
                DispatchQueue.main.async {
                    self.schedule = decoded.schedule.schedule
                }
            } catch {
                DispatchQueue.main.async {
                    self.errorMessage = "Decoding error: \(error.localizedDescription)"
                }
            }
        }.resume()
    }

    func formatTime(_ timeString: String) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm:ss"
        guard let date = formatter.date(from: timeString) else { return timeString }

        formatter.dateFormat = "h:mm a"
        return formatter.string(from: date)
    }
}


