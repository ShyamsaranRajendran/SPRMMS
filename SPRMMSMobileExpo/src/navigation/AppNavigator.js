import React, {useContext} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import {AuthContext} from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';

// Admin Screens
import AdminDashboard from '../screens/admin/AdminDashboard';
import ManageGroups from '../screens/admin/ManageGroups';
import ManageUsers from '../screens/admin/ManageUsers';
import Reports from '../screens/admin/Reports';
import AddGroup from '../screens/admin/AddGroup';
import AddUser from '../screens/admin/AddUser';
import CreateReview from '../screens/admin/CreateReview';
import ManageReviews from '../screens/admin/ManageReviews';

// Reviewer Screens
import ReviewerDashboard from '../screens/reviewer/ReviewerDashboard';
import GroupDetails from '../screens/reviewer/GroupDetails';
import MarkEntry from '../screens/reviewer/MarkEntry';

// Student Screens
import StudentDashboard from '../screens/student/StudentDashboard';
import ViewMarks from '../screens/student/ViewMarks';

// Supervisor Screens
import SupervisorDashboard from '../screens/supervisor/SupervisorDashboard';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={({route}) => ({
      tabBarIcon: ({focused, color, size}) => {
        let iconName;
        if (route.name === 'Dashboard') iconName = 'view-dashboard';
        else if (route.name === 'Groups') iconName = 'account-group';
        else if (route.name === 'Users') iconName = 'account-multiple';
        else if (route.name === 'Reports') iconName = 'chart-bar';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
      headerStyle: {
        height: 60,
      },
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: '600',
      },
    })}>
    <Tab.Screen name="Dashboard" component={AdminDashboard} />
    <Tab.Screen name="Groups" component={ManageGroups} />
    <Tab.Screen name="Users" component={ManageUsers} />
    <Tab.Screen name="Reports" component={Reports} />
  </Tab.Navigator>
);

const ReviewerTabs = () => (
  <Tab.Navigator
    screenOptions={({route}) => ({
      tabBarIcon: ({focused, color, size}) => {
        let iconName;
        if (route.name === 'MyGroups') iconName = 'account-group';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
      headerStyle: {
        height: 60,
      },
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: '600',
      },
    })}>
    <Tab.Screen 
      name="MyGroups" 
      component={ReviewerDashboard}
      options={{title: 'My Groups'}}
    />
  </Tab.Navigator>
);

const StudentTabs = () => (
  <Tab.Navigator
    screenOptions={({route}) => ({
      tabBarIcon: ({focused, color, size}) => {
        let iconName;
        if (route.name === 'MyMarks') iconName = 'file-document';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
      headerStyle: {
        height: 60,
      },
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: '600',
      },
    })}>
    <Tab.Screen 
      name="MyMarks" 
      component={StudentDashboard}
      options={{title: 'My Marks'}}
    />
  </Tab.Navigator>
);

const SupervisorTabs = () => (
  <Tab.Navigator
    screenOptions={({route}) => ({
      tabBarIcon: ({focused, color, size}) => {
        let iconName = 'account-supervisor';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#2196F3',
      tabBarInactiveTintColor: 'gray',
      headerStyle: {
        height: 60,
      },
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: '600',
      },
    })}>
    <Tab.Screen 
      name="MyGroups" 
      component={SupervisorDashboard}
      options={{title: 'Supervised Groups'}}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const {user, loading} = useContext(AuthContext);

  if (loading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{
      headerShown: false,
      headerStyle: {
        height: 60,
      },
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: '600',
      },
    }}>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : user.role === 'admin' ? (
        <>
          <Stack.Screen name="AdminTabs" component={AdminTabs} />
          <Stack.Screen name="AddGroup" component={AddGroup} options={{headerShown: false}} />
          <Stack.Screen name="AddUser" component={AddUser} options={{headerShown: false}} />
          <Stack.Screen name="CreateReview" component={CreateReview} options={{headerShown: false}} />
          <Stack.Screen name="ManageReviews" component={ManageReviews} options={{headerShown: true, title: 'Manage Reviews'}} />
        </>
      ) : user.role === 'reviewer' || user.role === 'supervisor' ? (
        <>
          <Stack.Screen 
            name="ReviewerTabs" 
            component={user.role === 'reviewer' ? ReviewerTabs : SupervisorTabs} 
          />
          <Stack.Screen 
            name="GroupDetails" 
            component={GroupDetails} 
            options={{headerShown: true, title: 'Group Details'}}
          />
          <Stack.Screen 
            name="MarkEntry" 
            component={MarkEntry} 
            options={{headerShown: true, title: 'Enter Marks'}}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="StudentTabs" component={StudentTabs} />
          <Stack.Screen 
            name="ViewMarks" 
            component={ViewMarks} 
            options={{headerShown: true, title: 'Marks Details'}}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
