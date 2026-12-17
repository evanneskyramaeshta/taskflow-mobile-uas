import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, Field, Screen, SectionTitle } from '../components/ui';
import { supabase } from '../config/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const categoryColors = ['#5B5CE6', '#E09A26', '#15803D', '#E45868', '#0891B2', '#8B5CF6'];
const categoryIcons = ['briefcase', 'user', 'book-open', 'shopping-bag', 'heart', 'target'];

export default function CategoriesScreen({ navigation }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState({});
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const client = supabase;
      const [categoryResult, taskResult] = await Promise.all([
        client.from('categories').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
        client.from('tasks').select('category_id').eq('user_id', user.id),
      ]);
      if (categoryResult.error) throw categoryResult.error;
      if (taskResult.error) throw taskResult.error;
      setCategories(categoryResult.data || []);
      setCounts((taskResult.data || []).reduce((result, task) => {
        if (task.category_id) result[task.category_id] = (result[task.category_id] || 0) + 1;
        return result;
      }, {}));
    } catch (error) {
      Alert.alert('Unable to load categories', error.message || 'Please try again.');
    }
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function startCreate() {
    setEditing(null);
    setName('');
    setShowForm(true);
  }

  function startEdit(category) {
    setEditing(category);
    setName(category.name);
    setShowForm(true);
  }

  async function saveCategory() {
    if (!name.trim()) return Alert.alert('Category name required', 'Enter a name for your category.');
    setLoading(true);
    try {
      const client = supabase;
      const request = editing
        ? client.from('categories').update({ name: name.trim() }).eq('id', editing.id).eq('user_id', user.id)
        : client.from('categories').insert({
            user_id: user.id,
            name: name.trim(),
            color: categoryColors[categories.length % categoryColors.length],
            icon: categoryIcons[categories.length % categoryIcons.length],
          });
      const { error } = await request;
      if (error) throw error;
      setShowForm(false);
      setName('');
      setEditing(null);
      await load();
    } catch (error) {
      Alert.alert('Unable to save category', error.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function deleteCategory(category) {
    Alert.alert('Delete category?', `Delete "${category.name}"? Tasks in this category may prevent deletion.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.from('categories').delete().eq('id', category.id).eq('user_id', user.id);
            if (error) throw error;
            await load();
          } catch (error) {
            Alert.alert('Unable to delete category', error.message || 'Reassign its tasks first, then try again.');
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => navigation.goBack()} style={{ width: 29, height: 29, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="arrow-left" size={14} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>Categories</Text>
        <Pressable onPress={startCreate} style={{ width: 29, height: 29, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="plus" color="#FFFFFF" size={22} />
        </Pressable>
      </View>
      {showForm ? (
        <Card style={{ gap: 13 }}>
          <SectionTitle title={editing ? 'Edit Category' : 'New Category'} action="Cancel" onAction={() => setShowForm(false)} />
          <Field label="Name" value={name} onChangeText={setName} placeholder="Category name" autoCapitalize="words" />
          <Button title={editing ? 'Save Category' : 'Add Category'} onPress={saveCategory} loading={loading} />
        </Card>
      ) : null}
      <View style={{ gap: 10 }}>
        {categories.map((category, index) => {
          const tint = category.color || categoryColors[index % categoryColors.length];
          return (
            <Card key={category.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 13 }}>
              <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: `${tint}18`, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={category.icon || categoryIcons[index % categoryIcons.length]} size={15} color={tint} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: tint }} />
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 10 }}>{category.name}</Text>
                </View>
                <Text style={{ color: colors.muted, fontSize: 8 }}>{counts[category.id] || 0} tasks</Text>
              </View>
              <Pressable onPress={() => startEdit(category)} hitSlop={8} style={{ padding: 7 }}>
                <Feather name="edit-2" size={13} color={colors.muted} />
              </Pressable>
              <Pressable onPress={() => deleteCategory(category)} hitSlop={8} style={{ padding: 7 }}>
                <Feather name="trash-2" size={13} color={colors.muted} />
              </Pressable>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
