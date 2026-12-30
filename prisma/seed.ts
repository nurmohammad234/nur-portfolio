import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const REPO = "https://github.com/nurmohammad234/nur-portfolio";

async function seedAdmin() {
  if (await db.admin.count()) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 10) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) to create the first admin.");
  }
  await db.admin.create({ data: { email, passwordHash: await bcrypt.hash(password, 12) } });
  console.log("Admin account created.");
}

/** Starter content goes in once, on an empty database. Later deploys never touch it. */
async function seedContent() {
  if (await db.profile.count()) return;

  await db.$transaction([
    db.profile.create({
      data: {
        name: "Nur Mohammad Miah",
        title: "Graphic Designer",
        typingWords: ["Graphic Designer", "3D Modeling Specialist", "CSE Student"],
        bio: "Creative graphic designer and 3D modeling specialist.\n\nWhy hire me? I listen to a client's opinions carefully before the work starts, and I design around what they tell me. If the client and the designer don't share the same view, no good output can be expected.",
        email: "designernur28@gmail.com",
        github: "nurmohammad234",
        linkedin: "https://www.linkedin.com/in/nurmohammad200/",
      },
    }),
    db.timelineEntry.createMany({
      data: [
        {
          kind: "EDUCATION", title: "BSc in Computer Science & Engineering", org: "Uttara University",
          period: "Running", order: 40, details: "Currently studying for a bachelor's degree in CSE.",
        },
        {
          kind: "CERTIFICATION", title: "Graphics Design, Level 3", org: "NSDA",
          period: "", order: 30, details: "Level 3 skills certification in graphics design from the National Skills Development Authority.",
        },
        {
          kind: "EXPERIENCE", title: "Creative Graphic Design", org: "",
          period: "", order: 20, details: "Graphic design and 3D modeling, starting from the client's own words and opinions.",
        },
        {
          kind: "EDUCATION", title: "Diploma", org: "Tangail Polytechnic Institute",
          period: "2020", order: 10, details: "Completed the diploma programme. Passing year 2020.",
        },
      ],
    }),
    db.skill.createMany({
      data: [
        { name: "Graphic Design", category: "Design", level: 90, order: 1 },
        { name: "3D Modeling", category: "Design", level: 85, order: 2 },
        { name: "Client Communication", category: "Working with clients", level: 90, order: 3 },
      ],
    }),
    db.project.create({
      data: {
        title: "Personal Portfolio Platform",
        slug: "personal-portfolio-platform",
        summary: "This website: a database-backed portfolio with its own admin dashboard, blog, inbox and analytics.",
        tags: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
        repoUrl: REPO,
        imageUrl: "/portfolio-cover.webp",
        liveUrl: "https://nur-portfolio-uu.vercel.app",
        description: "A portfolio that can be updated without touching code. Projects, posts, skills, timeline entries and profile details all come from PostgreSQL and are edited from a private dashboard.",
        architecture: "- **Next.js App Router** renders pages on the server and handles form submissions with server actions.\n- **PostgreSQL + Prisma** hold every piece of content, including uploaded images.\n- **Sessions**: passwords are hashed with bcrypt. The browser gets a random token in an HTTP-only cookie, and the database keeps only its SHA-256 hash.\n- **Vercel** builds the app, applies migrations and serves it.",
        challenges: "**Image uploads.** Vercel's file system is not persistent, so a normal upload folder would lose its files. Images are resized in the browser, checked on the server and stored in PostgreSQL.\n\n**Theme flash.** Reading the visitor's theme after the page loads causes a white flash in dark mode. A small inline script now sets the theme before the first paint.",
      },
    }),
    db.post.createMany({
      data: [
        {
          title: "Dark mode without the white flash",
          slug: "dark-mode-without-the-white-flash",
          excerpt: "Follow the visitor's system theme, remember their choice, and set it before the page paints.",
          tags: ["CSS", "JavaScript"],
          content: "A theme toggle has two jobs: respect the operating system by default, and remember the visitor if they choose something else.\n\n## Set the theme early\n\nIf the theme is applied after the page loads, dark mode users see a white flash. This script runs in the `<head>`, before anything is drawn:\n\n```js\nconst saved = localStorage.getItem(\"theme\");\nconst systemDark = matchMedia(\"(prefers-color-scheme: dark)\").matches;\nconst dark = saved ? saved === \"dark\" : systemDark;\n\ndocument.documentElement.classList.toggle(\"dark\", dark);\n```\n\n## Keep colors in one place\n\nComponents use named variables, so only the values change between themes:\n\n```css\n:root { --paper: #ffffff; --ink: #0a0a0a; }\n.dark { --paper: #0a0a0a; --ink: #f5f5f5; }\n```\n\nThat is the whole engine. This site uses the same approach.",
        },
        {
          title: "Storing uploads when the server has no disk",
          slug: "storing-uploads-when-the-server-has-no-disk",
          excerpt: "Serverless hosts throw local files away. For a small portfolio, the database is a reasonable home for images.",
          tags: ["PostgreSQL", "Next.js"],
          content: "On a serverless host, a file written during one request may be gone by the next. An `uploads/` folder that works on a laptop will not work there.\n\n## Options\n\n| Option | Good for | Cost |\n| --- | --- | --- |\n| Object storage | Many or large files | One more service to set up |\n| Database | A few small images | Uses database space |\n\n## Shrink first, then store\n\nThe browser resizes the image before sending it, so each row stays small:\n\n```ts\nconst scale = Math.min(1, 1600 / Math.max(img.width, img.height));\ncanvas.width = Math.round(img.width * scale);\ncanvas.height = Math.round(img.height * scale);\n```\n\nThe server still checks the size and the first bytes of the file. A file name or a `Content-Type` header can say anything.",
        },
      ],
    }),
  ]);
  console.log("Starter content added.");
}

seedAdmin()
  .then(seedContent)
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });
