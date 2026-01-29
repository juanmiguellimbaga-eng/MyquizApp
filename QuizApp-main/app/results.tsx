import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ResultsScreen() {
  const router = useRouter();
  const { score } = useLocalSearchParams();
  const [highestScore, setHighestScore] = useState(0);

  const currentScore = parseInt(score as string) || 0;

  useEffect(() => {
    const loadHighestScore = async () => {
      try {
        const storedHighestScore = await AsyncStorage.getItem('highestScore');
        if (storedHighestScore) {
          setHighestScore(parseInt(storedHighestScore));
        }
      } catch (error) {
        console.error('Error loading highest score:', error);
      }
    };

    loadHighestScore();
  }, []);

  const handleRestartQuiz = () => {
    router.push('/quiz');
  };

  const handleGoHome = () => {
    router.push('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quiz Completed!</Text>

      <View style={styles.scoreContainer}>
        <Text style={styles.scoreLabel}>Your Score:</Text>
        <Text style={styles.scoreValue}>{currentScore}</Text>
      </View>

      <View style={styles.highestScoreContainer}>
        <Text style={styles.highestScoreLabel}>Highest Score:</Text>
        <Text style={styles.highestScoreValue}>{highestScore}</Text>
      </View>

      {currentScore === highestScore && currentScore > 0 && (
        <Text style={styles.congratulations}>🎉 New High Score! 🎉</Text>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleRestartQuiz}>
          <Text style={styles.buttonText}>Take Quiz Again</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.homeButton]} onPress={handleGoHome}>
          <Text style={styles.buttonText}>Go Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 40,
    textAlign: 'center',
  },
  scoreContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  scoreLabel: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  highestScoreContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  highestScoreLabel: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  highestScoreValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#28a745',
  },
  congratulations: {
    fontSize: 20,
    color: '#ff6b35',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
  },
  homeButton: {
    backgroundColor: '#28a745',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
