import{readCv}from'../public/js/cvread.js';import a from'assert';
let r=readCv(`HINA BALOCH
Web Developer | IT Support
Quetta, Pakistan
hina@example.com | +92 300 5550100 | linkedin.com/in/hina-b | github.com/hinab

PROFESSIONAL SUMMARY
I build and look after websites for small businesses. I enjoy
solving problems and explaining them simply.

WORK EXPERIENCE
Web Assistant – Quetta Traders
Jan 2024 - Present
• Updated the online shop every week.
• Answered customer questions by phone and email.
Office Assistant, City School
2022 to 2023
• Kept student records in Excel.

PROJECTS
Shop site: An online store for a local shop
Booking page - A simple form for a clinic

EDUCATION
BS Information Technology, City University 2020 - 2024
FSc Pre-Engineering
City College
2018 - 2020

SKILLS
Technical: HTML, CSS, JavaScript, SQL
Customer support • MS Excel

LANGUAGES
English (fluent), Urdu, Pashto

REFERENCES
Available on request`);
a.equal(r.name,'Hina Baloch');a.equal(r.role,'Web Developer, IT Support');a.equal(r.email,'hina@example.com');a.equal(r.phone,'+92 300 5550100');a.equal(r.exp.length,2);
a.equal(r.edu.length,2);a.equal(r.proj.length,2);a.deepEqual(r.langs,['English','Urdu','Pashto']);console.log('CV reader checks passed');

r=readCv(`SHAHID EXAMPLE
Software Developer
me@example.com

Professional Summary
Information Technology graduate with hands-on experience.
Work Experience
Website Developer, ALPHA PAINTING GROUP | REGISTERED
• Handled website updates and testing.
• Created the website.
09/2025 – 07/2026
Melbourne, Australia |
Remote
IT Associate, JAHAN LOGISTICS COMPANY (Pvt) Ltd
• Supported IT data management.
09/2024 – 05/2025
Quetta, Pakistan
IT Department Intern, TANZEEM SCHOOL
• Technical support and Excel sheets.
10/01/2024 –
30/06/2024
Quetta, Pakistan
Education and Training
Bachelor of Science in IT, Example University
Courses:
• Databases
2024
Quetta, Pakistan
Digital Skills
C++ Programming
Git and GitHub
Python
Projects - Technology exposure
InsightAI – AI-Powered Document Analysis
Interests and Hobbies
Cricket`);
a.deepEqual(r.exp.map(x=>[x.t,x.y]),[['Website Developer','09/2025 to 07/2026'],['IT Associate','09/2024 to 05/2025'],['IT Department Intern','10/01/2024 to 30/06/2024']]);
a.match(r.exp[1].s,/JAHAN/);a.match(r.exp[0].d,/Handled website/);a.equal(r.edu.length,1);a.match(r.edu[0].t,/Bachelor/);a.equal(r.edu[0].y,'2024');a.deepEqual(r.skills,['C++ Programming','Git and GitHub','Python']);a.equal(r.proj[0].t,'InsightAI');
console.log('Dates-after-bullets CV passed');
