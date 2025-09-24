# **App Name**: AuthSpark

## Core Features:

- Email/Password Authentication: Allows users to sign up and sign in using their email address and password.
- Google Authentication: Allows users to sign up and sign in using their Google account.
- Authentication Gate: Redirects users to the login page if they are not authenticated when trying to access protected pages.
- Dashboard: Provides a basic user dashboard that is only accessible after authentication.
- User Profile Picture Suggestion: AI tool suggests a user profile picture based on the user's name and email.  The LLM uses a tool to check if the email suggests any other topics; if the LLM is not confident about the appropriateness of the picture, it skips this feature.

## Style Guidelines:

- Primary color: Deep sky blue (#3498db) for a clean and trustworthy feel.
- Background color: Very light gray (#ecf0f1), almost white, to provide a neutral backdrop.
- Accent color: Soft red (#e74c3c) to highlight important actions such as error messages and calls to action.
- Body and headline font: 'Inter', a sans-serif font providing a modern, neutral and machined feel. Note: currently only Google Fonts are supported.
- Minimalist layout with clear, consistent spacing and padding.  Use Tailwind's utility classes for spacing.
- Use simple, line-based icons from a library like FontAwesome or Heroicons for a clean look.
- Subtle animations, like fade-ins on route transitions, to improve user experience. Avoid any excessive animation.