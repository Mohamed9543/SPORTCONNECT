import { View, Text, StyleProp, TextStyle, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

type Props = {
  icon: LucideIcon;
  color: string;
  size?: number;
  gap?: number;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  fill?: string;
  children: React.ReactNode;
};

export function IconText({ icon: Icon, color, size = 14, gap = 4, style, containerStyle, fill, children }: Props) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, containerStyle]}>
      <Icon size={size} color={color} fill={fill} />
      <Text style={style}>{children}</Text>
    </View>
  );
}
