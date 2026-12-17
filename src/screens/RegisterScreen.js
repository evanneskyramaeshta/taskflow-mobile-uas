import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AuthMark, Button, Field, Screen } from '../components/ui';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { colors } = useTheme();
  const { signUpForLogin } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  async function register() {
    if (!name.trim() || !email.trim() || !password || !confirm) return Alert.alert('Missing details', 'Complete all fields to create your account.');
    if (password.length < 6) return Alert.alert('Password too short', 'Use at least 6 characters.');
    if (password !== confirm) return Alert.alert('Passwords do not match', 'Check your password and confirmation.');
    setLoading(true);
    try {
      const { data, error } = await signUpForLogin({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim() } },
      });
      if (error) throw error;
      navigation.replace('Login');
      Alert.alert(
        data.session ? 'Account created' : 'Verify your email',
        data.session
          ? 'Your account is ready. Sign in to continue.'
          : 'Check your email and follow the confirmation link, then sign in.',
      );
    } catch (error) {
      Alert.alert('Unable to create account', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen auth contentStyle={{ flexGrow: 1, paddingTop: 7, paddingBottom: 10, justifyContent: 'space-between', gap: 9 }}>
      <Pressable onPress={() => navigation.goBack()} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name="arrow-left" size={19} color={colors.text} />
      </Pressable>
      <View style={{ alignItems: 'center', gap: 3 }}>
        <Text style={{ color: colors.primary, fontSize: 9, fontWeight: '700' }}>TASKFLOW</Text>
        <AuthMark />
        <Text style={{ color: '#172342', fontSize: 18, fontWeight: '800', marginTop: 1 }}>Create Account</Text>
        <Text style={{ color: colors.muted, fontSize: 10 }}>Start organizing your tasks and deadlines today.</Text>
      </View>
      <View style={{ gap: 8 }}>
        <Field floatingLabel label="Full Name" value={name} onChangeText={setName} placeholder="Full name" autoCapitalize="words" />
        <Field floatingLabel label="Email Address" value={email} onChangeText={setEmail} placeholder="maya.lin@taskflow.app" keyboardType="email-address" autoCapitalize="none" />
        <Field floatingLabel label="Password" value={password} onChangeText={setPassword} placeholder="Create password" secureTextEntry={!visible} onToggleSecure={() => setVisible(!visible)} autoCapitalize="none" />
        <Field floatingLabel label="Confirm Password" value={confirm} onChangeText={setConfirm} placeholder="Repeat password" secureTextEntry={!visible} onToggleSecure={() => setVisible(!visible)} autoCapitalize="none" />
      </View>
      <View style={{ flex: 1, minHeight: 16 }} />
      <View style={{ gap: 7 }}>
        <Button title="Create Account" onPress={register} loading={loading} />
        <Pressable onPress={() => navigation.navigate('Login')} style={{ alignItems: 'center', padding: 3 }}>
          <Text style={{ color: colors.muted, fontSize: 9 }}>Remember your password? <Text style={{ color: colors.primary, fontWeight: '800' }}>Back to Log In</Text></Text>
        </Pressable>
      </View>
    </Screen>
  );
}
