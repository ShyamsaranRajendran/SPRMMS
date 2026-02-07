import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {ChevronLeft} from 'lucide-react-native';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ReviewerGroupDetailsScreen = ({ group, onBack, onNavigate, token }) => {
  const [reviews, setReviews] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reviewStats, setReviewStats] = useState({});

  useEffect(() => {
    fetchGroupDetails();
  }, []);

  const fetchGroupDetails = async () => {
    try {
      const [reviewsRes, groupRes] = await Promise.all([
        axios.get(`${API_URL}/reviewer/groups/${group._id}/reviews`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/reviewer/groups`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      
      setReviews(reviewsRes.data);
      const currentGroup = groupRes.data.find(g => g._id === group._id);
      setStudents(currentGroup?.students || []);

      // Fetch detailed stats for each review
      const stats = {};
      for (const review of reviewsRes.data) {
        const marksRes = await axios.get(`${API_URL}/reviewer/reviews/${review._id}/marks`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const marks = marksRes.data;
        const reviewerStats = {};
        const studentAverages = {};
        
        // Group marks by reviewer
        marks.forEach(mark => {
          const reviewerName = mark.reviewer?.name || 'Unknown';
          if (!reviewerStats[reviewerName]) {
            reviewerStats[reviewerName] = {
              count: 0,
              students: []
            };
          }
          reviewerStats[reviewerName].count++;
          reviewerStats[reviewerName].students.push({
            name: mark.student?.name,
            regNo: mark.student?.regNo,
            total: mark.total,
            marks: mark.marks,
            comments: mark.comments
          });

          // Calculate student averages
          const studentRegNo = mark.student?.regNo;
          if (studentRegNo) {
            if (!studentAverages[studentRegNo]) {
              studentAverages[studentRegNo] = {
                name: mark.student?.name,
                regNo: studentRegNo,
                totalMarks: 0,
                count: 0,
                average: 0
              };
            }
            studentAverages[studentRegNo].totalMarks += mark.total;
            studentAverages[studentRegNo].count++;
            studentAverages[studentRegNo].average = (studentAverages[studentRegNo].totalMarks / studentAverages[studentRegNo].count).toFixed(2);
          }
        });

        stats[review._id] = {
          totalMarks: marks.length,
          totalStudents: currentGroup?.students.length || 0,
          reviewerStats,
          studentAverages,
          allMarks: marks
        };
      }
      
      setReviewStats(stats);
    } catch (error) {
      console.error('Error fetching group details:', error);
      Alert.alert('Error', 'Failed to load group details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchGroupDetails();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft color="#007AFF" size={24} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Group Details</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.card}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          <Text style={styles.groupId}>Group ID: {group.groupId}</Text>
          <Text style={styles.groupInfo}>Panel: {group.panelNumber}</Text>
          <Text style={styles.groupInfo}>
            Supervisor: {group.supervisor?.name || 'N/A'}
          </Text>
          {group.reviewers && group.reviewers.length > 0 && (
            <View style={{ marginTop: 8, backgroundColor: '#f5f5f5', padding: 8, borderRadius: 4 }}>
              <Text style={[styles.groupInfo, { fontWeight: 'bold', marginBottom: 4 }]}>
                Reviewers ({group.reviewers.length}):
              </Text>
              {group.reviewers.map((reviewer, idx) => (
                <Text key={idx} style={[styles.groupInfo, { fontSize: 12, marginLeft: 8 }]}>
                  • {reviewer.name}
                </Text>
              ))}
            </View>
          )}
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 50 }} />
        ) : (
          <>
            <Text style={styles.sectionTitle}>Students ({students.length})</Text>
            {students.map((student, index) => (
              <View key={student._id || index} style={styles.card}>
                <Text style={styles.groupTitle}>{student.name}</Text>
                <Text style={styles.groupInfo}>Reg No: {student.regNo}</Text>
                <Text style={styles.groupInfo}>Email: {student.email}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
            {reviews.map((review, reviewIndex) => {
              const stats = reviewStats[review._id] || {};
              const reviewerStats = stats.reviewerStats || {};
              const totalStudents = stats.totalStudents || 0;
              const totalMarks = stats.totalMarks || 0;
              const completionPercentage = totalStudents > 0 
                ? Math.round((totalMarks / (totalStudents * Object.keys(reviewerStats).length)) * 100) 
                : 0;

              return (
                <View key={`review-${review._id}-${reviewIndex}`} style={styles.card}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.groupTitle}>{review.reviewName}</Text>
                    <View style={[
                      styles.statusBadge,
                      review.status === 'completed' ? styles.statusCompleted : 
                      review.status === 'in-progress' ? styles.statusProgress : 
                      styles.statusPending
                    ]}>
                      <Text style={styles.statusText}>{review.status}</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.groupInfo}>
                    Scheduled: {new Date(review.scheduledDate).toLocaleDateString()}
                  </Text>

                  {/* Student Averages */}
                  {stats.studentAverages && Object.keys(stats.studentAverages).length > 0 && (
                    <View style={{ marginTop: 12, padding: 12, backgroundColor: '#E8F5E9', borderRadius: 6 }}>
                      <Text style={[styles.groupInfo, { fontWeight: 'bold', marginBottom: 8, color: '#2E7D32' }]}>
                        📊 Student Averages (from all reviewers)
                      </Text>
                      {Object.values(stats.studentAverages).map((student, idx) => (
                        <View key={`student-avg-${review._id}-${student.regNo}-${idx}`} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: '#C8E6C9' }}>
                          <View>
                            <Text style={[styles.groupInfo, { fontWeight: '600', fontSize: 13 }]}>
                              {student.name}
                            </Text>
                            <Text style={[styles.groupInfo, { fontSize: 11, color: '#666' }]}>
                              {student.regNo} • {student.count} reviewer{student.count > 1 ? 's' : ''}
                            </Text>
                          </View>
                          <View style={{ backgroundColor: '#4CAF50', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 }}>
                            <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>
                              {student.average}/100
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Overall Progress */}
                  <View style={{ marginTop: 12, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 6 }}>
                    <Text style={[styles.groupInfo, { fontWeight: 'bold', marginBottom: 8 }]}>
                      Overall Progress
                    </Text>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { width: `${completionPercentage}%`, backgroundColor: completionPercentage === 100 ? '#4CAF50' : '#2196F3' }
                        ]} 
                      />
                    </View>
                    <Text style={[styles.groupInfo, { fontSize: 12, marginTop: 4 }]}>
                      {totalMarks} / {totalStudents * Object.keys(reviewerStats).length} marks entered ({completionPercentage}%)
                    </Text>
                  </View>

                  {/* Reviewer-wise Status */}
                  {Object.keys(reviewerStats).length > 0 && (
                    <View style={{ marginTop: 12, padding: 12, backgroundColor: '#E3F2FD', borderRadius: 6 }}>
                      <Text style={[styles.groupInfo, { fontWeight: 'bold', marginBottom: 8 }]}>
                        Team Review Status
                      </Text>
                      {Object.entries(reviewerStats).map(([reviewerName, data], idx) => (
                        <View key={`reviewer-${review._id}-${reviewerName}-${idx}`} style={{ marginBottom: 8 }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={[styles.groupInfo, { fontWeight: '600', fontSize: 13 }]}>
                              {reviewerName}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <Text style={[styles.groupInfo, { fontSize: 12, marginRight: 8 }]}>
                                {data.count}/{totalStudents}
                              </Text>
                              {data.count === totalStudents ? (
                                <Text style={{ color: '#4CAF50', fontSize: 16 }}>✓</Text>
                              ) : (
                                <Text style={{ color: '#FF9800', fontSize: 16 }}>⏳</Text>
                              )}
                            </View>
                          </View>
                          
                          {/* Student-wise marks for this reviewer */}
                          {data.students.length > 0 && (
                            <View style={{ marginTop: 4, marginLeft: 8 }}>
                              {data.students.map((student, sIdx) => (
                                <View key={`marks-${review._id}-${reviewerName}-${student.regNo}-${sIdx}`} style={{ marginTop: 4, paddingLeft: 8, borderLeftWidth: 2, borderLeftColor: '#2196F3' }}>
                                  <Text style={[styles.groupInfo, { fontSize: 11, fontWeight: '600' }]}>
                                    {student.name} ({student.regNo})
                                  </Text>
                                  <Text style={[styles.groupInfo, { fontSize: 11, color: '#1976D2' }]}>
                                    Total: {student.total}/{review.markingCriteria ? review.markingCriteria.reduce((sum, c) => sum + c.maxMarks, 0) : 100}
                                  </Text>
                                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>
                                    {review.markingCriteria ? (
                                      review.markingCriteria.map((criteria, cIdx) => (
                                        <Text key={`criteria-${cIdx}`} style={{ fontSize: 10, color: '#666', marginRight: 8 }}>
                                          {criteria.name.split(' ').map(w => w[0]).join('')}: {student.marks?.[criteria.fieldKey]}/{criteria.maxMarks}
                                        </Text>
                                      ))
                                    ) : (
                                      <>
                                        <Text style={{ fontSize: 10, color: '#666', marginRight: 8 }}>
                                          SS: {student.marks?.systemStudy}/20
                                        </Text>
                                        <Text style={{ fontSize: 10, color: '#666', marginRight: 8 }}>
                                          DS: {student.marks?.datasetSelection}/20
                                        </Text>
                                        <Text style={{ fontSize: 10, color: '#666', marginRight: 8 }}>
                                          MI: {student.marks?.moduleImplementation}/30
                                        </Text>
                                        <Text style={{ fontSize: 10, color: '#666', marginRight: 8 }}>
                                          PS: {student.marks?.presentationSkill}/20
                                        </Text>
                                        <Text style={{ fontSize: 10, color: '#666' }}>
                                          Q&A: {student.marks?.qa}/10
                                        </Text>
                                      </>
                                    )}
                                  </View>
                                  {student.comments && (
                                    <Text style={{ fontSize: 10, color: '#666', fontStyle: 'italic', marginTop: 2 }}>
                                      💬 {student.comments.substring(0, 60)}{student.comments.length > 60 ? '...' : ''}
                                    </Text>
                                  )}
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  
                </View>
              );
            })}

            {reviews.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No reviews scheduled yet</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ReviewerGroupDetailsScreen;
