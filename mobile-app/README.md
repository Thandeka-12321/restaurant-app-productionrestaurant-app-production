# 📱 Restaurant Mobile App - React Native

Mobile-first restaurant ordering application built with React Native, Expo, and Zustand state management.

## Features

- 🔐 **JWT Authentication** with registration and login
- 📲 **Offline-First Cart** - persisted locally on device
- 🍔 **Menu Browsing** - browse categories and items without authentication
- 🛒 **Shopping Cart** - add items, manage quantities, see totals
- 📦 **Order Placement** - checkout with mock payment
- 📋 **Order History** - track all your orders and their status
- ⭐ **Special Customer Status** - unlock loyalty badge at 5 delivered orders
- 🌈 **Light/Dark Support** - modern adaptive UI
- 📍 **Delivery Addresses** - save and manage multiple addresses
- 🔔 **Real-time Order Status** - polling for order updates
- 🎨 **Beautiful UI** - professional design with food images and icons

## Tech Stack

- **Framework**: React Native with Expo
- **State Management**: Zustand (lightweight, no boilerplate)
- **Navigation**: React Navigation
- **HTTP Client**: Axios
- **Local Storage**: AsyncStorage
- **Testing**: React Native Testing Library + Jest
- **Icons**: FontAwesome 5
- **Code Quality**: ESLint + Prettier

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (macOS) or Android Emulator/Device
- Expo Go app (for physical devices)

### Installation

1. **Install dependencies**
```bash
cd mobile-app
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your backend API URL
```

**For local development:**
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

**For production:**
```bash
REACT_APP_API_URL=https://api.restaurant.com/api
```

3. **Start development server**
```bash
npm start
```

This opens the Expo developer menu.

### Run on Different Platforms

**iOS Simulator (macOS only)**
```bash
npm run ios
```

**Android Emulator**
```bash
npm run android
```

**Physical Device**
- Scan QR code with Expo Go app
- Or use `npm start` and follow prompts

**Web (for testing only)**
```bash
npm run web
```

## Project Structure

```
mobile-app/
├── src/
│   ├── screens/           # Full-screen components
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   ├── ProfileScreen.js
│   │   └── ...
│   ├── components/        # Reusable UI components
│   │   ├── UI.js          # Button, TextField, Badge
│   │   ├── Layout.js      # Container, Card, Spacer
│   │   ├── SpecialBadge.js
│   │   └── ...
│   ├── store/            # Zustand stores
│   │   ├── authStore.js
│   │   ├── cartStore.js
│   │   └── orderStore.js
│   ├── services/         # API clients
│   │   └── apiClient.js
│   ├── utils/            # Helper functions
│   │   └── validation.js
│   ├── hooks/            # Custom React hooks
│   │   └── useAuth.js
│   └── constants/        # Constants & theme
│       └── theme.js
├── tests/                # Jest test files
├── assets/              # Images, icons, fonts
├── App.js              # Root component
├── app.json            # Expo configuration
├── package.json
└── jest.config.js
```

## Core Features

### 1. Authentication

The app provides secure authentication with strong password requirements:

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

**Credentials are checked in real-time** as you type, with visual indicators:

```jsx
<PasswordRequirements requirements={passwordValidation.requirements} />
```

**Registration Flow:**
1. Enter name, email, and strong password
2. Confirm password matches
3. Automatic validation with clear error messages
4. Prevent duplicate email registration
5. Login automatically after successful registration

**Demo Credentials:**
- Email: `demo@example.com`
- Password: `Password123!`

### 2. Offline Cart

Cart persists to device storage automatically:

```javascript
// Add item to cart
useCartStore.getState().addItem(item, modifiers);

// Get cart totals
const { subtotal, tax, deliveryFee, total } = useCartStore.getState().getCartTotals();

// Clear cart
await useCartStore.getState().clearCart();
```

**Cart persists through:**
- App restarts
- Network disconnections
- Screen navigation

### 3. Special Customer Status

**Business Rule:** User becomes "Special" at 5 delivered orders

**Frontend Implementation:**
- Profile shows loyalty progress with visual bar
- Shows "⭐ Special Customer" badge when unlocked
- Toast notification appears when status changes
- Status updates automatically when viewing orders

**User Sees:**
- Progress bar showing 3/5, 4/5, etc.
- When 5th order delivered: animated star badge + toast

### 4. Order Management

Users can:
- View order history with filters
- Track real-time status updates
- See estimated delivery times
- Access past order details

**Order Status Flow:**
```
pending → confirmed → preparing → ready → out_for_delivery → delivered
```

Each transition is color-coded and has an icon.

### 5. Profile Management

Profile screen shows:
- User information (name, email)
- Special customer status and loyalty progress
- Delivery addresses with ability to set default
- Delivered order count
- Account management (logout)

## API Integration

### Authentication

```javascript
// Login
const response = await authAPI.login(email, password);
// Returns: { token, user }

// Register
const response = await authAPI.register(name, email, password);
// Returns: { token, user }

// Get Profile (includes specialStatus)
const response = await authAPI.getProfile();
// Returns: { user: { ..., totalOrders, specialStatus } }
```

### Menu

```javascript
// Get categories
const response = await menuAPI.getCategories();

// Get items by category
const response = await menuAPI.getItems(categoryId);

// Get item detail
const response = await menuAPI.getItemById(itemId);
```

### Orders

```javascript
// Create order
const response = await orderAPI.createOrder(items, address, paymentToken);

// Get user's orders
const response = await orderAPI.getUserOrders();

// Get order detail
const response = await orderAPI.getOrderById(orderId);
```

