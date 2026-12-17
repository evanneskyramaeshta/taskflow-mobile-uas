import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { localDateString, priorityColor } from '../utils/taskUtils';

export function Screen({ children, scroll = true, contentStyle, auth = false }) {
  const { colors } = useTheme();
  const body = scroll ? (
    <ScrollView
      style={{ backgroundColor: auth ? 'transparent' : colors.background }}
      contentContainerStyle={[styles.screenContent, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenContent, { flex: 1, backgroundColor: colors.background }, contentStyle]}>
      {children}
    </View>
  );
  return (
    <SafeAreaView edges={auth ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']} style={[styles.screen, { backgroundColor: colors.background }]}>
      {auth ? (
        <LinearGradient
          colors={colors.background === '#F8F9FE' ? ['#ECEEFF', '#F6F7FF', '#FFFFFF'] : [colors.background, colors.background, colors.background]}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}
      {body}
    </SafeAreaView>
  );
}

export function Card({ children, style }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: '#182344' }, style]}>
      {children}
    </View>
  );
}

export function Button({ title, onPress, variant = 'primary', icon, disabled, loading, style, textStyle }) {
  const { colors } = useTheme();
  const secondary = variant === 'secondary';
  const danger = variant === 'danger';
  const accent = variant === 'accent';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: secondary ? colors.subtle : danger ? '#FDE8EC' : accent ? colors.primary : '#15213E',
          borderColor: secondary ? colors.border : 'transparent',
          opacity: pressed || disabled ? 0.72 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? colors.text : danger ? colors.danger : '#FFFFFF'} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={17} color={secondary ? colors.text : danger ? colors.danger : '#FFFFFF'} /> : null}
          <Text style={[styles.buttonText, { color: secondary ? colors.text : danger ? colors.danger : '#FFFFFF' }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  onToggleSecure,
  multiline,
  keyboardType,
  autoCapitalize = 'sentences',
  editable = true,
  floatingLabel = false,
  leftIcon,
  style,
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.fieldWrap, style]}>
      {label && !floatingLabel ? <Text style={[styles.label, { color: colors.text }]}>{label}</Text> : null}
      <View
        style={[
          styles.inputShell,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            minHeight: multiline ? 76 : floatingLabel ? 48 : 46,
            paddingHorizontal: floatingLabel ? 10 : 12,
            borderRadius: 11,
          },
        ]}
      >
        {leftIcon ? <Feather name={leftIcon} size={16} color={colors.muted} /> : null}
        {floatingLabel ? (
          <View style={{ flex: 1, justifyContent: 'center', paddingTop: 3 }}>
            <Text style={{ color: colors.primary, fontSize: 8, lineHeight: 11, fontWeight: '700' }}>{label}</Text>
            <TextInput
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              secureTextEntry={secureTextEntry}
              multiline={multiline}
              keyboardType={keyboardType}
              autoCapitalize={autoCapitalize}
              editable={editable}
              style={[styles.floatingInput, { color: colors.text }]}
            />
          </View>
        ) : (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          style={[
            styles.input,
            { color: colors.text, textAlignVertical: multiline ? 'top' : 'center' },
          ]}
        />
        )}
        {onToggleSecure ? (
          <Pressable onPress={onToggleSecure} hitSlop={10} accessibilityRole="button" accessibilityLabel="Toggle password visibility">
            <Feather name={secureTextEntry ? 'eye' : 'eye-off'} size={19} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function SectionTitle({ title, action, onAction }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Badge({ label, tone }) {
  const { colors } = useTheme();
  const tint = tone === 'priority' ? priorityColor(label, colors) : tone === 'status' ? colors.primary : colors.muted;
  return (
    <View style={[styles.badge, { backgroundColor: `${tint}18` }]}>
      <Text style={{ color: tint, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function Chip({ label, selected, onPress, style }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
        style,
      ]}
    >
      <Text style={{ color: selected ? '#FFFFFF' : colors.muted, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function TaskCard({ task, category, onPress, compact = false }) {
  const { colors } = useTheme();
  const statusIcon = task.status === 'Done' ? 'check-circle' : task.status === 'In Progress' ? 'clock' : 'circle';
  const categoryColor = category?.color || colors.primary;
  const when = task.due_date === localDateString()
    ? 'Today'
    : task.due_date
      ? new Date(`${task.due_date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      : 'No date';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }]}>
      <Card style={[styles.taskCard, compact && styles.compactTask]}>
        <View style={styles.taskTopRow}>
          <Feather name={statusIcon} size={17} color={task.status === 'Done' ? colors.success : colors.primary} />
          <Text numberOfLines={1} style={[styles.taskTitle, { color: colors.text, textDecorationLine: task.status === 'Done' ? 'line-through' : 'none' }]}>{task.title}</Text>
          <Badge label={task.priority || 'Low'} tone="priority" />
          <Feather name="more-vertical" size={16} color={colors.muted} />
        </View>
        <View style={styles.taskBottomRow}>
          <Feather name="clock" size={11} color={colors.muted} />
          <Text style={[styles.taskMeta, { color: colors.muted }]}>{when}{task.due_time ? ` · ${task.due_time}` : ''}</Text>
          {category?.name ? (
            <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}18` }]}>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: categoryColor }} />
              <Text style={{ color: categoryColor, fontSize: 9, fontWeight: '700' }}>{category.name}</Text>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  screenContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30, gap: 14 },
  card: {
    borderWidth: 1,
    borderRadius: 17,
    padding: 14,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  button: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 20,
  },
  buttonText: { fontSize: 13, fontWeight: '800' },
  fieldWrap: { gap: 6 },
  label: { fontSize: 9, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  inputShell: {
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: { flex: 1, minHeight: 44, fontSize: 13, paddingVertical: 10 },
  floatingInput: { minHeight: 21, paddingVertical: 0, fontSize: 11, fontWeight: '600' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' },
  chip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCard: { gap: 7, padding: 11, marginBottom: 8, borderRadius: 14 },
  compactTask: { marginBottom: 0 },
  taskTopRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  taskBottomRow: { flexDirection: 'row', gap: 5, alignItems: 'center', paddingLeft: 25 },
  taskTitle: { flex: 1, fontSize: 12, fontWeight: '700' },
  taskMeta: { fontSize: 9 },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 9, paddingHorizontal: 6, paddingVertical: 3 },
});

export function AuthMark({ icon = 'check' }) {
  const { colors } = useTheme();
  return (
    <View style={{ height: 74, width: 100, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', bottom: 8, width: 74, height: 8, borderRadius: 8, backgroundColor: `${colors.primary}15` }} />
      <View style={{ position: 'absolute', left: 7, top: 16, width: 9, height: 9, borderRadius: 5, backgroundColor: `${colors.primary}35` }} />
      <View style={{ position: 'absolute', right: 8, top: 30, width: 10, height: 10, borderRadius: 5, backgroundColor: '#BFECE4' }} />
      <View style={{ width: 48, height: 42, borderRadius: 13, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', shadowColor: colors.text, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 }}>
        <View style={{ width: 27, height: 27, borderRadius: 10, backgroundColor: `${colors.primary}12`, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name={icon} size={16} color={colors.primary} />
        </View>
        <View style={{ position: 'absolute', bottom: 6, width: 19, height: 2, borderRadius: 2, backgroundColor: colors.muted }} />
      </View>
    </View>
  );
}
