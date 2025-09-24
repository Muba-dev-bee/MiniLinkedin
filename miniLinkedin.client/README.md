# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Development

### Environment Variables

To set environment variables for local development, create a `.env.local` file in the root of the project. Add your `NEXT_PUBLIC_*` keys to this file. For example:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

These variables will be automatically loaded by Next.js during development.

### Running the Development Server

To run the app locally, use the following command in the terminal:

```bash
npm run dev
```

This will start the Next.js development server, usually on port 9002.

## Deployment

This application is configured for deployment on Firebase App Hosting. Deployment is handled automatically by Firebase Studio. Simply commit your changes, and Studio will build and deploy your application.
