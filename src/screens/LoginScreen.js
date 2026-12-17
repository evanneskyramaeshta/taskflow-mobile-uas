import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AuthMark, Button, Field, Screen } from '../components/ui';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../config/supabase';

export default function LoginScreen({ navigation }) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  async function login() {
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email address and password.');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    } catch (error) {
      Alert.alert('Unable to log in', error.message || 'Please try again.');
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
        <AuthMark />
        <Text style={{ color: '#172342', fontSize: 18, fontWeight: '800', marginTop: 1 }}>Welcome Back</Text>
        <Text style={{ color: colors.muted, fontSize: 10, marginTop: 1 }}>Sign in to pick up right where you left off.</Text>
      </View>
      <View style={{ gap: 9, marginTop: 5 }}>
        <Field floatingLabel label="Email Address" value={email} onChangeText={setEmail} placeholder="maya.lin@taskflow.app" keyboardType="email-address" autoCapitalize="none" />
        <Field floatingLabel label="Password" value={password} onChangeText={setPassword} placeholder="Enter password" secureTextEntry={!visible} onToggleSecure={() => setVisible(!visible)} autoCapitalize="none" />
        <Pressable onPress={() => navigation.navigate('ForgotPassword')} style={{ alignSelf: 'flex-end' }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 9 }}>Forgot password?</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1, minHeight: 50 }} />
      <View style={{ gap: 7 }}>
        <Button title="Log In" onPress={login} loading={loading} />
        <Pressable onPress={() => navigation.navigate('Register')} style={{ alignItems: 'center', padding: 3 }}>
          <Text style={{ color: colors.muted, fontSize: 9 }}>New to TaskFlow? <Text style={{ color: colors.primary, fontWeight: '800' }}>Register</Text></Text>
        </Pressable>
      </View>
    </Screen>
  );
}
