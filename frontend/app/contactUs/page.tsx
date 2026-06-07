"use client";

import { useRouter } from "next/navigation";
import PVPPImage from "../../components/images/images.jpg";

export default function ContactPage() {

    const router = useRouter();

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">

                {/* ================= NAVBAR ================= */}
                <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-10 py-6 shadow-sm">

                    <div className="max-w-7xl mx-auto flex justify-between items-center">

                        {/* WEBSITE TITLE */}
                        <h1 className="text-xl md:text-2xl font-bold text-indigo-700">
                            Student Placement Prediction
                        </h1>

                        {/* NAV BUTTONS */}
                        <div className="flex gap-3">

                            <button
                                onClick={() => router.push("/")}
                                className="border border-slate-300 text-slate-700 px-5 py-2 rounded-lg hover:bg-slate-100 transition"
                            >
                                Home
                            </button>

                            <button
                                onClick={() => router.push("/student/dashboard")}
                                className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition"
                            >
                                Back to Dashboard
                            </button>

                        </div>

                    </div>

                </div>



                {/* ================= PAGE CONTENT ================= */}
                <div className="py-12 px-6">

                    <div className="max-w-6xl mx-auto space-y-12">

                        {/* PAGE TITLE */}
                        <div className="text-center">
                            <h1 className="text-3xl font-bold text-slate-800">
                                About This System
                            </h1>
                            <p className="text-slate-600 mt-2">
                                Student Placement Prediction System
                            </p>
                        </div>


                        {/* ================= COLLEGE SECTION ================= */}
                        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">

                            <img
                                src={PVPPImage.src}
                                alt="PVPP College Campus"
                                className="w-full max-h-[350px] object-cover rounded-t-2xl m-0"
                            />

                            <div className="p-8">

                                <h2 className="text-2xl font-bold text-indigo-700 mb-6">
                                    About the College
                                </h2>

                                <div className="space-y-4 text-slate-700 leading-relaxed">

                                    <p>
                                        Padmabhushan Vasantdada Patil Pratishthan's College of
                                        Engineering (PVPP College of Engineering) is one of the
                                        leading engineering institutions affiliated with Mumbai
                                        University.
                                    </p>

                                    <p>
                                        The college is committed to delivering quality technical
                                        education while encouraging innovation, research and
                                        professional excellence among engineering students.
                                    </p>

                                    <p>
                                        With experienced faculty, modern infrastructure and strong
                                        industry collaborations, PVPP College prepares students
                                        for successful careers in engineering and technology.
                                    </p>

                                    <p>
                                        This <strong>Student Placement Prediction System</strong>
                                        helps students evaluate their placement readiness using
                                        machine learning and predictive analytics.
                                    </p>

                                </div>


                                {/* COLLEGE INFO GRID */}
                                <div className="grid md:grid-cols-3 gap-6 mt-8">

                                    <div className="bg-slate-50 p-5 rounded-lg">
                                        <p className="font-semibold text-slate-800">College</p>
                                        <p className="text-slate-600">
                                            PVPPCOE College of Engineering
                                        </p>
                                    </div>

                                    <div className="bg-slate-50 p-5 rounded-lg">
                                        <p className="font-semibold text-slate-800">University</p>
                                        <p className="text-slate-600">
                                            Autonomous University
                                        </p>
                                    </div>

                                    <div className="bg-slate-50 p-5 rounded-lg">
                                        <p className="font-semibold text-slate-800">Location</p>
                                        <p className="text-slate-600">
                                            Eastern Express Highway,Near Everard Nagar, Rahul Nagar, Chunabhatti, Sion, Mumbai, Maharashtra 400022
                                        </p>
                                    </div>

                                </div>

                                {/* COLLEGE LOCATION MAP */}
                                <div className="mt-10">

                                    <h3 className="text-lg font-semibold text-slate-800 mb-4">
                                        College Location
                                    </h3>

                                    <div className="w-full h-[350px] rounded-xl overflow-hidden border border-slate-200 shadow-sm">

                                        <iframe
                                            src="https://www.google.com/maps?q=Padmabhushan+Vasantdada+Patil+Pratishthan's+College+of+Engineering+Mumbai&output=embed"
                                            width="100%"
                                            height="100%"
                                            style={{ border: 0 }}
                                            loading="lazy"
                                            referrerPolicy="no-referrer-when-downgrade"
                                        ></iframe>

                                    </div>

                                </div>


                            </div>

                        </div>



                        {/* ================= DEVELOPER SECTION ================= */}
                        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">

                            <h2 className="text-2xl font-bold text-indigo-700 mb-8">
                                About the Developer
                            </h2>

                            <div className="grid md:grid-cols-2 gap-10">

                                <div className="space-y-4 text-slate-700">

                                    {/* DEVELOPER IMAGE */}
                                    <div className="flex justify-center md:justify-start mb-6">
                                        <img
                                            src={process.env.NEXT_PUBLIC_IMAGE_URL}
                                            alt="Developer"
                                            className="w-32 h-32 rounded-full object-cover border-4 border-indigo-200 shadow-md"
                                        />
                                    </div>

                                    <h3 className="text-lg font-semibold text-slate-800">
                                        Personal Information
                                    </h3>

                                    <p>
                                        <span className="font-semibold">Name:</span> Aniket Vishwakarma
                                    </p>

                                    <p>
                                        <span className="font-semibold">Location:</span> Mumbai, India
                                    </p>

                                    <p>
                                        <span className="font-semibold">Email:</span> aniketvishworks@gmail.com
                                    </p>

                                    <div className="pt-4">

                                        <h3 className="text-lg font-semibold text-slate-800 mb-2">
                                            Education
                                        </h3>

                                        <p>
                                            <strong>Bachelor of Engineering (Information Technology)</strong>
                                        </p>

                                        <p className="text-slate-600">
                                            PVPPCOE College of Engineering
                                        </p>

                                        <p className="text-slate-600">
                                            Mumbai University
                                        </p>

                                    </div>

                                </div>


                                {/* SKILLS */}
                                <div>

                                    <h3 className="text-lg font-semibold text-slate-800 mb-5">
                                        Technical Skills
                                    </h3>

                                    <div className="flex flex-wrap gap-3">

                                        {[
                                            "Java",
                                            "JavaScript",
                                            "React",
                                            "Next.js",
                                            "Node.js",
                                            "Express.js",
                                            "MongoDB",
                                            "REST APIs",
                                            "Redux Toolkit",
                                            "WebRTC",
                                            "Socket.IO",
                                            "SQL",
                                            "Git",
                                            "Postman",
                                            "Vercel",
                                            "Render"
                                        ].map((skill) => (
                                            <span
                                                key={skill}
                                                className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-full"
                                            >
                                                {skill}
                                            </span>
                                        ))}

                                    </div>

                                    <div className="mt-10 flex flex-wrap gap-4">

                                        <a
                                            href="mailto:aniketvishworks@gmail.com"
                                            className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                                        >
                                            Contact Developer
                                        </a>

                                        <a
                                            href="https://github.com/"
                                            target="_blank"
                                            className="px-5 py-2 bg-slate-900 text-white rounded-lg hover:bg-black transition"
                                        >
                                            GitHub
                                        </a>

                                        <a
                                            href="https://linkedin.com/"
                                            target="_blank"
                                            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                        >
                                            LinkedIn
                                        </a>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </div>
        </>
    );
}