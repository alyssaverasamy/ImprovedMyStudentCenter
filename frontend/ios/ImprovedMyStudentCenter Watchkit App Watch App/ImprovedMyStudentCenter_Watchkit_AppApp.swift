//
//  ImprovedMyStudentCenter_Watchkit_AppApp.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-09-26.
//

import SwiftUI
import WatchKit

@main
struct ImprovedMyStudentCenter_Watch_AppApp: App {
    var body: some Scene {
        WindowGroup { ContentView() }
      
        WKNotificationScene(controller: NotificationController.self, category: "SCHEDULE_UPDATE")
    }
}

