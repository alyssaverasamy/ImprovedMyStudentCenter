import React, { useEffect } from "react";
import { NativeModules, NativeEventEmitter, Button, View } from "react-native";

const { WatchManager } = NativeModules;
const watchEmitter = new NativeEventEmitter(WatchManager);

export default function WatchTest() {
  useEffect(() => {
    const sub = watchEmitter.addListener("WatchMessage", (msg) => {
      console.log("📩 From Watch:", msg);
    });

    return () => sub.remove();
  }, []);

  const sendToWatch = () => {
    WatchManager.sendMessage({ text: "Hello from React Native!" });
  };

  return (
    <View style={{ marginTop: 50 }}>
      <Button title="Send to Watch" onPress={sendToWatch} />
    </View>
  );
}

