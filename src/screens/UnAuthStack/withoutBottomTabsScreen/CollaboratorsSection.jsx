import { View, Text, Pressable } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import { useNavigation } from '@react-navigation/native';

const normalizeItem = (item, type) => ({
  id: item?.id,
  userId: item?.user?.id ?? item?.user_id,
  name: item?.user?.name ?? item?.name ?? '—',
  email: item?.user?.email ?? item?.email ?? '—',
  type,
});

const CollaboratorsSection = ({ job }) => {
  const navigation = useNavigation();
  const collaborators = (job?.job_collaborators ?? []).map((c) => normalizeItem(c, 'collaborator'));
  const partners = (job?.job_partners ?? []).map((p) => normalizeItem(p, 'partner'));
  const list = [...collaborators, ...partners];

  const handleOpenChat = (item) => {
    if (!item?.userId) return;
    navigation.navigate('WithOutBottomTabs', {
      screen: 'ChatScreen',
      params: {
        jobId: job?.id,
        userId: item.userId,
        userName: item.name || 'Chat',
      },
    });
  };

  return (
    <View>
      {list.length === 0 ? (
        <Text style={jobDetailStyles.sectionDescription}>
          No collaborators or partners assigned.
        </Text>
      ) : (
        list.map((item) => (
          <Pressable
            key={item.id ?? `${item.name}-${item.type}`}
            style={jobDetailStyles.collaboratorCard}
            onPress={() => handleOpenChat(item)}
          >
            <View style={jobDetailStyles.collaboratorInfo}>
              <View style={jobDetailStyles.collaboratorAvatar}>
                <Icons name="user" size={scale(20)} color={Theme.Colors.secondary} />
              </View>
              <View style={jobDetailStyles.collaboratorDetails}>
                <Text style={jobDetailStyles.collaboratorName}>{item.name}</Text>
                <Text style={jobDetailStyles.collaboratorRole}>{item.email}</Text>
              </View>
            </View>
            <Icons name="message-circle" size={scale(18)} color={Theme.Colors.secondary} />
          </Pressable>
        ))
      )}
    </View>
  );
};

export default CollaboratorsSection;
