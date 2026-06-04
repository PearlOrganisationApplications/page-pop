import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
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
      const response = await get__AllCategories();
      const rawData = response?.data || [];

      const formattedData = rawData.map((item: any) => ({
        _id: item._id,
        name: item.name,
        icon: item.icon,
        bgColor: generateRandomLightColor(),
        count: `${Math.floor(Math.random() * 15000)} Books`,
      }));

      setCategoriesData(formattedData);
    } catch (error: any) {
      console.error("Errors During Get Category: ", error);
      console.error(
        "Error Message for Get Category",
        error?.response?.data?.message
      );
    }
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true }
  );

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
