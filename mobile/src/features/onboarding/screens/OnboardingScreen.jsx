import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../../store/auth.store";

const slides = [
  {
    icon: "mic-outline",
    title: "Talk naturally",
    description: "Tap once and speak. VoxaBuddy listens and responds with friendly voice chats.",
    colors: ["#4F46E5", "#6366F1"]
  },
  {
    icon: "book-outline",
    title: "Stories made for kids",
    description: "Bedtime tales, creative adventures, and playful learning in a safe tone.",
    colors: ["#7C3AED", "#A855F7"]
  },
  {
    icon: "sparkles-outline",
    title: "Safe and smart",
    description: "Kid-friendly responses, simple words, and smooth voice-first experience.",
    colors: ["#2563EB", "#38BDF8"]
  }
];

const fallbackSlide = {
  icon: "sparkles-outline",
  title: "Welcome to VoxaBuddy",
  description: "Let's start your voice-first journey.",
  colors: ["#4F46E5", "#9333EA"]
};

export default function OnboardingScreen() {
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);
  const [currentSlide, setCurrentSlide] = useState(0);
  const cardAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const descAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    cardAnim.setValue(0);
    titleAnim.setValue(0);
    descAnim.setValue(0);

    Animated.sequence([
      Animated.spring(cardAnim, {
        toValue: 1,
        damping: 11,
        mass: 0.85,
        stiffness: 115,
        useNativeDriver: true
      }),
      Animated.parallel([
        Animated.timing(titleAnim, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true
        }),
        Animated.timing(descAnim, {
          toValue: 1,
          delay: 90,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true
        })
      ])
    ]).start();
  }, [cardAnim, currentSlide, descAnim, titleAnim]);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((slide) => slide + 1);
      return;
    }

    completeOnboarding();
  };

  const safeSlideIndex = Math.min(Math.max(currentSlide, 0), slides.length - 1);
  const slide = slides[safeSlideIndex] || fallbackSlide;
  const slideColors = Array.isArray(slide.colors) && slide.colors.length >= 2
    ? slide.colors
    : fallbackSlide.colors;
  const cardScale = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });
  const cardRotate = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["-180deg", "0deg"]
  });
  const titleTranslateY = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0]
  });
  const descTranslateY = descAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0]
  });

  return (
    <LinearGradient colors={["#EEF2FF", "#E0E7FF", "#F5F3FF"]} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.slideContent}>
            <Animated.View style={[styles.iconCardShadow, { opacity: cardAnim, transform: [{ scale: cardScale }] }]}>
              <LinearGradient colors={slideColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconCard}>
                <Ionicons name={slide.icon} size={64} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>

            <Animated.Text
              style={[
                styles.title,
                {
                  opacity: titleAnim,
                  transform: [{ translateY: titleTranslateY }]
                }
              ]}
            >
              {slide.title}
            </Animated.Text>

            <Animated.Text
              style={[
                styles.description,
                {
                  opacity: descAnim,
                  transform: [{ translateY: descTranslateY }]
                }
              ]}
            >
              {slide.description}
            </Animated.Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.dots}>
              {slides.map((_, index) => (
                <View
                  key={index}
                  style={[styles.dot, index === safeSlideIndex ? styles.dotActive : styles.dotInactive]}
                />
              ))}
            </View>

            <Pressable onPress={handleNext} style={({ pressed }) => [styles.buttonWrap, pressed && styles.buttonPressed]}>
              <LinearGradient
                colors={["#4F46E5", "#9333EA"]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>{safeSlideIndex < slides.length - 1 ? "Next" : "Get Started"}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 16,
    justifyContent: "center",
    paddingVertical: 17,
    width: "100%"
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }]
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700"
  },
  buttonWrap: {
    borderRadius: 16,
    elevation: 8,
    shadowColor: "#4F46E5",
    shadowOffset: { height: 9, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 14
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    padding: 26
  },
  description: {
    color: "#475569",
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 360,
    textAlign: "center"
  },
  dot: {
    borderRadius: 999,
    height: 8
  },
  dotActive: {
    backgroundColor: "#4F46E5",
    width: 32
  },
  dotInactive: {
    backgroundColor: "#D1D5DB",
    width: 8
  },
  dots: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginBottom: 24
  },
  footer: {
    width: "100%"
  },
  gradient: {
    flex: 1
  },
  iconCard: {
    alignItems: "center",
    borderRadius: 22,
    height: 132,
    justifyContent: "center",
    width: 132
  },
  iconCardShadow: {
    borderRadius: 22,
    elevation: 10,
    marginBottom: 24,
    shadowColor: "#312E81",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 16
  },
  safeArea: {
    flex: 1
  },
  slideContent: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  },
  title: {
    color: "#111827",
    fontSize: 32 / 1.1,
    fontWeight: "800",
    lineHeight: 34,
    marginBottom: 14,
    textAlign: "center"
  }
});
