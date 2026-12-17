import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Screen } from '../components/ui';
import { useTheme } from '../context/ThemeContext';

export default function WelcomeScreen({ navigation }) {
  const { colors, isDark } = useTheme();
  return (
    <Screen auth contentStyle={{ flexGrow: 1, paddingTop: 10, paddingBottom: 12, justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="check" size={19} color="#FFFFFF" />
        </View>
        <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>TaskFlow</Text>
      </View>

      <View style={{ gap: 17, marginTop: 24 }}>
        <View style={{ gap: 9 }}>
          <Text style={{ fontSize: 28, lineHeight: 31, fontWeight: '800', letterSpacing: -0.8, color: '#172342' }}>
            Your tasks,{'\n'}
            <Text style={{ color: colors.primary }}>Organized.</Text>
          </Text>
          <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17 }}>
            Plan priorities, stay ahead of deadlines, and track{'\n'}every milestone in one calm workspace.
          </Text>
        </View>

        <LinearGradient
          colors={isDark ? ['#26344F', '#342F65'] : ['#F0F1FF', '#FFFFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ height: 205, borderRadius: 26, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}
        >
          <View style={{ position: 'absolute', bottom: 36, width: 176, height: 20, borderRadius: 30, backgroundColor: `${colors.primary}12` }} />
          <View style={{ position: 'absolute', bottom: 49, width: 150, height: 12, borderRadius: 12, backgroundColor: '#DFE3FF' }} />
          <View style={{ position: 'absolute', top: 26, left: 16, width: 74, height: 48, borderRadius: 13, backgroundColor: colors.surface, padding: 9, gap: 5, shadowColor: '#172342', shadowOpacity: 0.08, shadowRadius: 5, elevation: 2 }}>
            <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
              <Feather name="check-circle" size={10} color="#46C991" />
              <View style={{ width: 36, height: 4, borderRadius: 4, backgroundColor: '#45516C' }} />
            </View>
            <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
              <Feather name="circle" size={9} color={colors.primary} />
              <View style={{ width: 29, height: 4, borderRadius: 4, backgroundColor: '#B9C1D5' }} />
            </View>
          </View>
          <View style={{ position: 'absolute', top: 25, right: 15, width: 72, height: 51, borderRadius: 13, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, shadowColor: '#172342', shadowOpacity: 0.08, shadowRadius: 5, elevation: 2 }}>
            <View style={{ width: 25, height: 25, borderWidth: 3, borderColor: `${colors.primary}35`, borderTopColor: colors.primary, borderRadius: 13, transform: [{ rotate: '25deg' }] }} />
            <View style={{ gap: 5 }}>
              <View style={{ width: 19, height: 4, backgroundColor: '#45516C', borderRadius: 4 }} />
              <View style={{ width: 13, height: 4, backgroundColor: '#BEC6D9', borderRadius: 4 }} />
            </View>
          </View>
          <View style={{ position: 'absolute', bottom: 53, width: 46, height: 26, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', top: -30, width: 23, height: 23, borderRadius: 12, backgroundColor: '#F3C7A7' }} />
            <View style={{ width: 29, height: 18, borderRadius: 5, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#28365C', alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="check" size={9} color={colors.primary} />
            </View>
          </View>
          <View style={{ position: 'absolute', bottom: 49, right: 43, width: 13, height: 18, borderRadius: 4, backgroundColor: '#28365C', alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="activity" size={10} color="#44C9A1" />
          </View>
        </LinearGradient>
      </View>

      <View style={{ gap: 8 }}>
        <Button title="Get Started   →" onPress={() => navigation.navigate('Register')} style={{ minHeight: 44, borderRadius: 24 }} />
        <Pressable onPress={() => navigation.navigate('Login')} style={{ alignItems: 'center', padding: 3 }}>
          <Text style={{ color: colors.muted, fontSize: 10 }}>
            Already have an account? <Text style={{ color: colors.primary, fontWeight: '800' }}>Log in</Text>
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
