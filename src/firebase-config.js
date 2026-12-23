// Paste the WEB APP configuration from Firebase Console → Project settings → Your apps.
// Project ID alone isn't enough to connect a Realtime Database.
export const firebaseConfig = {
  apiKey: "AIzaSyB94mACSccwsELItDzjBooJUIftdaGSF_g",
  authDomain: "harmoq2026kyudaisai.firebaseapp.com",
  databaseURL: "https://harmoq2026kyudaisai-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "harmoq2026kyudaisai",
  appId: "1:283711354587:web:25b8169cd25be4f3047efe"
};
export const isConfigured = !!(firebaseConfig.apiKey && firebaseConfig.databaseURL && firebaseConfig.appId);
