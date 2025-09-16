const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() });

const s3 = new S3Client({
    region: process.env.AWS_REGION,
});

const uploadToS3 = async (file) => {
    const key = Date.now() + "-" + file.originalname;

    await s3.send(
        new PutObjectCommand({
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        })
    );

    // const url = await getSignedUrl(
    //     s3,
    //     new GetObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: key }),
    //     { expiresIn: 3600 }
    // );

    const url = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    return { key, url };
};

const deleteFromS3 = async (key) => {
    await s3.send(
        new DeleteObjectCommand({
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: key,
        })
    );
};

module.exports = { upload, uploadToS3, deleteFromS3 };
