import { useEffect, useRef } from "react";
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const SPLASH_DURATION_MS = 2800;

export default function SplashScreen() {
  const intro = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const sparkle = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(intro, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(progress, {
        toValue: 1,
        duration: SPLASH_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false
      })
    ]).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 1900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    );

    const sparkleLoop = Animated.loop(
      Animated.timing(sparkle, {
        toValue: 1,
        duration: 2300,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true
      })
    );

    floatLoop.start();
    sparkleLoop.start();

    return () => {
      floatLoop.stop();
      sparkleLoop.stop();
    };
  }, [float, intro, progress, sparkle]);

  const introScale = intro.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1]
  });
  const introOpacity = intro.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });
  const cardTranslateY = intro.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0]
  });
  const mascotTranslateY = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10]
  });
  const mascotScale = float.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03]
  });
  const sparkleOpacity = sparkle.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.95]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["10%", "100%"]
  });

  return (
    <LinearGradient colors={["#DDEBFF", "#C9DEFF", "#B8D4FF"]} style={styles.container}>
      <View style={styles.cloudOne} />
      <View style={styles.cloudTwo} />
      <View style={styles.cloudThree} />

      <Animated.View
        style={[
          styles.mainCard,
          {
            opacity: introOpacity,
            transform: [{ translateY: cardTranslateY }, { scale: introScale }]
          }
        ]}
      >
        <Animated.View
          style={[
            styles.sparkle,
            styles.sparkleLeft,
            { opacity: sparkleOpacity }
          ]}
        >
          <Ionicons name="star" size={14} color="#FFFFFF" />
        </Animated.View>
        <Animated.View
          style={[
            styles.sparkle,
            styles.sparkleRight,
            { opacity: sparkleOpacity }
          ]}
        >
          <Ionicons name="star" size={16} color="#FFFFFF" />
        </Animated.View>

        <View style={styles.ringLarge} />
        <View style={styles.ringSmall} />

        <Animated.View
          style={[
            styles.mascotWrap,
            {
              transform: [{ translateY: mascotTranslateY }, { scale: mascotScale }]
            }
          ]}
        >
          <LinearGradient colors={["#89D7FF", "#63B9FF"]} style={styles.mascotHead}>
            <Ionicons name="happy" size={88} color="#FFFFFF" />
          </LinearGradient>
        </Animated.View>

        <LinearGradient colors={["#4A74EA", "#3A61DB"]} style={styles.copyPanel}>
          <Text style={styles.title}>Kids, Dive into{"\n"}VoxaBuddy Magic!</Text>
          <Text style={styles.subtitle}>Safe and imaginative stories made for little explorers.</Text>
          <View style={styles.loadingWrap}>
            <Animated.View style={[styles.loadingFill, { width: progressWidth }]} />
          </View>
        </LinearGradient>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  cloudOne: {
    backgroundColor: "rgba(255, 255, 255, 0.58)",
    borderRadius: 80,
    height: 160,
    left: -40,
    position: "absolute",
    top: 50,
    width: 180
  },
  cloudThree: {
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    borderRadius: 70,
    height: 120,
    left: "25%",
    position: "absolute",
    top: "10%",
    width: 140
  },
  cloudTwo: {
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    borderRadius: 100,
    height: 190,
    position: "absolute",
    right: -70,
    top: 120,
    width: 220
  },
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    overflow: "hidden",
    paddingHorizontal: 26
  },
  loadingFill: {
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    height: "100%"
  },
  loadingWrap: {
    backgroundColor: "rgba(255, 255, 255, 0.32)",
    borderRadius: 999,
    height: 5,
    marginTop: 14,
    overflow: "hidden",
    width: "84%"
  },
  mainCard: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 560,
    paddingBottom: 16,
    width: Math.min(width - 36, 360)
  },
  mascotHead: {
    alignItems: "center",
    borderColor: "rgba(255, 255, 255, 0.72)",
    borderRadius: 88,
    borderWidth: 4,
    height: 176,
    justifyContent: "center",
    width: 176
  },
  mascotWrap: {
    marginTop: 42
  },
  copyPanel: {
    alignItems: "center",
    borderColor: "rgba(255, 255, 255, 0.26)",
    borderRadius: 24,
    borderWidth: 1,
    elevation: 8,
    marginTop: 30,
    minHeight: 172,
    paddingHorizontal: 18,
    paddingTop: 18,
    shadowColor: "#233B9A",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    width: "96%"
  },
  ringLarge: {
    borderColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 162,
    borderWidth: 1,
    height: 324,
    position: "absolute",
    top: 30,
    width: 324
  },
  ringSmall: {
    borderColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 126,
    borderWidth: 1,
    height: 252,
    position: "absolute",
    top: 66,
    width: 252
  },
  sparkle: {
    alignItems: "center",
    backgroundColor: "rgba(136, 210, 255, 0.8)",
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    position: "absolute",
    width: 32
  },
  sparkleLeft: {
    left: 40,
    top: 108
  },
  sparkleRight: {
    right: 48,
    top: 148
  },
  subtitle: {
    color: "rgba(225, 238, 255, 0.95)",
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
    marginTop: 8,
    textAlign: "center"
  },
  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 38,
    textAlign: "center"
  }
});
