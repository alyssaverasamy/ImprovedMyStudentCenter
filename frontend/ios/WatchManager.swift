//
//  WatchManager.swift
//  ImprovedMyStudentCenter
//
//  Created by Christian on 2025-09-26.
//

import Foundation
import WatchConnectivity
import React

@objc(WatchManager)
class WatchManager: RCTEventEmitter, WCSessionDelegate {
  // Required for React Native
  override static func moduleName() -> String! {
    return "WatchManager"
  }

  override func supportedEvents() -> [String]! {
    return ["WatchMessage"] // the event RN can listen to
  }

  override init() {
    super.init()
    if WCSession.isSupported() {
      WCSession.default.delegate = self
      WCSession.default.activate()
    }
  }

  // MARK: - React Native → Watch
  @objc func sendMessage(_ message: NSDictionary) {
    if WCSession.default.isReachable {
      WCSession.default.sendMessage(message as! [String : Any],
                                    replyHandler: nil,
                                    errorHandler: nil)
    }
  }

  // MARK: - Watch → iPhone → React Native
  func session(_ session: WCSession, didReceiveMessage message: [String : Any]) {
    print("📩 Message from Watch: \(message)")
    sendEvent(withName: "WatchMessage", body: message)
  }

  // Required stub for WCSessionDelegate (iOS side)
  func sessionDidBecomeInactive(_ session: WCSession) { }
  func sessionDidDeactivate(_ session: WCSession) { }
  func session(_ session: WCSession,
               activationDidCompleteWith activationState: WCSessionActivationState,
               error: Error?) { }
}


