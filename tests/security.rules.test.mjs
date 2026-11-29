/**
 * IWA Digital Academy — Firebase Emulator Suite Security Rules Test Suite
 * Executes real Firestore & Storage Security Rules against local emulators.
 *
 * Covers all 9+ required security scenarios + siteData.js book catalogue parity.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteObject,
  getBytes,
  listAll,
  ref,
  uploadBytes,
} from 'firebase/storage';
import { INITIAL_BOOKS } from '../js/data/siteData.js';

const PROJECT_ID = 'iwa-digital-academy';
const STORAGE_BUCKET = 'iwa-digital-academy.firebasestorage.app';

const results = [];

async function runTest(category, name, fn) {
  try {
    await fn();
    results.push({ category, name, status: 'PASS' });
    console.log(`  [PASS] ${category} :: ${name}`);
  } catch (err) {
    results.push({ category, name, status: 'FAIL', error: err.message });
    console.error(`  [FAIL] ${category} :: ${name}\n         ${err.message}`);
  }
}

async function main() {
  const testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync('./firestore.rules', 'utf8'),
      host: '127.0.0.1',
      port: 8081,
    },
    storage: {
      rules: fs.readFileSync('./storage.rules', 'utf8'),
      host: '127.0.0.1',
      port: 9199,
    },
  });

  try {
    await testEnv.clearFirestore();
    await testEnv.clearStorage();

    // Seed catalogue books directly from siteData.js + draft/unavailable books + admins + lessons
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      const st = ctx.storage(`gs://${STORAGE_BUCKET}`);

      // Verify siteData.js book catalogue consistency
      assert.equal(INITIAL_BOOKS.length, 2);
      assert.equal(INITIAL_BOOKS[0].id, 'book-grade-10-notes');
      assert.equal(INITIAL_BOOKS[0].priceLkr, 2500);
      assert.equal(INITIAL_BOOKS[0].available, true);
      assert.equal(INITIAL_BOOKS[1].id, 'book-grade-11-notes');
      assert.equal(INITIAL_BOOKS[1].priceLkr, 2500);
      assert.equal(INITIAL_BOOKS[1].available, true);

      for (const book of INITIAL_BOOKS) {
        await setDoc(doc(db, 'books', book.id), {
          id: book.id,
          name: book.name,
          grade: book.grade,
          priceLkr: book.priceLkr,
          available: book.available,
          published: true,
        });
      }

      // Draft (unpublished) book & unavailable book
      await setDoc(doc(db, 'books', 'draft-book'), {
        id: 'draft-book',
        name: 'Draft ICT Book',
        grade: 'Grade 10',
        priceLkr: 3000,
        available: true,
        published: false,
      });

      await setDoc(doc(db, 'books', 'out-of-stock-book'), {
        id: 'out-of-stock-book',
        name: 'Out of Stock ICT Book',
        grade: 'Grade 10',
        priceLkr: 2500,
        available: false,
        published: true,
      });

      // Published & draft lessons
      await setDoc(doc(db, 'lessons', 'lesson-g10-u4-01'), {
        title: 'Logic Gates',
        grade: 10,
        unitId: 'g10-u4',
        published: true,
      });
      await setDoc(doc(db, 'lessons', 'lesson-draft-01'), {
        title: 'Unpublished Draft Lesson',
        grade: 10,
        unitId: 'g10-u4',
        published: false,
      });

      // Server-managed admin allowlist docs
      await setDoc(doc(db, 'admins', 'active-admin'), { active: true });
      await setDoc(doc(db, 'admins', 'inactive-admin'), { active: false });

      // Existing second student profile & progress for cross-student tests
      await setDoc(doc(db, 'users', 'stu2'), {
        uid: 'stu2',
        firstName: 'Fathima',
        lastName: 'Noor',
        email: 'stu2@example.com',
        grade: 'Grade 11',
        school: 'Colombo Girls School',
        city: 'Colombo',
        photoURL: null,
        role: 'student',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      await setDoc(doc(db, 'studentProgress', 'stu2', 'lessons', 'lesson-g10-u4-01'), {
        lessonId: 'lesson-g10-u4-01',
        grade: 10,
        unitId: 'g10-u4',
        completed: true,
        progressPercentage: 100,
        lastPositionSeconds: 300,
        lastWatchedAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      // Seed Storage covers for published and draft books
      const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
      await uploadBytes(ref(st, 'books/book-grade-10-notes/cover.jpg'), jpegBytes, {
        contentType: 'image/jpeg',
      });
      await uploadBytes(ref(st, 'books/draft-book/cover.jpg'), jpegBytes, {
        contentType: 'image/jpeg',
      });
    });

    const guestDb = testEnv.unauthenticatedContext().firestore();
    const guestSt = testEnv.unauthenticatedContext().storage(`gs://${STORAGE_BUCKET}`);

    const stu1Ctx = testEnv.authenticatedContext('stu1', { email: 'Stu1@Example.com' });
    const stu1Db = stu1Ctx.firestore();
    const stu1St = stu1Ctx.storage(`gs://${STORAGE_BUCKET}`);

    const stuNoEmailDb = testEnv.authenticatedContext('stu-no-email', {}).firestore();

    const activeAdminCtx = testEnv.authenticatedContext('active-admin', {
      email: 'admin@ictwithahshaan.edu.lk',
    });
    const activeAdminDb = activeAdminCtx.firestore();
    const activeAdminSt = activeAdminCtx.storage(`gs://${STORAGE_BUCKET}`);

    const claimAdminDb = testEnv
      .authenticatedContext('claim-admin', { email: 'owner@ictwithahshaan.edu.lk', admin: true })
      .firestore();

    const inactiveAdminCtx = testEnv.authenticatedContext('inactive-admin', {
      email: 'oldadmin@ictwithahshaan.edu.lk',
    });
    const inactiveAdminDb = inactiveAdminCtx.firestore();
    const inactiveAdminSt = inactiveAdminCtx.storage(`gs://${STORAGE_BUCKET}`);

    console.log('\nRunning IWA Digital Academy Firebase Emulator Security Rules Suite...\n');

    /* ----- 1. Normal Student Profile Creation & Update ----- */
    await runTest('1. Student Profile', 'Normal student profile creation with case-insensitive email match succeeds', async () => {
      await assertSucceeds(
        setDoc(doc(stu1Db, 'users', 'stu1'), {
          uid: 'stu1',
          firstName: 'Mohamed',
          lastName: 'Ashfaq',
          email: 'stu1@example.com',
          grade: 'Grade 10',
          school: 'Zahira College',
          city: 'Colombo',
          photoURL: 'https://lh3.googleusercontent.com/example-avatar',
          role: 'student',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await runTest('1. Student Profile', 'Student updating own editable fields (grade/school/city) succeeds', async () => {
      await assertSucceeds(
        updateDoc(doc(stu1Db, 'users', 'stu1'), {
          firstName: 'Mohamed',
          lastName: 'Ashfaq',
          grade: 'Grade 11',
          school: 'Royal College',
          city: 'Kandy',
          updatedAt: serverTimestamp(),
        })
      );
    });

    /* ----- 2. Admin Role Escalation Attempts ----- */
    await runTest('2. Role Escalation', 'Student creating profile with role: "admin" is denied', async () => {
      const attackerDb = testEnv.authenticatedContext('attacker1', { email: 'atk@example.com' }).firestore();
      await assertFails(
        setDoc(doc(attackerDb, 'users', 'attacker1'), {
          uid: 'attacker1',
          firstName: 'Bad',
          lastName: 'Actor',
          email: 'atk@example.com',
          grade: 'Grade 10',
          school: 'Test School',
          city: 'Colombo',
          photoURL: null,
          role: 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await runTest('2. Role Escalation', 'Student escalating own role on update or adding extra isAdmin field is denied', async () => {
      await assertFails(
        updateDoc(doc(stu1Db, 'users', 'stu1'), {
          role: 'admin',
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(
        updateDoc(doc(stu1Db, 'users', 'stu1'), {
          isAdmin: true,
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(setDoc(doc(stu1Db, 'admins', 'stu1'), { active: true }));
    });

    /* ----- 3. Email Mismatch & Missing Auth Email Claim ----- */
    await runTest('3. Email Validation', 'Student creating profile with mismatched email is denied', async () => {
      const mismatchDb = testEnv.authenticatedContext('stu-mismatch', { email: 'real@example.com' }).firestore();
      await assertFails(
        setDoc(doc(mismatchDb, 'users', 'stu-mismatch'), {
          uid: 'stu-mismatch',
          firstName: 'Test',
          lastName: 'User',
          email: 'spoofed@example.com',
          grade: 'Grade 10',
          school: 'Test School',
          city: 'Galle',
          photoURL: null,
          role: 'student',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await runTest('3. Email Validation', 'Student with missing Firebase Auth email claim cannot bypass validation', async () => {
      await assertFails(
        setDoc(doc(stuNoEmailDb, 'users', 'stu-no-email'), {
          uid: 'stu-no-email',
          firstName: 'No',
          lastName: 'Email',
          email: 'forged@example.com',
          grade: 'Grade 10',
          school: 'Test School',
          city: 'Jaffna',
          photoURL: null,
          role: 'student',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await runTest('3. Email Validation', 'Student modifying email or createdAt on update is denied', async () => {
      await assertFails(
        updateDoc(doc(stu1Db, 'users', 'stu1'), {
          email: 'changed@example.com',
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(
        updateDoc(doc(stu1Db, 'users', 'stu1'), {
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    /* ----- 4. Cross-Student Access Denial ----- */
    await runTest('4. Cross-Student Isolation', 'Student cannot read or update another student profile or progress', async () => {
      await assertFails(getDoc(doc(stu1Db, 'users', 'stu2')));
      await assertFails(
        updateDoc(doc(stu1Db, 'users', 'stu2'), {
          city: 'Hacked',
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(getDoc(doc(stu1Db, 'studentProgress', 'stu2', 'lessons', 'lesson-g10-u4-01')));
    });

    /* ----- 5. Published vs. Unpublished Books & Content ----- */
    await runTest('5. Public Content', 'Guest & student can read & query published books and lessons', async () => {
      await assertSucceeds(getDoc(doc(guestDb, 'books', 'book-grade-10-notes')));
      const booksSnap = await assertSucceeds(
        getDocs(query(collection(guestDb, 'books'), where('published', '==', true)))
      );
      assert.equal(booksSnap.size, 3); // 2 catalog + 1 out-of-stock published

      const lessonsSnap = await assertSucceeds(
        getDocs(query(collection(guestDb, 'lessons'), where('published', '==', true)))
      );
      assert.equal(lessonsSnap.size, 1);
    });

    await runTest('5. Public Content', 'Guest & student are denied reading unpublished draft books and draft lessons', async () => {
      await assertFails(getDoc(doc(guestDb, 'books', 'draft-book')));
      await assertFails(getDoc(doc(stu1Db, 'books', 'draft-book')));
      await assertFails(getDoc(doc(guestDb, 'lessons', 'lesson-draft-01')));
    });

    /* ----- 6. Valid & Invalid Book Orders Against Catalogue ----- */
    await runTest('6. Book Orders', 'Authenticated student creating valid order matching siteData priceLkr (2500 x 2 = 5000) succeeds', async () => {
      await assertSucceeds(
        setDoc(doc(stu1Db, 'orders', 'ord-valid-1'), {
          uid: 'stu1',
          bookId: 'book-grade-10-notes',
          bookName: 'Grade 10 ICT Notes Book',
          grade: 'Grade 10',
          customerName: 'Mohamed Ashfaq',
          contactNumber: '0771234567',
          deliveryAddress: '45 Main Street, Colombo 10',
          city: 'Colombo',
          quantity: 2,
          unitPriceLkr: 2500,
          totalPriceLkr: 5000,
          status: 'Pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      // Student can read & query own order, but stu2 cannot
      await assertSucceeds(getDoc(doc(stu1Db, 'orders', 'ord-valid-1')));
      const ownOrders = await assertSucceeds(
        getDocs(query(collection(stu1Db, 'orders'), where('uid', '==', 'stu1')))
      );
      assert.equal(ownOrders.size, 1);

      const stu2Db = testEnv.authenticatedContext('stu2', { email: 'stu2@example.com' }).firestore();
      await assertFails(getDoc(doc(stu2Db, 'orders', 'ord-valid-1')));
    });

    await runTest('6. Book Orders', 'Tampered price, wrong total, unpublished/unavailable book, or guest Firestore order is denied', async () => {
      const baseOrder = {
        uid: 'stu1',
        bookId: 'book-grade-10-notes',
        bookName: 'Grade 10 ICT Notes Book',
        grade: 'Grade 10',
        customerName: 'Mohamed Ashfaq',
        contactNumber: '0771234567',
        deliveryAddress: '45 Main Street, Colombo 10',
        city: 'Colombo',
        quantity: 2,
        unitPriceLkr: 2500,
        totalPriceLkr: 5000,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Tampered unitPriceLkr
      await assertFails(
        setDoc(doc(stu1Db, 'orders', 'ord-bad-price'), {
          ...baseOrder,
          unitPriceLkr: 100,
          totalPriceLkr: 200,
        })
      );
      // Mismatched totalPriceLkr
      await assertFails(
        setDoc(doc(stu1Db, 'orders', 'ord-bad-total'), {
          ...baseOrder,
          totalPriceLkr: 2500,
        })
      );
      // Unpublished book
      await assertFails(
        setDoc(doc(stu1Db, 'orders', 'ord-draft-book'), {
          ...baseOrder,
          bookId: 'draft-book',
          unitPriceLkr: 3000,
          totalPriceLkr: 6000,
        })
      );
      // Unavailable book
      await assertFails(
        setDoc(doc(stu1Db, 'orders', 'ord-oos-book'), {
          ...baseOrder,
          bookId: 'out-of-stock-book',
        })
      );
      // Guest direct Firestore order denied (guests use WhatsApp)
      await assertFails(setDoc(doc(guestDb, 'orders', 'ord-guest'), baseOrder));
      // Student cannot self-confirm order status
      await assertFails(
        updateDoc(doc(stu1Db, 'orders', 'ord-valid-1'), { status: 'Confirmed' })
      );
    });

    /* ----- 7. Student Progress Creation & Updates ----- */
    await runTest('7. Student Progress', 'Valid student progress summary, lesson, unit, and download writes succeed', async () => {
      await assertSucceeds(
        setDoc(doc(stu1Db, 'studentProgress', 'stu1'), {
          uid: 'stu1',
          lastLessonId: 'lesson-g10-u4-01',
          updatedAt: serverTimestamp(),
        })
      );
      await assertSucceeds(
        setDoc(doc(stu1Db, 'studentProgress', 'stu1', 'lessons', 'lesson-g10-u4-01'), {
          lessonId: 'lesson-g10-u4-01',
          grade: 10,
          unitId: 'g10-u4',
          completed: false,
          progressPercentage: 55,
          lastPositionSeconds: 210,
          lastWatchedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      await assertSucceeds(
        updateDoc(doc(stu1Db, 'studentProgress', 'stu1', 'lessons', 'lesson-g10-u4-01'), {
          completed: true,
          progressPercentage: 100,
          lastPositionSeconds: 420,
          lastWatchedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      await assertSucceeds(
        setDoc(doc(stu1Db, 'studentProgress', 'stu1', 'units', 'g10-u4'), {
          unitId: 'g10-u4',
          grade: 10,
          completed: true,
          completedLessonsCount: 1,
          updatedAt: serverTimestamp(),
        })
      );
      await assertSucceeds(
        setDoc(doc(stu1Db, 'studentProgress', 'stu1', 'downloads', 'tut-g10-u4'), {
          docId: 'tut-g10-u4',
          resourceType: 'tutorial',
          grade: 10,
          unitId: 'g10-u4',
          downloadedAt: serverTimestamp(),
        })
      );
    });

    await runTest('7. Student Progress', 'Out-of-range progress percentage or student delete is denied', async () => {
      await assertFails(
        setDoc(doc(stu1Db, 'studentProgress', 'stu1', 'lessons', 'lesson-bad'), {
          lessonId: 'lesson-bad',
          grade: 10,
          unitId: 'g10-u4',
          completed: true,
          progressPercentage: 150,
          lastPositionSeconds: 10,
          lastWatchedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      await assertFails(deleteDoc(doc(stu1Db, 'studentProgress', 'stu1', 'lessons', 'lesson-g10-u4-01')));
    });

    /* ----- 8. Active vs. Inactive Admin Access ----- */
    await runTest('8. Admin Access', 'Inactive admin (active: false) is denied admin reads, writes, and storage uploads', async () => {
      await assertFails(getDoc(doc(inactiveAdminDb, 'books', 'draft-book')));
      await assertFails(
        setDoc(doc(inactiveAdminDb, 'lessons', 'lesson-unauth'), {
          title: 'Blocked',
          published: true,
        })
      );
      await assertFails(
        uploadBytes(ref(inactiveAdminSt, 'books/draft-book/hack.jpg'), new Uint8Array([1, 2, 3]), {
          contentType: 'image/jpeg',
        })
      );
    });

    await runTest('8. Admin Access', 'Active admin (admins/{uid}.active == true) & custom-claim admin succeed', async () => {
      await assertSucceeds(getDoc(doc(activeAdminDb, 'books', 'draft-book')));
      await assertSucceeds(
        updateDoc(doc(activeAdminDb, 'orders', 'ord-valid-1'), { status: 'Confirmed' })
      );
      await assertSucceeds(
        setDoc(doc(claimAdminDb, 'announcements', 'ann-1'), {
          title: 'New Lesson Added',
          published: true,
        })
      );
    });

    /* ----- 9. Storage Book-Cover Public & Draft Access ----- */
    await runTest('9. Storage Rules', 'Public can fetch published book cover, denied draft cover & bucket listing', async () => {
      await assertSucceeds(getBytes(ref(guestSt, 'books/book-grade-10-notes/cover.jpg')));
      await assertFails(getBytes(ref(guestSt, 'books/draft-book/cover.jpg')));
      await assertFails(getBytes(ref(stu1St, 'books/draft-book/cover.jpg')));
      await assertFails(listAll(ref(guestSt, 'books/book-grade-10-notes')));
    });

    await runTest('9. Storage Rules', 'Active admin can read draft cover, upload valid JPEG, delete, and is blocked on SVG', async () => {
      await assertSucceeds(getBytes(ref(activeAdminSt, 'books/draft-book/cover.jpg')));
      await assertSucceeds(listAll(ref(activeAdminSt, 'books/draft-book')));
      await assertSucceeds(
        uploadBytes(ref(activeAdminSt, 'books/draft-book/new-cover.jpg'), new Uint8Array([0xff, 0xd8, 0xff]), {
          contentType: 'image/jpeg',
        })
      );
      await assertFails(
        uploadBytes(ref(activeAdminSt, 'books/draft-book/xss.svg'), new Uint8Array([60, 115, 118, 103, 62]), {
          contentType: 'image/svg+xml',
        })
      );
      await assertSucceeds(deleteObject(ref(activeAdminSt, 'books/draft-book/new-cover.jpg')));
      await assertFails(
        uploadBytes(ref(stu1St, 'books/book-grade-10-notes/stu.jpg'), new Uint8Array([1, 2, 3]), {
          contentType: 'image/jpeg',
        })
      );
    });
  } finally {
    await testEnv.cleanup();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  console.log(`\nEMULATOR_TEST_SUMMARY: ${passed} passed, ${failed} failed (total ${results.length})`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('EMULATOR_TEST_RUNNER_ERROR:', err);
  process.exit(1);
});
