//
//  WatchSessionManager.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-09-26.
//

import Foundation
import WatchConnectivity

class WatchSessionManager: NSObject, WCSessionDelegate, ObservableObject {
    static let shared = WatchSessionManager()

    override init() {
        super.init()
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
    }

    // 🔹 Required delegate methods
    func session(_ session: WCSession,
                 activationDidCompleteWith activationState: WCSessionActivationState,
                 error: Error?) {
        print("Watch session activated: \(activationState.rawValue)")
    }

    func sessionReachabilityDidChange(_ session: WCSession) {
        print("Watch reachability changed: \(session.isReachable)")
    }

    // 🔹 Receive from iPhone
    func session(_ session: WCSession, didReceiveMessage message: [String : Any]) {
        print("📩 Message from iPhone: \(message)")
    }

    // 🔹 Send to iPhone
    func sendMessageToPhone(_ message: [String: Any]) {
        if WCSession.default.isReachable {
            WCSession.default.sendMessage(message, replyHandler: nil, errorHandler: { error in
                print("⚠️ Error sending to iPhone: \(error.localizedDescription)")
            })
        }
    }
}


