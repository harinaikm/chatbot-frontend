import React from "react";
import { Text, View } from "react-native";

const Loading = () => {
  return (
    <View
      style={{
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: "#c9c9c9",
        width: "auto",
        maxWidth: "50%",
        alignItems: "center",
        borderRadius: 10,
      }}
    >
      <Text>Bot is typing...</Text>
    </View>
  );
};

export default Loading;
