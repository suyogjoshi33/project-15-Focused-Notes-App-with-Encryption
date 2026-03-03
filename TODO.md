# TODO - Secure Notes App Improvements

## Phase 1: Security Fix (Critical)
- [x] Analyze current codebase and identify security issues
- [x] Fix hardcoded encryption key - make it user-provided
- [x] Implement PBKDF2 key derivation
- [x] Add password modal for first-time setup
- [x] Add "Unlock" screen when app loads

## Phase 2: UI/UX Improvements
- [x] Add Dark Mode support
- [x] Add Lock App button
- [x] Improve visual feedback and animations

## Phase 3: Additional Features
- [x] Export notes functionality
- [x] Import notes functionality
- [x] Better error handling

## Files Edited:
1. `src/utils/encryption.js` - User-provided password with PBKDF2
2. `src/App.js` - Password modal, lock functionality, dark mode state, export/import
3. `src/App.css` - Dark mode styles, modal styles, header button styles

