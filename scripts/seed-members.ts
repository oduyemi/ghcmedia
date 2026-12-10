import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { dbConnect } from "@/utils/db";
import User from "@/models/user.model";

const BCRYPT_ROUNDS = 12;

/**
 * These are historical camera-operator identities.
 *
 * The .invalid domain is deliberately reserved and cannot receive email.
 * Placeholder accounts must never be allowed to authenticate.
 */
const cameraMembers = [
  {
    key: "israel",
    fname: "Israel",
    lname: "Not Provided",
    email: "israel.camera@placeholder.invalid",
  },
  {
    key: "emmanuel",
    fname: "Emmanuel",
    lname: "Not Provided",
    email: "emmanuel.camera@placeholder.invalid",
  },
  {
    key: "favour-ebong",
    fname: "Favour",
    lname: "Ebong",
    email: "favour.ebong.camera@placeholder.invalid",
  },
  {
    key: "favour-girl",
    fname: "Favour",
    lname: "Not Provided",
    email: "favour.girl.camera@placeholder.invalid",
  },
  {
    key: "ebube",
    fname: "Ebube",
    lname: "Not Provided",
    email: "ebube.camera@placeholder.invalid",
  },
  {
    key: "olivia-aiwe",
    fname: "Olivia",
    lname: "Aiwe",
    email: "olivia.aiwe.camera@placeholder.invalid",
  },
  {
    key: "bobby",
    fname: "Bobby",
    lname: "Not Provided",
    email: "bobby.camera@placeholder.invalid",
  },
  {
    key: "michael",
    fname: "Michael",
    lname: "Not Provided",
    email: "michael.camera@placeholder.invalid",
  },
  {
    key: "fortune",
    fname: "Fortune",
    lname: "Not Provided",
    email: "fortune.camera@placeholder.invalid",
  },
] as const;

async function createUnusablePassword(): Promise<string> {
  const randomPassword = randomBytes(64).toString("hex");
  return bcrypt.hash(randomPassword, BCRYPT_ROUNDS);
}

async function seedCameraMembers() {
  await dbConnect();

  console.log("\nStarting camera-member seed...\n");

  const emails = cameraMembers.map((member) => member.email);

  // Check all existing records before making any changes.
  const existingUsers = await User.find({
    email: { $in: emails },
  }).select("_id email isPlaceholder");

  const conflictingUsers = existingUsers.filter(
    (user) => user.isPlaceholder !== true
  );

  if (conflictingUsers.length > 0) {
    throw new Error(
      [
        "The following placeholder emails already belong to non-placeholder accounts:",
        ...conflictingUsers.map((user) => `- ${user.email}`),
        "Resolve these conflicts before running the seed.",
      ].join("\n")
    );
  }

  const results: {
    name: string;
    email: string;
    id: string;
    action: "created" | "reused";
  }[] = [];

  for (const member of cameraMembers) {
    const existing = await User.findOne({
      email: member.email,
    });

    if (existing) {
      // Preserve the existing MongoDB ID.
      existing.fname = member.fname;
      existing.lname = member.lname;
      existing.role = "member";
      existing.phone = `NOT-PROVIDED-${member.key.toUpperCase()}`;
      existing.isPlaceholder = true;
      existing.firstLogin = true;
      existing.lastLogin = null;
      existing.setupTokenHash = null;
      existing.setupTokenExpiresAt = null;

      await existing.save();

      results.push({
        name: `${member.fname} ${member.lname}`,
        email: member.email,
        id: existing._id.toString(),
        action: "reused",
      });

      continue;
    }

    const password = await createUnusablePassword();

    const user = await User.create({
      fname: member.fname,
      lname: member.lname,
      email: member.email,
      phone: `NOT-PROVIDED-${member.key.toUpperCase()}`,
      password,
      role: "member",
      isPlaceholder: true,
      sessionVersion: 0,
      firstLogin: true,
      lastLogin: null,
      setupTokenHash: null,
      setupTokenExpiresAt: null,
    });

    results.push({
      name: `${member.fname} ${member.lname}`,
      email: member.email,
      id: user._id.toString(),
      action: "created",
    });
  }

  console.table(results);

  console.log(`\nSuccessfully processed ${results.length} camera members.`);

  console.log("\nMember ID mapping:");

  for (const result of results) {
    console.log(`${result.name}: ${result.id} (${result.action})`);
  }
}

seedCameraMembers()
  .catch((error) => {
    console.error("\nCamera-member seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
