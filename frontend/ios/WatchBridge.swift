//
//  WatchBridge.swift
//  ImprovedMyStudentCenter
//
//  Created by Christian on 2025-10-21.
//

import Foundation
import WatchConnectivity

@objc(WatchBridge)
class WatchBridge: NSObject, WCSessionDelegate {
  static let shared = WatchBridge()
  private var session: WCSession?

  override init() {
    super.init()
    if WCSession.isSupported() {
      session = WCSession.default
      session?.delegate = self
      session?.activate()
    }
  }

  // MARK: - Send Schedule Data (from React Native)
  @objc func sendScheduleToWatch(_ scheduleData: String) {
    sendMessageToWatch(["type": "schedule.update", "schedule": scheduleData])
  }

  // MARK: - Send Cart Checkout Confirmation (from React Native)
  @objc func sendCartStatusToWatch(_ cartStatusData: String) {
    sendMessageToWatch(["type": "cart.checkout.complete", "payload": cartStatusData])
  }

  // MARK: - Shared send method
  private func sendMessageToWatch(_ message: [String: Any]) {
    guard let session = session, session.isPaired, session.isWatchAppInstalled else {
      print("⌚️ Watch not available or not installed")
      return
    }

    if session.isReachable {
      session.sendMessage(message, replyHandler: nil) { error in
        print("❌ Error sending message to Watch: \(error.localizedDescription)")
      }
      print("📤 Sent message to Watch: \(message)")
    } else {
      print("⚠️ Watch not reachable; message will not send immediately.")
    }
  }

  // MARK: - WCSessionDelegate
  func sessionDidBecomeInactive(_ session: WCSession) {}
  func sessionDidDeactivate(_ session: WCSession) {}

  func session(_ session: WCSession,
               activationDidCompleteWith activationState: WCSessionActivationState,
               error: Error?) {
    if let error = error {
      print("❌ WCSession activation error: \(error.localizedDescription)")
    } else {
      print("✅ WCSession activated with state: \(activationState.rawValue)")
    }
  }

  func sessionReachabilityDidChange(_ session: WCSession) {
    print("📶 Watch reachability changed: \(session.isReachable)")
  }
}
