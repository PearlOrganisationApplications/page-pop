import axios from "axios";
import { BASE_URL } from "../API/BASE_URL/BASE_URL";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const __getToken = async () => {
  let token = await AsyncStorage.getItem("user__token");
  if (token) token = token.replace(/^"|"$/g, "").trim();
  return token;
};
