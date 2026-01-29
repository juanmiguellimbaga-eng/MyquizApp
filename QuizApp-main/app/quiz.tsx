import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { questions } from '../questions';

interface Question {
  id: number;
  type: string;
  question: string;
  choices: Record<string, string>;
  answer: string | string[];
}

export default function QuizScreen() {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string | string[] }>({});
  const [score, setScore] = useState(0);

  const currentQuestion: Question = questions[currentQuestionIndex];

  const handleAnswerSelect = (choice: string) => {
    if (currentQuestion.type === 'checkbox') {
      const currentAnswers = selectedAnswers[currentQuestion.id] as string[] || [];
      const isSelected = currentAnswers.includes(choice);
      const newAnswers = isSelected
        ? currentAnswers.filter(a => a !== choice)
        : [...currentAnswers, choice];
      setSelectedAnswers({
        ...selectedAnswers,
        [currentQuestion.id]: newAnswers,
      });
    } else {
      setSelectedAnswers({
        ...selectedAnswers,
        [currentQuestion.id]: choice,
      });
    }
  };

  const calculateScore = () => {
    let totalScore = 0;
    questions.forEach((question) => {
      const userAnswer = selectedAnswers[question.id];
      if (userAnswer) {
        if (Array.isArray(question.answer)) {
          // For checkbox questions
          if (Array.isArray(userAnswer) &&
              userAnswer.length === question.answer.length &&
              userAnswer.every(ans => question.answer.includes(ans))) {
            totalScore += 1;
          }
        } else {
          // For single choice questions
          if (userAnswer === question.answer) {
            totalScore += 1;
          }
        }
      }
    });
    return totalScore;
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz completed
      const finalScore = calculateScore();
      setScore(finalScore);
      saveHighestScore(finalScore);
      router.push({
        pathname: '/results',
        params: { score: finalScore.toString() }
      });
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const saveHighestScore = async (currentScore: number) => {
    try {
      const highestScore = await AsyncStorage.getItem('highestScore');
      const highest = highestScore ? parseInt(highestScore) : 0;
      if (currentScore > highest) {
        await AsyncStorage.setItem('highestScore', currentScore.toString());
      }
    } catch (error) {
      console.error('Error saving highest score:', error);
    }
  };

  const renderChoices = () => {
    const choices = Object.entries(currentQuestion.choices);
    return choices.map(([key, value]) => {
      const isSelected = currentQuestion.type === 'checkbox'
        ? (selectedAnswers[currentQuestion.id] as string[] || []).includes(key)
        : selectedAnswers[currentQuestion.id] === key;

      return (
        <TouchableOpacity
          key={key}
          style={[styles.choiceButton, isSelected && styles.selectedChoice]}
          onPress={() => handleAnswerSelect(key)}
        >
          <Text style={[styles.choiceText, isSelected && styles.selectedChoiceText]}>
            {key}: {value}
          </Text>
        </TouchableOpacity>
      );
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.questionCounter}>
        Question {currentQuestionIndex + 1} of {questions.length}
      </Text>
      <Text style={styles.question}>{currentQuestion.question}</Text>
      <View style={styles.choicesContainer}>
        {renderChoices()}
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.navButton, currentQuestionIndex === 0 && styles.disabledButton]}
          onPress={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          <Text style={[styles.navButtonText, currentQuestionIndex === 0 && styles.disabledButtonText]}>
            Previous
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={handleNext}>
          <Text style={styles.navButtonText}>
            {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'}
          </Text>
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
  },
  questionCounter: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  question: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  choicesContainer: {
    flex: 1,
    marginBottom: 20,
  },
  choiceButton: {
    backgroundColor: 'white',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedChoice: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  choiceText: {
    fontSize: 16,
    color: '#333',
  },
  selectedChoiceText: {
    color: 'white',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  navButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  navButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  disabledButtonText: {
    color: '#999',
  },
});
