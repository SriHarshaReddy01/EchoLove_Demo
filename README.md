Live Website: https://www.echo-love.com/

**EchoLove ** is a cutting-edge web application that transforms written blog content into natural-sounding audio. The platform leverages AI technologies for content extraction, processing, and voice synthesis, providing users with a seamless way to consume written content through audio.

High Level Architecture looks like this :
![Highlevel architecture design](https://github.com/user-attachments/assets/b69b8d14-36de-4c0a-8b65-e9648f64d29d)

The frontend is built with Next.js App Router, utilizing React Server Components for improved performance.

Key Technologies

- **Next.js 14**: App Router for file-based routing
- **TypeScript**: For type safety across the codebase
- **Tailwind CSS**: For styling components
- **Shadcn UI**: Component library built on Radix UI
- **Clerk**: For authentication
- **Prisma**: ORM for database access
- **Hono**: For API route handlers
- **Zod**: For request validation

Frontend structure: 
![FE structure](https://github.com/user-attachments/assets/9b4c9fd2-5d95-4662-ac8b-947eca3014da)


Blog2Voice demonstrates a sophisticated implementation of content transformation using modern web technologies and AI services. The clear separation between the processing engine and web application provides flexibility while maintaining a cohesive user experience.
The system architecture balances performance, scalability, and maintainability, making it well-suited for growth and feature expansion.
