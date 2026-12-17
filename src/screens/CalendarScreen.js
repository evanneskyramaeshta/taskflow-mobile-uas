import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Badge, Button, Card, Screen } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { localDateString, timeSortValue } from '../utils/taskUtils';

function getWeek(date) {
  const start = new Date(date);
  const weekday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - weekday);
  return Array.from({ length: 7 }, (_, index) => {
    const item = new Date(start);
    item.setDate(start.getDate() + index);
    return item;
  });
}

export default function CalendarScreen({ navigation }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState(localDateString());
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [calendarMode, setCalendarMode] = useState('week');
  const week = useMemo(() => getWeek(new Date(`${selectedDate}T12:00:00`)), [selectedDate]);

  useFocusEffect(useCallback(() => {
    let active = true;
    async function load() {
      try {
        const client = supabase;
        const [taskResult, categoryResult] = await Promise.all([
          client.from('tasks').select('*').eq('user_id', user.id),
          client.from('categories').select('*').eq('user_id', user.id),
        ]);
        if (taskResult.error) throw taskResult.error;
        if (categoryResult.error) throw categoryResult.error;
        if (active) {
          setTasks(taskResult.data || []);
          setCategories(categoryResult.data || []);
        }
      } catch (error) {
        if (active) Alert.alert('Unable to load calendar', error.message || 'Please try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [user]));

  const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category]));
  const selectedMonth = new Date(`${selectedDate}T12:00:00`);
  const monthDays = (() => {
    const first = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(first);
      date.setDate(first.getDate() - offset + index);
      return date;
    });
  })();
  const dayTasks = tasks
    .filter((task) => task.due_date === selectedDate)
    .sort((a, b) => timeSortValue(a.due_time) - timeSortValue(b.due_time));

  return (
    <Screen contentStyle={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: 21, fontWeight: '800' }}>Calendar</Text>
        <Pressable onPress={() => setCalendarMode((current) => current === 'week' ? 'month' : 'week')} style={{ flexDirection: 'row', gap: 5, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border }}>
          <Feather name="calendar" size={11} color={colors.text} />
          <Text style={{ color: colors.text, fontSize: 9, fontWeight: '700' }}>{calendarMode === 'week' ? 'Month' : 'Week'}</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => {
          const date = new Date(selectedMonth);
          date.setMonth(date.getMonth() - 1);
          setSelectedDate(localDateString(date));
        }} style={{ width: 25, height: 25, borderRadius: 13, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="chevron-left" size={14} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800' }}>{selectedMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
        <Pressable onPress={() => {
          const date = new Date(selectedMonth);
          date.setMonth(date.getMonth() + 1);
          setSelectedDate(localDateString(date));
        }} style={{ width: 25, height: 25, borderRadius: 13, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="chevron-right" size={14} color={colors.text} />
        </Pressable>
      </View>
      {calendarMode === 'week' ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 5, padding: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15 }}>
          {week.map((date) => {
            const value = localDateString(date);
            const selected = value === selectedDate;
            const hasTasks = tasks.some((task) => task.due_date === value);
            return (
              <Pressable key={value} onPress={() => setSelectedDate(value)} style={{ flex: 1, minHeight: 46, borderRadius: 10, backgroundColor: selected ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                <Text style={{ color: selected ? '#FFFFFF' : colors.muted, fontSize: 8 }}>{date.toLocaleDateString(undefined, { weekday: 'short' })}</Text>
                <Text style={{ color: selected ? '#FFFFFF' : colors.text, fontWeight: '800', fontSize: 11 }}>{date.getDate()}</Text>
                <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: hasTasks ? selected ? '#FFFFFF' : colors.primary : 'transparent' }} />
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15 }}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <Text key={day} style={{ width: '14.28%', textAlign: 'center', color: colors.muted, fontSize: 8, paddingVertical: 5 }}>{day}</Text>
          ))}
          {monthDays.map((date) => {
            const value = localDateString(date);
            const selected = value === selectedDate;
            const sameMonth = date.getMonth() === selectedMonth.getMonth();
            const hasTasks = tasks.some((task) => task.due_date === value);
            return (
              <Pressable key={value} onPress={() => setSelectedDate(value)} style={{ width: '14.28%', height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: selected ? colors.primary : 'transparent' }}>
                <Text style={{ color: selected ? '#FFFFFF' : sameMonth ? colors.text : colors.border, fontWeight: selected ? '800' : '500', fontSize: 9 }}>{date.getDate()}</Text>
                {hasTasks ? <View style={{ position: 'absolute', bottom: 3, width: 3, height: 3, borderRadius: 2, backgroundColor: selected ? '#FFFFFF' : colors.primary }} /> : null}
              </Pressable>
            );
          })}
        </View>
      )}
      <Text style={{ color: colors.muted, fontSize: 9, fontWeight: '700' }}>
        {selectedMonth.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
      </Text>

      <View style={{ flex: 1, gap: 10 }}>
        {dayTasks.length ? dayTasks.map((task) => {
          const category = categoryMap[task.category_id];
          return (
            <View key={task.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <View style={{ width: 48 }}>
                <Text style={{ color: colors.muted, fontWeight: '700', fontSize: 8 }}>{task.due_time || 'Anytime'}</Text>
              </View>
              <Pressable onPress={() => navigation.getParent()?.navigate('TaskDetail', { task })} style={{ flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', padding: 9, borderRadius: 12, borderLeftWidth: 2, borderLeftColor: category?.color || colors.primary, backgroundColor: `${category?.color || colors.primary}12` }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '800', fontSize: 9, textDecorationLine: task.status === 'Done' ? 'line-through' : 'none' }}>{task.title}</Text>
                  <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 8 }}>{task.duration || '1 hour'} · {category?.name || 'Uncategorized'}</Text>
                </View>
                <Badge label={task.priority || 'Low'} tone="priority" />
              </Pressable>
            </View>
          );
        }) : (
          <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 7 }}>
            <Feather name="calendar" size={23} color={colors.primary} />
            <Text style={{ color: colors.text, fontWeight: '700' }}>No tasks for this day</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Add a task to plan your schedule.</Text>
          </Card>
        )}
      </View>
      <Button variant="accent" title="+  Add Task" onPress={() => navigation.getParent()?.navigate('TaskForm', { initialDate: selectedDate })} />
    </Screen>
  );
}
