import { View, Text, StyleSheet, StatusBar } from "react-native";
import React, { useState } from "react";
import Header from "../../Components/ReadBooks/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import PDFReader from "../../Components/ReadBooks/PDFReader";
import EPUBReader from "../../Components/ReadBooks/EPUBReader";

export default function ReadBooks() {
  const [showDocuemnt, SetShowDocument] = useState("PDF");

  return (
    <SafeAreaView style={styles.container}>
      <Header SetShowDocument={SetShowDocument} />
      {showDocuemnt === "PDF" ? <PDFReader /> : <EPUBReader />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
