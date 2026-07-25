import React from 'react';
import { StyleSheet, SafeAreaView, StatusBar, View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function App() {
  // Use the local server IP or direct fallback
  const appUrl = 'http://192.168.2.62:5173/';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6D35D5" />
      <View style={styles.webViewContainer}>
        <WebView
          source={{ uri: appUrl }}
          style={{ flex: 1 }}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
          allowsInlineMediaPlayback={true}
          originWhitelist={['*']}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6D35D5',
  },
  webViewContainer: {
    flex: 1,
  },
});