## State Management with Zustand

### Auth Store

```javascript
import useAuthStore from './src/store/authStore.js';

const { token, user, login, register, logout } = useAuthStore();
```

### Cart Store

```javascript
import useCartStore from './src/store/cartStore.js';

const { items, addItem, removeItem, updateQuantity, getCartTotals } = useCartStore();
```

### Order Store

```javascript
import useOrderStore from './src/store/orderStore.js';

const { orders, currentOrder, addOrder, updateOrderStatus } = useOrderStore();
```

## Testing

### Run Tests

```bash
npm test                # Run all tests once
npm run test:watch     # Run tests in watch mode
```

### Test Files

**ProfileScreen.test.js**
- Tests profile display
- Verifies special status rendering
- Checks order count display

**SpecialBadge.test.js**
- Tests badge visibility
- Tests loyalty progress calculation
- Verifies special banner rendering

### Write New Tests

```javascript
import { render, screen, fireEvent } from '@testing-library/react-native';
import MyComponent from '../src/components/MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected Text')).toBeTruthy();
  });

  it('handles button press', () => {
    const mockFn = jest.fn();
    render(<MyComponent onPress={mockFn} />);
    fireEvent.press(screen.getByRole('button'));
    expect(mockFn).toHaveBeenCalled();
  });
});
```

## Configuration

### Environment Variables

```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Feature Flags
REACT_APP_ENABLE_STRIPE=false                  # Set true to enable Stripe
REACT_APP_ENABLE_PUSH_NOTIFICATIONS=true       # Set false to disable
```

### App Configuration (app.json)

- App name and slug
- Version number
- iOS bundle identifier: `com.restaurant.ordering`
- Android package: `com.restaurant.ordering`

### Build Customization

**iOS:**
- Update `bundleIdentifier` in app.json
- Add iOS signing certificates via Xcode or EAS

**Android:**
- Update `package` in app.json
- Generate keystore for production builds

## Code Quality

### Linting

```bash
npm run lint            # Check code style
npm run lint:fix        # Auto-fix issues
```

### Formatting

```bash
npm run format          # Format with Prettier
```

### ESLint Rules

- Enforces React best practices
- Detects unused variables
- Ensures consistent code style
- Validates prop types

## Performance Optimization

### Image Optimization

- Use `Image` component with explicit dimensions
- Implement lazy loading for lists
- Cache images with `@react-native-cache/image`

### Navigation Performance

- Use `useFocusEffect` to refresh data only when needed
- Memoize expensive components with `React.memo`
- Use `FlatList` for long lists

### State Management

- Zustand avoids unnecessary re-renders
- Selective subscriptions to store slices
- LocalStorage caching for cart and auth

## Deployment

### EAS Build (Expo's Build Service)

```bash
npm install -g eas-cli
eas build --platform ios   # Build for iOS
eas build --platform android  # Build for Android
```

### Standalone App

**iOS App Store:**
1. Build with EAS or Xcode
2. Configure App Store Connect
3. Create app record
4. Upload build

**Google Play:**
1. Build with EAS or Android Studio
2. Create app record in Play Console
3. Upload APK or AAB
4. Configure store listing

### Manual Builds

**Android APK:**
```bash
eas build --platform android --local
# Or use Android Studio Gradle
cd android && ./gradlew assembleRelease
```

**iOS IPA:**
```bash
eas build --platform ios --local
# Or use Xcode command line
xcodebuild -workspace ios/RestaurantApp.xcworkspace -scheme RestaurantApp -configuration Release
```

## Security Considerations

### Current Implementation
- ✅ JWT tokens stored securely in AsyncStorage
- ✅ HTTPS enforced for API calls
- ✅ Strong password validation
- ✅ Automatic logout on 401 (token expired)

### Hardening Steps

1. **Token Security**
   - Implement token refresh on expiry
   - Store tokens in secure storage (expo-secure-store)
   - Add token rotation

2. **Network Security**
   - Pin SSL certificates (react-native-cert-pinner)
   - Validate certificate chains
   - Use HTTPS-only

3. **Data Security**
   - Encrypt sensitive data at rest
   - Clear sensitive data on logout
   - Use secure HTTP headers

4. **Authentication**
   - Implement biometric auth (Face ID / Fingerprint)
   - Add two-factor authentication
   - Implement account lockout after failed attempts

## Troubleshooting

### "Cannot find module" errors

**Solution:** Clear cache and reinstall
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Build fails on Android

**Solution:** Update Android SDK
```bash
cd android
./gradlew clean
cd ..
npm start -- --clear
```

### API calls timeout

**Solution:** Increase timeout and check backend
```javascript
// In apiClient.js
const apiClient = axios.create({
  timeout: 15000  // Increase timeout
});
```

### Special status not showing

**Solution:** 
1. Verify backend endpoint returns `specialStatus`
2. Check user has 5+ delivered orders
3. Force refresh profile: Pull to refresh

## Next Steps & Enhancements

### Short Term
- [ ] Add menu search and filters
- [ ] Implement item reviews and ratings
- [ ] Add push notifications (Expo Notifications)
- [ ] Order tracking map view
- [ ] Multiple language support

### Medium Term
- [ ] Integrate Stripe payment (real payment)
- [ ] Referral program
- [ ] Coupons and discounts
- [ ] Social sharing
- [ ] Order cancellation

### Long Term
- [ ] AI-powered recommendations
- [ ] Voice ordering
- [ ] Video delivery confirmation
- [ ] Subscription meal plans
- [ ] Restaurant partner dashboard

## License

MIT

---

**Built with ❤️ for mobile-first food ordering**
