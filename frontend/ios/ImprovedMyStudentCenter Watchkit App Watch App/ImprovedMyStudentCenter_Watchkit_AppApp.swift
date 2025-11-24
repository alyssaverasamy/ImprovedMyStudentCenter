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
        // Register the scene for pushes with this category:
        WKNotificationScene(controller: NotificationController.self, category: "SCHEDULE_UPDATE")
    }
}

