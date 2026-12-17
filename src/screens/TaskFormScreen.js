import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Field, Screen } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { localDateString } from '../utils/taskUtils';

const priorities = ['Low', 'Medium', 'High'];
const statuses = ['Todo', 'In Progress', 'Done'];

export default function TaskFormScreen({ route, navigation }) {
  const task = route.params?.task;
  const editing = Boolean(task?.id);
  const { user } = useAuth();
  const { colors } = useTheme();
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [categoryId, setCategoryId] = useState(task?.category_id || null);
  const [priority, setPriority] = useState(task?.priority || 'Medium');
  const [status, setStatus] = useState(task?.status || 'Todo');
  const [dueDate, setDueDate] = useState(task?.due_date || route.params?.initialDate || localDateString());
  const [dueTime, setDueTime] = useState(task?.due_time || '');
  const [duration, setDuration] = useState(task?.duration || '1 hour');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.from('categories').select('*').eq('user_id', user.id).order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) setCategories(data || []);
      })
      .catch((error) => {
        if (active) Alert.alert('Unable to load categories', error.message || 'Please try again.');
      });
    return () => { active = false; };
  }, [user?.id]);

  async function saveTask() {
    if (!title.trim()) return Alert.alert('Title required', 'Add a title for your task.');
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return Alert.alert('Invalid date', 'Use the YYYY-MM-DD format.');
    if (dueDate && localDateString(new Date(`${dueDate}T00:00:00`)) !== dueDate) return Alert.alert('Invalid date', 'Enter a real calendar date.');
    setLoading(true);
    try {
      const client = supabase;
      const values = {
        user_id: user.id,
        category_id: categoryId || null,
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        due_date: dueDate || null,
        due_time: dueTime.trim() || null,
        duration: duration.trim() || '1 hour',
      };
      let savedTask;
      if (editing) {
        const { data, error } = await client.from('tasks').update(values).eq('id', task.id).eq('user_id', user.id).select().single();
        if (error) throw error;
        savedTask = data;
        const { error: historyError } = await client.from('task_history').insert({
          task_id: savedTask.id,
          action_title: 'Task updated',
          action_detail: 'Task details were updated',
        });
        if (historyError) throw historyError;
      } else {
        const { data, error } = await client.from('tasks').insert(values).select().single();
        if (error) throw error;
        savedTask = data;
        const { error: historyError } = await client.from('task_history').insert({
          task_id: savedTask.id,
          action_title: 'Task created',
          action_detail: 'Task was added to your list',
        });
        if (historyError) throw historyError;
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert(editing ? 'Unable to save task' : 'Unable to create task', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen contentStyle={{ paddingTop: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable onPress={() => navigation.goBack()} style={{ width: 30, height: 30, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="arrow-left" size={15} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{editing ? 'Edit Task' : 'New Task'}</Text>
      </View>
      <Field value={title} onChangeText={setTitle} placeholder="Task Title *" />
      <View style={{ gap: 6 }}>
        <Text style={{ color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 }}>DESCRIPTION</Text>
        <Field value={description} onChangeText={setDescription} placeholder="Add notes, links, or checklist details..." multiline />
      </View>

      <View style={{ gap: 7 }}>
        <Text style={{ color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 }}>CATEGORY</Text>
        {categories.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((category, index) => {
              const tint = category.color || ['#5B5CE6', '#18A99A', '#EF8D20', '#EC5D92'][index % 4];
              return (
                <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={{ flexDirection: 'row', gap: 5, alignItems: 'center', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 15, backgroundColor: categoryId === category.id ? tint : `${tint}14` }}>
                  <Feather name={category.icon || 'grid'} size={11} color={categoryId === category.id ? '#FFFFFF' : tint} />
                  <Text style={{ color: categoryId === category.id ? '#FFFFFF' : colors.text, fontSize: 9, fontWeight: '700' }}>{category.name}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Card><Text style={{ color: colors.muted, fontSize: 13 }}>No categories yet. You can still create an uncategorized task.</Text></Card>
        )}
      </View>

      <View style={{ gap: 7 }}>
        <Text style={{ color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 }}>PRIORITY</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {priorities.map((item) => {
            const tint = item === 'High' ? '#ED5C68' : item === 'Medium' ? '#F49A00' : '#43C985';
            return (
              <Pressable key={item} onPress={() => setPriority(item)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 28, borderRadius: 16, backgroundColor: priority === item ? tint : `${tint}20` }}>
                <Text style={{ color: priority === item ? '#FFFFFF' : tint, fontSize: 9, fontWeight: '800' }}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 7 }}>
        <Text style={{ color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 }}>STATUS</Text>
        <View style={{ flexDirection: 'row', gap: 7 }}>
          {statuses.map((item) => (
            <Pressable key={item} onPress={() => setStatus(item)} style={{ flex: 1, minHeight: 30, borderRadius: 10, backgroundColor: status === item ? colors.primary : colors.subtle, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: status === item ? '#FFFFFF' : colors.muted, fontSize: 9, fontWeight: '700' }}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Field label="Deadline Date" value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" style={{ flex: 1 }} />
        <Field label="Time" value={dueTime} onChangeText={setDueTime} placeholder="09:30 AM" style={{ flex: 1 }} />
      </View>
      <Field label="Duration" value={duration} onChangeText={setDuration} placeholder="1 hour" />
      <Button title={editing ? 'Save Changes' : 'Create Task'} onPress={saveTask} loading={loading} />
    </Screen>
  );
}
