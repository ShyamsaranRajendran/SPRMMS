import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {styles} from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const StudentDashboard = ({ token, onLogout }) => {
  const [marks, setMarks] = useState(null);
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [marksRes, groupRes] = await Promise.all([
        axios.get(`${API_URL}/student/my-marks`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/student/my-group`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setMarks(marksRes.data);
      setGroup(groupRes.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Student Dashboard</Text>
        <TouchableOpacity onPress={onLogout} style={styles.logoutButton}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 50 }} />
        ) : (
          <>
            {group && (
              <View style={styles.card}>
                <Text style={styles.groupTitle}>{group.title}</Text>
                <Text style={styles.groupId}>Group ID: {group.groupId}</Text>
                <Text style={styles.groupInfo}>
                  Supervisor: {group.supervisor?.name || 'N/A'}
                </Text>
              </View>
            )}

            {marks && marks.length > 0 ? (
              marks.map((mark, index) => (
                <View key={index} style={styles.card}>
                  <Text style={styles.reviewTitle}>
                    {mark.review?.reviewName || `Review ${index + 1}`}
                  </Text>
                  <Text style={styles.reviewerName}>
                    Reviewer: {mark.reviewer?.name || 'N/A'}
                  </Text>

                  <View style={styles.marksDetail}>
                    {mark.markingCriteria ? (
                      mark.markingCriteria.map((criteria, cIdx) => (
                        <View key={`criteria-${cIdx}`} style={styles.markRow}>
                          <Text style={styles.markLabel}>{criteria.name}:</Text>
                          <Text style={styles.markValue}>{mark.marks?.[criteria.fieldKey] || 0} / {criteria.maxMarks}</Text>
                        </View>
                      ))
                    ) : (
                      <>
                        <View style={styles.markRow}>
                          <Text style={styles.markLabel}>System Study:</Text>
                          <Text style={styles.markValue}>{mark.systemStudy} / 20</Text>
                        </View>
                        <View style={styles.markRow}>
                          <Text style={styles.markLabel}>Dataset Selection:</Text>
                          <Text style={styles.markValue}>{mark.datasetSelection} / 20</Text>
                        </View>
                        <View style={styles.markRow}>
                          <Text style={styles.markLabel}>Module Implementation:</Text>
                          <Text style={styles.markValue}>{mark.moduleImplementation} / 30</Text>
                        </View>
                        <View style={styles.markRow}>
                          <Text style={styles.markLabel}>Presentation Skill:</Text>
                          <Text style={styles.markValue}>{mark.presentationSkill} / 20</Text>
                        </View>
                        <View style={styles.markRow}>
                          <Text style={styles.markLabel}>Q&A:</Text>
                          <Text style={styles.markValue}>{mark.qa} / 10</Text>
                        </View>
                      </>
                    )}
                    <View style={[styles.markRow, styles.totalRow]}>
                      <Text style={styles.totalLabel}>Total:</Text>
                      <Text style={styles.totalValue}>{mark.total} / {mark.markingCriteria ? mark.markingCriteria.reduce((sum, c) => sum + c.maxMarks, 0) : 100}</Text>
                    </View>
                  </View>

                  {mark.comments && (
                    <View style={styles.commentsSection}>
                      <Text style={styles.commentsTitle}>Comments:</Text>
                      <Text style={styles.commentsText}>{mark.comments}</Text>
                    </View>
                  )}
                </View>
              ))
            ) : (
              <View style={styles.card}>
                <Text style={styles.noDataText}>No marks available yet</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default StudentDashboard;
