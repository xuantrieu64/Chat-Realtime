import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("Đang kết nối MongoDB...");
    console.log("URI:", process.env.MONGODB_URI ? "có giá trị" : "UNDEFINED");

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected");
  } catch (error) {
    console.log("Lỗi khi kết nối CSDL:", error.message);
    process.exit(1);
  }
};

export default connectDB;