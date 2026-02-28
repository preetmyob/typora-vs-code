---
inclusion: auto
---

# Coding Standards

## General Principles
- Write clean, readable, and maintainable code
- Follow DRY (Don't Repeat Yourself)
- Keep functions small and focused
- Use meaningful variable and function names
- Comment complex logic, not obvious code

## Code Style
This app has the minimal ui. Cll Code should be modular, documented and easily unit testable.

## Naming Conventions
- **Variables**: camelCase for JavaScript/TypeScript, snake_case for Python
- **Functions**: descriptive verbs (e.g., `getUserData`, `calculateTotal`)
- **Classes**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Files**: kebab-case for most files

## Code Organization
- Group related functionality together
- Separate concerns (business logic, UI, data access)
- Use consistent file structure across the project

## Error Handling
- Always handle errors explicitly
- Provide meaningful error messages
- Log errors appropriately
- Fail fast when appropriate
- Never expose sensitive information in error messages
- Validate all inputs before processing

## Security
- **Input Validation**: Validate and sanitize all user input
- **Path Safety**: Use `path.join()` and validate file paths
- **Command Execution**: Use `spawn()` with argument arrays, never concatenate user input
- **Secrets**: Never hardcode secrets, use environment variables
- **Dependencies**: Audit regularly with `npm audit`, minimize dependencies
- **Code Review**: Review all code for security issues before merging

See [security-practices.md](./security-practices.md) for detailed security guidelines.

## Documentation
- Document public APIs and complex functions
- Keep README files up to date
- Include inline comments for non-obvious logic
- Maintain changelog for significant changes

## Version Control

### Branching Strategy
- **Main branch**: Always stable, production-ready code
- **Feature branches**: All new features MUST be developed on separate branches
- **Branch naming**: Use descriptive names (e.g., `feature/user-authentication`, `bugfix/crash-on-save`)

### Feature Development Workflow
1. **Create feature branch** from main:
   ```bash
   git checkout main
   git pull
   git checkout -b feature/your-feature-name
   ```

2. **Develop on feature branch**:
   - Make commits as you work
   - Keep commits atomic and focused
   - Write clear, descriptive commit messages

3. **Keep branch updated** with main:
   ```bash
   git checkout main
   git pull
   git checkout feature/your-feature-name
   git merge main
   # Or use rebase for cleaner history:
   git rebase main
   ```

4. **Before merging to main**:
   - Run all tests: `npm test`
   - Run linter: `npm run lint` (if configured)
   - Run security audit: `npm audit`
   - Test extension manually
   - Review all changes

5. **Merge to main**:
   ```bash
   git checkout main
   git merge feature/your-feature-name
   git push
   ```

6. **Delete feature branch** after merge:
   ```bash
   git branch -d feature/your-feature-name
   ```

### Commit Messages
- Write clear, descriptive commit messages
- Use present tense ("Add feature" not "Added feature")
- First line: Brief summary (50 chars or less)
- Blank line, then detailed description if needed
- Reference issue numbers if applicable

**Examples**:
```
Add keyboard shortcut for opening in Typora

Implement Ctrl+Shift+T (Cmd+Shift+T on macOS) to open
markdown files in Typora. Shortcut only active when
markdown file is in focus.

Fixes #123
```

### Code Review
- Review your own code before merging
- Check for security issues
- Ensure tests pass
- Verify documentation is updated
