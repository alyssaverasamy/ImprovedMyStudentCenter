//
//  NotificationController.swift
//  ImprovedMyStudentCenter Watchkit App Watch App
//
//  Created by Christian on 2025-10-20.
//

import WatchKit
import UserNotifications
import SwiftUI

final class NotificationController: WKUserNotificationHostingController<NotificationView> {
    private var titleText: String = ""
    private var messageText: String = ""   // <-- was bodyText

    override var body: NotificationView {
        NotificationView(title: titleText, message: messageText)
    }

    override func didReceive(_ notification: UNNotification) {
        let c = notification.request.content
        titleText   = c.title
        messageText = c.body
    }
}
