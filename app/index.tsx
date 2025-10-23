import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* bot message */}
      <Link href="/support" style={styles.link}>
        support
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  link: {
    fontSize: 20,
    color: "blue",
    textDecorationLine: "underline",
  },
});
