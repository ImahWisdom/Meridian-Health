export const ANY = "First available";
export const times = ["9:00 AM", "10:30 AM", "1:15 PM", "3:45 PM", "6:00 PM"];

export type Faq = { q: string; a: string };
export type Service = { slug: string; name: string; icon: string; short: string; wait: string; price: number; overview: string; conditions: string[]; expect: string[]; notFor: string; faqs: Faq[] };

export const services: Service[] = [
  { slug: "primary-care", name: "Primary care", icon: "activity", short: "Everyday illness, check-ups, referrals and prescription renewals.", wait: "About 8 minutes", price: 29,
    overview: "Your first stop for most health concerns. A primary care doctor can assess new symptoms, manage minor illness, renew prescriptions, order lab tests and refer you to a specialist when you need one.",
    conditions: ["Colds, flu and sore throats", "Urinary and sinus infections", "Rashes and minor injuries", "Prescription renewals", "Lab and imaging orders", "Referrals and sick notes"],
    expect: ["Share your symptoms and any medicines you take before the visit.", "Meet your doctor on video for about 20 minutes.", "Leave with a clear plan, with prescriptions or test orders sent the same day."],
    notFor: "Chest pain, trouble breathing, signs of a stroke, severe bleeding or injuries that may need stitches or X-rays need in-person emergency care. Call your local emergency number.",
    faqs: [{ q: "Can you prescribe antibiotics?", a: "Yes, when they are clinically appropriate. Your doctor will explain why a medicine is or isn’t needed." }, { q: "Can I get a sick note?", a: "Yes. If your clinician agrees you need time off, a signed note is added to your record for you to download." }] },
  { slug: "mental-wellness", name: "Mental wellness", icon: "smile", short: "Therapy and psychiatry with the same clinician every time.", wait: "Next day", price: 59,
    overview: "Talk to a psychiatrist or clinical psychologist about anxiety, low mood, stress or sleep. You are matched with one clinician and keep seeing them, so you never have to retell your story.",
    conditions: ["Anxiety and panic", "Low mood and depression", "Stress and burnout", "Sleep problems", "ADHD assessments", "Medication reviews"],
    expect: ["Complete a short questionnaire so your clinician understands what you’re dealing with.", "Meet for 30 to 45 minutes in a private video session.", "Agree a plan together: therapy, medication or both, with follow-ups booked in advance."],
    notFor: "If you are thinking about harming yourself or someone else, call your local emergency number or a crisis line straight away. Don’t wait for an appointment.",
    faqs: [{ q: "Will I see the same clinician each time?", a: "Yes. We match you with a clinician at your first visit and book follow-ups with them wherever possible." }, { q: "Can you prescribe medication?", a: "Our psychiatrists can prescribe and review medication. Our psychologists focus on talking therapies and will refer you if medication might help." }] },
  { slug: "skin-care", name: "Skin care", icon: "droplet", short: "Send photos and get a treatment plan from a dermatologist.", wait: "Within 24 hours", price: 39,
    overview: "Skin problems are easy to show and hard to describe. Upload photos, meet a dermatologist on video and leave with a written plan covering treatments, products and when to follow up.",
    conditions: ["Acne and breakouts", "Eczema and dermatitis", "Psoriasis", "Rashes and allergic reactions", "Mole and spot checks", "Hair and scalp concerns"],
    expect: ["Upload clear photos of the area, in good light, before your visit.", "Your dermatologist reviews them and meets you on video to ask questions.", "You get a written plan with treatments, product advice and a follow-up date."],
    notFor: "A mole that is changing quickly, bleeding or painful needs in-person assessment. Swelling of the face or lips with trouble breathing is an emergency.",
    faqs: [{ q: "Can you check a mole by video?", a: "We can screen moles from photos and refer you for an in-person examination or biopsy when something needs a closer look." }, { q: "Do you treat skin of colour?", a: "Yes. Our dermatologists have specific experience with eczema, acne and pigmentation across all skin tones." }] },
  { slug: "womens-health", name: "Women’s health", icon: "heart", short: "Contraception, cycle concerns, menopause and pregnancy planning.", wait: "Same day", price: 45,
    overview: "Private, unhurried appointments with doctors who focus on women’s health, from contraception and period problems to menopause and planning a pregnancy.",
    conditions: ["Contraception", "Period and cycle problems", "Menopause and perimenopause", "Pregnancy planning", "Urinary and vaginal infections", "Cervical screening advice"],
    expect: ["Answer a few health questions so your doctor can check what is safe for you.", "Talk through your options on video, with time for questions.", "Receive prescriptions or referrals the same day."],
    notFor: "Severe abdominal pain, heavy bleeding, or any problem in pregnancy such as bleeding or reduced movements needs urgent in-person care.",
    faqs: [{ q: "Can you prescribe contraception?", a: "Yes, including the pill, patch and ring after a short health check. Methods that need a procedure are arranged with a local partner clinic." }, { q: "Is this suitable for pregnancy care?", a: "We support planning and early advice. Antenatal care is best provided in person, and we will help you connect with a local midwife or obstetrician." }] },
  { slug: "long-term-conditions", name: "Long-term conditions", icon: "pill", short: "Diabetes and blood pressure support with readings shared before each visit.", wait: "Within 2 days", price: 35,
    overview: "Ongoing conditions need steady attention more than dramatic moments. Regular short visits let your clinician track your readings, adjust treatment early and keep you well.",
    conditions: ["Type 2 diabetes", "High blood pressure", "Asthma and COPD", "High cholesterol", "Thyroid conditions", "Medication reviews"],
    expect: ["Share your latest readings, such as blood pressure or glucose, before your visit.", "Your clinician reviews trends, side effects and goals with you.", "You leave with an adjusted plan, any test orders and your next check-in booked."],
    notFor: "Very high or very low blood sugar with confusion, chest pain or severe breathlessness needs emergency care.",
    faqs: [{ q: "Can I use readings from a home monitor?", a: "Yes. Enter readings from any home monitor before each visit and your clinician will review the trend with you." }, { q: "How often will I have visits?", a: "Most people check in every one to three months, depending on how stable their condition is. Your clinician will agree a schedule with you." }] },
];

