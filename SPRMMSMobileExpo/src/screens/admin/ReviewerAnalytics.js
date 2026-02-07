import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import {ChevronLeft} from 'lucide-react-native';
import { styles } from '../../styles/styles';
import ENV from '../../config/env';

const API_URL = ENV.API_BASE_URL;

const ReviewerAnalytics = ({ token, onBack }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPanel, setSelectedPanel] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Fetch all data
      const [groupsRes, reviewsRes, marksRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/admin/groups`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/admin/reviews`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/admin/marks`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const groups = groupsRes.data;
      const reviews = reviewsRes.data;
      const marks = marksRes.data;
      const reviewers = usersRes.data.filter(u => u.role === 'reviewer');

      // Analyze by panel
      const panelAnalytics = {};
      
      for (let i = 1; i <= 12; i++) {
        const panelGroups = groups.filter(g => g.panelNumber === i);
        const panelReviews = reviews.filter(r => 
          panelGroups.some(g => g._id.toString() === r.group.toString())
        );
        const panelMarks = marks.filter(m => 
          panelReviews.some(r => r._id.toString() === m.review.toString())
        );

        const totalStudents = panelGroups.reduce((sum, g) => sum + (g.students?.length || 0), 0);
        const expectedMarks = totalStudents * panelReviews.length;
        const submittedMarks = panelMarks.length;
        const completionRate = expectedMarks > 0 ? ((submittedMarks / expectedMarks) * 100).toFixed(1) : 0;

        panelAnalytics[i] = {
          panelNumber: i,
          groups: panelGroups,
          groupCount: panelGroups.length,
          totalStudents,
          reviews: panelReviews,
          reviewCount: panelReviews.length,
          marksSubmitted: submittedMarks,
          marksExpected: expectedMarks,
          completionRate: parseFloat(completionRate),
          reviewer: reviewers.find(r => r.email === `panel${i}@kongu.edu`)
        };
      }

      setAnalytics({
        panelAnalytics,
        totalGroups: groups.length,
        totalReviews: reviews.length,
        totalMarks: marks.length,
        reviewers
      });
    } catch (error) {
      console.error('Analytics error:', error);
      Alert.alert('Error', 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const renderPanelDetails = (panelData) => {
    return (
      <View style={styles.detailsContainer}>
        <Text style={styles.detailsTitle}>Panel {panelData.panelNumber} Details</Text>
        
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{panelData.groupCount}</Text>
            <Text style={styles.statLabel}>Groups</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{panelData.totalStudents}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{panelData.reviewCount}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>

        <View style={[styles.card, { marginTop: 10 }]}>
          <Text style={styles.cardTitle}>Marks Submission Progress</Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${panelData.completionRate}%`, backgroundColor: panelData.completionRate === 100 ? '#4CAF50' : '#2196F3' }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {panelData.marksSubmitted} / {panelData.marksExpected} marks submitted ({panelData.completionRate}%)
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Groups Assigned:</Text>
        {panelData.groups.map((group, index) => (
          <View key={group._id} style={styles.groupCard}>
            <Text style={styles.groupTitle}>{group.groupId}</Text>
            <Text style={styles.groupInfo}>{group.title}</Text>
            <Text style={styles.groupInfo}>
              Students: {group.students?.length || 0} | 
              Supervisor: {group.supervisor?.name || 'N/A'}
            </Text>
          </View>
        ))}

        <TouchableOpacity 
          style={[styles.button, { marginTop: 15 }]}
          onPress={() => setSelectedPanel(null)}
        >
          <Text style={styles.buttonText}>Close Details</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft color="#007AFF" size={24} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reviewer Analytics</Text>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft color="#007AFF" size={24} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reviewer Analytics</Text>
      </View>

      <ScrollView style={styles.content}>
        {selectedPanel !== null ? (
          renderPanelDetails(analytics.panelAnalytics[selectedPanel])
        ) : (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Overall Summary</Text>
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { backgroundColor: '#4CAF50' }]}>
                  <Text style={styles.statNumber}>{analytics.totalGroups}</Text>
                  <Text style={styles.statLabel}>Total Groups</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#2196F3' }]}>
                  <Text style={styles.statNumber}>{analytics.totalReviews}</Text>
                  <Text style={styles.statLabel}>Total Reviews</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#FF9800' }]}>
                  <Text style={styles.statNumber}>{analytics.totalMarks}</Text>
                  <Text style={styles.statLabel}>Marks Submitted</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#9C27B0' }]}>
                  <Text style={styles.statNumber}>12</Text>
                  <Text style={styles.statLabel}>Review Panels</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Panel Performance</Text>
            {Object.values(analytics.panelAnalytics)
              .sort((a, b) => a.panelNumber - b.panelNumber)
              .map((panelData) => (
                <TouchableOpacity
                  key={panelData.panelNumber}
                  style={styles.panelCard}
                  onPress={() => setSelectedPanel(panelData.panelNumber)}
                >
                  <View style={styles.panelHeader}>
                    <Text style={styles.panelTitle}>Panel {panelData.panelNumber}</Text>
                    <Text style={[
                      styles.completionBadge,
                      { 
                        backgroundColor: panelData.completionRate === 100 ? '#4CAF50' : 
                                        panelData.completionRate >= 50 ? '#FF9800' : '#f44336'
                      }
                    ]}>
                      {panelData.completionRate}%
                    </Text>
                  </View>
                  <Text style={styles.reviewerName}>
                    Reviewer: {panelData.reviewer?.name || 'Not Assigned'}
                  </Text>
                  <View style={styles.panelStats}>
                    <Text style={styles.panelStatText}>
                      📋 {panelData.groupCount} Groups
                    </Text>
                    <Text style={styles.panelStatText}>
                      👥 {panelData.totalStudents} Students
                    </Text>
                    <Text style={styles.panelStatText}>
                      ✓ {panelData.marksSubmitted}/{panelData.marksExpected} Marks
                    </Text>
                  </View>
                  <Text style={styles.tapToView}>Tap to view details →</Text>
                </TouchableOpacity>
              ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ReviewerAnalytics;
