import React, { useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");
const CARD_SIZE = (width - 60) / 3;

const darkenColor = (color: string, amount = 0.25) => {
  if (color.startsWith("hsl")) {
    const hsl = color
      .replace(/[^\d.,%]/g, "")
      .split(",")
      .map((v) => parseFloat(v));
    const [h, s, l] = hsl;
    const newL = Math.max(0, l - l * amount);
    return `hsl(${h}, ${s}%, ${newL}%)`;
  }

  if (color.startsWith("#")) {
    const num = parseInt(color.slice(1), 16);
    const r = Math.max(0, (num >> 16) - 255 * amount);
    const g = Math.max(0, ((num >> 8) & 0x00ff) - 255 * amount);
    const b = Math.max(0, (num & 0x0000ff) - 255 * amount);
    return `rgb(${r},${g},${b})`;
  }

  return color;
};

export const CategoryCard = ({
  item,
  index,
  scrollY,
  theme,
  colors,
}: any) => {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const navigation = useNavigation();

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        delay: index * 80,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.88,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const row = Math.floor(index / 3);
  const inputRange = [-100, 0, row * 150, (row + 1) * 150];

  const scrollOpacity = scrollY.interpolate({
    inputRange,
    outputRange: [0.4, 1, 1, 0.4],
    extrapolate: "clamp",
  });

  const scrollScale = scrollY.interpolate({
    inputRange,
    outputRange: [0.92, 1, 1, 0.92],
    extrapolate: "clamp",
  });

  const scrollTranslateY = scrollY.interpolate({
    inputRange,
    outputRange: [20, 0, 0, -20],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      style={{
        width: CARD_SIZE,
        marginBottom: 15,
        opacity: Animated.multiply(opacity, scrollOpacity),
        transform: [
          {
            scale: Animated.multiply(
              scale,
              Animated.multiply(pressScale, scrollScale)
            ),
          },
          { translateY: Animated.add(translateY, scrollTranslateY) },
        ],
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          setTimeout(() => {
            // ✅ Pass both title (for header) and categoryId (for API call)
            (navigation as any).navigate("CategoryBooksScreen", {
              title: item.name,
              categoryId: item._id,
            });
          }, 100);
        }}
        style={{
          alignItems: "center",
          paddingVertical: 10,
        }}
      >
        <View
          style={{
            width: 68,
            height: 68,
            borderRadius: 100,
            backgroundColor: item.bgColor,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          {item?.icon ? (
            <Image
              source={{ uri: item?.icon }}
              style={{ width: 36, height: 36, resizeMode: "contain" }}
            />
          ) : (
            <Ionicons
              name={"albums-outline"}
              size={36}
              color={
                theme === "dark"
                  ? darkenColor(colors.text, 0.3)
                  : colors.text
              }
            />
          )}
        </View>

        <View style={{ alignItems: "center", width: "100%" }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: colors.text,
              textAlign: "center",
              marginBottom: 2,
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <Text
            style={{
              fontSize: 11,
              color: colors.subText,
              fontWeight: "400",
              textAlign: "center",
            }}
          >
            {item.count}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};