export type Doctor = { slug: string; name: string; role: string; years: number; langs: string[]; bio: string; education: string[]; focus: string[]; services: string[]; rating: number; visits: number; tone: string };
export const doctors: Doctor[] = [
  { slug: "amara-okafor", name: "Dr. Amara Okafor", role: "Family physician", years: 12, langs: ["English", "Igbo"], bio: "Amara looks after whole families, from first fevers to long-running health questions. She likes visits that end with a clear plan and no jargon.", education: ["Medical degree (MBBS)", "Family medicine residency"], focus: ["Preventive care", "Infections", "Women’s health", "Family planning"], services: ["primary-care", "womens-health"], rating: 4.9, visits: 3420, tone: "bg-emerald-100 text-emerald-900" },
  { slug: "tunde-bello", name: "Dr. Tunde Bello", role: "Psychiatrist", years: 9, langs: ["English", "Yoruba"], bio: "Tunde works with adults on anxiety, low mood and sleep. Patients see the same clinician each time, so there is no retelling the story at every visit.", education: ["Medical degree (MBBS)", "Psychiatry residency"], focus: ["Anxiety", "Depression", "Sleep", "Medication reviews"], services: ["mental-wellness"], rating: 4.9, visits: 2180, tone: "bg-sky-100 text-sky-900" },
  { slug: "zainab-musa", name: "Dr. Zainab Musa", role: "Dermatologist", years: 11, langs: ["English", "Hausa"], bio: "Zainab reviews skin photos and gives a written treatment plan within a day. She has a particular interest in eczema and acne in darker skin tones.", education: ["Medical degree (MBBS)", "Dermatology residency"], focus: ["Eczema", "Acne", "Pigmentation", "Mole checks"], services: ["skin-care"], rating: 4.8, visits: 2760, tone: "bg-amber-100 text-amber-900" },
  { slug: "chinedu-eze", name: "Dr. Chinedu Eze", role: "Endocrinologist", years: 14, langs: ["English", "Igbo"], bio: "Chinedu supports people living with diabetes and thyroid conditions, using the readings patients share before each visit to adjust treatment steadily.", education: ["Medical degree (MBBS)", "Endocrinology fellowship"], focus: ["Type 2 diabetes", "Thyroid conditions", "Cholesterol", "Medication reviews"], services: ["long-term-conditions"], rating: 4.9, visits: 3010, tone: "bg-violet-100 text-violet-900" },
  { slug: "grace-adeyemi", name: "Dr. Grace Adeyemi", role: "Women’s health physician", years: 10, langs: ["English", "Yoruba"], bio: "Grace focuses on contraception, menopause and cycle problems, and takes the time to explain every option before recommending one.", education: ["Medical degree (MBBS)", "Obstetrics and gynaecology residency"], focus: ["Contraception", "Menopause", "Period problems", "Pregnancy planning"], services: ["womens-health", "primary-care"], rating: 4.9, visits: 2540, tone: "bg-rose-100 text-rose-900" },
  { slug: "samuel-ibe", name: "Dr. Samuel Ibe", role: "Clinical psychologist", years: 8, langs: ["English", "Igbo"], bio: "Samuel offers structured talking therapy for stress, anxiety and burnout, with practical exercises to use between sessions.", education: ["Doctorate in clinical psychology", "CBT specialist training"], focus: ["Stress and burnout", "Anxiety", "Sleep problems", "CBT"], services: ["mental-wellness"], rating: 4.8, visits: 1650, tone: "bg-teal-100 text-teal-900" },
  { slug: "priya-nair", name: "Dr. Priya Nair", role: "Dermatologist", years: 7, langs: ["English", "Hindi"], bio: "Priya treats acne, psoriasis and hair and scalp concerns, and is known for plans that are easy to follow day to day.", education: ["Medical degree (MBBS)", "Dermatology residency"], focus: ["Acne", "Psoriasis", "Hair and scalp", "Rashes"], services: ["skin-care"], rating: 4.8, visits: 1380, tone: "bg-orange-100 text-orange-900" },
  { slug: "marcus-reed", name: "Dr. Marcus Reed", role: "Internal medicine physician", years: 16, langs: ["English"], bio: "Marcus manages blood pressure, cholesterol and asthma, and is a calm voice for patients who want to understand their numbers.", education: ["Medical degree (MD)", "Internal medicine residency"], focus: ["High blood pressure", "Asthma", "Cholesterol", "Preventive care"], services: ["long-term-conditions", "primary-care"], rating: 4.9, visits: 3890, tone: "bg-lime-100 text-lime-900" },
];
export const doctorsFor = (slug: string) => doctors.filter((d) => d.services.includes(slug));

