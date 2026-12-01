# Security

## Scope

This draft describes controls for authentication, authorisation, privacy,
uploads, WebRTC, location, and operational abuse. A security reviewer must
validate residual risks before pilot use.

## Controls implemented or specified

- Argon2id password hashing
- 15-minute access tokens and rotating refresh-token families
- Family-wide refresh-token reuse rejection
- Account and IP login lockout
- Helmet, JSON limits, CORS allowlist, request logging redaction
- Role middleware and a shared messaging/calling policy function
- Refresh cookies with HttpOnly, Secure in production, and SameSite=Strict
- Location state stored as place-level text only, never raw coordinates
- Consent-gated teacher location and 300-second default expiry
- TURN credentials through a shared-secret mechanism
- Production startup rejection of weak secrets

## Residual risks

The system is not yet pilot-ready. Missing evidence includes database
integration tests, WebSocket authorization tests, upload malware/content
validation, CSRF integration tests, ZAP/Trivy/gitleaks/Semgrep results,
rate-limit coverage, disaster recovery, and a third-party security review.
