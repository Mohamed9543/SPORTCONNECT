import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Users } from 'lucide-react-native';
import { IconText } from '../../components/IconText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { groupsService } from '../../services/resourceService';
import type { GroupItem } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { spacing } from '../../constants/theme';
import type { ThemeColors } from '../../constants/theme';
import { useTheme } from '../../contexts/ThemeContext';

interface Member {
  _id: string;
  user: { _id: string; firstName: string; lastName: string };
}

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [group, setGroup] = useState<GroupItem | null>(null);
  const [members, setMembers] = useState<Member[]>([]);

  function load() {
    groupsService.get(id).then((data) => {
      setGroup(data.group);
      setMembers(data.members as Member[]);
    });
  }

  useEffect(load, [id]);

  if (!group) return null;

  const isMember = members.some((m) => m.user?._id === user?._id);

  async function toggleMembership() {
    if (isMember) await groupsService.leave(id);
    else await groupsService.join(id);
    load();
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <Stack.Screen options={{ headerShown: true, title: group.name }} />
      <ScrollView>
        <Image source={{ uri: group.image }} style={styles.cover} />
        <View style={styles.body}>
          <Text style={styles.title}>{group.name}</Text>
          <IconText icon={Users} size={13} color={colors.textSecondary} style={styles.meta} containerStyle={{ marginTop: 4, marginBottom: spacing.md }}>
            {group.memberCount} members · {group.city}
          </IconText>
          <Text style={styles.description}>{group.description}</Text>
          <View style={{ marginTop: spacing.lg }}>
            <Button label={isMember ? 'Leave group' : 'Join group'} variant={isMember ? 'secondary' : 'primary'} onPress={toggleMembership} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    cover: { width: '100%', height: 180, backgroundColor: colors.border },
    body: { padding: spacing.lg },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    meta: { fontSize: 13, color: colors.textSecondary, marginTop: 4, marginBottom: spacing.md },
    description: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  });
