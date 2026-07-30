/**
 * Policy Registration Bootstrap
 *
 * Registers all policy rules and validators into the pipeline registry.
 * Import this module once at application startup to initialize the policy system.
 */

import { registerPolicyRule, registerValidator } from "@/src/core/policies/pipeline";

// ─── Import Policy Rules ───────────────────────────────────────────

import { colorPolicyRules } from "@/src/core/policies/brand/colorPolicy";
import { typographyPolicyRules } from "@/src/core/policies/brand/typographyPolicy";
import { languagePolicyRules, languagePolicyRulesGreaterChina } from "@/src/core/policies/inclusion/languagePolicy";
import { slideA11yPolicyRules } from "@/src/core/policies/accessibility/slideA11y";
import { contentA11yPolicyRules } from "@/src/core/policies/accessibility/contentA11y";
import { tonePolicyRules } from "@/src/core/policies/tone/tonePolicy";
import { messagePolicyRules } from "@/src/core/policies/artifact/messagePolicy";
import { documentPolicyRules } from "@/src/core/policies/artifact/documentPolicy";
import { slidesPolicyRules } from "@/src/core/policies/artifact/slidesPolicy";

// ─── Import Validators ─────────────────────────────────────────────

import {
  toneBannedPhrasesEnValidator,
  toneBannedPhrasesZhValidator,
} from "@/src/core/validation/validators/toneValidator";
import {
  slideUniqueTitleValidator,
  slideAltTextValidator,
  slidesConsecutiveExpressiveValidator,
} from "@/src/core/validation/validators/slidesValidators";
import { missingFactsValidator } from "@/src/core/validation/validators/missingFactsValidator";
import { descriptiveLinksValidator } from "@/src/core/validation/validators/descriptiveLinksValidator";
import { docHeadingHierarchyValidator } from "@/src/core/validation/validators/docHeadingValidator";
import { humanVoiceValidator } from "@/src/core/tone/humanVoiceValidator";

// ─── Register All Policy Rules ─────────────────────────────────────

const allPolicyRules = [
  ...colorPolicyRules,
  ...typographyPolicyRules,
  ...languagePolicyRules,
  ...languagePolicyRulesGreaterChina,
  ...slideA11yPolicyRules,
  ...contentA11yPolicyRules,
  ...tonePolicyRules,
  ...messagePolicyRules,
  ...documentPolicyRules,
  ...slidesPolicyRules,
];

for (const rule of allPolicyRules) {
  registerPolicyRule(rule);
}

// ─── Register All Validators ───────────────────────────────────────

const allValidators = [
  toneBannedPhrasesEnValidator,
  toneBannedPhrasesZhValidator,
  slideUniqueTitleValidator,
  slideAltTextValidator,
  slidesConsecutiveExpressiveValidator,
  missingFactsValidator,
  descriptiveLinksValidator,
  docHeadingHierarchyValidator,
  humanVoiceValidator,
];

for (const validator of allValidators) {
  registerValidator(validator);
}

// ─── Export for Testing ────────────────────────────────────────────

export const registeredPolicyCount = allPolicyRules.length;
export const registeredValidatorCount = allValidators.length;
