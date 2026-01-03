import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Title, Paragraph} from 'react-native-paper';

const ViewMarks = ({route}) => {
  const {marks} = route.params;

  return (
    <View style={styles.container}>
      <Title>View Marks Details</Title>
      <Paragraph>This is a placeholder for detailed marks view</Paragraph>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
});

export default ViewMarks;
