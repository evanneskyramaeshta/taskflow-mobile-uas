import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Card, Chip, Field, Screen, TaskCard } from '../components/ui';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const filters = ['All', 'Todo', 'In Progress', 'Done'];

export default function TaskListScreen({ navigation }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    async function load() {
      try {
        const client = supabase;
        const [taskResult, categoryResult] = await Promise.all([
          client.from('tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
          client.from('categories').select('*').eq('user_id', user.id),
        ]);
        if (taskResult.error) throw taskResult.error;
        if (categoryResult.error) throw categoryResult.error;
        if (active) {
          setTasks(taskResult.data || []);
          setCategories(categoryResult.data || []);
        }
      } catch (error) {
        if (active) Alert.alert('Unable to load tasks', error.message || 'Please try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [user]));

  const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category]));
  const filteredTasks = useMemo(() => tasks.filter((task) => (
    (filter === 'All' || task.status === filter)
    && `${task.title || ''} ${task.description || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  )), [tasks, filter, search]);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: 21, fontWeight: '800' }}>My Tasks</Text>
        <Pressable onPress={() => navigation.getParent()?.navigate('Categories')} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          <Feather name="grid" size={11} color={colors.primary} />
          <Text style={{ color: colors.text, fontSize: 9, fontWeight: '700' }}>Categories</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <View style={{ flex: 1 }}>
          <Field leftIcon="search" value={search} onChangeText={setSearch} placeholder="Search tasks..." autoCapitalize="none" />
        </View>
        <Pressable onPress={() => { setSearch(''); setFilter('All'); }} style={{ width: 43, height: 43, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="sliders" size={16} color={colors.text} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {filters.map((item) => <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />)}
      </View>
      <View>
        {filteredTasks.length ? filteredTasks.map((task) => (
          <TaskCard key={task.id} task={task} category={categoryMap[task.category_id]} onPress={() => navigation.getParent()?.navigate('TaskDetail', { task })} />
        )) : (
          <Card style={{ alignItems: 'center', padding: 28, gap: 8 }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>No tasks found</Text>
            <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 13 }}>Try another search or add a task from the + button.</Text>
          </Card>
        )}
      </View>
    </Screen>
  );
}
