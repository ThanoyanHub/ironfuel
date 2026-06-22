const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const s3Client = require("../config/s3");

// Deletes a single object from the S3 bucket. Never throws - a failed
// cleanup should never block a product/user update from succeeding.
const deleteFromS3 = async (key) => {
  if (!key) return;
  try {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: key,
      })
    );
  } catch (error) {
    console.error(`Failed to delete S3 object "${key}":`, error.message);
  }
};

// Deletes multiple objects in parallel (used when a product has several images).
const deleteManyFromS3 = async (keys = []) => {
  await Promise.allSettled(keys.filter(Boolean).map((key) => deleteFromS3(key)));
};

module.exports = { deleteFromS3, deleteManyFromS3 };