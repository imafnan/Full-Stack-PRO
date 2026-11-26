import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ROLE_PERMISSIONS, type RoleSlug } from "../src/types";
import { connectDB } from "../src/lib/mongodb";
import { env } from "../src/lib/env";
import { RoleModel, UserModel } from "../src/models/User";
import { FaqModel, ServiceModel, SiteSettingsModel, SkillModel } from "../src/models/Cms";
import { AvailabilityModel, MeetingTypeModel } from "../src/models/Booking";
import { defaultServicesFallback, defaultSkillsFallback } from "../src/config/site.config";

const DEFAULT_MEETING_TYPES = [
  {
    name: "Free Discovery Call",
    slug: "free-discovery-call",
    description: "30-minute conversation to explore your goals, timeline, and technical scope.",
    durationMinutes: 30,
    bufferAfterMinutes: 15,
    displayOrder: 1,
  },
  {
    name: "Project Consultation",
    slug: "project-consultation",
    description: "45-minute architecture, deliverables, and estimation session.",
    durationMinutes: 45,
    bufferAfterMinutes: 15,
    displayOrder: 2,
  },
  {
    name: "Technical Discussion",
    slug: "technical-discussion",
    description: "Architecture review or engineering role interview.",
    durationMinutes: 45,
    bufferAfterMinutes: 15,
    displayOrder: 3,
  },
  {
    name: "Existing Client Meeting",
    slug: "existing-client-meeting",
    description: "Milestone checkpoint or sprint review for active clients.",
    durationMinutes: 30,
    bufferAfterMinutes: 15,
    displayOrder: 4,
  },
];

async function run() {
  await connectDB();

  for (const [slug, permissions] of Object.entries(ROLE_PERMISSIONS) as Array<[RoleSlug, string[]]>) {
    await RoleModel.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: slug
            .split("_")
            .map((w) => w[0]!.toUpperCase() + w.slice(1))
            .join(" "),
          permissions,
        },
      },
      { upsert: true, new: true }
    );
  }

  await SiteSettingsModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary" } },
    { upsert: true }
  );
  await AvailabilityModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $setOnInsert: { singletonKey: "primary" } },
    { upsert: true }
  );

  for (const [idx, svc] of defaultServicesFallback.entries()) {
    await ServiceModel.findOneAndUpdate(
      { slug: svc.slug },
      {
        $setOnInsert: {
          ...svc,
          overview: svc.shortDescription,
          displayOrder: idx + 1,
          status: "published",
        },
      },
      { upsert: true }
    );
  }

  for (const mt of DEFAULT_MEETING_TYPES) {
    await MeetingTypeModel.findOneAndUpdate(
      { slug: mt.slug },
      { $setOnInsert: mt },
      { upsert: true }
    );
  }

  if ((await SkillModel.countDocuments()) === 0) {
    await SkillModel.create(
      defaultSkillsFallback.map((s, idx) => ({ ...s, displayOrder: idx + 1 }))
    );
  }

  if ((await FaqModel.countDocuments()) === 0) {
    await FaqModel.create([
      {
        question: "What types of projects do you build?",
        answer: "Full-stack web applications, SaaS platforms, custom business systems, interactive 3D brand sites, and scalable APIs.",
        category: "General",
        displayOrder: 1,
      },
      {
        question: "Do clients get access to a dedicated portal?",
        answer: "Yes. Every active client gets private Client Portal access for projects, milestones, proposals, invoices, and messaging.",
        category: "Collaboration",
        displayOrder: 2,
      },
    ]);
  }

  if (env.ADMIN_EMAIL && env.ADMIN_INITIAL_PASSWORD) {
    const email = env.ADMIN_EMAIL.toLowerCase();
    const exists = await UserModel.findOne({ email });
    if (!exists) {
      const superRole = await RoleModel.findOne({ slug: "super_admin" });
      const passwordHash = await bcrypt.hash(env.ADMIN_INITIAL_PASSWORD, 12);
      await UserModel.create({
        name: "Afnan Alam Anan",
        email,
        passwordHash,
        roleId: superRole?._id,
        roleSlug: "super_admin",
        status: "active",
        emailVerifiedAt: new Date(),
      });
      console.log(`Created Super Admin: ${email}`);
    } else {
      console.log(`Super Admin already exists: ${email}`);
    }
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_INITIAL_PASSWORD not set in .env.local — skipped admin creation.");
  }

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
