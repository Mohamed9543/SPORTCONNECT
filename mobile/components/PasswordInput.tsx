import { useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import type { TextInputProps } from 'react-native';
import { radius, spacing } from '../constants/theme';
import type { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Eye, EyeOff } from 'lucide-react-native';

interface Props extends TextInputProps {
  label: string;
}

export function PasswordInput({ label, style, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TextInput
          secureTextEntry={!visible}
          accessibilityLabel={label}
          style={[styles.input, style as any]}
          placeholderTextColor={colors.textSecondary}
          {...props}
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          accessibilityRole="button"
          style={styles.toggle}
        >
          {visible ? <EyeOff size={18} color={colors.textSecondary} /> : <Eye size={18} color={colors.textSecondary} />}
        </Pressable>
      </View>
    </View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    label: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: spacing.xs },
    row: { position: 'relative', justifyContent: 'center' },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      paddingRight: 44,
      fontSize: 15,
      color: colors.text,
      backgroundColor: colors.surface,
    },
    toggle: { position: 'absolute', right: spacing.sm, padding: spacing.xs },
  });
