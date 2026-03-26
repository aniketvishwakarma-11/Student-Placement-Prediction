const admin = require("firebase-admin");

// Load service account from env to avoid bundling JSON in repo
function loadServiceAccount() {
  const inlineJson = process.env.FIREBASE_ADMIN_KEY_JSON;
  const filePath =
    process.env.FIREBASE_ADMIN_KEY_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (inlineJson) {
    try {
      return JSON.parse(inlineJson);
    } catch (err) {
      throw new Error("Invalid FIREBASE_ADMIN_KEY_JSON: JSON parse failed");
    }
  }

  if (filePath) {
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
