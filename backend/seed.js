require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const products = require('./data');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Product.init();
    for (const product of products) {
      await new Product(product).validate();
    }
    const result = await Product.bulkWrite(products.map(product => {
      const { image, ...insertOnly } = product;
      return {
        updateOne: {
          filter: { name: product.name },
          update: {
            $set: { image },
            $setOnInsert: insertOnly
          },
          upsert: true,
          timestamps: false
        }
      };
    }));
    console.log(`Seeded ${result.upsertedCount} new products; existing product images synchronized`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
