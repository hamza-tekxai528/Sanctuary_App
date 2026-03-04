import { View, Text, Pressable, Linking } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import { getImageUrl } from '../../../utils/helper';

const AttachmentsSection = ({ job }) => {
  const list = job?.job_attachments ?? [];

  const handleOpen = (filePath) => {
    const url = getImageUrl(filePath);
    if (url) Linking.openURL(url).catch(() => {});
  };

  return (
    <View>
      {list.length === 0 ? (
        <Text style={jobDetailStyles.sectionDescription}>No attachments.</Text>
      ) : (
        list.map((att) => (
          <View key={att.id} style={jobDetailStyles.attachmentItem}>
            <View style={jobDetailStyles.attachmentIcon}>
              <Icons name="file-text" size={scale(20)} color={Theme.Colors.secondary} />
            </View>
            <View style={jobDetailStyles.attachmentInfo}>
              <Text style={jobDetailStyles.attachmentName} numberOfLines={1}>
                {att.file_path || `Attachment ${att.id}`}
              </Text>
            </View>
            <Pressable style={jobDetailStyles.downloadButton} onPress={() => handleOpen(att.file_path)}>
              <Icons name="download" size={scale(20)} color={Theme.Colors.secondary} />
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
};

export default AttachmentsSection;
