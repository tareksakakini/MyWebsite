/* The Firebase project that keeps student accounts. null turns accounts off: progress then stays in the browser only.
   These values identify the project and aren't secret. firestore.rules is what protects the data. */
window.ACCOUNT_CONFIG = {
  apiKey: "AIzaSyChhv2bn-DVDg1mkZ0aScATPTaePF8DskQ",
  authDomain: "ds-practice-9afa1.firebaseapp.com",
  projectId: "ds-practice-9afa1",
  appId: "1:526975623782:web:48e61fd8acaf8dd13ec3a7",
};
/* Only confirmed addresses at this domain can have an account. firestore.rules enforces it, so change it there too. */
window.ACCOUNT_DOMAIN = "csus.edu";
