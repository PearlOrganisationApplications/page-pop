import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategoryCard } from "../../Components/CategoryScreens/CategoryCard";
import COLORS from "../../Constants/Colors/colors";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import axios from "axios";
import { get__AllCategories } from "../../API/EndPoint/Categories";
import { generateRandomLightColor } from "../../utility/generatebgcolor";
import { useCategoryStore } from "../../Constants/Context/useCategories";
import LottieView from "lottie-react-native";

interface CategoryData {
  _id: string;
  name: string;
  icon: string;
  bgColor: string;
  count: string;
}

export default function CategoryScreen() {
  //~ Hooks & Variables
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-20)).current;
  const [categoriesData, setCategoriesData] = useState<CategoryData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  //~ Custom 
  const { theme, setTheme } = useThemeStore();
  const colors = useAppTheme();
  const { categories } = useCategoryStore();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(headerTranslateY, {
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();

    handle__GetCategories();
  }, []);

  const handle__GetCategories = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await get__AllCategories();
      
      // Check if response exists and has data
      if (!response) {
        throw new Error("No response received from server");
      }

      const rawData = response?.data || [];

      // Check if rawData is an array
      if (!Array.isArray(rawData)) {
        throw new Error("Invalid data format received");
      }

      // Check if array is empty
      if (rawData.length === 0) {
        setCategoriesData([]);
        setIsLoading(false);
        return;
      }

      const formattedData = rawData.map((item: any) => {
        // Validate required fields
        if (!item?._id || !item?.name) {
          console.warn("Invalid category item:", item);
          return null;
        }

        return {
          _id: item._id,
          name: item.name,
          icon: "albums-outline",
          bgColor: generateRandomLightColor(),
          count: `${Math.floor(Math.random() * 15000)} Books`,
        };
      }).filter((item): item is CategoryData => item !== null); // Remove null items

      setCategoriesData(formattedData);
      setIsLoading(false);
    } catch (error: any) {
      console.error("Errors During Get Category: ", error);
      
      let errorMessage = "Failed to load categories";
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          // Server responded with error
          errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          console.error("Error Response:", error.response.data);
        } else if (error.request) {
          // Request made but no response
          errorMessage = "Network error. Please check your connection.";
          console.error("No response received:", error.request);
        } else {
          // Error in request setup
          errorMessage = error.message || "Failed to load categories";
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      setCategoriesData([]);
      setIsLoading(false);
    }
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true }
  );

  const handleRetry = () => {
    handle__GetCategories();
  };

  // Render loading state
  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <Animated.View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 20,
            paddingBottom: 20,
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslateY }],
          }}
        >
          <Ionicons
            name="color-filter-outline"
            size={26}
            color={COLORS.primary}
          />
          <Text
            style={{
              fontSize: 20,
              fontWeight: "500",
              color: colors.text,
              letterSpacing: -0.5,
            }}
          >
            Explore By Genre
          </Text>
        </Animated.View>
        
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={{ marginTop: 10, color: colors.text, fontSize: 14 }}>
            Loading categories...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Render error state
  if (error) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <Animated.View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 20,
            paddingBottom: 20,
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslateY }],
          }}
        >
          <Ionicons
            name="color-filter-outline"
            size={26}
            color={COLORS.primary}
          />
          <Text
            style={{
              fontSize: 20,
              fontWeight: "500",
              color: colors.text,
              letterSpacing: -0.5,
            }}
          >
            Explore By Genre
          </Text>
        </Animated.View>
        
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 }}>
          <Ionicons name="alert-circle-outline" size={80} color={COLORS.primary} />
          <Text style={{ 
            marginTop: 20, 
            color: colors.text, 
            fontSize: 18, 
            fontWeight: "600",
            textAlign: "center" 
          }}>
            Oops! Something went wrong
          </Text>
          <Text style={{ 
            marginTop: 10, 
            color: colors.text, 
            fontSize: 14,
            textAlign: "center",
            opacity: 0.7 
          }}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={handleRetry}
            style={{
              marginTop: 30,
              backgroundColor: COLORS.primary,
              paddingHorizontal: 30,
              paddingVertical: 12,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "600" }}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Render no data state
  if (categoriesData.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <Animated.View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 20,
            paddingBottom: 20,
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslateY }],
          }}
        >
          <Ionicons
            name="color-filter-outline"
            size={26}
            color={COLORS.primary}
          />
          <Text
            style={{
              fontSize: 20,
              fontWeight: "500",
              color: colors.text,
              letterSpacing: -0.5,
            }}
          >
            Explore By Genre
          </Text>
        </Animated.View>
        
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 }}>
          <LottieView
            source={require("../../assets/animations/EmptyList.json")}
            autoPlay
            loop
            style={{ width: 250, height: 250 }}
          />
          <Text style={{ 
            marginTop: 20, 
            color: colors.text, 
            fontSize: 18, 
            fontWeight: "600",
            textAlign: "center" 
          }}>
            No Categories Found
          </Text>
          <Text style={{ 
            marginTop: 10, 
            color: colors.text, 
            fontSize: 14,
            textAlign: "center",
            opacity: 0.7 
          }}>
            There are no categories available at the moment.
          </Text>
          <TouchableOpacity
            onPress={handleRetry}
            style={{
              marginTop: 30,
              backgroundColor: COLORS.primary,
              paddingHorizontal: 30,
              paddingVertical: 12,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "600" }}>
              Refresh
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Render main content
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <Animated.View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 20,
          paddingBottom: 20,
          opacity: headerOpacity,
          transform: [{ translateY: headerTranslateY }],
        }}
      >
        <Ionicons
          name="color-filter-outline"
          size={26}
          color={COLORS.primary}
        />
        <Text
          style={{
            fontSize: 20,
            fontWeight: "500",
            color: colors.text,
            letterSpacing: -0.5,
          }}
        >
          Explore By Genre
        </Text>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingBottom: 100,
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={1}
        decelerationRate="normal"
        overScrollMode="always"
      >
        {categoriesData.map((item, index) => (
          <CategoryCard
            key={item?._id}
            item={{
              ...item,
              count:
                item.count || `${Math.floor(Math.random() * 15000)} titles`,
            }}
            index={index}
            scrollY={scrollY}
            theme={theme}
            colors={colors}
          />
        ))}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}