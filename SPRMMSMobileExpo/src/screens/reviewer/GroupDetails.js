import React, {useState, useEffect} from 'react';
import {View, StyleSheet, ScrollView, Alert, Text, TouchableOpacity} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  ActivityIndicator,
  List,
  FAB,
  Dialog,
  Portal,
  TextInput as PaperInput,
} from 'react-native-paper';
import {getGroupReviews, createReview} from '../../services/api';
import axios from 'axios';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const GroupDetails = ({route, navigation}) => {
  const {group, token} = route.params;
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [newReviewNo, setNewReviewNo] = useState('1');
  const [studentStats, setStudentStats] = useState({});

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await getGroupReviews(group._id);
      setReviews(data);
      
      // Fetch marks for all reviews to calculate statistics
      await fetchMarksStatistics(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchMarksStatistics = async (reviewsList) => {
    try {
      const stats = {};
      
      // Initialize stats for each student
      group.students.forEach(student => {
        stats[student.regNo] = {
          name: student.name,
          regNo: student.regNo,
          reviews: {}
        };
      });

      // Fetch marks for each review
      for (const review of reviewsList) {
        try {
          const response = await axios.get(
            `${API_URL}/reviewer/reviews/${review._id}/marks`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          const marks = response.data;
          
          // Process marks for each student
          marks.forEach(mark => {
            const regNo = mark.student?.regNo;
            if (stats[regNo]) {
              if (!stats[regNo].reviews[review._id]) {
                stats[regNo].reviews[review._id] = {
                  reviewName: review.reviewName || `Review ${review.reviewNo}`,
                  reviewNo: review.reviewNo,
                  reviewers: [],
                  totalMarks: 0,
                  reviewerCount: 0,
                  average: 0
                };
              }
              
              stats[regNo].reviews[review._id].reviewers.push({
                reviewerName: mark.reviewer?.name,
                total: mark.total,
                marks: mark.marks
              });
            }
          });
        } catch (err) {
          // Error fetching marks for review
        }
      }

      // Calculate average per review for each student
      Object.keys(stats).forEach(regNo => {
        Object.keys(stats[regNo].reviews).forEach(reviewId => {
          const review = stats[regNo].reviews[reviewId];
          const sum = review.reviewers.reduce((acc, r) => acc + r.total, 0);
          review.reviewerCount = review.reviewers.length;
          review.totalMarks = sum;
          review.average = review.reviewerCount > 0 ? (sum / review.reviewerCount).toFixed(2) : 0;
        });
      });

      setStudentStats(stats);
    } catch (error) {
      // Error fetching marks statistics
    }
  };

  const handleCreateReview = async () => {
    try {
      await createReview(group._id, parseInt(newReviewNo));
      setDialogVisible(false);
      fetchReviews();
      Alert.alert('Success', 'Review created successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to create review');
    }
  };

  const getReviewStatusColor = status => {
    switch (status) {
      case 'completed':
        return '#4CAF50';
      case 'in-progress':
        return '#FF9800';
      default:
        return '#9E9E9E';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <Card style={styles.groupCard}>
          <Card.Content>
            <View style={styles.groupHeader}>
              <View style={styles.headerLeft}>
                <Title style={styles.groupTitle}>{group.title}</Title>
                <Paragraph style={styles.groupId}>Group ID: {group.groupId}</Paragraph>
              </View>
              <View style={styles.panelBadge}>
                <Text style={styles.panelText}>Panel {group.panelNumber || 'N/A'}</Text>
              </View>
            </View>
            
            <View style={styles.supervisorBox}>
              <Text style={styles.supervisorLabel}>👤 Supervisor</Text>
              <Text style={styles.supervisorName}>{group.supervisor?.name || 'N/A'}</Text>
            </View>
          </Card.Content>
        </Card>

        {/* Student Statistics Card */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>📊 Student Performance</Title>
            
            {group.students.map((student, idx) => {
              const stats = studentStats[student.regNo] || {};
              const hasData = stats.reviews && Object.keys(stats.reviews).length > 0;
              
              return (
                <View key={idx} style={styles.studentStatCard}>
                  <View style={styles.studentStatHeader}>
                    <View style={styles.studentInfo}>
                      <Text style={styles.studentName}>{student.name}</Text>
                      <Text style={styles.studentRegNo}>{student.regNo}</Text>
                    </View>
                  </View>

                  {hasData ? (
                    <View style={styles.marksDetails}>
                      {Object.entries(stats.reviews).map(([reviewId, reviewData]) => (
                        <View key={reviewId} style={styles.reviewMarksSection}>
                          <View style={styles.reviewHeaderRow}>
                            <Text style={styles.reviewLabel}>{reviewData.reviewName}</Text>
                            <View style={styles.averageBox}>
                              <Text style={styles.averageLabel}>Avg</Text>
                              <Text style={styles.averageValue}>{reviewData.average}/100</Text>
                            </View>
                          </View>
                          <View style={styles.reviewersGrid}>
                            {reviewData.reviewers.map((reviewer, rIdx) => (
                              <View key={rIdx} style={styles.reviewerMark}>
                                <Text style={styles.reviewerName}>{reviewer.reviewerName}</Text>
                                <Text style={styles.reviewerTotal}>{reviewer.total}/100</Text>
                              </View>
                            ))}
                          </View>
                          <View style={styles.reviewTotalRow}>
                            <Text style={styles.reviewTotalLabel}>
                              Total: {reviewData.totalMarks} / {reviewData.reviewerCount * 100} 
                              ({reviewData.reviewerCount} reviewer{reviewData.reviewerCount > 1 ? 's' : ''})
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.noDataText}>No marks submitted yet</Text>
                  )}
                </View>
              );
            })}
          </Card.Content>
        </Card>

        {/* Reviews Card */}
        <Card style={styles.reviewsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>📝 Reviews</Title>

            {reviews.length === 0 ? (
              <Paragraph style={styles.emptyText}>No reviews created yet</Paragraph>
            ) : (
              reviews.map(review => {
                // Calculate average for each student in this review
                const reviewAverages = {};
                let totalSum = 0;
                let totalCount = 0;
                
                group.students.forEach(student => {
                  const stats = studentStats[student.regNo];
                  if (stats && stats.reviews && stats.reviews[review._id]) {
                    const reviewData = stats.reviews[review._id];
                    reviewAverages[student.regNo] = {
                      name: student.name,
                      average: reviewData.average
                    };
                    // Add to overall total for this review
                    totalSum += parseFloat(reviewData.average);
                    totalCount++;
                  }
                });
                
                // Calculate overall review average
                const overallAverage = totalCount > 0 ? (totalSum / totalCount).toFixed(2) : 0;

                return (
                  <View key={review._id} style={styles.reviewContainer}>
                    {/* Overall Review Average */}
                    {totalCount > 0 && (
                      <View style={styles.overallAverageBox}>
                        <Text style={styles.overallAverageLabel}>Overall Average</Text>
                        <Text style={styles.overallAverageValue}>{overallAverage}/100</Text>
                        <Text style={styles.overallAverageSubtext}>
                          {totalCount} student{totalCount > 1 ? 's' : ''} evaluated
                        </Text>
                      </View>
                    )}
                    
                    <TouchableOpacity
                      style={styles.reviewItem}
                      onPress={() =>
                        navigation.navigate('MarkEntry', {
                          review,
                          group,
                        })
                      }>
                    <View style={styles.reviewItemContent}>
                      <View style={styles.reviewItemLeft}>
                        <Text style={styles.reviewTitle}>{review.reviewName || `Review ${review.reviewNo}`}</Text>
                        <Text style={styles.reviewDate}>
                          {new Date(review.scheduledDate).toLocaleDateString()}
                        </Text>
                        
                        {/* Student Averages */}
                        {Object.keys(reviewAverages).length > 0 && (
                          <View style={styles.studentAveragesContainer}>
                            {Object.entries(reviewAverages).map(([regNo, data]) => (
                              <View key={regNo} style={styles.studentAverageItem}>
                                <Text style={styles.studentAverageName}>{data.name}:</Text>
                                <Text style={styles.studentAverageScore}>{data.average}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                      <View style={styles.reviewItemRight}>
                        <View style={[
                          styles.statusBadge,
                          {backgroundColor: getReviewStatusColor(review.status)}
                        ]}>
                          <Text style={styles.statusText}>{review.status}</Text>
                        </View>
                        <Text style={styles.enterMarksText}>Enter Marks →</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
                );
              })
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setDialogVisible(true)}
        label="New Review"
      />

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Create New Review</Dialog.Title>
          <Dialog.Content>
            <PaperInput
              label="Review Number (1, 2, or 3)"
              value={newReviewNo}
              onChangeText={setNewReviewNo}
              keyboardType="numeric"
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleCreateReview}>Create</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupCard: {
    margin: 15,
    marginBottom: 10,
    elevation: 3,
    borderRadius: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  headerLeft: {
    flex: 1,
  },
  groupTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  groupId: {
    color: '#666',
    fontSize: 14,
  },
  panelBadge: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  panelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  supervisorBox: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  supervisorLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  supervisorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
  },
  statsCard: {
    margin: 15,
    marginTop: 10,
    marginBottom: 10,
    elevation: 3,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  studentStatCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  studentStatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  studentRegNo: {
    fontSize: 13,
    color: '#666',
  },
  marksDetails: {
    marginTop: 10,
  },
  reviewMarksSection: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1976D2',
    flex: 1,
  },
  averageBox: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
    minWidth: 70,
  },
  averageLabel: {
    fontSize: 9,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 2,
  },
  averageValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  reviewersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reviewerMark: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 100,
  },
  reviewerName: {
    fontSize: 11,
    color: '#666',
    marginBottom: 3,
  },
  reviewerTotal: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  reviewTotalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  reviewTotalLabel: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
  },
  noDataText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 5,
  },
  reviewsCard: {
    margin: 15,
    marginTop: 10,
    marginBottom: 80,
    elevation: 3,
    borderRadius: 12,
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: 20,
    color: '#666',
  },
  reviewContainer: {
    marginBottom: 20,
  },
  overallAverageBox: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 3,
  },
  overallAverageLabel: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  overallAverageValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 3,
  },
  overallAverageSubtext: {
    fontSize: 11,
    color: '#E8F5E9',
  },
  reviewItem: {
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  reviewItemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewItemLeft: {
    flex: 1,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  reviewDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  studentAveragesContainer: {
    marginTop: 4,
    gap: 4,
  },
  studentAverageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  studentAverageName: {
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '600',
    marginRight: 4,
  },
  studentAverageScore: {
    fontSize: 12,
    color: '#1B5E20',
    fontWeight: 'bold',
  },
  reviewItemRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  enterMarksText: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
});

export default GroupDetails;
