CREATE TYPE "SectionKind" AS ENUM ('SERVICE', 'STEP', 'TESTIMONIAL', 'FAQ');

CREATE TABLE "SectionItem" (
    "id" TEXT NOT NULL,
    "kind" "SectionKind" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "SectionItem_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Profile" ADD COLUMN "photoUrl" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Profile" ADD COLUMN "whatsapp" TEXT NOT NULL DEFAULT '';

-- Starter content for the new sections. Everything here can be edited in the dashboard.
INSERT INTO "SectionItem" ("id", "kind", "title", "body", "order") VALUES
('service-brand', 'SERVICE', 'Logo and brand design', 'A logo, colors and type that belong together and stay recognizable at any size.', 1),
('service-social', 'SERVICE', 'Social media design', 'Posts, covers and ad creatives that share one visual style.', 2),
('service-print', 'SERVICE', 'Print design', 'Posters, flyers, business cards and packaging, prepared for the printer.', 3),
('service-3d', 'SERVICE', '3D modeling', 'Models of products, objects and scenes, built from your sketch or reference.', 4),
('step-listen', 'STEP', 'Listen', 'You tell me what you need, who it is for and what you like. I ask questions until it is clear.', 1),
('step-agree', 'STEP', 'Agree on a direction', 'I share a first idea early, so we both see the same picture before the full work starts.', 2),
('step-design', 'STEP', 'Design', 'I build the design around the direction we agreed on.', 3),
('step-refine', 'STEP', 'Refine and deliver', 'You review it, I make the changes, and you get the final files.', 4),
('faq-start', 'FAQ', 'What do you need from me to start?', 'A short description of the work, where it will be used, your deadline, and any examples you like.', 1),
('faq-idea', 'FAQ', 'I don''t have a clear idea yet. Can we still start?', 'Yes. Tell me about your business and your customers, and we will find a direction together.', 2),
('faq-contact', 'FAQ', 'How do I ask for a price?', 'Send the details through the contact form. The price depends on the type and amount of work.', 3);

UPDATE "Project" SET "imageUrl" = '/portfolio-cover.webp' WHERE "slug" = 'personal-portfolio-platform' AND "imageUrl" = '';
UPDATE "Project" SET "liveUrl" = 'https://nur-portfolio-uu.vercel.app' WHERE "slug" = 'personal-portfolio-platform' AND "liveUrl" = '';
