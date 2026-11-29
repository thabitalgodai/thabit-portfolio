/* Public Firebase web config. These values are NOT secrets: access is controlled by
   Realtime Database Security Rules (database/database.rules.json) and App Check. */
export const firebaseConfig = {
  apiKey: 'AIzaSyDmIiRZ4jBmohYlKYH5TWFb3sai64gf2BQ',
  authDomain: 'thabit-portfolio.firebaseapp.com',
  databaseURL: 'https://thabit-portfolio-default-rtdb.firebaseio.com',
  projectId: 'thabit-portfolio',
  storageBucket: 'thabit-portfolio.firebasestorage.app',
  messagingSenderId: '261089984732',
  appId: '1:261089984732:web:77b257386fdd0cb901f419',
};
/* App Check (reCAPTCHA v3). Leave empty until you create a reCAPTCHA v3 site key
   (see docs/FIREBASE-SETUP.md). The site key is public; never put the secret key here. */
export const APP_CHECK_SITE_KEY = '';
/* Network timeout for reading content before falling back to the bundled copy (ms). */
export const DB_TIMEOUT = 3500;
/* Google Identity Services (One Tap). The OAuth Web client ID is public, never put the client secret here.
   It is the "Web client (auto created by Google Service)" of the Firebase project. */
export const GOOGLE_CLIENT_ID = '261089984732-8cipcmv1ei6pq4ma4usl67u0dffvdjh1.apps.googleusercontent.com';
