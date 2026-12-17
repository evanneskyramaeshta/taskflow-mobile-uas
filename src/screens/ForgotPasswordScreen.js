import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AuthMark, Button, Field, Screen } from '../components/ui';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../config/supabase';

export default function ForgotPasswordScreen({ navigation }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendLink() {
    if (!email.trim()) return Alert.alert('Email required', 'Enter the email address linked to your account.');
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) throw error;
      Alert.alert('Check your inbox', 'If an account exists for this email, you will receive a password reset link.');
    } catch (error) {
      Alert.alert('Unable to send link', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen auth contentStyle={{ flexGrow: 1, paddingTop: 7, paddingBottom: 10, justifyContent: 'space-between', gap: 8 }}>
      <Pressable onPress={() => navigation.goBack()} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name="arrow-left" size={19} color={colors.text} />
      </Pressable>
      <View style={{ alignItems: 'center', gap: 3 }}>
        <Text style={{ color: colors.primary, fontSize: 9, fontWeight: '700' }}>TASKFLOW</Text>
        <AuthMark icon="lock" />
        <Text style={{ color: '#172342', fontSize: 18, fontWeight: '800', marginTop: 1 }}>Reset Password</Text>
        <Text style={{ color: colors.muted, fontSize: 10, lineHeight: 15, textAlign: 'center' }}>
          Enter your email and we&apos;ll send a recovery link.
        </Text>
      </View>
      <Field floatingLabel label="Email Address" value={email} onChangeText={setEmail} placeholder="maya.lin@taskflow.app" keyboardType="email-address" autoCapitalize="none" />
      <View style={{ flex: 1, minHeight: 120 }} />
      <View style={{ gap: 7 }}>
        <Button title="Send reset link" onPress={sendLink} loading={loading} />
        <Pressable onPress={() => navigation.navigate('Login')} style={{ alignItems: 'center', padding: 3 }}>
          <Text style={{ color: colors.muted, fontSize: 9 }}>Remember your password? <Text style={{ color: colors.primary, fontWeight: '800' }}>Back to Log In</Text></Text>
        </Pressable>
      </View>
    </Screen>
  );
}
