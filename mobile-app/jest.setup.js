import '@testing-library/jest-native/extend-expect';

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: 'LinearGradient'
}));

jest.mock('react-native-vector-icons/FontAwesome', () => ({
  default: 'FontAwesome'
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
  useRoute: jest.fn()
}));
