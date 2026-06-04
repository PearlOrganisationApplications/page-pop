import { View, Text, StyleSheet, Dimensions, Image } from 'react-native';
import React, { useEffect, useState } from 'react';
import { MotiView, MotiText } from 'moti';
import { Easing } from 'react-native-reanimated';
import { useAppTheme } from '../../Constants/Colors/useAppTheme';
import { useNavigation } from '@react-navigation/native';
import { __getToken } from '../../utility/getToken';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const colors = useAppTheme();
    const navigation = useNavigation<any>();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 200);
    return () => clearTimeout(timer);
  }, []);

    useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await __getToken()
        // console.log('User Token:', token);

        setTimeout(() => {
          if (token) {
            navigation.reset({
              index: 0,
              routes: [{ name: 'BottomTab' }],
            });
          } else {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Onboarding' }], 
            });
          }
        }, 4000);
      } catch (error) {
        console.error('Error checking user token:', error);
        navigation.reset({
          index: 0,
          routes: [{ name: 'Onboarding' }],
        });
      }
    };

    checkAuth();
  }, [navigation]);


  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MotiView
        from={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.15 }}
        transition={{
          type: 'timing',
          duration: 1200,
          easing: Easing.out(Easing.ease),
        }}
        style={[styles.bgCircle, styles.circle1, { backgroundColor: colors.primary }]}
      />
      
      <MotiView
        from={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.1 }}
        transition={{
          type: 'timing',
          duration: 1400,
          delay: 200,
          easing: Easing.out(Easing.ease),
        }}
        style={[styles.bgCircle, styles.circle2, { backgroundColor: colors.secondary }]}
      />

    <MotiView
        from={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        //@ts-ignore
        transition={{
          type: 'spring',
          duration: 1200,
          delay: 300,
          damping: 12,
        }}
        style={styles.bookContainer}
      >
        {/* <MotiView
          from={{ rotateY: '-90deg', opacity: 0, translateX: -30 }}
          // --- START BOOK ANIMATION TWEAKS ---
          animate={{ rotateY: '-35deg', opacity: 1, translateX: -10 }} // Adjusted rotateY and translateX for more open feel
          //@ts-ignore
          transition={{
            type: 'spring',
            duration: 1200, // Slightly longer duration
            delay: 600,
            damping: 10,  // Less damping for a bit more bounce
            stiffness: 100, // Added stiffness for more spring-like feel
          }}
          // --- END BOOK ANIMATION TWEAKS ---
          style={[styles.bookPage, styles.leftPage, { backgroundColor: colors.primary }]}
        >
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 0.4, translateY: 0 }}
            transition={{
              type: 'timing',
              duration: 600,
              delay: 1100,
            }}
            style={styles.pageLines}
          >
            {[...Array(6)].map((_, i) => (
              <View
                key={i}
                style={[styles.pageLine, { backgroundColor: 'rgba(255,255,255,0.4)' }]}
              />
            ))}
          </MotiView>
        </MotiView>

        <MotiView
          from={{ rotateY: '90deg', opacity: 0, translateX: 30 }}
          // --- START BOOK ANIMATION TWEAKS ---
          animate={{ rotateY: '35deg', opacity: 1, translateX: 10 }} // Adjusted rotateY and translateX
          //@ts-ignore
          transition={{
            type: 'spring',
            duration: 1200, // Slightly longer duration
            delay: 600,
            damping: 10,   // Less damping for a bit more bounce
            stiffness: 100, // Added stiffness for more spring-like feel
          }}
          // --- END BOOK ANIMATION TWEAKS ---
          style={[styles.bookPage, styles.rightPage, { backgroundColor: colors.secondary }]}
        >
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 0.4, translateY: 0 }}
            transition={{
              type: 'timing',
              duration: 600,
              delay: 1100,
            }}
            style={styles.pageLines}
          >
            {[...Array(6)].map((_, i) => (
              <View
                key={i}
                style={[styles.pageLine, { backgroundColor: 'rgba(255,255,255,0.4)' }]}
              />
            ))}
          </MotiView>
        </MotiView>

        <MotiView
          from={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          //@ts-ignore
          transition={{
            type: 'spring',
            duration: 1000, // Slightly longer duration for spine to catch up
            delay: 500,
            damping: 10, // Adjusted damping
            stiffness: 120, // Adjusted stiffness
          }}
          style={[styles.bookSpine, { backgroundColor: colors.primary }]}
        /> */}

        <Image
          source={require('../../assets/icons/PagePOP.png')}
          style={styles.bookImage}
          resizeMode="contain"
        />
      </MotiView>

      {/* App Name */}
      <MotiText
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: 'timing',
          duration: 800,
          delay: 1000,
          easing: Easing.out(Easing.ease),
        }}
        style={[styles.appName, { color: colors.primary }]}
      >
        THE PAGE POP
      </MotiText>

      {/* Tagline */}
      <MotiText
        from={{ opacity: 0, translateY: 10 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: 'timing',
          duration: 600,
          delay: 1200,
        }}
        style={[styles.tagline, { color: colors.text }]}
      >
        Your Digital Library
      </MotiText>

      {/* Loading Indicator */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          type: 'timing',
          duration: 400,
          delay: 1400,
        }}
        style={styles.loadingContainer}
      >
        <MotiView
          from={{ width: 0 }}
          animate={{ width: 200 }}
          transition={{
            type: 'timing',
            duration: 2000,
            delay: 1600,
            easing: Easing.inOut(Easing.ease),
          }}
          style={[styles.loadingBar, { backgroundColor: colors.lightPrimary }]}
        >
          <MotiView
            from={{ width: 0 }}
            animate={{ width: 200 }}
            transition={{
              type: 'timing',
              duration: 2000,
              delay: 1600,
              easing: Easing.inOut(Easing.cubic),
            }}
            style={[styles.loadingProgress, { backgroundColor: colors.primary }]}
          />
        </MotiView>
      </MotiView>

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <MotiView
          key={i}
          from={{ opacity: 0, translateY: 0 }}
          animate={{ 
            opacity: [0, 0.6, 0],
            translateY: -150,
          }}
          transition={{
            type: 'timing',
            duration: 3000,
            delay: 1500 + i * 300,
            loop: true,
            easing: Easing.inOut(Easing.ease),
          }}
          style={[
            styles.particle,
            {
              left: 50 + i * 50,
              backgroundColor: i % 2 === 0 ? colors.primary : colors.secondary,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bgCircle: {
    position: 'absolute',
    borderRadius: 9999,
  },
  circle1: {
    width: width * 1.5,
    height: width * 1.5,
    top: -width * 0.5,
    right: -width * 0.3,
  },
  circle2: {
    width: width * 1.2,
    height: width * 1.2,
    bottom: -width * 0.4,
    left: -width * 0.2,
  },
  bookContainer: {
    width: 180,
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  bookImage: {
    width: '100%',
    height: '100%',
  },
  bookPage: {
    position: 'absolute',
    width: 100,
    height: 240,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  leftPage: {
    left: -5,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  rightPage: {
    right: -5,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  bookSpine: {
    width: 16,
    height: 240,
    borderRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 15,
  },
  pageLines: {
    flex: 1,
    justifyContent: 'space-evenly',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  pageLine: {
    height: 2,
    borderRadius: 1,
    marginVertical: 10,
  },

  appName: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 16,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '400',
    opacity: 0.7,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 80,
    alignItems: 'center',
  },
  loadingBar: {
    width: 200,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingProgress: {
    height: 4,
    borderRadius: 2,
  },
  particle: {
    position: 'absolute',
    bottom: 100,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
