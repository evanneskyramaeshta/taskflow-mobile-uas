import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Badge, Button, Card, Screen, SectionTitle } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { displayDate } from '../utils/taskUtils';

const statuses = ['Todo', 'In Progress', 'Done'];

export default function TaskDetailScreen({ route, navigation }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [task, setTask] = useState(route.params?.task);
  const [category, setCategory] = useState(null);
  const [history, setHistory] = useState([]);
  const [savingStatus, setSavingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const client = supabase;
        const [taskResult, historyResult] = await Promise.all([
          client.from('tasks').select('*, categories(id, name, color, icon)').eq('id', route.params.task.id).eq('user_id', user.id).single(),
          client.from('task_history').select('*').eq('task_id', route.params.task.id).order('created_at', { ascending: false }),
        ]);
        if (taskResult.error) throw taskResult.error;
        if (historyResult.error) throw historyResult.error;
        if (active) {
          setTask(taskResult.data);
          setCategory(taskResult.data.categories || null);
          setHistory(historyResult.data || []);
        }
      } catch (error) {
        if (active) Alert.alert('Unable to load task', error.message || 'Please try again.');
      }
    }
    load();
    return () => { active = false; };
  }, [route.params?.task?.id, user?.id]);

  async function changeStatus(status) {
    if (!task || task.status === status || savingStatus) return;
    const oldStatus = task.status;
    setSavingStatus(true);
    try {
      const client = supabase;
      const { error } = await client.from('tasks').update({ status }).eq('id', task.id).eq('user_id', user.id);
      if (error) throw error;
      setTask((current) => ({ ...current, status }));
      const { data, error: historyError } = await client.from('task_history').insert({
        task_id: task.id,
        action_title: 'Status changed',
        action_detail: `${oldStatus} -> ${status}`,
      }).select().single();
      if (historyError) throw historyError;
      setHistory((current) => [data, ...current]);
    } catch (error) {
      Alert.alert('Unable to update status', error.message || 'Please try again.');
    } finally {
      setSavingStatus(false);
    }
  }

  function deleteTask() {
    Alert.alert('Delete task?', 'This task will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.from('tasks').delete().eq('id', task.id).eq('user_id', user.id);
            if (error) throw error;
            navigation.goBack();
          } catch (error) {
            Alert.alert('Unable to delete task', error.message || 'Please try again.');
          }
        },
      },
    ]);
  }

  if (!task) return null;
  return (
    <Screen contentStyle={{ paddingTop: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => navigation.goBack()} style={{ width: 31, height: 31, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="arrow-left" size={15} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>Task Details</Text>
        <Pressable onPress={() => navigation.navigate('TaskForm', { task })} style={{ width: 31, height: 31, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="edit-2" size={14} color={colors.primary} />
        </Pressable>
      </View>

      <Card style={{ gap: 10, padding: 13, borderRadius: 15 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 7 }}>
          <Badge label={task.status} tone="status" />
          </View>
          <Badge label={task.priority || 'Low'} tone="priority" />
        </View>
        <Text style={{ color: colors.text, fontSize: 16, lineHeight: 21, fontWeight: '800' }}>{task.title}</Text>
        <Text style={{ color: colors.muted, fontSize: 10, lineHeight: 15 }}>{task.description || 'No description added.'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}>
          <InlineMeta icon="calendar" detail={displayDate(task.due_date)} colors={colors} />
          <InlineMeta icon="clock" detail={task.due_time || 'Anytime'} colors={colors} />
          <InlineMeta icon="briefcase" detail={category?.name || 'Uncategorized'} colors={colors} />
        </View>
      </Card>

      <View style={{ gap: 12 }}>
        <SectionTitle title="Update Status" />
        <View style={{ flexDirection: 'row', padding: 3, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, gap: 3 }}>
          {statuses.map((status) => (
            <Pressable key={status} onPress={() => changeStatus(status)} style={{ flex: 1, minHeight: 31, borderRadius: 9, backgroundColor: task.status === status ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: task.status === status ? '#FFFFFF' : colors.muted, fontSize: 9, fontWeight: '700' }}>{status}</Text>
            </Pressable>
          ))}
        </View>
        {savingStatus ? <Text style={{ color: colors.muted, fontSize: 12 }}>Saving status...</Text> : null}
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle title="Task History" />
        <Card style={{ gap: 0 }}>
          {history.length ? history.map((entry, index) => (
            <View key={entry.id} style={{ flexDirection: 'row', gap: 12, paddingVertical: 11, borderBottomWidth: index === history.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 4 }}>
                {index !== history.length - 1 ? <View style={{ position: 'absolute', top: 8, left: 3, width: 2, height: 40, backgroundColor: `${colors.primary}35` }} /> : null}
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={{ color: colors.text, fontSize: 10, fontWeight: '700' }}>{entry.action_title}</Text>
                  <Text style={{ color: colors.muted, fontSize: 8 }}>{new Date(entry.created_at).toLocaleDateString()}</Text>
                </View>
                <Text style={{ color: colors.muted, fontSize: 9 }}>{entry.action_detail}</Text>
              </View>
            </View>
          )) : <Text style={{ color: colors.muted, fontSize: 13 }}>No history yet.</Text>}
        </Card>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="Edit Task" icon="edit-2" onPress={() => navigation.navigate('TaskForm', { task })} style={{ flex: 1 }} />
        <Button title="Delete" icon="trash-2" variant="danger" onPress={deleteTask} style={{ flex: 0.6 }} />
      </View>
    </Screen>
  );
}

function InlineMeta({ icon, detail, colors }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.subtle, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 5 }}>
      <Feather name={icon} size={10} color={colors.primary} />
      <Text numberOfLines={1} style={{ color: colors.text, fontSize: 8, fontWeight: '600' }}>{detail}</Text>
    </View>
  );
}
