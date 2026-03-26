const admin = require("firebase-admin");
const serviceAccount = require("../../student-placement-vppcoe-firebase-adminsdk-fbsvc-6b25f53752.json");

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const auth = admin.auth();
const db = admin.firestore();

module.exports = { admin, auth, db };
