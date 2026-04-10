const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

// Load service account from env to avoid bundling JSON in repo
function loadServiceAccount() {
  const inlineJson = process.env.FIREBASE_ADMIN_KEY_JSON;
  let filePath =
    process.env.FIREBASE_ADMIN_KEY_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (inlineJson) {
    try {
      return JSON.parse(inlineJson);
    } catch (err) {
      throw new Error("Invalid FIREBASE_ADMIN_KEY_JSON: JSON parse failed");
    }
  }

  if (filePath) {
    // Resolve relative paths from project root (backend directory)
    if (!path.isAbsolute(filePath)) {
      filePath = path.resolve(__dirname, "../../", filePath);
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`Firebase service account file not found at: ${filePath}`);
    }

    // eslint-disable-next-line import/no-dynamic-require, global-require
    return require(filePath);
  }

  throw new Error(
    "Missing Firebase admin credentials. Set FIREBASE_ADMIN_KEY_JSON or FIREBASE_ADMIN_KEY_PATH"
  );
}

const serviceAccount = loadServiceAccount();

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

module.exports = { admin, auth, db };
