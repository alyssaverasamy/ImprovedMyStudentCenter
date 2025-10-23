//
//  WatchBridge.m
//  ImprovedMyStudentCenter
//
//  Created by Christian on 2025-10-21.
//

#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(WatchBridge, NSObject)
RCT_EXTERN_METHOD(sendScheduleToWatch:(NSString *)scheduleData)
RCT_EXTERN_METHOD(sendCartStatusToWatch:(NSString *)cartStatusData)
@end
