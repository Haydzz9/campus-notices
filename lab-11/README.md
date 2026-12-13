# Lab 11: API with filtering, categories and comments

notices-api-pg/ is the Lab 10 project with these changes:
- /api/categories (list, create, delete). Names are lowercased and trimmed, and a duplicate gives 409.
- /api/notices filters by category, pinned and search, sorts, and pages with page and limit (limit is capped at 50). The total number of matches comes back in the X-Total-Count header.
- /api/notices/:id/comments (GET approved ones, POST a new one that starts as pending), /api/comments/pending and PATCH /api/comments/:id to approve or reject. Reviewing the same comment twice gives 404.
- Deleting a category that notices still use gives a clear 400, not a crash.

"Notices API week 11.postman_collection.json" has 20 requests. test-results.txt is a newman run against a local PostgreSQL 16 after node seed.js: 20 of 20 requests and 44 of 44 assertions pass.

There is no login yet in this lab, so the comment endpoints take a person id in the request. Lab 16 replaces that with the signed-in user.

Your part: import the collection into Postman, run it, and export your own copy for submission.
