import { LogBox } from "react-native";
import { logError } from "./firebaseSetup";

// &  Ignore specific log notifications
LogBox.ignoreLogs([
  "[Reanimated] Reading from `value` during component render",
]);

// & Firebase Firestore JS Error Loggin Setup
ErrorUtils.setGlobalHandler((error, isFatal) => {
  logError(error, isFatal ? "Fatal" : "Non-fatal");
});

// setTimeout(() => {
//   throw new Error("🔥 Test JS crash");
// }, 3000);


// Notification specific imports
import { useEffect, useRef, useState } from "react";
import * as Notifications from "expo-notifications";
import { registerForPushNotificationsAsync } from "./Notification";

import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet, Text, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import BottomTas from "./src/Navigation/index";
import Onboarding from "./src/Screens/Auth/Onboarding";
import AuthScreen from "./src/Screens/Auth/AuthScreen";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import CategoriesScreen from "./src/Screens/Tabs/CategoriesScreen";
import BooksByCategory from "./src/Screens/Common/BooksByCategory";
import CartScreen from "./src/Screens/Common/CartScreen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import EditProfile from "./src/Screens/Common/EditProfile";
import {
  ThemeProvider,
  useThemeStore,
} from "./src/Constants/Context/useThemeStore";
import { DarkTheme, LightTheme } from "./src/Constants/Colors/colors";
import Notification from "./src/Screens/Common/Notification";
import Wishlist from "./src/Screens/Tabs/Wishlist";
import PrivacyPolicy from "./src/Screens/Common/PrivacyPolicy";
import TermsAndCondition from "./src/Screens/Common/TermsAndConditions";
import { useAppTheme } from "./src/Constants/Colors/useAppTheme";
import ForgotAndResetPassword from "./src/Screens/Auth/ForgotAndResetPassword";
import DigitalLibrary from "./src/Screens/Common/DigitalLibrary";
import BookDetailsScreen from "./src/Screens/Common/BookDetails";
import NetworkProvider from "./src/Components/InternetConnection/NetworkProvider";
import InternetConnectionLost from "./src/Components/InternetConnection/InternetConnectionLost";
import SplashScreen from "./src/Screens/Auth/SplashScreen";
import SupportChatScreen from "./src/Screens/Common/ChatUs";
import { navigationRef } from "./src/utility/navigationRef";
import MyBooks from "./src/Screens/Common/MyBooks"
import PaymentWebView from "./src/Screens/Common/Payment"
import PaymentSuccess from "./src/Screens/Common/PaymentSuccess"
import PaymentFailed from "./src/Screens/Common/PaymentFailed"
import ReadBooks from "./src/Screens/Common/ReadBooks"
import CategoryBooksScreen from "./src/Screens/Common/CategoryBookScreen";
import PDFAnnotatorScreen from "./src/Screens/Common/PDFAnnotatorScreen";
import EPubReaderScreen from "./src/Screens/Common/EPubReaderScreen";
import ChangePasswordScreen from "./src/Components/Auth/ChangePasswordScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const { theme } = useThemeStore();
  const colors = useAppTheme();
  const currentTheme = theme === "Dark" ? DarkTheme : LightTheme;

  const [token, setToken] = useState<string | undefined>();
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    //  Get FCM token
    registerForPushNotificationsAsync().then((t) => setToken(t));

    //  Listen for incoming notifications (foreground)
    notificationListener.current =
      Notifications.addNotificationReceivedListener(
        (notification: Notifications.Notification) => {
          console.log("📩 Notification Received:", notification);
        }
      );

    //  Listen for user tapping on notification
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener(
        (response: Notifications.NotificationResponse) => {
          console.log("👆 Notification Response:", response);
        }
      );

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(
          notificationListener.current
        );
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);


  //& Test Crashlytics for Error Logging

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <SafeAreaProvider>
        <ThemeProvider>
          <PaperProvider theme={currentTheme}>
            <NetworkProvider>
              {/* @ts-ignore */}
              <NavigationContainer theme={currentTheme} ref={navigationRef}>
                <Stack.Navigator initialRouteName="SplashScreen">
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="SplashScreen"
                    component={SplashScreen}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="BottomTab"
                    component={BottomTas}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="Onboarding"
                    component={Onboarding}
                  />

                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="AuthScreen"
                    component={AuthScreen}
                  />

                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="CategoriesTab"
                    component={CategoriesScreen}
                  />
                  <Stack.Screen
                    name="CategoryBooksScreen"
                    component={CategoryBooksScreen}
                    options={{ headerShown: false }}
                  />


                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="BooksByCategory"
                    component={BooksByCategory}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="CartScreen"
                    component={CartScreen}
                  />

                  <Stack.Screen name="ChangePasswordScreen" component={ChangePasswordScreen} />

                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="EditProfile"
                    component={EditProfile}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="NotificationScreen"
                    component={Notification}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="WishlistScreen"
                    component={Wishlist}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="PrivacyPolicyScreen"
                    component={PrivacyPolicy}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="TermsAndConditions"
                    component={TermsAndCondition}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="DigitalLibrary"
                    component={DigitalLibrary}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="ResetPassword"
                    component={ForgotAndResetPassword}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="BookDetailsScreen"
                    component={BookDetailsScreen}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="SupportChatScreen"
                    component={SupportChatScreen}
                  />
                  <Stack.Screen
                    options={{ headerShown: false }}
                    name="MyBooks"
                    component={MyBooks}
                  />
                  <Stack.Screen name="PaymentWebView" options={{ headerShown: false }} component={PaymentWebView} />
                  <Stack.Screen name="PaymentSuccess" options={{ headerShown: false }} component={PaymentSuccess} />
                  <Stack.Screen name="PaymentFailed" options={{ headerShown: false }} component={PaymentFailed} />
                  <Stack.Screen name="ReadBooks" options={{ headerShown: false }} component={ReadBooks} />
                  <Stack.Screen name="PDFAnnotator" options={{ headerShown: false }} component={PDFAnnotatorScreen} />
                  <Stack.Screen name="EPubReader" options={{ headerShown: false }} component={EPubReaderScreen} />

                </Stack.Navigator>
              </NavigationContainer>
            </NetworkProvider>
          </PaperProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
