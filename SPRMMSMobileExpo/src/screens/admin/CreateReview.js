import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform, StyleSheet } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';
import axios from 'axios';
import {Calendar, FileText, Users, CheckSquare, Trash2, Plus, Info} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const CreateReview = ({ token, onBack }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [formData, setFormData] = useState({
    reviewName: '',
    scheduledDate: ''
  });
  const [markingCriteria, setMarkingCriteria] = useState([
    { name: 'System Study and Scope', maxMarks: 20, fieldKey: 'systemStudy' },
    { name: 'Dataset Selection & Usage', maxMarks: 20, fieldKey: 'datasetSelection' },
    { name: 'Module Implementation', maxMarks: 30, fieldKey: 'moduleImplementation' },
    { name: 'Presentation Skills', maxMarks: 20, fieldKey: 'presentationSkills' },
    { name: 'Q&A Session', maxMarks: 10, fieldKey: 'qaSession' }
  ]);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/groups`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGroups(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load groups');
    }
  };

  const filteredGroups = groups.filter(group => {
    const searchLower = searchQuery.toLowerCase();
    return group.groupId.toLowerCase().includes(searchLower) ||
           group.title.toLowerCase().includes(searchLower);
  });

  const displayedGroups = showAllGroups ? filteredGroups : filteredGroups.slice(0, 8);

  const toggleGroup = (groupId) => {
    if (selectedGroups.includes(groupId)) {
      setSelectedGroups(selectedGroups.filter(id => id !== groupId));
    } else {
      setSelectedGroups([...selectedGroups, groupId]);
    }
  };

  const selectAllGroups = () => {
    const filteredGroupIds = filteredGroups.map(g => g._id);
    const allFilteredSelected = filteredGroupIds.every(id => selectedGroups.includes(id));
    
    if (allFilteredSelected && filteredGroups.length > 0) {
      // Deselect all filtered groups
      setSelectedGroups(selectedGroups.filter(id => !filteredGroupIds.includes(id)));
    } else {
      // Select all filtered groups
      const newSelected = [...new Set([...selectedGroups, ...filteredGroupIds])];
      setSelectedGroups(newSelected);
    }
  };

  const handleCreate = async () => {
    if (!formData.reviewName.trim()) {
      Alert.alert('Error', 'Please enter a review name');
      return;
    }
    
    if (selectedGroups.length === 0 || !formData.scheduledDate) {
      Alert.alert('Error', 'Please select at least one group and enter scheduled date');
      return;
    }

    // Validate marking criteria
    const totalMarks = markingCriteria.reduce((sum, c) => sum + parseInt(c.maxMarks || 0), 0);
    if (totalMarks !== 100) {
      Alert.alert('Error', `Total marks must equal 100. Current total: ${totalMarks}`);
      return;
    }

    // Check if all criteria have names
    const hasEmptyCriteria = markingCriteria.some(c => !c.name.trim());
    if (hasEmptyCriteria) {
      Alert.alert('Error', 'Please fill in all marking criteria names');
      return;
    }

    setLoading(true);
    try {
      const promises = selectedGroups.map(groupId =>
        axios.post(
          `${API_URL}/admin/reviews`,
          {
            group: groupId,
            reviewName: formData.reviewName.trim(),
            reviewNo: 1, // Default value
            scheduledDate: formData.scheduledDate,
            status: 'in-progress',
            editWindowHours: 3, // Default 3 hours
            markingCriteria: markingCriteria.map(c => ({
              name: c.name.trim(),
              maxMarks: parseInt(c.maxMarks) || 0,
              fieldKey: c.fieldKey
            }))
          },
          { headers: { Authorization: `Bearer ${token}` } }
        )
      );
      
      await Promise.all(promises);
      Alert.alert('Success', `${selectedGroups.length} review(s) created successfully`);
      onBack();
    } catch (error) {
      console.error('Create review error:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create reviews');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={localStyles.safeArea} edges={['top']}>
      <ScrollView style={localStyles.container} contentContainerStyle={{paddingBottom: 40}} showsVerticalScrollIndicator={false}>
        {/* Modern Header */}
        <View style={localStyles.modernHeader}>
          <View style={localStyles.headerIconWrapper}>
            <FileText color="#2563eb" size={24} strokeWidth={2.5} />
          </View>
          <View style={localStyles.headerTextContainer}>
            <Text style={localStyles.headerTitle}>Create Review Session</Text>
            <Text style={localStyles.headerSubtitle}>Configure and schedule review for student groups</Text>
          </View>
        </View>

        {/* Quick Guide */}
        <View style={{
          backgroundColor: "#e3f2fd",
          marginHorizontal: 16,
          marginBottom: 16,
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderRadius: 12,
          borderLeftWidth: 4,
          borderLeftColor: "#2196F3"
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Info size={18} color="#1976D2" strokeWidth={2.5} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#1976D2", marginLeft: 8 }}>
              Quick Setup Guide
            </Text>
          </View>
          <Text style={{ fontSize: 13, color: "#1565C0", lineHeight: 20 }}>
            1️⃣ Name your review{"\n"}
            2️⃣ Set the scheduled date{"\n"}
            3️⃣ Configure marking criteria (must total 100){"\n"}
            4️⃣ Select student groups to review
          </Text>
        </View>

        {/* Review Details Section */}
        <View style={localStyles.sectionCard}>
          <View style={localStyles.sectionHeader}>
            <View style={[localStyles.sectionIconBadge, {backgroundColor: '#2563eb15'}]}>
              <FileText color="#2563eb" size={18} strokeWidth={2.5} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={localStyles.sectionTitle}>Review Details</Text>
              <Text style={localStyles.sectionSubtitle}>Basic information about the review</Text>
            </View>
          </View>

          <Text style={localStyles.inputLabel}>Review Name *</Text>
          <Text style={localStyles.inputHelper}>Choose a clear, descriptive name (e.g., "Review I", "Mid-term Review")</Text>
          <TextInput
            style={localStyles.modernInput}
            value={formData.reviewName}
            onChangeText={(text) => setFormData({ ...formData, reviewName: text })}
            placeholder="e.g., Review I, Mid-term Review"
            placeholderTextColor="#9ca3af"
          />

          <Text style={[localStyles.inputLabel, { marginTop: 16 }]}>Scheduled Date *</Text>
          <Text style={localStyles.inputHelper}>When will this review session take place?</Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={localStyles.datePickerButton}
          >
            <Calendar color="#2563eb" size={20} strokeWidth={2.5} />
            <Text style={[localStyles.datePickerText, formData.scheduledDate && {color: '#111827'}]}>
              {formData.scheduledDate ? new Date(formData.scheduledDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Select Date'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (date) {
                  setSelectedDate(date);
                  const formattedDate = date.toISOString().split('T')[0];
                  setFormData({ ...formData, scheduledDate: formattedDate });
                }
              }}
            />
          )}
        </View>

        {/* Marking Criteria Section */}
        <View style={localStyles.sectionCard}>
          <View style={localStyles.sectionHeader}>
            <View style={[localStyles.sectionIconBadge, {backgroundColor: '#0d948815'}]}>
              <CheckSquare color="#0d9488" size={18} strokeWidth={2.5} />
            </View>
            <View style={{flex: 1}}>
              <Text style={localStyles.sectionTitle}>Marking Criteria</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <Text style={localStyles.sectionSubtitle}>
                  Total: {markingCriteria.reduce((sum, c) => sum + parseInt(c.maxMarks || 0), 0)}/100 marks
                </Text>
                {markingCriteria.reduce((sum, c) => sum + parseInt(c.maxMarks || 0), 0) === 100 && (
                  <View style={{ marginLeft: 8, backgroundColor: '#e8f5e9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 }}>
                    <Text style={{ fontSize: 11, color: '#2e7d32', fontWeight: '600' }}>✓ Valid</Text>
                  </View>
                )}
                {markingCriteria.reduce((sum, c) => sum + parseInt(c.maxMarks || 0), 0) !== 100 && markingCriteria.reduce((sum, c) => sum + parseInt(c.maxMarks || 0), 0) > 0 && (
                  <View style={{ marginLeft: 8, backgroundColor: '#ffebee', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 }}>
                    <Text style={{ fontSize: 11, color: '#c62828', fontWeight: '600' }}>⚠ Must = 100</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          <View style={{
            backgroundColor: "#fff9e6",
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 8,
            marginBottom: 16,
            borderLeftWidth: 3,
            borderLeftColor: "#ffb300"
          }}>
            <Text style={{ fontSize: 12, color: "#8b6914", lineHeight: 18 }}>
              💡 Define evaluation criteria and assign marks. The total must equal 100.
            </Text>
          </View>

          {markingCriteria.map((criteria, index) => {
            const isOverLimit = markingCriteria.reduce((sum, c) => sum + parseInt(c.maxMarks || 0), 0) > 100;
            return (
            <View key={index} style={[localStyles.criteriaCard, isOverLimit && { borderColor: '#ef4444' }]}>
              <View style={localStyles.criteriaHeader}>
                <View style={localStyles.criteriaBadge}>
                  <Text style={localStyles.criteriaBadgeText}>{index + 1}</Text>
                </View>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#666', flex: 1, marginLeft: 8 }}>
                  Criterion {index + 1}
                </Text>
                {markingCriteria.length > 1 && (
                  <TouchableOpacity
                    onPress={() => {
                      const updated = markingCriteria.filter((_, i) => i !== index);
                      setMarkingCriteria(updated);
                    }}
                    style={localStyles.removeButton}
                  >
                    <Trash2 color="#ef4444" size={16} strokeWidth={2.5} />
                  </TouchableOpacity>
                )}
              </View>
              <Text style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>Criteria Name *</Text>
              <TextInput
                style={localStyles.modernInput}
                value={criteria.name}
                onChangeText={(text) => {
                  const updated = [...markingCriteria];
                  updated[index].name = text;
                  setMarkingCriteria(updated);
                }}
                placeholder="e.g., System Study, Presentation Skills"
                placeholderTextColor="#9ca3af"
              />
              <Text style={{ fontSize: 12, color: '#666', marginBottom: 6, marginTop: 10 }}>Maximum Marks *</Text>
              <TextInput
                style={localStyles.modernInput}
                value={criteria.maxMarks.toString()}
                onChangeText={(text) => {
                  const updated = [...markingCriteria];
                  updated[index].maxMarks = parseInt(text) || 0;
                  setMarkingCriteria(updated);
                }}
                placeholder="0"
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />
            </View>
          )})}

          <TouchableOpacity
            onPress={() => {
              setMarkingCriteria([
                ...markingCriteria,
                { name: '', maxMarks: 0, fieldKey: `criteria${markingCriteria.length + 1}` }
              ]);
            }}
            style={localStyles.addCriteriaButton}
          >
            <Plus color="#0d9488" size={20} strokeWidth={2.5} />
            <Text style={localStyles.addCriteriaText}>Add Criteria</Text>
          </TouchableOpacity>
        </View>

        {/* Select Groups Section */}
        <View style={localStyles.sectionCard}>
          <View style={localStyles.sectionHeader}>
            <View style={[localStyles.sectionIconBadge, {backgroundColor: '#05966915'}]}>
              <Users color="#059669" size={18} strokeWidth={2.5} />
            </View>
            <View style={{flex: 1}}>
              <Text style={localStyles.sectionTitle}>Select Groups</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <Text style={localStyles.sectionSubtitle}>
                  {selectedGroups.length} group{selectedGroups.length !== 1 ? 's' : ''} selected
                </Text>
                {selectedGroups.length > 0 && (
                  <View style={{ marginLeft: 8, backgroundColor: '#e8f5e9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 }}>
                    <Text style={{ fontSize: 11, color: '#2e7d32', fontWeight: '600' }}>✓ Ready</Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity 
              onPress={selectAllGroups}
              style={localStyles.selectAllButton}
            >
              <Text style={localStyles.selectAllText}>
                {filteredGroups.length > 0 && filteredGroups.every(g => selectedGroups.includes(g._id)) ? 'Clear' : 'Select All'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>Search and select groups to include in this review *</Text>

          <TextInput
            style={localStyles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by Group ID or Title..."
            placeholderTextColor="#9ca3af"
          />

          {filteredGroups.length === 0 ? (
            <View style={localStyles.noDataContainer}>
              <Text style={localStyles.noDataText}>
                {searchQuery ? 'No groups match your search' : 'No groups available'}
              </Text>
            </View>
          ) : (
            <>
              <ScrollView 
                style={localStyles.groupsList}
                nestedScrollEnabled={true}
              >
                {displayedGroups.map((group) => (
                  <TouchableOpacity
                    key={group._id}
                    style={[
                      localStyles.groupItem,
                      selectedGroups.includes(group._id) && localStyles.groupItemSelected
                    ]}
                    onPress={() => toggleGroup(group._id)}
                    activeOpacity={0.7}
                  >
                    <View style={[
                      localStyles.checkbox,
                      selectedGroups.includes(group._id) && localStyles.checkboxSelected
                    ]}>
                      {selectedGroups.includes(group._id) && (
                        <Text style={localStyles.checkmark}>✓</Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={localStyles.groupTitle}>{group.groupId}</Text>
                      <Text style={localStyles.groupSubtitle} numberOfLines={1}>
                        {group.title}
                      </Text>
                      <Text style={localStyles.groupMeta}>
                        {group.students?.length || 0} students • {group.supervisor?.name || 'N/A'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {filteredGroups.length > 8 && (
                <TouchableOpacity
                  onPress={() => setShowAllGroups(!showAllGroups)}
                  style={localStyles.showMoreButton}
                >
                  <Text style={localStyles.showMoreText}>
                    {showAllGroups 
                      ? '▲ Show Less' 
                      : `▼ Show ${filteredGroups.length - 8} More (${filteredGroups.length} total)`
                    }
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleCreate}
          disabled={loading}
          activeOpacity={0.8}
          style={localStyles.submitButtonWrapper}
        >
          <LinearGradient
            colors={['#3b82f6', '#2563eb']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={localStyles.submitButton}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={localStyles.submitButtonText}>
                Create Review{selectedGroups.length > 1 ? `s (${selectedGroups.length})` : ''}
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const localStyles = StyleSheet.create({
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
  sectionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputHelper: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 16,
  },
  modernInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    marginBottom: 12,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
    gap: 10,
  },
  datePickerText: {
    fontSize: 15,
    color: '#9ca3af',
    flex: 1,
  },
  criteriaCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  criteriaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  criteriaBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#0d9488',
    justifyContent: 'center',
    alignItems: 'center',
  },
  criteriaBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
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
  addCriteriaButton: {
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
    gap: 8,
  },
  addCriteriaText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0d9488',
  },
  selectAllButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  selectAllText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
  },
  groupsList: {
    maxHeight: 300,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    backgroundColor: '#f9fafb',
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  groupItemSelected: {
    backgroundColor: '#eff6ff',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  groupTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  groupSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 2,
  },
  groupMeta: {
    fontSize: 11,
    color: '#9ca3af',
  },
  noDataContainer: {
    padding: 32,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  showMoreButton: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  showMoreText: {
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '600',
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
});

export default CreateReview;
