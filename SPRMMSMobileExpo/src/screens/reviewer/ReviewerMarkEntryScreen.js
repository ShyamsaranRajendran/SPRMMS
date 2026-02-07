import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react-native';
import axios from 'axios';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ReviewerMarkEntryScreen = ({ review, onBack, token, user }) => {
  const [students, setStudents] = useState([]);
  const [currentStudentIndex, setCurrentStudentIndex] = useState(0);
  const [marks, setMarks] = useState({});
  const [reviewComments, setReviewComments] = useState(''); // Review-level comments
  const [markingCriteria, setMarkingCriteria] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [savedMarks, setSavedMarks] = useState({});
  const [editWindowExpired, setEditWindowExpired] = useState(false);
  const [remainingEditTime, setRemainingEditTime] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [commentsSubmitted, setCommentsSubmitted] = useState(false);

  useEffect(() => {
    // Initialize criteria from review or use defaults
    const criteria = review.markingCriteria || [
      { name: 'System Study and Scope', maxMarks: 20, fieldKey: 'systemStudy' },
      { name: 'Dataset Selection & Usage', maxMarks: 20, fieldKey: 'datasetSelection' },
      { name: 'Module Implementation', maxMarks: 30, fieldKey: 'moduleImplementation' },
      { name: 'Presentation Skills', maxMarks: 20, fieldKey: 'presentationSkills' },
      { name: 'Q&A Session', maxMarks: 10, fieldKey: 'qaSession' }
    ];
    setMarkingCriteria(criteria);
    
    // Initialize empty marks
    const initialMarks = {};
    criteria.forEach(c => {
      initialMarks[c.fieldKey] = '';
    });
    setMarks(initialMarks);
    
    fetchStudentsAndMarks();
    fetchReviewComments();
    checkEditWindow();
  }, []);

  const checkEditWindow = () => {
    if (review.status === 'completed' && review.completedAt) {
      const completedTime = new Date(review.completedAt);
      const editWindowMs = (review.editWindowHours || 3) * 60 * 60 * 1000;
      const editDeadline = new Date(completedTime.getTime() + editWindowMs);
      const now = new Date();
      
      if (now > editDeadline) {
        setEditWindowExpired(true);
        setRemainingEditTime(null);
      } else {
        const remainingMs = editDeadline - now;
        const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
        const remainingMinutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
        setRemainingEditTime({ hours: remainingHours, minutes: remainingMinutes });
        setEditWindowExpired(false);
      }
    }
  };

  const fetchReviewComments = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/reviewer/reviews/${review._id}/comments`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.myComments) {
        setReviewComments(response.data.myComments.comments || '');
        setCommentsSubmitted(true);
      }
    } catch (error) {
      console.error('Error loading review comments:', error);
    }
  };

  const saveReviewComments = async () => {
    // Comments are optional for everyone
    if (!reviewComments.trim()) {
      return true;
    }

    try {
      await axios.post(
        `${API_URL}/reviewer/reviews/${review._id}/comments`,
        { comments: reviewComments },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCommentsSubmitted(true);
      return true;
    } catch (error) {
      console.error('Error saving comments:', error);
      Alert.alert('Error', 'Failed to save comments');
      return false;
    }
  };

  const fetchStudentsAndMarks = async () => {
    try {
      // Students are already in the review.group object
      if (!review.group) {
        Alert.alert('Error', 'Group data not available');
        setLoadingData(false);
        return;
      }
      const groupStudents = review.group.students || [];
      setStudents(groupStudents);
      
      if (groupStudents.length > 0) {
        await loadMarksForStudent(groupStudents[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load students');
    } finally {
      setLoadingData(false);
    }
  };

  const loadMarksForStudent = async (student) => {
    try {
      const response = await axios.get(
        `${API_URL}/reviewer/reviews/${review._id}/my-marks`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const existingMark = response.data.find(
        m => m.student?.regNo === student.regNo
      );

      if (existingMark) {
        const loadedMarks = {};
        markingCriteria.forEach(criteria => {
          loadedMarks[criteria.fieldKey] = existingMark.marks?.[criteria.fieldKey]?.toString() || '';
        });
        setMarks(loadedMarks);
        setSavedMarks(loadedMarks);
        setHasUnsavedChanges(false);
        setIsLocked(existingMark.locked || false);
      } else {
        const emptyMarks = {};
        markingCriteria.forEach(criteria => {
          emptyMarks[criteria.fieldKey] = '';
        });
        setMarks(emptyMarks);
        setSavedMarks(emptyMarks);
        setHasUnsavedChanges(false);
        setIsLocked(false);
      }
    } catch (error) {
      console.error('Error loading marks:', error);
    }
  };

  const calculateTotal = () => {
    let total = 0;
    markingCriteria.forEach(criteria => {
      total += parseInt(marks[criteria.fieldKey]) || 0;
    });
    return total;
  };

  const validateMarks = () => {
    for (const criteria of markingCriteria) {
      const value = parseInt(marks[criteria.fieldKey]);
      if (isNaN(value) || value < 0 || value > criteria.maxMarks) {
        return `${criteria.name} must be 0-${criteria.maxMarks}`;
      }
    }
    return null;
  };

  const handleSubmit = async () => {
    const error = validateMarks();
    if (error) {
      Alert.alert('Validation Error', error);
      return;
    }

    setLoading(true);
    try {
      const currentStudent = students[currentStudentIndex];
      
      // Convert marks to integers
      const submittedMarks = {};
      markingCriteria.forEach(criteria => {
        submittedMarks[criteria.fieldKey] = parseInt(marks[criteria.fieldKey]) || 0;
      });
      
      await axios.post(
        `${API_URL}/reviewer/reviews/${review._id}/marks`,
        {
          student: {
            _id: currentStudent._id,
            name: currentStudent.name,
            regNo: currentStudent.regNo,
            email: currentStudent.email
          },
          marks: submittedMarks
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSavedMarks(marks);
      setHasUnsavedChanges(false);
      setIsLocked(true);

      // Check if this was the last student
      if (currentStudentIndex === students.length - 1) {
        // Save review-level comments before completing (optional)
        await saveReviewComments();
        
        // Update review status to completed for this reviewer
        try {
          await axios.put(
            `${API_URL}/reviewer/reviews/${review._id}/complete`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (err) {
          // Could not update review status
        }
        
        Alert.alert(
          'Complete', 
          `All ${students.length} students marks submitted successfully!`,
          [{ text: 'OK', onPress: onBack }]
        );
      } else {
        Alert.alert('Success', 'Marks saved successfully');
        const nextIndex = currentStudentIndex + 1;
        setCurrentStudentIndex(nextIndex);
        await loadMarksForStudent(students[nextIndex]);
      }
    } catch (error) {
      // Check if marks are locked
      if (error.response?.status === 403 && error.response?.data?.locked) {
        Alert.alert(
          'Marks Locked',
          'These marks have been locked and cannot be modified.',
          [{ text: 'OK', onPress: () => setIsLocked(true) }]
        );
      }
      // Check if it's an edit window error
      else if (error.response?.status === 403 && error.response?.data?.editWindowHours) {
        const { editWindowHours, hoursElapsed } = error.response.data;
        Alert.alert(
          'Edit Window Expired',
          `This review was completed ${hoursElapsed} hours ago. Marks can only be edited within ${editWindowHours} hours of completion.\n\nPlease contact the administrator if you need to make changes.`,
          [{ text: 'OK', onPress: () => setEditWindowExpired(true) }]
        );
      } else {
        Alert.alert('Error', error.response?.data?.message || 'Failed to submit marks');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePrevious = async () => {
    if (hasUnsavedChanges) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved marks. Do you want to save before moving?',
        [
          { text: 'Discard', onPress: async () => {
            const prevIndex = currentStudentIndex - 1;
            setCurrentStudentIndex(prevIndex);
            await loadMarksForStudent(students[prevIndex]);
          }},
          { text: 'Cancel', style: 'cancel' },
          { text: 'Save', onPress: async () => {
            await handleSubmit();
            if (currentStudentIndex > 0) {
              const prevIndex = currentStudentIndex - 1;
              setCurrentStudentIndex(prevIndex);
              await loadMarksForStudent(students[prevIndex]);
            }
          }}
        ]
      );
    } else if (currentStudentIndex > 0) {
      const prevIndex = currentStudentIndex - 1;
      setCurrentStudentIndex(prevIndex);
      await loadMarksForStudent(students[prevIndex]);
    }
  };

  const handleNext = async () => {
    if (hasUnsavedChanges) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved marks. Do you want to save before moving?',
        [
          { text: 'Discard', onPress: async () => {
            const nextIndex = currentStudentIndex + 1;
            setCurrentStudentIndex(nextIndex);
            await loadMarksForStudent(students[nextIndex]);
          }},
          { text: 'Cancel', style: 'cancel' },
          { text: 'Save', onPress: async () => {
            await handleSubmit();
            if (currentStudentIndex < students.length - 1) {
              const nextIndex = currentStudentIndex + 1;
              setCurrentStudentIndex(nextIndex);
              await loadMarksForStudent(students[nextIndex]);
            }
          }}
        ]
      );
    } else if (currentStudentIndex < students.length - 1) {
      const nextIndex = currentStudentIndex + 1;
      setCurrentStudentIndex(nextIndex);
      await loadMarksForStudent(students[nextIndex]);
    }
  };

  if (loadingData) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
        <ActivityIndicator size="large" color="#2c3e50" style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  const currentStudent = students[currentStudentIndex];
  const total = calculateTotal();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      
      {/* HEADER */}
      <View style={{
        paddingHorizontal: 16,
        paddingVertical: 14,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#ffffff",
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2
      }}>
        <TouchableOpacity onPress={onBack} style={{ padding: 4 }}>
          <ChevronLeft size={24} color="#333" strokeWidth={2} />
        </TouchableOpacity>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={{ fontSize: 17, fontWeight: "600", color: "#1a1a1a" }}>
            {review.reviewName}
          </Text>
          <Text style={{ fontSize: 11, color: "#999", marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 }}>
            {review.group?.groupId}
          </Text>
        </View>

        <View style={{ width: 32 }} />
      </View>

      {/* MAIN CONTENT */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 120 }}>
        
        {/* EDIT WINDOW WARNINGS */}
        {editWindowExpired && (
          <View style={{ backgroundColor: '#FFEBEE', padding: 12, marginHorizontal: 16, marginTop: 12, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#F44336' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 }}>
              <AlertCircle size={16} color="#C62828" strokeWidth={2.5} />
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#C62828' }}>
                Edit Window Expired
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: '#D32F2F' }}>
              This review was completed more than {review.editWindowHours || 3} hours ago. Contact your administrator if you need to make changes.
            </Text>
          </View>
        )}

        {!editWindowExpired && remainingEditTime && review.status === 'completed' && (
          <View style={{ backgroundColor: '#FFF3E0', padding: 12, marginHorizontal: 16, marginTop: 12, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#FF9800' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 }}>
              <AlertCircle size={16} color="#E65100" strokeWidth={2.5} />
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#E65100' }}>
                Limited Edit Window
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: '#F57C00' }}>
              You have {remainingEditTime.hours}h {remainingEditTime.minutes}m remaining to edit marks.
            </Text>
          </View>
        )}

        {/* STUDENT HEADER */}
        <View style={{
          padding: 18,
          backgroundColor: "#f8f9fa",
          marginTop: 12
        }}>
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#1a1a1a" }}>
            {currentStudent?.name}
          </Text>

          <View style={{
            alignSelf: "flex-start",
            backgroundColor: "#ffffff",
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 6,
            marginTop: 10,
            borderWidth: 1,
            borderColor: "#e0e0e0"
          }}>
            <Text style={{ fontSize: 11, color: "#666", fontWeight: "600", letterSpacing: 0.5 }}>
              {currentStudent?.regNo}
            </Text>
          </View>

          <Text style={{ marginTop: 12, fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: 0.5 }}>
            Student {currentStudentIndex + 1} of {students.length}
          </Text>
          
          {isLocked && (
            <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: '#e8f5e9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, alignSelf: 'flex-start' }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#4caf50', marginRight: 8 }} />
              <Text style={{ fontSize: 12, color: '#2e7d32', fontWeight: '600' }}>Marks Locked</Text>
            </View>
          )}
        </View>
        
        {/* MARKING CRITERIA */}
        <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: "#1a1a1a", marginBottom: 18, borderBottomWidth: 2, borderBottomColor: "#2c3e50", paddingBottom: 8 }}>
          Marking Criteria
        </Text>

        {markingCriteria.map((criteria, index) => (
          <View key={criteria.fieldKey} style={{ marginBottom: 20 }}>
            <View style={{ 
              flexDirection: "row", 
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
              paddingHorizontal: 4
            }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#333", flex: 1 }}>
                {index + 1}. {criteria.name}
              </Text>
              <Text style={{ fontSize: 12, color: "#999", marginLeft: 8 }}>
                Max: {criteria.maxMarks}
              </Text>
            </View>

            <TextInput
              style={{
                backgroundColor: isLocked || editWindowExpired ? "#f5f5f5" : "#fff",
                borderWidth: 1,
                borderColor: isLocked || editWindowExpired ? "#e0e0e0" : "#ddd",
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontSize: 15,
                fontWeight: "600",
                color: isLocked || editWindowExpired ? "#999" : "#1a1a1a"
              }}
              value={marks[criteria.fieldKey] || ""}
              onChangeText={text => {
                setMarks({ ...marks, [criteria.fieldKey]: text });
                setHasUnsavedChanges(true);
              }}
              keyboardType="numeric"
              placeholder={isLocked ? "Locked" : "Enter marks"}
              placeholderTextColor="#ccc"
              editable={!isLocked && !editWindowExpired}
            />
          </View>
        ))}

        </View>

        {/* REVIEW COMMENTS - Separate section for review-level feedback */}
        <View style={{ paddingHorizontal: 16, marginTop: 30, backgroundColor: '#f0f9ff', paddingVertical: 20, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 4, height: 20, backgroundColor: '#2196F3', borderRadius: 2, marginRight: 12 }} />
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#1a1a1a" }}>
              Review Comments
            </Text>
            <Text style={{ fontSize: 12, color: "#666", fontWeight: "400", marginLeft: 8 }}>(Optional)</Text>
          </View>
          
          <Text style={{ fontSize: 12, color: "#666", marginBottom: 12 }}>
            Provide overall feedback for this review session. This applies to the entire group presentation.
          </Text>

          <TextInput
            style={{
              backgroundColor: commentsSubmitted ? "#f5f5f5" : "#ffffff",
              borderRadius: 8,
              padding: 16,
              minHeight: 140,
              borderWidth: 1,
              borderColor: commentsSubmitted ? "#e0e0e0" : "#2196F3",
              fontSize: 14,
              lineHeight: 20,
              color: commentsSubmitted ? "#999" : "#1a1a1a"
            }}
            multiline
            value={reviewComments}
            onChangeText={text => {
              if (text.length <= 500) {
                setReviewComments(text);
              }
            }}
            placeholder={commentsSubmitted ? "Comments submitted" : "Enter overall feedback for the review session..."}
            placeholderTextColor="#aaa"
            textAlignVertical="top"
            editable={!commentsSubmitted}
            maxLength={500}
          />
          <Text style={{ fontSize: 11, color: '#666', marginTop: 8, textAlign: 'right' }}>
            {reviewComments.length}/500 characters
          </Text>

          {commentsSubmitted && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: '#e8f5e9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#4caf50', marginRight: 8 }} />
              <Text style={{ fontSize: 12, color: '#2e7d32', fontWeight: '600' }}>Comments Submitted</Text>
            </View>
          )}

          {!commentsSubmitted && (
            <TouchableOpacity
              onPress={saveReviewComments}
              disabled={loading}
              style={{
                backgroundColor: loading ? "#ccc" : "#2196F3",
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
                marginTop: 12,
                alignSelf: 'flex-start'
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: 14 }}>
                {loading ? 'Saving...' : 'Save Comments'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

      </ScrollView>

      {/* FLOATING STUDENT NAV */}
      <View style={{
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 12,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0"
      }}>
        <TouchableOpacity 
          onPress={handlePrevious} 
          disabled={currentStudentIndex === 0}
          style={{ padding: 6 }}
        >
          <ChevronLeft size={24} color={currentStudentIndex === 0 ? "#ddd" : "#666"} strokeWidth={2} />
        </TouchableOpacity>

        <View style={{ flexDirection: "row", marginHorizontal: 16, flexWrap: "wrap", justifyContent: "center", maxWidth: 250 }}>
          {students.map((s, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={async () => {
                if (hasUnsavedChanges) {
                  Alert.alert(
                    'Unsaved Changes',
                    'You have unsaved marks. Do you want to save before moving?',
                    [
                      { text: 'Discard', onPress: async () => {
                        setCurrentStudentIndex(idx);
                        await loadMarksForStudent(students[idx]);
                      }},
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Save', onPress: async () => {
                        await handleSubmit();
                        setCurrentStudentIndex(idx);
                        await loadMarksForStudent(students[idx]);
                      }}
                    ]
                  );
                } else {
                  setCurrentStudentIndex(idx);
                  await loadMarksForStudent(students[idx]);
                }
              }}
              style={{
                width: 36,
                height: 36,
                marginHorizontal: 4,
                marginVertical: 2,
                borderRadius: 18,
                backgroundColor: idx === currentStudentIndex ? "#2c3e50" : "#ecf0f1",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: idx === currentStudentIndex ? 0 : 1,
                borderColor: "#ddd"
              }}
            >
              <Text style={{ 
                color: idx === currentStudentIndex ? "#fff" : "#666",
                fontWeight: "600",
                fontSize: 13
              }}>
                {idx + 1}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          onPress={handleNext} 
          disabled={currentStudentIndex === students.length - 1}
          style={{ padding: 6 }}
        >
          <ChevronRight size={24} color={currentStudentIndex === students.length - 1 ? "#ddd" : "#666"} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      {/* BOTTOM SUBMIT BAR */}
      <View style={{
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#ffffff",
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 3
      }}>
        <View>
          <Text style={{ fontSize: 11, color: "#999", fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
            Total Score
          </Text>
          <Text style={{ fontSize: 32, fontWeight: "700", color: "#1a1a1a" }}>
            {total}<Text style={{ fontSize: 18, color: "#999", fontWeight: "500" }}> / {markingCriteria.reduce((sum, c) => sum + c.maxMarks, 0)}</Text>
          </Text>
          {hasUnsavedChanges && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#f39c12" }} />
              <Text style={{ fontSize: 10, color: "#f39c12", fontWeight: "600", textTransform: "uppercase" }}>Unsaved</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading || editWindowExpired || isLocked}
          style={{
            backgroundColor: (loading || editWindowExpired || isLocked) ? "#ccc" : (currentStudentIndex === students.length - 1 ? "#27ae60" : "#2c3e50"),
            paddingHorizontal: 28,
            paddingVertical: 14,
            borderRadius: 8,
            elevation: 2
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : editWindowExpired ? (
            <Text style={{ color: "#666", fontSize: 14, fontWeight: "600" }}>Locked</Text>
          ) : (
            <Text style={{ color: "#fff", fontSize: 15, fontWeight: "600" }}>
              {currentStudentIndex === students.length - 1 ? "Submit All" : "Save & Next"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ReviewerMarkEntryScreen;
