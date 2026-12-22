# Firebase admin setup

The admin page is available at `/admin/`. Property edits are stored in Firestore and are publicly readable by the website. Only Firebase accounts whose UID is explicitly listed in Firestore's `admins` collection can edit listings.

## One-time Firebase setup

1. Create a Firebase project and register a Web App under Project settings.
2. Copy the Web App configuration values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`) into `js/firebase-config.js`. These are browser config values, not service-account credentials.
3. In Firebase Authentication, enable the Email/Password provider and create the administrator account.
4. Create a Firestore database.
5. Enable Firebase Storage and create its default bucket. The Storage rules check the `admins` Firestore collection; approve the Firebase prompt to connect Storage rules to Firestore when it appears.
6. Copy the administrator account's UID from Authentication, then create a document in the `admins` collection whose document ID is that exact UID. An optional field such as `role: "admin"` may be added.
7. From the project directory, run `firebase use --add` and select the Firebase project. The CLI writes the selected project ID to `.firebaserc`.
8. Deploy the site and rules with Firebase CLI:

       firebase deploy --only hosting,firestore:rules,storage

Do not publish service-account keys or give admin privileges to untrusted accounts. The admin page has no public sign-up; create administrator accounts in Firebase Console.

## Managing listings

Sign in at `/admin/`. If Firestore has no listings yet, use **Import current listings** to copy `data/properties.json` into Firestore. Afterwards, add, edit, or delete listings in the dashboard. Add multiple JPG, PNG, WebP or GIF photos to a listing (up to 5 MB per uploaded photo), add a photo by URL, remove individual photos, or change which photo appears first. There is no app-imposed photo-count limit.

Uploaded photos are stored in Firebase Storage. Visitors can browse a listing's photos with the gallery controls on the home and properties pages. Firestore limits each listing document to 1 MiB, so extremely large galleries may eventually need a separate image-metadata collection. Storage usage and downloads may incur Firebase charges; review the project's current Firebase pricing and usage limits. The public pages read Firestore when it is configured and fall back to `data/properties.json` if the collection is empty or unavailable.

The local Python preview server only serves files; Firebase Authentication and Firestore require a configured Firebase project and internet access.
