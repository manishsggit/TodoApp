import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, Platform } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import TodoScreen from '../screens/TodoScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const COLORS = {
  primary: '#3B82F6',
  inactive: '#9CA3AF',
};

const iconStyle = { fontSize: 24 };

// Icon components defined outside to prevent re-creation on every render
const HomeIcon = React.memo(({ focused }: { focused: boolean }) => (
  <Text style={iconStyle}>{focused ? '🏠' : '🏡'}</Text>
));

const TodoIcon = React.memo(({ focused }: { focused: boolean }) => (
  <Text style={iconStyle}>{focused ? '✅' : '📝'}</Text>
));

const NotificationsIcon = React.memo(({ focused }: { focused: boolean }) => (
  <Text style={iconStyle}>{focused ? '🔔' : '🔕'}</Text>
));

const ProfileIcon = React.memo(({ focused }: { focused: boolean }) => (
  <Text style={iconStyle}>{focused ? '👤' : '👥'}</Text>
));

// Render functions defined outside to prevent re-creation
const renderHomeIcon = ({ focused }: { focused: boolean }) => (
  <HomeIcon focused={focused} />
);
const renderTodoIcon = ({ focused }: { focused: boolean }) => (
  <TodoIcon focused={focused} />
);

const renderNotificationsIcon = ({ focused }: { focused: boolean }) => (
  <NotificationsIcon focused={focused} />
);
const renderProfileIcon = ({ focused }: { focused: boolean }) => (
  <ProfileIcon focused={focused} />
);

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.inactive,
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 88 : 60,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tab.Screen
        name="Todos"
        component={TodoScreen}
        options={{
          tabBarIcon: renderTodoIcon,
        }}
      />

      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarIcon: renderNotificationsIcon,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: renderProfileIcon,
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
