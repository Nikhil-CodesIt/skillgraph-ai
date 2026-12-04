import { describe, expect, it } from "vitest";
import { SEED_CAREERS, SKILL_TAXONOMY } from "../data/taxonomy";
import { DEMO_PERSONAS, SEED_NOTIFICATIONS, SEED_OPPORTUNITIES } from "../mocks/fixtures";
import {
  CareerSchema,
  NotificationSchema,
  OpportunitySchema,
  SkillSchema,
  StudentProfileSchema,
  UserSchema,
} from "../schemas/domain";

describe("OpenAPI & Zod Contract Validation for Fixtures", () => {
  it("validates all seed careers against CareerSchema", () => {
    for (const career of SEED_CAREERS) {
      expect(() => CareerSchema.parse(career)).not.toThrow();
    }
  });

  it("validates all taxonomy skills against SkillSchema", () => {
    for (const skill of SKILL_TAXONOMY) {
      expect(() => SkillSchema.parse(skill)).not.toThrow();
    }
  });

  it("validates all demo personas against UserSchema and StudentProfileSchema", () => {
    for (const bundle of Object.values(DEMO_PERSONAS)) {
      expect(() => UserSchema.parse(bundle.user)).not.toThrow();
      expect(() => StudentProfileSchema.parse(bundle.profile)).not.toThrow();
    }
  });

  it("validates all seed opportunities and notifications", () => {
    for (const opp of SEED_OPPORTUNITIES) {
      expect(() => OpportunitySchema.parse(opp)).not.toThrow();
      expect(opp.source).toBe("simulated");
    }
    for (const notif of SEED_NOTIFICATIONS) {
      expect(() => NotificationSchema.parse(notif)).not.toThrow();
    }
  });
});
