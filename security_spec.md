# Security Specification & Test-Driven Design (TDD) for PaperGrid

## 1. Data Invariants

1. **User Profiling Isolation**: Any student must only be allowed to read and write their own private document paths `/users/{userId}/*` (e.g., `savedPapers`, `mistakes`, `revisionActivity`).
2. **Global Access to Archive**: Standard active users must be permitted to read from the global `subjects` and `papers` collections, so they can browse, compile, and filter past CBSE boards.
3. **Admin Exclusivity**: Write operations (create, update, delete) to the global catalog paths `/subjects/{subjectId}` and `/papers/{paperId}` must be strictly guarded behind admin identity validation using `exists(/databases/$(database)/documents/users/$(request.auth.uid))` and checking if `get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin"`.
4. **Verified Authentications**: Only authenticated users with verified credentials should make edits to their personal study workspaces.

## 2. The "Dirty Dozen" Payloads

Here are the 12 attack vectors we test to ensure permission controls are foolproof:

1. **Self-Promoted Admin (Privilege Escalation)**: A student attempts to write a document under `/users/attacker` with `role: "admin"`.
2. **Identity Spoofing**: User `studentA` tries to post activity data into `/users/studentB/revisionActivity/act`.
3. **Malicious Metadata Injector**: Unauthenticated browser attempts to batch create custom documents under `/papers/injected-paper` with missing parameters.
4. **Shadow Update on Boards**: A standard student user tries to modify the `title` or `fileUrl` of a board exam under `/papers/real-exam-id`.
5. **Path Poisoning via Large IDs**: Attacker sends a 150KB string as a subcollection ID variable `paperId` to exhausting database memory blocks.
6. **No Blank-Read Queries**: Client attempts to fetch general list of users without specifying `userId` boundaries.
7. **Bypass Verification on Mistakes**: Student with `email_verified: false` tries to store mistake logs.
8. **Orphaned Papers Insertion**: Standard student user attempts to list themselves as the uploader for newly injected board subjects.
9. **Spam Saved-List with Immense Arrays**: Attacker tries to save 500,000 files in a single flat array inside `/users/{userId}`, which is rejected by forcing a nested subcollection schema.
10. **Corrupted Marks Criteria**: Admin attempts to configure `-99` marks value for exams, blocked by validator `marks >= 0 && marks <= 200`.
11. **Malicious Date Invariant Bypass**: Client attempts to input `createdAt: "1970-01-01"` instead of relying on the server token check `request.time`.
12. **Foreign Delete Bypass**: Standard student attempts to delete a paper cataloged by another admin.

## 3. Recommended Production Security Rules Setup

These invariants are fully enforced in the generated rules.
