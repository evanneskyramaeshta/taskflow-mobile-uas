import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Field, Screen, SectionTitle } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const modes = ['Light', 'Dark', 'System'];

export default function SettingsScreen({ navigation }) {
  const { user } = useAuth();
  const { colors, themeMode, setThemeMode } = useTheme();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  async function updatePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) return Alert.alert('Missing details', 'Complete all password fields.');
    if (newPassword.length < 6) return Alert.alert('Password too short', 'Use at least 6 characters.');
    if (newPassword !== confirmPassword) return Alert.alert('Passwords do not match', 'Check your new password and confirmation.');
    setLoading(true);
    try {
      const client = supabase;
      const { error: verifyError } = await client.auth.signInWithPassword({ email: user.email, password: currentPassword });
      if (verifyError) throw new Error('Current password is incorrect.');
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Password updated', 'Your password has been changed.');
    } catch (error) {
      Alert.alert('Unable to update password', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    Alert.alert('Log out?', 'You can log back in anytime.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
          } catch (error) {
            Alert.alert('Unable to log out', error.message || 'Please try again.');
          }
        },
      },
    ]);
  }

  return (
    <Screen contentStyle={{ paddingTop: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => navigation.goBack()} style={{ width: 29, height: 29, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="arrow-left" size={14} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>Settings</Text>
        <View style={{ width: 29 }} />
      </View>
      <Card style={{ gap: 10, padding: 11, borderRadius: 14 }}>
        <SectionTitle title="Appearance" />
        <View style={{ flexDirection: 'row', gap: 5, backgroundColor: colors.subtle, padding: 4, borderRadius: 11 }}>
          {modes.map((mode) => (
            <Pressable key={mode} onPress={() => setThemeMode(mode)} style={{ flex: 1, minHeight: 32, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: themeMode === mode ? colors.surface : 'transparent', borderWidth: themeMode === mode ? 1 : 0, borderColor: colors.border }}>
              <Feather name={mode === 'Light' ? 'sun' : mode === 'Dark' ? 'moon' : 'monitor'} size={11} color={themeMode === mode ? colors.text : colors.muted} />
              <Text style={{ color: themeMode === mode ? colors.text : colors.muted, fontWeight: '700', fontSize: 8 }}>{mode}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card style={{ gap: 10, padding: 11, borderRadius: 14 }}>
        <View style={{ gap: 5 }}>
          <SectionTitle title="Change Password" />
        </View>
        <Field value={currentPassword} onChangeText={setCurrentPassword} placeholder="Current Password" secureTextEntry={!visible} onToggleSecure={() => setVisible(!visible)} autoCapitalize="none" />
        <Field value={newPassword} onChangeText={setNewPassword} placeholder="New Password" secureTextEntry={!visible} autoCapitalize="none" />
        <Field value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Confirm New Password" secureTextEntry={!visible} autoCapitalize="none" />
        <Button title="Update Password" onPress={updatePassword} loading={loading} />
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 9, padding: 10, borderRadius: 13 }}>
        <View style={{ width: 29, height: 29, borderRadius: 9, backgroundColor: `${colors.primary}14`, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="info" size={13} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: colors.text, fontSize: 9, fontWeight: '700' }}>TaskFlow Mobile</Text>
          <Text style={{ color: colors.muted, fontSize: 8 }}>Version 1.0.0 · Build 2025.1</Text>
        </View>
        <View style={{ borderRadius: 15, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: `${colors.success}18` }}>
          <Text style={{ color: colors.success, fontSize: 8, fontWeight: '800' }}>Up to date</Text>
        </View>
      </Card>
      <Button title="Log Out" icon="log-out" variant="danger" onPress={logout} />
    </Screen>
  );
}
