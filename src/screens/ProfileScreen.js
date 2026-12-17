import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, Field, Screen, SectionTitle } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/taskUtils';

export default function ProfileScreen({ navigation }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [displayName, setDisplayName] = useState(user?.user_metadata?.full_name || '');
  const [stats, setStats] = useState({ tasks: 0, done: 0, streak: 0 });
  const [loading, setLoading] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    async function load() {
      try {
        const client = supabase;
        const [profileResult, taskResult, historyResult] = await Promise.all([
          client.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
          client.from('tasks').select('id, status').eq('user_id', user.id),
          client.from('task_history').select('created_at').eq('action_title', 'Status changed').like('action_detail', '%-> Done').order('created_at', { ascending: false }),
        ]);
        if (profileResult.error) throw profileResult.error;
        if (taskResult.error) throw taskResult.error;
        if (historyResult.error) throw historyResult.error;
        const done = (taskResult.data || []).filter((task) => task.status === 'Done').length;
        const dates = [...new Set((historyResult.data || []).map((entry) => entry.created_at.slice(0, 10)))];
        let streak = 0;
        const cursor = new Date();
        cursor.setHours(0, 0, 0, 0);
        if (!dates.includes(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1);
        while (dates.includes(cursor.toISOString().slice(0, 10))) {
          streak += 1;
          cursor.setDate(cursor.getDate() - 1);
        }
        if (active) {
          const profileName = profileResult.data?.full_name || user?.user_metadata?.full_name || '';
          setDisplayName(profileName);
          setStats({ tasks: (taskResult.data || []).length, done, streak });
        }
      } catch (error) {
        if (active) Alert.alert('Unable to load profile', error.message || 'Please try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [user]));

  async function saveProfile() {
    if (!displayName.trim()) return Alert.alert('Name required', 'Enter a display name.');
    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: displayName.trim(),
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      Alert.alert('Profile saved', 'Your display name has been updated.');
    } catch (error) {
      Alert.alert('Unable to save profile', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen contentStyle={{ paddingTop: 7, gap: 12 }}>
      <View style={{ backgroundColor: '#172342', borderRadius: 17, padding: 13, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
          <View style={{ width: 39, height: 39, borderRadius: 20, backgroundColor: '#DDE4FF', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>{getInitials(displayName)}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text numberOfLines={1} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>{displayName || 'TaskFlow User'}</Text>
            <Text numberOfLines={1} style={{ color: '#CBD5E1', fontSize: 8 }}>{user?.email}</Text>
          </View>
          <Pressable onPress={() => navigation.getParent()?.navigate('Settings')} style={{ width: 27, height: 27, borderRadius: 14, backgroundColor: '#293856', alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="settings" color="#CBD5E1" size={13} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#283653', borderRadius: 11, paddingVertical: 8 }}>
          <Stat value={stats.tasks} label="Tasks" />
          <Stat value={stats.done} label="Done" />
          <Stat value={stats.streak} label="Streak" />
        </View>
      </View>
      <Card style={{ gap: 10, padding: 11, borderRadius: 13 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <SectionTitle title="Account Details" />
          <Text style={{ color: colors.primary, fontSize: 8, fontWeight: '700' }}>Edit profile</Text>
        </View>
        <Field floatingLabel label="Display Name" value={displayName} onChangeText={setDisplayName} placeholder="Your name" autoCapitalize="words" />
        <Button title="Save Profile" onPress={saveProfile} loading={loading} />
      </Card>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <MenuRow title="Manage Categories" icon="grid" onPress={() => navigation.getParent()?.navigate('Categories')} colors={colors} />
        <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 52 }} />
        <MenuRow title="Settings" icon="settings" onPress={() => navigation.getParent()?.navigate('Settings')} colors={colors} />
      </Card>
    </Screen>
  );
}

function Stat({ value, label }) {
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>{value}</Text>
      <Text style={{ color: '#CBD5E1', fontSize: 8 }}>{label}</Text>
    </View>
  );
}

function MenuRow({ title, icon, onPress, colors }) {
  return (
    <Pressable onPress={onPress} style={{ minHeight: 43, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, gap: 9 }}>
      <View style={{ width: 25, height: 25, borderRadius: 8, backgroundColor: `${colors.primary}18`, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={icon} size={12} color={colors.primary} />
      </View>
      <Text style={{ flex: 1, color: colors.text, fontSize: 9, fontWeight: '700' }}>{title}</Text>
      <Feather name="chevron-right" size={14} color={colors.muted} />
    </Pressable>
  );
}
