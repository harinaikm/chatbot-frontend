import { getCurrentTime } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { MessagesType } from "../support";

interface UserProps {
  response: MessagesType;
}

const User: React.FC<UserProps> = ({ response }) => {
  return (
    <View
      style={{
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: "#e9e9e980",
        width: "auto",
        maxWidth: "50%",
        alignItems: "center",
        borderRadius: 10,
        marginLeft: "auto",
      }}
    >
      <Text style={{ fontSize: 15 }}>{response.message}</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 3,
          marginLeft: "auto",
        }}
      >
        <Text style={{ fontSize: 12 }}>{getCurrentTime()}</Text>
        <Ionicons name="checkmark-done" size={12} color={"#2847F0"} />
      </View>
    </View>
  );
};

export default User;
