// Simple test to verify the app renders
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

export default function TestApp() {
  return (
    <View style={testStyles.container}>
      <Text style={testStyles.text}>Blue Kaktus - Test</Text>
      <Text style={testStyles.subtext}>If you see this, React Native Web is working!</Text>
    </View>
  );
}

const testStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071028',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtext: {
    color: '#e6eef8',
    fontSize: 16,
  },
});