export const stats = [
  { value: "120,000+", label: "video visits completed since 2021" },
  { value: "8 min", label: "median wait to see a clinician" },
  { value: "92%", label: "of visits resolved without an in-person follow-up" },
  { value: "7 days", label: "a week, from 7am to 11pm" },
];

export const steps = [
  { title: "Tell us what’s going on", body: "Pick a reason for your visit and add a few notes about your symptoms. It takes about two minutes and helps your clinician prepare.", meta: "About 2 minutes" },
  { title: "Choose a time that suits you", body: "Book a slot in the next ten days with a specific clinician, or take the first available. A confirmation and calendar invite arrive by email.", meta: "Same-day slots most days" },
  { title: "Meet your clinician by video", body: "Join from your phone or laptop with nothing to install. Your clinician reviews your history, answers your questions and sends any prescription to your pharmacy.", meta: "20 to 30 minutes" },
  { title: "Follow up in the same place", body: "Visit notes, test orders and prescriptions are saved to your record. Message your clinician with questions for 7 days after a visit.", meta: "Included with every visit" },
];

export const testimonials = [
  { name: "Tolani A.", service: "Primary care", rating: 5, quote: "I was seen before my coffee went cold, and the prescription was at my pharmacy by lunch. I haven’t sat in a waiting room since." },
  { name: "Daniel M.", service: "Primary care", rating: 5, quote: "My son had a fever at 9pm. We had a clinician on screen in ten minutes and a clear plan before bed." },
  { name: "Ngozi E.", service: "Skin care", rating: 5, quote: "Three months of guessing at products, then one visit with a dermatologist who actually looked at my photos and gave me a plan." },
];

