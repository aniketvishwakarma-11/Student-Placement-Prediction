import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <SignUp
        afterSignUpUrl="/post-auth"
        appearance={{
          elements: {
            // Hide the Clerk logo/footer branding
            footerAction: { display: "none" },
            footer: { display: "none" },
            logoBox: { display: "none" },        // hides top logo
            logoImage: { display: "none" },
            card: {
              boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
              borderRadius: "12px",
            },
          },
          variables: {
            colorPrimary: "#6366f1",   // match your brand color
          },
        }}
      />
    </div>
  );
}