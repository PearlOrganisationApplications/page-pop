import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";
import LottieView from "lottie-react-native";
import { BASE_URL } from "../../API/BASE_URL/BASE_URL";

export default function DocumentViewer({ filePath }: any) {
  if (!filePath) {
    return (
      <View style={styles.center}>
        <Text>No file provided</Text>
      </View>
    );
  }

  // fix for absolute URL
  const fileUrl = filePath.startsWith("http") ? filePath : `${BASE_URL}${filePath}`;
  const extension = filePath.split(".").pop().toLowerCase();

  let sourceUri = "";

  if (extension === "pdf") {
    sourceUri = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`;
  } else if (extension === "epub") {
    // sourceUri = `https://epubjs-reader.vercel.app/?bookPath=${encodeURIComponent(fileUrl)}`;
    sourceUri = `https://rollingnotes.ddns.net/epub-viewer/?bookPath=${encodeURIComponent(fileUrl)}`;

  } else {
    return (
      <View style={styles.center}>
        <Text>Unsupported file type: {extension}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={["*"]}
        source={{ uri: sourceUri }}
        style={{ flex: 1 }}
        renderLoading={() => (
          <View style={styles.loader}>
            <LottieView
              source={require("../../assets/animations/Loading.json")}
              style={{ width: 200, height: 200 }}
              autoPlay
              loop
            />
          </View>
        )}
        startInLoadingState
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
});
