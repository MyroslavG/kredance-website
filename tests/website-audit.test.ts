import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { summarizeWebsiteAudit, websiteAuditChecks, type WebsiteAuditAnswers } from "../src/lib/website-audit";

describe("website audit recommendations", () => {
  it("keeps unanswered checks separate from reported issues", () => {
    const summary = summarizeWebsiteAudit({});
    assert.equal(summary.total, 8);
    assert.equal(summary.answered, 0);
    assert.equal(summary.confirmed, 0);
    assert.deepEqual(summary.needsWork, []);
    assert.deepEqual(summary.unsure, []);
  });

  it("ranks reported issues and checks to verify in order of priority", () => {
    const summary = summarizeWebsiteAudit({
      offer: "yes", mobile: "unsure", action: "needs-work", delivery: "needs-work",
      proof: "yes", speed: "unsure", search: "yes", tracking: "yes",
    });
    assert.equal(summary.answered, 8);
    assert.equal(summary.confirmed, 4);
    assert.deepEqual(summary.needsWork.map((check) => check.id), ["delivery", "action"]);
    assert.deepEqual(summary.unsure.map((check) => check.id), ["mobile", "speed"]);
  });

  it("produces no issue recommendations when every check is confirmed", () => {
    const answers: WebsiteAuditAnswers = {};
    for (const check of websiteAuditChecks) answers[check.id] = "yes";
    const summary = summarizeWebsiteAudit(answers);
    assert.equal(summary.confirmed, summary.total);
    assert.equal(summary.answered, summary.total);
    assert.equal(summary.needsWork.length, 0);
    assert.equal(summary.unsure.length, 0);
  });
});
