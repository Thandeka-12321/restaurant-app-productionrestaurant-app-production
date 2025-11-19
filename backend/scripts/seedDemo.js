import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Item from '../models/Item.js';
import Order from '../models/Order.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected');
  } catch (error) {
    console.error('✗ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Item.deleteMany({});
    await Order.deleteMany({});

    // Create categories
    console.log('📂 Creating categories...');
    const categories = await Category.insertMany([
      {
        name: 'Burgers',
        description: 'Delicious handcrafted burgers',
        slug: 'burgers',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
        order: 1
      },
      {
        name: 'Pizza',
        description: 'Traditional Italian pizzas',
        slug: 'pizza',
        image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop',
        order: 2
      },
      {
        name: 'Salads',
        description: 'Fresh healthy salads',
        slug: 'salads',
        image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=300&fit=crop',
        order: 3
      },
      {
        name: 'Pasta',
        description: 'Authentic Italian pasta dishes',
        slug: 'pasta',
        image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop',
        order: 4
      },
      {
        name: 'Desserts',
        description: 'Sweet treats and desserts',
        slug: 'desserts',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
        order: 5
      },
      {
        name: 'Beverages',
        description: 'Drinks and beverages',
        slug: 'beverages',
        image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=300&fit=crop',
        order: 6
      }
    ]);

    console.log(`✓ Created ${categories.length} categories`);

    // Create items
    console.log('🍔 Creating menu items...');
    const items = await Item.insertMany([
      // Burgers
      {
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with melted cheddar cheese, lettuce, tomato, and special sauce',
        price: 12.99,
        categoryId: categories[0]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
            alt: 'Classic Cheeseburger'
          }
        ],
        available: true,
        preparationTime: 15,
        isVegetarian: false,
        isSpicy: false,
        rating: 4.5,
        modifiers: [
          {
            name: 'Cheese',
            type: 'radio',
            required: false,
            options: [
              { label: 'Cheddar', price: 0 },
              { label: 'Swiss', price: 0.5 },
              { label: 'Mozzarella', price: 0.5 }
            ]
          },
          {
            name: 'Extra Toppings',
            type: 'checkbox',
            required: false,
            options: [
              { label: 'Bacon', price: 1.5 },
              { label: 'Mushrooms', price: 0.75 },
              { label: 'Onions', price: 0.5 }
            ]
          }
        ]
      },
      {
        name: 'Bacon Burger',
        description: 'Double patty with crispy bacon, Swiss cheese, and caramelized onions',
        price: 14.99,
        categoryId: categories[0]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=300&fit=crop',
            alt: 'Bacon Burger'
          }
        ],
        available: true,
        preparationTime: 18,
        isVegetarian: false,
        isSpicy: false,
        rating: 4.7
      },
      // Pizza
      {
        name: 'Margherita Pizza',
        description: 'Fresh mozzarella, basil, tomato sauce on a crispy crust',
        price: 13.99,
        categoryId: categories[1]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop',
            alt: 'Margherita Pizza'
          }
        ],
        available: true,
        preparationTime: 20,
        isVegetarian: true,
        isSpicy: false,
        rating: 4.6
      },
      {
        name: 'Pepperoni Pizza',
        description: 'Classic pepperoni with mozzarella cheese and tomato sauce',
        price: 14.99,
        categoryId: categories[1]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1628840042765-356cda07f4ee?w=400&h=300&fit=crop',
            alt: 'Pepperoni Pizza'
          }
        ],
        available: true,
        preparationTime: 20,
        isVegetarian: false,
        isSpicy: true,
        rating: 4.8
      },
      // Salads
      {
        name: 'Caesar Salad',
        description: 'Crispy romaine lettuce, parmesan, croutons, and creamy Caesar dressing',
        price: 9.99,
        categoryId: categories[2]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1550304817-5f63b87f21a5?w=400&h=300&fit=crop',
            alt: 'Caesar Salad'
          }
        ],
        available: true,
        preparationTime: 10,
        isVegetarian: true,
        isSpicy: false,
        rating: 4.4
      },
      // Pasta
      {
        name: 'Spaghetti Carbonara',
        description: 'Creamy sauce with bacon, egg, and parmesan cheese',
        price: 13.99,
        categoryId: categories[3]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop',
            alt: 'Spaghetti Carbonara'
          }
        ],
        available: true,
        preparationTime: 15,
        isVegetarian: false,
        isSpicy: false,
        rating: 4.7
      },
      // Desserts
      {
        name: 'Chocolate Cake',
        description: 'Rich chocolate cake with chocolate frosting and sprinkles',
        price: 6.99,
        categoryId: categories[4]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
            alt: 'Chocolate Cake'
          }
        ],
        available: true,
        preparationTime: 5,
        isVegetarian: true,
        isSpicy: false,
        rating: 4.9
      },
      // Beverages
      {
        name: 'Fresh Orange Juice',
        description: 'Freshly squeezed orange juice',
        price: 4.99,
        categoryId: categories[5]._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=300&fit=crop',
            alt: 'Orange Juice'
          }
        ],
        available: true,
        preparationTime: 3,
        isVegetarian: true,
        isSpicy: false,
        rating: 4.3
      }
    ]);

    console.log(`✓ Created ${items.length} items`);

    // Create demo admin user
    console.log('👤 Creating admin user...');
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@restaurant.com',
      passwordHash: 'Admin@123456',
      role: 'admin'
    });
    await adminUser.save();
    console.log('✓ Admin user created (admin@restaurant.com / Admin@123456)');

    // Create demo customer with 4 delivered orders (one away from special status)
    console.log('👥 Creating demo customer...');
    const demoUser = new User({
      name: 'Demo Customer',
      email: 'demo@example.com',
      passwordHash: 'Password123!',
      role: 'customer',
      totalOrders: 4,
      specialStatus: false,
      addresses: [
        {
          label: 'Home',
          street: '123 Main St',
          city: 'Springfield',
          postalCode: '12345',
          isDefault: true
        }
      ]
    });
    await demoUser.save();
    console.log('✓ Demo customer created (demo@example.com / Password123!)');
    console.log('  → totalOrders: 4 (one away from special status unlock)');

    // Create 4 delivered orders for demo user
    console.log('📦 Creating order history for demo customer...');
    const orders = await Order.insertMany([
      {
        userId: demoUser._id,
        items: [
          {
            itemId: items[0]._id,
            name: items[0].name,
            quantity: 2,
            price: items[0].price,
            modifiers: { cheese: 'Cheddar' }
          }
        ],
        subtotal: items[0].price * 2,
        tax: items[0].price * 2 * 0.1,
        deliveryFee: 4.99,
        total: items[0].price * 2 + items[0].price * 2 * 0.1 + 4.99,
        address: demoUser.addresses[0],
        paymentInfo: { method: 'mock', token: 'demo_token_1', transactionId: 'txn_1' },
        status: 'delivered',
        actualDelivery: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        userId: demoUser._id,
        items: [
          {
            itemId: items[2]._id,
            name: items[2].name,
            quantity: 1,
            price: items[2].price,
            modifiers: {}
          }
        ],
        subtotal: items[2].price,
        tax: items[2].price * 0.1,
        deliveryFee: 4.99,
        total: items[2].price + items[2].price * 0.1 + 4.99,
        address: demoUser.addresses[0],
        paymentInfo: { method: 'mock', token: 'demo_token_2', transactionId: 'txn_2' },
        status: 'delivered',
        actualDelivery: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        userId: demoUser._id,
        items: [
          {
            itemId: items[4]._id,
            name: items[4].name,
            quantity: 1,
            price: items[4].price,
            modifiers: {}
          }
        ],
        subtotal: items[4].price,
        tax: items[4].price * 0.1,
        deliveryFee: 0,
        total: items[4].price + items[4].price * 0.1,
        address: demoUser.addresses[0],
        paymentInfo: { method: 'mock', token: 'demo_token_3', transactionId: 'txn_3' },
        status: 'delivered',
        actualDelivery: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        userId: demoUser._id,
        items: [
          {
            itemId: items[6]._id,
            name: items[6].name,
            quantity: 1,
            price: items[6].price,
            modifiers: {}
          }
        ],
        subtotal: items[6].price,
        tax: items[6].price * 0.1,
        deliveryFee: 0,
        total: items[6].price + items[6].price * 0.1,
        address: demoUser.addresses[0],
        paymentInfo: { method: 'mock', token: 'demo_token_4', transactionId: 'txn_4' },
        status: 'delivered',
        actualDelivery: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ]);

    console.log(`✓ Created ${orders.length} orders for demo customer`);

    console.log('\n✅ Database seeding completed successfully!\n');
    console.log('📋 Summary:');
    console.log(`  - Categories: ${categories.length}`);
    console.log(`  - Items: ${items.length}`);
    console.log(`  - Users: 2 (1 admin + 1 demo customer)`);
    console.log(`  - Orders: ${orders.length}`);
    console.log('\n🔑 Credentials:');
    console.log('  Admin:    admin@restaurant.com / Admin@123456');
    console.log('  Customer: demo@example.com / Password123!');
    console.log('           totalOrders: 4 (unlock special status at 5)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();
