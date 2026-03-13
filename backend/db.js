import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  console.log('🔄 MongoDB connect karne ki koshish...');  // Ye add kar
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully!');
  } catch (error) {
    console.error('❌ DB Connection Error:', error.message);
    throw error;  // Ye add kar taaki error upar pahunche
  }
};

export default connectDB;