/**
 * The second of the migrations in ../db.ts: what 0.2 keeps. It only adds tables, so nothing of 0.1's is read, moved or changed.
 * Never edit it once it has run on a real server.
 *
 * Sealed: every address, title and word somebody wrote. Plain: times, ids, names of parents, what is searched for.
 * ends_at is when an order stops mattering: its own end, or 04:00 after its day.
 */
export const secondStep = `
  CREATE TABLE rules (
    child_id TEXT NOT NULL, version INTEGER NOT NULL, based_on INTEGER NOT NULL, starts_on TEXT NOT NULL,
    saved_by TEXT NOT NULL, saved_at INTEGER NOT NULL, sealed BLOB NOT NULL, PRIMARY KEY (child_id, version)
  ) STRICT;
  CREATE TABLE orders (
    id TEXT PRIMARY KEY, child_id TEXT NOT NULL, by_parent TEXT NOT NULL, at INTEGER NOT NULL, ends_at INTEGER NOT NULL,
    sealed BLOB NOT NULL, taken_back_by TEXT, taken_back_at INTEGER
  ) STRICT;
  CREATE INDEX orders_by_end ON orders (child_id, ends_at);
  CREATE TABLE order_answers (
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE, laptop_id TEXT NOT NULL REFERENCES laptops(id) ON DELETE CASCADE,
    at INTEGER NOT NULL, result TEXT NOT NULL, PRIMARY KEY (order_id, laptop_id)
  ) STRICT;
  CREATE TABLE check_ins (
    laptop_id TEXT PRIMARY KEY REFERENCES laptops(id) ON DELETE CASCADE, at INTEGER NOT NULL, rules_version INTEGER NOT NULL, refused BLOB
  ) STRICT;
  CREATE TABLE counted (
    laptop_id TEXT NOT NULL REFERENCES laptops(id), at INTEGER NOT NULL, counted_as TEXT NOT NULL, child_id TEXT NOT NULL,
    seconds INTEGER NOT NULL, claim_id TEXT, PRIMARY KEY (laptop_id, at, counted_as)
  ) STRICT;
  CREATE INDEX counted_by_time ON counted (child_id, at);
  CREATE TABLE claims (
    laptop_id TEXT NOT NULL REFERENCES laptops(id), id TEXT NOT NULL, child_id TEXT NOT NULL, from_at INTEGER NOT NULL,
    to_at INTEGER NOT NULL, finished_at INTEGER, sealed BLOB NOT NULL, PRIMARY KEY (laptop_id, id)
  ) STRICT;
  CREATE INDEX claims_by_time ON claims (child_id, to_at);
  CREATE TABLE answers (
    id TEXT PRIMARY KEY, child_id TEXT NOT NULL, laptop_id TEXT NOT NULL REFERENCES laptops(id), from_at INTEGER NOT NULL,
    to_at INTEGER NOT NULL, says TEXT NOT NULL, by_parent TEXT NOT NULL, at INTEGER NOT NULL
  ) STRICT;
  CREATE INDEX answers_by_time ON answers (child_id, to_at);
  CREATE TABLE corrections (
    id TEXT PRIMARY KEY, child_id TEXT NOT NULL, laptop_id TEXT NOT NULL REFERENCES laptops(id), from_at INTEGER NOT NULL,
    to_at INTEGER NOT NULL, answer_id TEXT NOT NULL, way TEXT NOT NULL, minutes INTEGER NOT NULL, day TEXT NOT NULL,
    by_parent TEXT NOT NULL, at INTEGER NOT NULL
  ) STRICT;
  CREATE INDEX corrections_by_child ON corrections (child_id, to_at);
  CREATE TABLE asks (id TEXT PRIMARY KEY, laptop_id TEXT NOT NULL REFERENCES laptops(id), child_id TEXT NOT NULL, at INTEGER NOT NULL, sealed BLOB NOT NULL) STRICT;
  CREATE TABLE ask_answers (ask_id TEXT PRIMARY KEY, child_id TEXT NOT NULL, by_parent TEXT NOT NULL, at INTEGER NOT NULL, sealed BLOB NOT NULL) STRICT;
  CREATE TABLE page_words (picture_id TEXT PRIMARY KEY REFERENCES pictures(id) ON DELETE CASCADE, sealed BLOB NOT NULL) STRICT;
  CREATE TABLE flags (
    id TEXT PRIMARY KEY, laptop_id TEXT NOT NULL REFERENCES laptops(id), child_id TEXT NOT NULL, at INTEGER NOT NULL,
    about_at INTEGER NOT NULL, picture_id TEXT, sealed BLOB NOT NULL, seen_by TEXT, seen_at INTEGER
  ) STRICT;
  CREATE INDEX flags_by_time ON flags (child_id, about_at);
  CREATE TABLE family_words (one INTEGER PRIMARY KEY CHECK (one = 1), sealed BLOB NOT NULL) STRICT;
`;

/** The third: what 0.3 keeps. Words read out of a picture go with its row. A search is kept as long as a picture, for the child to see. */
export const thirdStep = `
  CREATE TABLE picture_words (picture_id TEXT PRIMARY KEY REFERENCES pictures(id) ON DELETE CASCADE, sealed BLOB NOT NULL) STRICT;
  CREATE TABLE searches (id TEXT PRIMARY KEY, child_id TEXT NOT NULL, by_parent TEXT NOT NULL, at INTEGER NOT NULL, sealed BLOB NOT NULL) STRICT;
  CREATE INDEX searches_by_time ON searches (child_id, at);
`;

/** The fourth: which pictures any parent has opened. Not who, nor when, and it goes with the picture. */
export const fourthStep = `
  CREATE TABLE opened (picture_id TEXT PRIMARY KEY REFERENCES pictures(id) ON DELETE CASCADE) STRICT;
`;

/** The fifth: one-time codes for a laptop that is away. held is the version it says it has. */
export const fifthStep = `
  CREATE TABLE code_secrets (
    laptop_id TEXT PRIMARY KEY REFERENCES laptops(id) ON DELETE CASCADE, version INTEGER NOT NULL, sealed BLOB, minutes INTEGER NOT NULL,
    by_parent TEXT NOT NULL, at INTEGER NOT NULL, held INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE codes_used (
    id TEXT PRIMARY KEY, laptop_id TEXT NOT NULL REFERENCES laptops(id) ON DELETE CASCADE, child_id TEXT NOT NULL, at INTEGER NOT NULL, minutes INTEGER NOT NULL
  ) STRICT;
`;

/** The sixth: whether a laptop spoke of codes when it was last heard. Not its version: an undo sends older code out under a higher one. */
export const sixthStep = `
  ALTER TABLE check_ins ADD COLUMN knows_codes INTEGER NOT NULL DEFAULT 0;
  UPDATE check_ins SET knows_codes = 1 WHERE laptop_id IN (SELECT laptop_id FROM code_secrets WHERE held > 0);
`;

/** What each laptop last said of its Android apps. One row each, sealed: an app's name says what a child does. */
export const appsStep = `
  CREATE TABLE laptop_apps (
    laptop_id TEXT PRIMARY KEY REFERENCES laptops(id) ON DELETE CASCADE, child_id TEXT NOT NULL, at INTEGER NOT NULL, sealed BLOB NOT NULL
  ) STRICT;
`;
