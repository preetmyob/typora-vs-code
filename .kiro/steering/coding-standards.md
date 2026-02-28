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
- Write clear, descriptive commit messages
- Keep commits atomic and focused
- Use feature branches for new work
- Review code before merging
