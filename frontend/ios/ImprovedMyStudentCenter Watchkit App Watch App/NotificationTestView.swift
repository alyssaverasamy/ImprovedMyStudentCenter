//
//  NotificationTestView.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-23.
//

import SwiftUI
import UserNotifications

struct NotificationTestView: View {
    @State private var permissionGranted: Bool = false
    @State private var statusMessage: String = ""

    var body: some View {
        VStack(spacing: 12) {
            Text("🔔 Local Notification Test")
                .font(.headline)
                .multilineTextAlignment(.center)

            Button("Request Permission") {
                requestNotificationPermission()
            }

            Button("Trigger Test Notification") {
                scheduleTestNotification()
            }
            .disabled(!permissionGranted)

            if !statusMessage.isEmpty {
                Text(statusMessage)
                    .font(.caption)
                    .multilineTextAlignment(.center)
                    .foregroundColor(.gray)
                    .padding(.top, 8)
            }
        }
        .padding()
        .onAppear {
            checkPermission()
        }
    }

    func requestNotificationPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { granted, error in
            DispatchQueue.main.async {
                self.permissionGranted = granted
                self.statusMessage = granted ? "✅ Permission granted" : "❌ Permission denied"
            }

            if let error = error {
                print("❌ Permission error:", error)
            }
        }
    }

    func checkPermission() {
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            DispatchQueue.main.async {
                self.permissionGranted = settings.authorizationStatus == .authorized
            }
        }
    }

   func scheduleTestNotification() {
      let content = UNMutableNotificationContent()
      content.title = "Class Starting Reminder"
      content.body = "Ubiquitous Computing is Starting in 30 Min"
      content.sound = .default

      let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 5, repeats: false)
      let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: trigger)

      print("📨 Scheduling local notification…")
      UNUserNotificationCenter.current().add(request) { error in
          DispatchQueue.main.async {
              if let error = error {
                  print("❌ Failed to schedule notification: \(error.localizedDescription)")
                  statusMessage = "❌ Failed to schedule notification"
              } else {
                  print("✅ Notification scheduled to fire in 5 seconds")
                  statusMessage = "✅ Notification will appear in 5 seconds (on real device)"
              }
          }
      }
  }
}
