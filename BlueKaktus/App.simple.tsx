// Ultra-simple test version
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

export default function App() {
  return (
    <View style={simpleStyles.container}>
      <Text style={simpleStyles.title}>Blue Kaktus Dashboard</Text>
      <Text style={simpleStyles.subtitle}>If you see this, React Native Web is working!</Text>
      <View style={simpleStyles.box}>
        <Text style={simpleStyles.boxText}>Test Box</Text>
      </View>
    </View>
  );
}

const simpleStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071028',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  subtitle: {
    color: '#e6eef8',
    fontSize: 18,
    marginBottom: 40,
  },
  box: {
    backgroundColor: '#4f46e5',
    padding: 30,
    borderRadius: 10,
  },
  boxText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
});