export const faqGroups = [
  { id: "visits", title: "Visits", items: [
    { q: "How quickly can I be seen?", a: "Most patients are seen within about eight minutes of their chosen time, and same-day slots are available most days between 7am and 11pm." },
    { q: "What do I need for a video visit?", a: "A phone, tablet or laptop with a camera and microphone and a stable internet connection. You join from your browser, so there is nothing to install." },
    { q: "Can I choose my doctor?", a: "Yes. Pick a specific clinician when you book, or choose first available to be seen sooner. Many patients return to the same clinician for continuity." },
    { q: "What if I need an in-person examination?", a: "Your clinician will tell you, explain why, and refer you to a nearby service. If it is urgent they will advise you on where to go that day." },
  ] },
  { id: "prescriptions", title: "Prescriptions and tests", items: [
    { q: "Can you send prescriptions to my pharmacy?", a: "Yes. Your clinician sends prescriptions electronically to the pharmacy you choose, usually before the visit ends." },
    { q: "Are any medicines not prescribed online?", a: "Some controlled medicines and treatments that need an examination can’t be prescribed by video. Your clinician will explain the alternatives." },
    { q: "Can you order blood tests or scans?", a: "Yes. We send orders to partner labs and imaging centres, and results are added to your record when they arrive." },
  ] },
  { id: "privacy", title: "Privacy and records", items: [
    { q: "Is my video visit private?", a: "Visits are encrypted and are never recorded. Only you and your clinician take part." },
    { q: "Who can see my health information?", a: "Only you and the clinicians involved in your care. We never sell your data or use it for advertising." },
    { q: "Can I download my records?", a: "Yes. Visit notes, prescriptions and test results can be downloaded from your account at any time." },
  ] },
  { id: "pricing", title: "Pricing and payment", items: [
    { q: "How much does a visit cost?", a: "Visits start at $29 for primary care. Each service has its own price, shown before you book, and there are no hidden fees." },
    { q: "Do I need a membership?", a: "No. You can pay per visit. Membership lowers the price of each visit and adds priority booking and messaging." },
    { q: "Can I use insurance?", a: "Many insurers reimburse telehealth visits. We provide an itemised receipt you can submit with your claim." },
  ] },
];
export const allFaqs = faqGroups.flatMap((g) => g.items);

export const plans = [
  { name: "Pay as you go", price: "$29", unit: "per visit", desc: "For occasional care, with no commitment.", features: ["Visits from $29", "See any available clinician", "Prescriptions and referrals included", "7 days of follow-up messaging"], featured: false },
  { name: "Plus", price: "$19", unit: "per month", desc: "For regular care and quick answers.", features: ["Visits from $15", "Priority booking and same-day slots", "Choose a preferred clinician", "Unlimited messaging with your care team", "Records and results in one place"], featured: true },
  { name: "Family", price: "$39", unit: "per month", desc: "Up to four people on one plan.", features: ["Everything in Plus", "Up to 4 family members", "Children’s visits with a parent present", "Shared calendar and reminders"], featured: false },
];
