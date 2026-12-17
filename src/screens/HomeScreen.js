import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Card, Screen, SectionTitle, TaskCard } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials, localDateString, timeSortValue } from '../utils/taskUtils';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState(user?.user_metadata?.full_name || 'there');

  useFocusEffect(useCallback(() => {
    let active = true;
    async function load() {
      try {
        const client = supabase;
        const [taskResult, categoryResult, profileResult] = await Promise.all([
          client.from('tasks').select('*').eq('user_id', user.id).order('due_date', { ascending: true }),
          client.from('categories').select('*').eq('user_id', user.id),
          client.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
        ]);
        if (taskResult.error) throw taskResult.error;
        if (categoryResult.error) throw categoryResult.error;
        if (profileResult.error) throw profileResult.error;
        if (active) {
          setTasks(taskResult.data || []);
          setCategories(categoryResult.data || []);
          setName(profileResult.data?.full_name || user?.user_metadata?.full_name || 'there');
        }
      } catch (error) {
        if (active) Alert.alert('Unable to load dashboard', error.message || 'Please try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [user]));

  const today = localDateString();
  const todayTasks = tasks.filter((task) => task.due_date === today);
  const done = todayTasks.filter((task) => task.status === 'Done').length;
  const progress = todayTasks.length ? Math.round((done / todayTasks.length) * 100) : 0;
  const stats = [
    { label: 'Total Tasks', value: tasks.length, icon: 'layers', color: colors.primary },
    { label: 'In Progress', value: tasks.filter((task) => task.status === 'In Progress').length, icon: 'clock', color: '#E09A26' },
    { label: 'Completed', value: tasks.filter((task) => task.status === 'Done').length, icon: 'check-circle', color: colors.success },
    { label: 'Near Deadline', value: tasks.filter((task) => task.status !== 'Done' && task.due_date && task.due_date <= today).length, icon: 'alert-circle', color: colors.danger },
  ];
  const quickActions = [
    { label: 'Add Task', icon: 'plus-circle', color: colors.primary, action: () => navigation.getParent()?.navigate('TaskForm') },
    { label: 'Calendar', icon: 'calendar', color: '#18A99A', action: () => navigation.navigate('Calendar') },
    { label: 'Categories', icon: 'folder', color: '#EF8D20', action: () => navigation.getParent()?.navigate('Categories') },
    { label: 'All Tasks', icon: 'list', color: '#E45D91', action: () => navigation.navigate('Tasks') },
  ];
  const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category]));
  todayTasks.sort((a, b) => timeSortValue(a.due_time) - timeSortValue(b.due_time));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={{ color: colors.muted, fontSize: 10 }}>{greeting},</Text>
          <Text numberOfLines={1} style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{name}</Text>
          <Text style={{ color: colors.muted, fontSize: 9 }}>Here&apos;s what&apos;s happening today.</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
          <Pressable onPress={() => Alert.alert('Notifications', 'You are all caught up.')} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="bell" size={15} color={colors.text} />
            <View style={{ position: 'absolute', width: 6, height: 6, borderRadius: 3, right: 6, top: 5, backgroundColor: colors.danger }} />
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Profile')} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: `${colors.primary}22`, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 10 }}>{getInitials(name)}</Text>
          </Pressable>
        </View>
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14 }}>
        <View style={{ width: 57, height: 57, borderRadius: 29, borderWidth: 5, borderColor: `${colors.primary}22`, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{
            position: 'absolute',
            width: 47,
            height: 47,
            borderRadius: 24,
            borderWidth: 5,
            borderColor: `${colors.primary}22`,
            borderTopColor: progress > 0 ? colors.primary : `${colors.primary}22`,
            borderRightColor: progress >= 25 ? colors.primary : `${colors.primary}22`,
            borderBottomColor: progress >= 50 ? colors.primary : `${colors.primary}22`,
            borderLeftColor: progress >= 75 ? colors.primary : `${colors.primary}22`,
          }} />
          <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>{progress}%</Text>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 9 }}>Daily Progress</Text>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 11 }}>{done} of {todayTasks.length} tasks done</Text>
          <Text style={{ color: colors.muted, fontSize: 9 }}>{progress === 100 ? 'Amazing work today!' : 'Keep going! You are making steady progress.'}</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {stats.map((item) => (
          <Card key={item.label} style={{ width: '48%', minHeight: 70, padding: 10, gap: 7, borderRadius: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ width: 24, height: 24, borderRadius: 8, backgroundColor: `${item.color}18`, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={item.icon} size={12} color={item.color} />
              </View>
              <Text style={{ flex: 1, marginLeft: 7, color: colors.muted, fontSize: 9, fontWeight: '600' }}>{item.label}</Text>
            </View>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{item.value}</Text>
          </Card>
        ))}
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle title="Quick Actions" />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {quickActions.map((item) => (
            <Pressable key={item.label} onPress={item.action} style={{ alignItems: 'center', gap: 7, width: '24%' }}>
              <View style={{ width: 44, height: 44, borderRadius: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={item.icon} size={17} color={item.color} />
              </View>
              <Text style={{ color: colors.muted, fontSize: 8, fontWeight: '700' }}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle title="Today's Tasks" action="See all" onAction={() => navigation.navigate('Tasks')} />
        {todayTasks.length ? todayTasks.slice(0, 5).map((task) => (
          <TaskCard key={task.id} task={task} category={categoryMap[task.category_id]} onPress={() => navigation.getParent()?.navigate('TaskDetail', { task })} />
        )) : (
          <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Feather name="sun" size={24} color={colors.primary} />
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: 10 }}>Nothing scheduled today</Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Enjoy the space or add a task.</Text>
          </Card>
        )}
      </View>
    </Screen>
  );
}
