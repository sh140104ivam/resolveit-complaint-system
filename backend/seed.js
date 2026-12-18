// Run with: npm run seed
// WARNING: wipes the users, complaints and counters collections, then inserts demo data.
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";
import Complaint from "./src/models/Complaint.js";
import Counter from "./src/models/Counter.js";

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const seed = async () => {
  await connectDB();

  await Promise.all([User.deleteMany(), Complaint.deleteMany(), Counter.deleteMany()]);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@resolveit.com",
    password: "Admin@123",
    role: "admin",
  });
  const user = await User.create({
    name: "Demo User",
    email: "user@resolveit.com",
    password: "User@123",
    role: "user",
  });

  const samples = [
    {
      title: "Wi-Fi keeps disconnecting in Library Block B",
      description:
        "The wireless network in Library Block B drops every 10-15 minutes on the second floor. It started last Monday and affects most students trying to study there.",
      category: "Infrastructure",
      priority: "High",
      status: "In Progress",
      resolutionNote: "Network team has identified a faulty access point and a replacement is being installed.",
      handledBy: admin._id,
      createdAt: daysAgo(6),
    },
    {
      title: "Charged twice for the semester fee",
      description:
        "My semester fee was deducted two times from my account on the same day. I have the transaction receipts for both payments and would like the duplicate refunded.",
      category: "Billing",
      priority: "High",
      status: "Resolved",
      resolutionNote: "Duplicate payment verified. A refund has been initiated and should reflect within 5-7 working days.",
      handledBy: admin._id,
      createdAt: daysAgo(9),
    },
    {
      title: "Cannot log in to the student portal",
      description:
        "The portal shows 'Invalid session' every time I try to log in with the correct credentials. I tried different browsers and cleared the cache but nothing helped.",
      category: "Technical",
      priority: "Medium",
      status: "Open",
      createdAt: daysAgo(2),
    },
    {
      title: "Air conditioner not working in Lab 3",
      description:
        "The air conditioner in Computer Lab 3 has been out of order for over a week. The room gets extremely hot in the afternoon, making practical sessions very uncomfortable.",
      category: "Infrastructure",
      priority: "Medium",
      status: "Open",
      createdAt: daysAgo(1),
    },
    {
      title: "Delayed response from the support desk",
      description:
        "I raised a request with the support desk two weeks ago about my ID card and have not received any update or acknowledgement since. Please look into this.",
      category: "Service",
      priority: "Low",
      status: "Closed",
      resolutionNote: "ID card was issued and collected by the student on 12 December. Closing the ticket.",
      handledBy: admin._id,
      createdAt: daysAgo(14),
    },
    {
      title: "Invoice shows an incorrect GST number",
      description:
        "The invoice generated for my last purchase contains a wrong GST number, so I am unable to claim input credit. Please issue a corrected invoice at the earliest.",
      category: "Billing",
      priority: "Medium",
      status: "In Progress",
      resolutionNote: "Finance team is regenerating the invoice with the correct details.",
      handledBy: admin._id,
      createdAt: daysAgo(4),
    },
    {
      title: "Projector in Seminar Hall flickers constantly",
      description:
        "During yesterday's presentation the projector in the Seminar Hall flickered continuously and switched off twice. It needs to be checked before the upcoming events.",
      category: "Technical",
      priority: "Low",
      status: "Resolved",
      resolutionNote: "The HDMI cable and lamp were replaced. Tested successfully with a full-length presentation.",
      handledBy: admin._id,
      createdAt: daysAgo(7),
    },
    {
      title: "Suggestion: extend cafeteria hours during exams",
      description:
        "During exam weeks the cafeteria closes at 7 PM which is too early for students studying late. Please consider extending the timings until at least 10 PM.",
      category: "Other",
      priority: "Low",
      status: "Open",
      createdAt: daysAgo(0),
    },
  ];

  // Created one by one so the ticket IDs (RIT-00001, RIT-00002, ...) come out in order
  for (const sample of samples) {
    await Complaint.create({ ...sample, user: user._id });
  }

  console.log("Seed complete.");
  console.log("  Admin -> admin@resolveit.com / Admin@123");
  console.log("  User  -> user@resolveit.com  / User@123");
  console.log(`  ${samples.length} sample complaints created`);

  await mongoose.disconnect();
};

seed().catch(async (err) => {
  console.error("Seed failed:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
