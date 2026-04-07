import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

const COLORS = {
  primary: '#3B82F6',
  background: '#F5F7FA',
  white: '#FFF',
  textDark: '#1F2937',
};

const SplashScreen = () => {
  return (
    <View style={styles.container} testID="splash-screen">
      <Text style={styles.logo}>📱</Text>
      <Text style={styles.title}>Listo</Text>
      <Text style={styles.subtitle}>Loading...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  logo: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textDark,
    opacity: 0.6,
  },
});

export default SplashScreen;
