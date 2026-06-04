import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Snackbar } from "react-native-paper";
import { MaterialIcons } from "@expo/vector-icons";

interface SnackbarProps {
  visible: boolean;
  message: string;
  type: "success" | "error";
  onDismiss: () => void;
  screen: string;
}

export function AppSnackbar({ visible, message, type, onDismiss, screen }: SnackbarProps) {
  return (
    <Snackbar
      visible={visible}
      onDismiss={onDismiss}
      duration={3000}
      action={{
        label: "Close",
        onPress: onDismiss,
        labelStyle: { color: "#fff" },
      }}
      style={[
        styles.snackbar,
        { backgroundColor: type === "success" ? "#10B981" : "#EF4444" },
      ]}
      wrapperStyle={{bottom: screen === "Register" ? 70 : 40}}
    >
      <View style={styles.snackbarContent}>
        <MaterialIcons
          name={type === "success" ? "check-circle" : "error"}
          size={20}
          color="#fff"
          style={styles.snackbarIcon}
        />
        <Text style={styles.snackbarText}>{message}</Text>
      </View>
    </Snackbar>
  );
}

const styles = StyleSheet.create({
 snackbarWrapper: {
    bottom: 70,
  },
  snackbar: {
     borderRadius: 12,
    marginHorizontal: 6,
    elevation: 6,
  },
  snackbarContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  snackbarIcon: {
    marginRight: 8,
  },
  snackbarText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
});
