const cron = require("node-cron");
const Company = require("../models/Company");

// ============================================
// AUTO-ARCHIVE EXPIRED COMPANIES SCHEDULER
// ============================================

/**
 * Runs daily at midnight to archive companies with past visit dates
 * Cron expression: "0 0 * * *" = Every day at 00:00 (midnight)
 */
const startAutoArchiveScheduler = () => {
  // Schedule task: Run at 00:00 (midnight) every day
  const autoArchiveTask = cron.schedule("0 0 * * *", async () => {
    try {
      console.log("🔄 [AUTO-ARCHIVE] Running auto-archive scheduler...");

      const now = new Date();
      const now_iso = now.toISOString();

      // Find all ACTIVE companies with visitDate in the past
      const expiredCompanies = await Company.find({
        status: "active",
        visitDate: { $lt: now },
      });

      if (expiredCompanies.length === 0) {
        console.log("✅ [AUTO-ARCHIVE] No expired companies to archive");
        return;
      }

      // Archive all expired companies
      const result = await Company.updateMany(
        {
          status: "active",
          visitDate: { $lt: now },
        },
        {
          $set: { status: "archived" },
        }
      );

      console.log(
        `✅ [AUTO-ARCHIVE] Successfully archived ${result.modifiedCount} companies`
      );
      console.log(`📋 [AUTO-ARCHIVE] Archived at: ${now_iso}`);

      // Log details of archived companies
      expiredCompanies.forEach((company) => {
        console.log(
          `   • ${company.name} (Visit: ${company.visitDate.toISOString()})`
        );
      });
    } catch (error) {
      console.error("❌ [AUTO-ARCHIVE] Error in scheduler:", error.message);
    }
  });

  // Optional: Add immediate check on startup (useful for testing)
  checkAndArchiveExpiredCompanies();

  console.log(
    "📅 [AUTO-ARCHIVE] Scheduler started - will run daily at midnight"
  );

  return autoArchiveTask;
};

/**
 * Immediate check and archive of expired companies (runs on server startup)
 */
const checkAndArchiveExpiredCompanies = async () => {
  try {
    const now = new Date();

    const result = await Company.updateMany(
      {
        status: "active",
        visitDate: { $lt: now },
      },
      {
        $set: { status: "archived" },
      }
    );

    if (result.modifiedCount > 0) {
      console.log(
        `🔄 [AUTO-ARCHIVE] Startup check: Archived ${result.modifiedCount} expired companies`
      );
    }
  } catch (error) {
    console.error("❌ [AUTO-ARCHIVE] Error in startup check:", error.message);
  }
};

module.exports = {
  startAutoArchiveScheduler,
  checkAndArchiveExpiredCompanies,
};
