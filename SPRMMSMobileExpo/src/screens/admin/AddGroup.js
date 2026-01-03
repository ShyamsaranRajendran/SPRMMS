import React, {useState, useEffect} from 'react';
import {View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  TextInput,
  ActivityIndicator,
} from 'react-native-paper';
import {LinearGradient} from 'expo-linear-gradient';
import {createGroup, getUsers} from '../../services/api';
import {Picker} from '@react-native-picker/picker';
import {Plus, Trash2, Users, FileText, UserCheck} from 'lucide-react-native';

const AddGroup = ({navigation}) => {
  const [groupId, setGroupId] = useState('');
  const [title, setTitle] = useState('');
  const [supervisor, setSupervisor] = useState('');
  const [supervisors, setSupervisors] = useState([]);
  const [students, setStudents] = useState([{regNo: '', name: ''}]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    fetchSupervisors();
  }, []);

  const fetchSupervisors = async () => {
    try {
      const data = await getUsers('supervisor');
      setSupervisors(data);
    } catch {
      Alert.alert('Error', 'Failed to load supervisors');
    } finally {
      setLoadingData(false);
    }
  };

  const addStudent = () =>
    setStudents([...students, {regNo: '', name: ''}]);

  const updateStudent = (index, field, value) => {
    const newStudents = [...students];
    newStudents[index][field] = value;
    setStudents(newStudents);
  };

  const removeStudent = index =>
    setStudents(students.filter((_, i) => i !== index));

  const handleSubmit = async () => {
    if (!groupId || !title || !supervisor) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const validStudents = students.filter(s => s.regNo && s.name);
    if (validStudents.length === 0) {
      Alert.alert('Error', 'Please add at least one student');
      return;
    }

    setLoading(true);
    try {
      await createGroup({
        groupId,
        title,
        supervisor,
        students: validStudents,
      });

      Alert.alert('Success', 'Group created successfully', [
        {text: 'OK', onPress: () => {
          if (navigation && navigation.goBack) {
            navigation.goBack();
          }
        }},
      ]);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2962ff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{paddingBottom: 40}}
        showsVerticalScrollIndicator={false}
      >
      {/* Modern Header */}
      <View style={styles.modernHeader}>
        <View style={styles.headerIconWrapper}>
          <FileText color="#2563eb" size={24} strokeWidth={2.5} />
        </View>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Create New Group</Text>
          <Text style={styles.headerSubtitle}>Add group details and students</Text>
        </View>
      </View>

      {/* Group Details Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconBadge, {backgroundColor: '#2563eb15'}]}>
            <FileText color="#2563eb" size={18} strokeWidth={2.5} />
          </View>
          <Text style={styles.sectionTitle}>Group Details</Text>
        </View>

        <TextInput
          label="Group ID"
          value={groupId}
          onChangeText={setGroupId}
          mode="outlined"
          style={styles.modernInput}
          outlineColor="#e5e7eb"
          activeOutlineColor="#2563eb"
          theme={{roundness: 10}}
        />

        <TextInput
          label="Project Title"
          value={title}
          onChangeText={setTitle}
          mode="outlined"
          multiline
          numberOfLines={3}
          style={[styles.modernInput, {height: 90}]}
          outlineColor="#e5e7eb"
          activeOutlineColor="#2563eb"
          theme={{roundness: 10}}
        />
      </View>

      {/* Supervisor Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconBadge, {backgroundColor: '#0d948815'}]}>
            <UserCheck color="#0d9488" size={18} strokeWidth={2.5} />
          </View>
          <Text style={styles.sectionTitle}>Supervisor</Text>
        </View>

        <View style={styles.modernPickerBox}>
          <Picker
            selectedValue={supervisor}
            onValueChange={setSupervisor}
            style={styles.picker}
          >
            <Picker.Item label="Select Supervisor" value="" />
            {supervisors.map(sup => (
              <Picker.Item key={sup._id} label={sup.name} value={sup._id} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Students Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIconBadge, {backgroundColor: '#05966915'}]}>
            <Users color="#059669" size={18} strokeWidth={2.5} />
          </View>
          <Text style={styles.sectionTitle}>Students</Text>
        </View>

        {students.map((student, index) => (
          <View key={index} style={styles.studentCard}>
            <View style={styles.studentHeader}>
              <View style={styles.studentBadge}>
                <Text style={styles.studentBadgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.studentTitle}>Student {index + 1}</Text>
              {students.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeStudent(index)}
                  style={styles.removeButton}
                  activeOpacity={0.7}
                >
                  <Trash2 color="#ef4444" size={18} strokeWidth={2.5} />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              label="Registration Number"
              value={student.regNo}
              onChangeText={text => updateStudent(index, 'regNo', text)}
              mode="outlined"
              style={styles.modernInput}
              outlineColor="#e5e7eb"
              activeOutlineColor="#059669"
              theme={{roundness: 10}}
            />

            <TextInput
              label="Name"
              value={student.name}
              onChangeText={text => updateStudent(index, 'name', text)}
              mode="outlined"
              style={styles.modernInput}
              outlineColor="#e5e7eb"
              activeOutlineColor="#059669"
              theme={{roundness: 10}}
            />
          </View>
        ))}

        <TouchableOpacity
          onPress={addStudent}
          style={styles.addStudentButton}
          activeOpacity={0.7}
        >
          <Plus color="#059669" size={20} strokeWidth={2.5} />
          <Text style={styles.addStudentText}>Add Another Student</Text>
        </TouchableOpacity>
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        onPress={handleSubmit}
        disabled={loading}
        activeOpacity={0.8}
        style={styles.submitButtonWrapper}
      >
        <LinearGradient
          colors={['#3b82f6', '#2563eb']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.submitButton}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Create Group</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },

  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
  },

  modernHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  headerIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#2563eb15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
    letterSpacing: -0.3,
  },

  headerSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },

  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  sectionIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.2,
  },

  modernInput: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },

  modernPickerBox: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },

  picker: {
    height: 50,
    color: '#111827',
  },

  studentCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  studentBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  studentBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  studentTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },

  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fecaca',
  },

  addStudentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderStyle: 'dashed',
    marginTop: 4,
  },

  addStudentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
    marginLeft: 8,
  },

  submitButtonWrapper: {
    marginTop: 8,
    marginBottom: 8,
  },

  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#2563eb',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },

  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
});

export default AddGroup;
