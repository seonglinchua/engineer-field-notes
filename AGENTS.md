# Working in Engineer Field Notes

- Inspect existing code and tests before making changes.
- Keep business logic separate from UI components. Keep feature-specific logic in its feature.
- Use strict TypeScript and preserve the project’s strict compiler settings.
- Prefer small, testable components and semantic HTML.
- Avoid unnecessary dependencies.
- Write tests for important behavior and regressions.
- Update architecture documentation when architecture changes.
- Run `npm run build` and `npm run test -- --run` before declaring completion. For UI changes, start the development server and check the affected flows when possible.
- Never claim tests passed unless you executed them successfully. Report any verification you could not complete.
