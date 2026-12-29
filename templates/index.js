// Public entry point for the template engine (Phase 3).
// The registry itself lives in registry.js — see that file to add templates.
export { TEMPLATES, getTemplate, listTemplates } from "./registry";
export { default } from "./TemplateRenderer";
export {
  emptyInvitation,
  normalizeInvitation,
  validateInvitation,
} from "./invitationSchema";
