//
//  WatchSessionManager.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-09-26.
//

import Foundation
import WatchConnectivity
import UserNotifications

class WatchSessionManager: NSObject, WCSessionDelegate, ObservableObject {
    static let shared = WatchSessionManager()

    override init() {
        super.init()
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
    }

    // MARK: - Delegate Methods
    func session(_ session: WCSession,
                 activationDidCompleteWith activationState: WCSessionActivationState,
                 error: Error?) {
        print("📡 Watch session activated: \(activationState.rawValue)")
        if let error = error {
            print("⚠️ Activation error: \(error.localizedDescription)")
        }
    }

    func sessionReachabilityDidChange(_ session: WCSession) {
        print("🔁 iPhone reachability changed: \(session.isReachable)")
    }

    // MARK: - Receive from iPhone (optional)
    func session(_ session: WCSession, didReceiveMessage message: [String : Any]) {
        print("📩 Message from iPhone: \(message)")
        NotificationCenter.default.post(name: .didReceiveWatchMessage, object: message)
    }

    // MARK: - Send message to iPhone
    func sendMessageToPhone(_ message: [String: Any]) {
        if WCSession.default.isReachable {
            WCSession.default.sendMessage(message, replyHandler: nil) { error in
                print("⚠️ Error sending to iPhone: \(error.localizedDescription)")
            }
            print("📤 Sent message to iPhone: \(message)")
        } else {
            print("⚠️ iPhone not reachable")
        }
    }
}

// MARK: - Notification name
extension Notification.Name {
    static let didReceiveWatchMessage = Notification.Name("didReceiveWatchMessage")
}

// MARK: - Local notification helpers
enum WatchNotifications {
    static func requestPermission() {
        UNUserNotificationCenter.current()
            .requestAuthorization(options: [.alert, .sound, .badge]) { granted, err in
                print("watch notif permission:", granted, err ?? "")
            }
    }

    static func scheduleTest(after seconds: TimeInterval = 5) {
        let content = UNMutableNotificationContent()
        content.title = "Watch Test"
        content.body  = "This is a local notification on the simulator."
        content.sound = .default

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: seconds, repeats: false)
        let req = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: trigger)
        UNUserNotificationCenter.current().add(req)
    }
}




