import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { MotiView, MotiText } from 'moti';
import { Easing } from 'react-native-reanimated';
import ForgotPassword from '../../Components/Auth/ForgotPassword';
import ResetPassword from '../../Components/Auth/ResetPassword';

export default function ForgotAndResetPassword() {
  const [currentScreen, setCurrentScreen] = useState('email'); 
  const [userEmail, setUserEmail] = useState('');

  const handleEmailSubmit = (email: any) => {
    setUserEmail(email);
    setCurrentScreen('reset');
  };

  const handlePasswordReset = (data: any) => {
    console.log('Password reset successful:', data);
    // Navigate to success screen or login
    alert('Password reset successful!');
  };

  return (
    <>
      {currentScreen === 'email' ? (
        <ForgotPassword onSubmit={handleEmailSubmit} />
      ) : (
        <ResetPassword email={userEmail} onSubmit={handlePasswordReset} />
      )}
    </>
  );
}
