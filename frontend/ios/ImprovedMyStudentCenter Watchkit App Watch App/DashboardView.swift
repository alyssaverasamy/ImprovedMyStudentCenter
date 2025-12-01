//
//  DashboardView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-18.
//
import SwiftUI

struct DashboardView: View {
    @AppStorage("studentID") var studentID: String = ""
    @State private var cartCount: Int?
    @State private var isLoading = true
    @State private var schedule: [ScheduleItem] = []
    @State private var nextClass: ScheduleItem?

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {

                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("MyStudentCenter")
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundColor(.white)

                        if let cartCount = cartCount {
                            Text("🛒 Items in Cart: \(cartCount)")
                                .font(.system(size: 12))
                                .foregroundColor(.white.opacity(0.85))
                        }
                    }
                    Spacer()
                }
                .padding(10)
                .background(
                    RoundedRectangle(cornerRadius: 12)
                        .fill(Color(red: 0/255, green: 45/255, blue: 90/255))
                )
                .padding(.horizontal, 6)
                .padding(.top, 4)

                if isLoading {
                    ProgressView()
                } else if let next = nextClass {
                    UpcomingClassCard(item: next, formatTime: formatTime)
                } else {
                    Text("No more classes today")
                        .font(.system(size: 12))
                        .foregroundColor(.gray)
                }

                Divider()

              NavigationLink(destination: ScheduleView()) {
                  HStack {
                      Image(systemName: "calendar")
                      Text("View Schedule")
                      Spacer()
                  }
              }
              .buttonStyle(DashboardButtonStyle())


              NavigationLink(destination: CartView()) {
                  HStack {
                      Image(systemName: "cart")
                      Text("View Cart")
                      Spacer()
                  }
              }
              .buttonStyle(DashboardButtonStyle())


              NavigationLink(destination: DebugNotificationView()) {
                  HStack {
                      Image(systemName: "bell.badge")
                      Text("Preview Notification")
                      Spacer()
                  }
              }
              .buttonStyle(DashboardButtonStyle())


              NavigationLink(destination: NotificationTestView()) {
                  HStack {
                      Image(systemName: "bell")
                      Text("Test Notification")
                      Spacer()
                  }
              }
              .buttonStyle(DashboardButtonStyle())


                Divider()

                Button("Log Out", role: .destructive) {
                    studentID = ""
                }
                .padding(.top, 6)

            }
            .padding(.bottom, 10)
        }.background(Color.black)
        .onAppear {
            loadCartCount()
            loadSchedule()
        }
    }

    private func loadCartCount() {
        isLoading = true
        SupabaseClient.shared.fetchCartItems(studentID: studentID) { result in
            DispatchQueue.main.async {
                switch result {
                case .success(let items):
                    self.cartCount = items.count
                case .failure(let error):
                    print("❌ Error loading cart count:", error)
                    self.cartCount = nil
                }
                isLoading = false
            }
        }
    }

    private func loadSchedule() {
        SupabaseClient.shared.fetchSchedule(studentID: studentID) { result in
            DispatchQueue.main.async {
                switch result {
                case .success(let scheduleItems):
                    self.schedule = scheduleItems
                    self.nextClass = findNextUpcomingClass(from: scheduleItems)

                case .failure(let error):
                    print("❌ Error loading schedule:", error)
                }
            }
        }
    }

  private func findNextUpcomingClass(from items: [ScheduleItem]) -> ScheduleItem? {
      let calendar = Calendar.current
      let now = Date()

      let weekdayIndexMap: [String: Int] = [
          "sunday": 1, "monday": 2, "tuesday": 3,
          "wednesday": 4, "thursday": 5, "friday": 6, "saturday": 7
      ]

      let formatter = DateFormatter()
      formatter.dateFormat = "HH:mm:ss"

      let todayWeekday = calendar.component(.weekday, from: now)

      let upcoming = items.compactMap { item -> (ScheduleItem, Date)? in
          guard
              let classWeekday = weekdayIndexMap[item.day.lowercased()],
              let startTime = formatter.date(from: item.startTime)
          else { return nil }

          // checks how many days till next class
          var daysUntilNext = (classWeekday - todayWeekday + 7) % 7

          // pushes class to end of list if its past start time the day of
          if daysUntilNext == 0 {
              let classHour = calendar.component(.hour, from: startTime)
              let classMinute = calendar.component(.minute, from: startTime)
              let nowHour = calendar.component(.hour, from: now)
              let nowMinute = calendar.component(.minute, from: now)

              let classAlreadyPassed =
                  (classHour < nowHour) ||
                  (classHour == nowHour && classMinute <= nowMinute)

              if classAlreadyPassed {
                  daysUntilNext = 7
              }
          }

          // Compute the next date for this class
          guard let baseDate = calendar.date(byAdding: .day, value: daysUntilNext, to: calendar.startOfDay(for: now)) else {
              return nil
          }

          // Apply class start time
          let classDate = calendar.date(
              bySettingHour: calendar.component(.hour, from: startTime),
              minute: calendar.component(.minute, from: startTime),
              second: 0,
              of: baseDate
          )

          guard let nextClassDate = classDate else { return nil }

          return (item, nextClassDate)
      }

      return upcoming.sorted { $0.1 < $1.1 }.first?.0
  }



    private func formatTime(_ timeString: String) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm:ss"
        guard let date = formatter.date(from: timeString) else { return timeString }

        formatter.dateFormat = "h:mm a"
        return formatter.string(from: date)
    }
}


struct UpcomingClassCard: View {
    let item: ScheduleItem
    let formatTime: (String) -> String

    var body: some View {
        HStack(spacing: 10) {

            // Accent stripe
            RoundedRectangle(cornerRadius: 2)
                .fill(Color.cyan)
                .frame(width: 4)

            VStack(alignment: .leading, spacing: 2) {
              
               Text("Next Class -------------")
                  .font(.system(size: 14, weight: .semibold))
                  .foregroundColor(.white)

                Text(item.courseName)
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(.white)

                Text("\(item.day.capitalized), \(formatTime(item.startTime))")
                    .font(.system(size: 11))
                    .foregroundColor(.white.opacity(0.9))
            }

            Spacer()
        }
        .padding(10)
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(Color(red: 0/255, green: 45/255, blue: 90/255))
        )
        .padding(.horizontal, 6)
    }
}





struct DashboardButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 13, weight: .semibold))
            .foregroundColor(.black)
            .padding(10)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 12)
                    .fill(Color.white)
                    .shadow(color: .black.opacity(0.1), radius: configuration.isPressed ? 1 : 3)
            )
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .padding(.horizontal, 6)
    }
}




