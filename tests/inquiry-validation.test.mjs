import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanInquiryText,
  isValidInquiryEmail,
  isValidInquiryPhone,
  validateHumanInquiry,
} from "../lib/inquiry-validation.ts";

test("accepts Name + Phone without Email or project notes", () => {
  const res = validateHumanInquiry({
    name: "Sarah Miller",
    phone: "(208) 555-0142",
    source: "contact",
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.name, "Sarah Miller");
    assert.equal(res.data.phone, "(208) 555-0142");
    assert.equal(res.data.email, "");
    assert.equal(res.data.replyToUsable, false);
  }
});

test("accepts Name + Email without Phone", () => {
  const res = validateHumanInquiry({
    firstName: "David",
    lastName: "Chen",
    email: "david.chen@example.com",
    contactMethod: "Email",
    source: "book",
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.name, "David Chen");
    assert.equal(res.data.phone, "");
    assert.equal(res.data.email, "david.chen@example.com");
    assert.equal(res.data.replyToUsable, true);
  }
});

test("rejects missing Name or missing both Phone and Email with 400", () => {
  const noName = validateHumanInquiry({
    phone: "208-555-0199",
    source: "contact",
  });
  assert.equal(noName.ok, false);
  if (!noName.ok) assert.equal(noName.status, 400);

  const noContact = validateHumanInquiry({
    name: "Alex Rivera",
    source: "contact",
  });
  assert.equal(noContact.ok, false);
  if (!noContact.ok) assert.equal(noContact.status, 400);
});

test("rejects malformed Email or short Phone when sole contact method", () => {
  assert.equal(isValidInquiryEmail("not-an-email"), false);
  assert.equal(isValidInquiryPhone("12345"), false);

  const badEmail = validateHumanInquiry({
    name: "Alex Rivera",
    email: "bad@@example",
  });
  assert.equal(badEmail.ok, false);
  if (!badEmail.ok) assert.equal(badEmail.status, 400);

  const badPhone = validateHumanInquiry({
    name: "Alex Rivera",
    phone: "123",
  });
  assert.equal(badPhone.ok, false);
  if (!badPhone.ok) assert.equal(badPhone.status, 400);
});

test("strips CRLF/control characters on header fields and rejects unsafe originatingPath", () => {
  assert.equal(
    cleanInquiryText("Jane\r\nBcc: attacker@evil.example", false),
    "JaneBcc: attacker@evil.example"
  );

  const jsPath = validateHumanInquiry({
    name: "Jane Doe",
    email: "jane@example.com",
    originatingPath: "javascript:alert(1)",
  });
  assert.equal(jsPath.ok, false);
  if (!jsPath.ok) {
    assert.equal(jsPath.status, 400);
    assert.equal(jsPath.field, "originatingPath");
  }
});

test("rejects non-string and oversized fields with 400", () => {
  const nonString = validateHumanInquiry({
    name: "Jane Doe",
    phone: 2085550199,
  });
  assert.equal(nonString.ok, false);
  if (!nonString.ok) assert.equal(nonString.status, 400);

  const oversized = validateHumanInquiry({
    name: "J".repeat(101),
    email: "jane@example.com",
  });
  assert.equal(oversized.ok, false);
  if (!oversized.ok) assert.equal(oversized.status, 400);
});
