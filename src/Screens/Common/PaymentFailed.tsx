import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function PaymentFailed({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Failed ❌</Text>
      <Text style={styles.info}>Something went wrong with your payment.</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", color: "#e74c3c", marginBottom: 12 },
  info: { fontSize: 16, color: "#555", marginVertical: 2 },
  button: {
    backgroundColor: "#e74c3c",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 20,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
});
