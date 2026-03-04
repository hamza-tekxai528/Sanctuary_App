import { View, Text, TextInput, Pressable, Modal } from 'react-native';
import React, { useState } from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale, verticalScale } from '../../../utils/responsive';
import { rejectJobModalStyles } from './style';

const RejectJobModal = ({ visible, onClose, onConfirm }) => {
  const [rejectionReason, setRejectionReason] = useState('');

  const handleRejectJob = () => {
    onConfirm(rejectionReason);
    setRejectionReason('');
  };

  const handleCancel = () => {
    setRejectionReason('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={rejectJobModalStyles.overlay}>
        <View style={rejectJobModalStyles.container}>
          <View style={rejectJobModalStyles.header}>
            <Text style={rejectJobModalStyles.title}>Reject Job</Text>
            <Pressable onPress={handleCancel}>
              <Icons
                name="x"
                size={scale(28)}
                color={Theme.Colors.secondary}
              />
            </Pressable>
          </View>

          <TextInput
            style={rejectJobModalStyles.textInput}
            placeholder="Reason for rejection (optional)"
            placeholderTextColor="#999999"
            value={rejectionReason}
            onChangeText={setRejectionReason}
            multiline={true}
            textAlignVertical="top"
          />

          <View style={rejectJobModalStyles.buttonContainer}>
            <Pressable
              style={rejectJobModalStyles.cancelButton}
              onPress={handleCancel}
            >
              <Text style={rejectJobModalStyles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={rejectJobModalStyles.rejectButton}
              onPress={handleRejectJob}
            >
              <Text style={rejectJobModalStyles.rejectButtonText}>
                Reject Job
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default RejectJobModal;
